import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { randomToken, safeEqual, sha256 } from '../auth/crypto.js';
import { Prisma } from '../generated/prisma/client.js';
import type { Customer, CustomerTokenPurpose } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

/** How long each kind of emailed link works. */
export const TOKEN_TTL_MINUTES: Record<CustomerTokenPurpose, number> = {
  /** Sign-in / set-password link for accounts created at checkout or by an admin. */
  LOGIN_LINK: 7 * 24 * 60,
  /** The 6-digit code sent with it: short-lived, since six digits can be guessed. */
  LOGIN_CODE: 10,
  VERIFY_EMAIL: 48 * 60,
  RESET_PASSWORD: 60,
};

/** Wrong guesses a sign-in code survives; the next one ends it. */
export const LOGIN_CODE_ATTEMPTS = 5;

/** A code is stored hashed with its customer, so the same digits for two people never clash. */
const codeHash = (customerId: string, code: string) => sha256(`login-code:${customerId}:${code}`);

/**
 * Single-use emailed tokens. Only a SHA-256 of the token is stored; issuing a new token of the
 * same purpose invalidates the older ones, and consuming is atomic so a token works exactly once.
 */
@Injectable()
export class CustomerTokensService {
  constructor(private readonly prisma: PrismaService) {}

  async issue(
    customerId: string,
    purpose: CustomerTokenPurpose,
  ): Promise<{ id: string; token: string }> {
    const token = randomToken();
    const now = new Date();
    const [, created] = await this.prisma.$transaction([
      this.prisma.customerToken.updateMany({
        where: { customerId, purpose, usedAt: null },
        data: { usedAt: now },
      }),
      this.prisma.customerToken.create({
        data: {
          customerId,
          purpose,
          tokenHash: sha256(token),
          expiresAt: new Date(now.getTime() + TOKEN_TTL_MINUTES[purpose] * 60_000),
        },
      }),
    ]);
    return { id: created.id, token };
  }

  /**
   * A new 6-digit sign-in code for the customer; older codes stop working. Only its hash (salted
   * with the customer id) is stored.
   */
  async issueCode(customerId: string): Promise<string> {
    const now = new Date();
    await this.prisma.customerToken.updateMany({
      where: { customerId, purpose: 'LOGIN_CODE', usedAt: null },
      data: { usedAt: now },
    });
    for (let tries = 0; ; tries++) {
      const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
      try {
        await this.prisma.customerToken.create({
          data: {
            customerId,
            purpose: 'LOGIN_CODE',
            tokenHash: codeHash(customerId, code),
            expiresAt: new Date(now.getTime() + TOKEN_TTL_MINUTES.LOGIN_CODE * 60_000),
          },
        });
        return code;
      } catch (error) {
        // The same digits were issued to this customer before (the hash is unique): pick again.
        const clash =
          error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
        if (!clash || tries >= 5) throw error;
      }
    }
  }

  /**
   * True when `code` is the customer's current sign-in code, which is then used up. A wrong code
   * counts against it, and after LOGIN_CODE_ATTEMPTS wrong ones the code is dead.
   */
  async consumeCode(customerId: string, code: string): Promise<boolean> {
    const now = new Date();
    const current = await this.prisma.customerToken.findFirst({
      where: {
        customerId,
        purpose: 'LOGIN_CODE',
        usedAt: null,
        expiresAt: { gt: now },
        attempts: { lt: LOGIN_CODE_ATTEMPTS },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!current) return false;
    // Every try takes one of the code's attempts first (atomically), so parallel guesses can't
    // get past the limit between the read above and the check below.
    const { count } = await this.prisma.customerToken.updateMany({
      where: { id: current.id, usedAt: null, attempts: { lt: LOGIN_CODE_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });
    if (count === 0) return false;
    const right = safeEqual(current.tokenHash, codeHash(customerId, code));
    if (!right) {
      // Out of tries: retire it, so the next guess doesn't even find it.
      await this.prisma.customerToken.updateMany({
        where: { id: current.id, usedAt: null, attempts: { gte: LOGIN_CODE_ATTEMPTS } },
        data: { usedAt: now },
      });
      return false;
    }
    // Used up atomically, so the same code can't open two sessions.
    const used = await this.prisma.customerToken.updateMany({
      where: { id: current.id, usedAt: null },
      data: { usedAt: now },
    });
    return used.count === 1;
  }

  /** The token's customer, or null when it is unknown, used, expired or for another purpose. */
  async consume(token: string, purpose: CustomerTokenPurpose): Promise<Customer | null> {
    const tokenHash = sha256(token);
    const { count } = await this.prisma.customerToken.updateMany({
      where: { tokenHash, purpose, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (count === 0) return null;
    const row = await this.prisma.customerToken.findUnique({
      where: { tokenHash },
      include: { customer: true },
    });
    return row?.customer ?? null;
  }
}
