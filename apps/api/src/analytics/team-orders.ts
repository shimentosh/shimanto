import type { Prisma } from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';

/**
 * The store team's own emails (every admin user), lowercased. Orders and customer accounts under
 * these are the owner testing the store, so the dashboard and the reports leave them out.
 */
export async function teamEmails(prisma: PrismaService): Promise<string[]> {
  const users = await prisma.user.findMany({ select: { email: true } });
  return users.map((u) => u.email.trim().toLowerCase());
}

/** Orders not placed by the team. Customer emails are stored lowercased. */
export function notTeamOrder(emails: string[]): Prisma.OrderWhereInput {
  return emails.length ? { customer: { email: { notIn: emails } } } : {};
}

/** Customers who are not the team. */
export function notTeamCustomer(emails: string[]): Prisma.CustomerWhereInput {
  return emails.length ? { email: { notIn: emails } } : {};
}
