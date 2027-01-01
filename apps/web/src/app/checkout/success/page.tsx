import { Button, Container, Spot } from '@shimanto/ui';
import type { Metadata } from 'next';
import { AccessLinkForm } from '@/components/store/access-link-form';
import { ConfirmPurchase } from '@/components/store/confirm-purchase';
import { ManualPaymentForm } from '@/components/store/manual-payment-form';
import { PORTAL_URL } from '@/lib/public-env';

export const metadata: Metadata = {
  title: 'Thank you',
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{
    order?: string | string[];
    free?: string | string[];
    manual?: string | string[];
    account?: string | string[];
    session?: string | string[];
  }>;
};

/**
 * Stripe's success URL (`/checkout/success?order=N`) and the landing for $0 and manual-payment
 * orders. Nothing here
 * trusts the URL: the order is confirmed by the payment webhook and shown in the customer portal.
 */
export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const query = await searchParams;
  const raw = Array.isArray(query.order) ? query.order[0] : query.order;
  const order = raw && /^\d{1,10}$/.test(raw) ? raw : undefined;
  const free = Boolean(query.free);
  const manual = !free && Boolean(query.manual);
  const signedIn = Boolean(query.account);
  const rawSession = Array.isArray(query.session) ? query.session[0] : query.session;
  const session = rawSession && /^[\w-]{8,200}$/.test(rawSession) ? rawSession : undefined;
  const orderUrl = order ? `${PORTAL_URL}/orders/${order}` : `${PORTAL_URL}/orders`;

  return (
    <main id="main">
      {session && <ConfirmPurchase session={session} />}
      <section className="pt-24 pb-20 md:pt-28 lg:pt-10">
        <Container>
          <div className="grid max-w-3xl items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-ink-soft flex items-center gap-2 text-[14px] font-medium">
                <span aria-hidden="true" className="bg-build size-2 rounded-full" />
                {order ? `Order #${order}` : 'Your order'}
              </p>
              <h1 className="mt-2 text-[26px] leading-tight font-extrabold tracking-[-0.02em]">
                {free ? 'It’s yours.' : manual ? 'Order placed.' : 'Thank you!'}
              </h1>
              <p className="text-ink-soft mt-2 max-w-[52ch] text-[15px] leading-[1.5]">
                {free
                  ? 'It’s in your account, ready to use.'
                  : manual
                    ? 'Send the payment, then add the transaction details below. We deliver as soon as we confirm it.'
                    : 'Your payment is in. The receipt is on its way to your inbox.'}
                {!signedIn && ' We also emailed you a link to your account.'}
              </p>
              {!manual && (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Button href={orderUrl}>Open your account</Button>
                  <Button href="/products" variant="secondary">
                    Back to the store
                  </Button>
                </div>
              )}
            </div>
            <div className="hidden w-28 md:block">
              <Spot name="mail" float />
            </div>
          </div>

          {manual && order && (
            <div className="mt-8 max-w-4xl">
              <ManualPaymentForm
                orderNumber={order}
                fallback={
                  <div className="flex flex-wrap items-center gap-3">
                    <Button href={orderUrl}>Send payment details</Button>
                    <Button href="/products" variant="secondary">
                      Back to the store
                    </Button>
                  </div>
                }
              />
            </div>
          )}

          <div className="border-ink/10 mt-10 grid max-w-3xl gap-8 border-t pt-8 md:grid-cols-2">
            {!signedIn && (
              <div>
                <h2 className="text-[20px] font-extrabold tracking-[-0.01em]">No email?</h2>
                <p className="text-ink-soft mt-1 mb-4 text-[15px]">
                  Enter your checkout email and we’ll send a sign-in code and link (check Spam too).
                </p>
                <AccessLinkForm />
              </div>
            )}
            <div>
              <h2 className="text-[20px] font-extrabold tracking-[-0.01em]">Need help?</h2>
              <p className="text-ink-soft mt-1 mb-4 text-[15px]">
                Open a ticket. We reply within a day.
              </p>
              <Button href={`${PORTAL_URL}/support/new`} variant="secondary">
                Open a ticket
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
