import { Injectable, Logger } from '@nestjs/common';
import { formatMoney } from '../mail/transactional.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ENTITLED_ORDER } from './status.js';
import { methodSnapshot } from './views.js';

/** Only orders cancelled this recently become leads (the first run also picks up older ones). */
const LOOKBACK_MS = 90 * 24 * 60 * 60 * 1000;
/** Lead statuses that are still being worked; a closed lead gets a fresh one. */
const OPEN = ['NEW', 'CONTACTED', 'QUALIFIED'] as const;

const PROVIDER: Record<string, string> = {
  STRIPE: 'card',
  PAYPAL: 'PayPal',
  MANUAL: 'manual payment',
};

/**
 * People who ordered and never paid, kept as leads (intent UNPAID_ORDER) so the team can follow
 * them up: one open lead per email, a note for each further unpaid order, and the lead marked WON
 * once the person pays for an order. Runs from the payment sweep; each order is claimed once
 * (`leadSavedAt`), so it is safe on several instances and picks up orders cancelled before this
 * existed.
 */
@Injectable()
export class UnpaidLeadsService {
  private readonly logger = new Logger('UnpaidLeads');

  constructor(private readonly prisma: PrismaService) {}

  /** Saves every unpaid, cancelled checkout order not saved yet. */
  async saveAll(now = new Date()) {
    const orders = await this.prisma.order.findMany({
      where: {
        status: 'CANCELLED',
        paidAt: null,
        source: 'CHECKOUT',
        leadSavedAt: null,
        createdAt: { gt: new Date(now.getTime() - LOOKBACK_MS) },
      },
      select: { id: true },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
    for (const { id } of orders) {
      try {
        await this.save(id, now);
      } catch (error) {
        this.logger.warn(`Could not save order ${id} as a lead: ${(error as Error).message}`);
      }
    }
  }

  private async save(orderId: string, now: Date) {
    // Claim it first: another instance, or the next sweep, skips it.
    const { count } = await this.prisma.order.updateMany({
      where: { id: orderId, leadSavedAt: null },
      data: { leadSavedAt: now },
    });
    if (!count) return;

    const order = await this.prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        customer: true,
        items: { select: { productId: true, productName: true } },
        payments: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    // Bought it since (a later order, or another way): a customer, not a lead.
    const bought = await this.prisma.order.count({
      where: {
        customerId: order.customerId,
        status: { in: ENTITLED_ORDER },
        items: { some: { productId: { in: order.items.map((i) => i.productId) } } },
      },
    });
    if (bought) return;

    const email = order.customer.email;
    const what = order.items.map((i) => i.productName).join(', ');
    const payment = order.payments[0];
    const method =
      order.provider === 'MANUAL' && payment
        ? methodSnapshot(payment).name
        : (PROVIDER[order.provider] ?? order.provider.toLowerCase());
    const date = order.createdAt.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Dhaka',
    });
    const summary = `Ordered ${what} for ${formatMoney(order.total, order.currency)} on ${date} and didn't pay (${method}). Order #${order.number}.`;

    const open = await this.prisma.lead.findFirst({
      where: { email, intent: 'UNPAID_ORDER', status: { in: [...OPEN] } },
      orderBy: { createdAt: 'desc' },
    });
    if (open) {
      await this.prisma.leadNote.create({
        data: { leadId: open.id, body: `Another unpaid order. ${summary}` },
      });
      await this.prisma.lead.update({ where: { id: open.id }, data: { updatedAt: now } });
      return;
    }
    await this.prisma.lead.create({
      data: {
        intent: 'UNPAID_ORDER',
        name: order.customer.name?.trim() || email,
        email,
        message: summary,
        source: order.landingPage,
        utm: attribution(order),
        locale: order.locale,
      },
    });
  }

  /** The person paid for an order: their open unpaid-order leads are won. */
  async markWon(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { number: true, customer: { select: { email: true } } },
    });
    if (!order) return;
    const leads = await this.prisma.lead.findMany({
      where: { email: order.customer.email, intent: 'UNPAID_ORDER', status: { in: [...OPEN] } },
      select: { id: true },
    });
    for (const lead of leads) {
      const { count } = await this.prisma.lead.updateMany({
        where: { id: lead.id, status: { in: [...OPEN] } },
        data: { status: 'WON' },
      });
      if (count) {
        await this.prisma.leadNote.create({
          data: { leadId: lead.id, body: `Paid for order #${order.number}. Marked won.` },
        });
      }
    }
  }
}

/** The ad or link they came from, last touch first. Null when nothing was captured. */
function attribution(o: {
  lastSource: string | null;
  lastMedium: string | null;
  lastCampaign: string | null;
  lastContent: string | null;
  firstSource: string | null;
  firstMedium: string | null;
  firstCampaign: string | null;
  firstContent: string | null;
}) {
  const source = o.lastSource ?? o.firstSource;
  if (!source) return undefined;
  const pick = o.lastSource ? 'last' : 'first';
  return {
    source,
    medium: pick === 'last' ? o.lastMedium : o.firstMedium,
    campaign: pick === 'last' ? o.lastCampaign : o.firstCampaign,
    content: pick === 'last' ? o.lastContent : o.firstContent,
  };
}
