import { Inject, Injectable } from '@nestjs/common';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';

/**
 * A license key as the license server (Vibemonk's partner API, docs/partners.md in that repo)
 * answers it. Filed there under our `ref`, owned by our partner company; the buyer has no
 * account there.
 */
export interface PartnerLicense {
  ref: string;
  id: string;
  /** The formatted key, e.g. CLOS-XXXX-XXXX-XXXX-XXXX. */
  key: string;
  keyLast4: string;
  status: 'active' | 'revoked';
  product: { slug: string; name: string };
  /** Null = updates for life. */
  updatesUntil: string | null;
  createdAt: string;
  revokedAt: string | null;
  revokedReason: string | null;
  activation: {
    domain: string | null;
    activatedAt: string;
    lastCheckAt: string | null;
    version: string | null;
  } | null;
  domainChanges: { used: number; allowed: number };
  install: { command: string } | null;
}

/** The installer kit a key may have, as the license server hands it out: a link that lives 30 minutes. */
export interface PartnerInstaller {
  version: string;
  /** e.g. clientos-kit-1.4.0.tar.gz */
  filename: string;
  sha256: string;
  size: number;
  url: string;
}

export interface IssueLicense {
  /** The license server's product slug, e.g. "clientos". */
  product: string;
  buyer: { email: string; name?: string | null };
  /** Null = updates for life; absent = the product's own. */
  updateMonths?: number | null;
  note?: string | null;
}

/** A license server failure with a message safe to store and show to admins (never the key). */
export class LicenseServerError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

/**
 * The license server port: issues, reads, frees and revokes keys by our own reference. Every call
 * runs server-side and the partner key never leaves this class. Tests swap in a fake.
 */
export abstract class LicenseServer {
  /** False when no partner key is set: license deliveries fail with a note until it is. */
  abstract readonly configured: boolean;
  /** Idempotent: the same ref answers the key it already made. */
  abstract issue(ref: string, input: IssueLicense): Promise<PartnerLicense>;
  /** Null when the server has no key under this ref. */
  abstract get(ref: string): Promise<PartnerLicense | null>;
  /** Frees the key from the domain it is active on, so it can be activated somewhere else. */
  abstract release(ref: string): Promise<PartnerLicense>;
  abstract revoke(ref: string, reason: string): Promise<PartnerLicense>;
  abstract reinstate(ref: string): Promise<PartnerLicense>;
  /** The installer kit the key may have (newest release its updates include), as a short link. */
  abstract installer(ref: string): Promise<PartnerInstaller>;
}

const TIMEOUT_MS = 10_000;
/** The license server's 404 for a reference it has no key under (any other 404 is our key refused). */
const NO_LICENSE = 'No license with that reference.';

type Answer<T = PartnerLicense> = { status: number; license: T | null; message: string | null };

@Injectable()
export class HttpLicenseServer extends LicenseServer {
  readonly configured: boolean;
  private readonly base: string;
  private readonly key: string | undefined;

  constructor(@Inject(ENV) env: Env) {
    super();
    this.key = env.VIBEMONK_PARTNER_KEY;
    this.base = env.VIBEMONK_PARTNER_URL.replace(/\/+$/, '');
    this.configured = Boolean(this.key);
  }

  private async call<T = PartnerLicense>(
    method: 'GET' | 'PUT' | 'POST',
    path: string,
    body?: unknown,
  ): Promise<Answer<T>> {
    if (!this.key) {
      throw new LicenseServerError(
        'License delivery is not configured on the server (no VIBEMONK_PARTNER_KEY)',
      );
    }
    let res: Response;
    try {
      res = await fetch(`${this.base}${path}`, {
        method,
        headers: {
          authorization: `Bearer ${this.key}`,
          accept: 'application/json',
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw new LicenseServerError(
        `The license server could not be reached: ${(error as Error).message}`,
      );
    }
    let data: unknown = null;
    try {
      const text = await res.text();
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (res.ok) return { status: res.status, license: data as T, message: null };
    // Problem details: `detail` is the sentence (`message` repeats it for older callers).
    const problem = (data && typeof data === 'object' ? data : {}) as {
      detail?: unknown;
      message?: unknown;
    };
    const sentence = typeof problem.detail === 'string' ? problem.detail : problem.message;
    const message = typeof sentence === 'string' && sentence ? sentence.slice(0, 300) : null;
    return { status: res.status, license: null, message };
  }

  /** Any 404 but "no license" is the server refusing our key (every key refusal looks the same). */
  private failure(answer: Answer<unknown>): LicenseServerError {
    return new LicenseServerError(
      answer.status === 404 && answer.message !== NO_LICENSE
        ? 'The license server refused the partner key (revoked, or the wrong server)'
        : `The license server answered ${answer.status}${answer.message ? `: ${answer.message}` : ''}`,
      answer.status,
    );
  }

  private async must<T = PartnerLicense>(
    method: 'GET' | 'PUT' | 'POST',
    path: string,
    body?: unknown,
  ): Promise<T> {
    const answer = await this.call<T>(method, path, body);
    if (answer.license) return answer.license;
    throw this.failure(answer);
  }

  private path(ref: string, action = '') {
    return `/licenses/${encodeURIComponent(ref)}${action}`;
  }

  issue(ref: string, input: IssueLicense) {
    return this.must('PUT', this.path(ref), input);
  }

  async get(ref: string) {
    const answer = await this.call('GET', this.path(ref));
    if (answer.license) return answer.license;
    if (answer.status === 404 && answer.message === NO_LICENSE) return null;
    throw this.failure(answer);
  }

  release(ref: string) {
    return this.must('POST', this.path(ref, '/release'));
  }

  revoke(ref: string, reason: string) {
    return this.must('POST', this.path(ref, '/revoke'), { reason });
  }

  reinstate(ref: string) {
    return this.must('POST', this.path(ref, '/reinstate'));
  }

  installer(ref: string) {
    return this.must<PartnerInstaller>('POST', this.path(ref, '/installer'));
  }
}
