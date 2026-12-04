import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

/** An API error, with the server's message (and field errors) kept for the model to read. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields?: unknown,
  ) {
    super(message);
  }
}

export interface ClientOptions {
  /** e.g. https://api.shimanto.xyz or http://localhost:4000 */
  apiUrl: string;
  /** An admin API key (sxk_…), made in Admin → Settings → API keys. */
  apiKey: string;
  fetch?: typeof fetch;
  /** Extra headers on every request, e.g. the bot's IP when the API calls itself. */
  headers?: Record<string, string>;
  /**
   * Whether uploads may read files from this machine's disk. True for the local (stdio) server;
   * false when hosted, where only https URLs are fetched, so a bot can't read the server's files.
   */
  allowLocalFiles?: boolean;
}

type Query = Record<string, string | number | boolean | undefined | null>;

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.zip': 'application/zip',
  '.pdf': 'application/pdf',
  '.json': 'application/json',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
};

/** Thin client for the admin API (`/v1/admin/*`), signed with an API key. */
export class AdminClient {
  private readonly base: string;
  private readonly fetch: typeof fetch;

  constructor(private readonly options: ClientOptions) {
    this.base = `${options.apiUrl.replace(/\/+$/, '')}/v1`;
    this.fetch = options.fetch ?? globalThis.fetch;
  }

  get<T = unknown>(path: string, query?: Query) {
    return this.request<T>('GET', path, { query });
  }
  post<T = unknown>(path: string, body?: unknown) {
    return this.request<T>('POST', path, { body });
  }
  patch<T = unknown>(path: string, body: unknown) {
    return this.request<T>('PATCH', path, { body });
  }
  delete<T = unknown>(path: string) {
    return this.request<T>('DELETE', path);
  }

  /** Multipart upload. `source` is a local file path or an http(s) URL. */
  async upload<T = unknown>(path: string, source: string, fields: Record<string, string> = {}) {
    const form = new FormData();
    form.set('file', await loadFile(source, this.fetch, this.options.allowLocalFiles ?? true));
    for (const [k, v] of Object.entries(fields)) form.set(k, v);
    return this.request<T>('POST', path, { form });
  }

  /** Fetches a file (e.g. a signed proof link) for the model to look at. Up to 5 MB. */
  async download(url: string): Promise<{ base64: string } | null> {
    const res = await this.fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) return null;
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength > 5 * 1024 * 1024) return null;
    return { base64: Buffer.from(bytes).toString('base64') };
  }

  /** Multipart without a file (e.g. a ticket reply, whose endpoint also takes an attachment). */
  postForm<T = unknown>(path: string, fields: Record<string, string>) {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.set(k, v);
    return this.request<T>('POST', path, { form });
  }

  private async request<T>(
    method: string,
    path: string,
    opts: { query?: Query; body?: unknown; form?: FormData } = {},
  ): Promise<T> {
    const url = new URL(`${this.base}${path}`);
    for (const [k, v] of Object.entries(opts.query ?? {})) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    }
    const headers: Record<string, string> = {
      ...this.options.headers,
      Authorization: `Bearer ${this.options.apiKey}`,
      Accept: 'application/json',
    };
    let body: BodyInit | undefined;
    if (opts.form) body = opts.form;
    else if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(opts.body);
    }

    let res: Response;
    try {
      res = await this.fetch(url, { method, headers, body, signal: AbortSignal.timeout(60_000) });
    } catch (err) {
      throw new ApiError(0, `Can't reach the API at ${this.options.apiUrl}: ${String(err)}`);
    }
    if (res.status === 204) return undefined as T;
    const text = await res.text();
    const data: unknown = text ? safeJson(text) : undefined;
    if (!res.ok) {
      const d = (data ?? {}) as { message?: unknown; errors?: unknown; issues?: unknown };
      const message = Array.isArray(d.message)
        ? d.message.join('; ')
        : typeof d.message === 'string'
          ? d.message
          : text.slice(0, 300) || res.statusText;
      throw new ApiError(res.status, explain(res.status, message), d.errors ?? d.issues);
    }
    return data as T;
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function explain(status: number, message: string): string {
  if (status === 401) return `${message}. The API key is wrong, revoked or expired.`;
  if (status === 403) return `${message}.`;
  return message;
}

async function loadFile(source: string, fetcher: typeof fetch, local: boolean): Promise<File> {
  if (!local && !/^https:\/\//i.test(source)) {
    throw new ApiError(
      0,
      'Give a public https URL to the file. This server can’t read local paths.',
    );
  }
  if (/^https?:\/\//i.test(source)) {
    const res = await fetcher(source, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) throw new ApiError(0, `Couldn't download ${source} (${res.status})`);
    const type = res.headers.get('content-type')?.split(';')[0] ?? 'application/octet-stream';
    const name = basename(new URL(source).pathname) || 'download';
    return new File([await res.arrayBuffer()], name, { type });
  }
  const path = source.startsWith('~/') ? `${process.env.HOME}${source.slice(1)}` : source;
  let bytes: Buffer;
  try {
    bytes = await readFile(path);
  } catch {
    throw new ApiError(0, `Can't read the file ${path}. Give an absolute path.`);
  }
  const type = MIME[extname(path).toLowerCase()] ?? 'application/octet-stream';
  return new File([new Uint8Array(bytes)], basename(path), { type });
}
