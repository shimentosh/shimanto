/**
 * Branded email layout, shared by every transactional template. Mirrors the website: warm cream
 * canvas, white card, near-black ink, a solid ink pill button and a green accent. Table-based and
 * inline-styled so it survives Gmail, Outlook and Apple Mail. Plain-text version generated alongside.
 */

export const BRAND = {
  canvas: '#F3EFE4',
  paper: '#FFFFFF',
  ink: '#2C2E2A',
  inkSoft: '#5B5E57',
  line: '#E6E0D3',
  build: '#8FD464',
  create: '#FF7059',
  spark: '#F4E311',
} as const;

/** Community platforms an invite link can be on, with the icon and colour its email card uses. */
const PLATFORMS = [
  {
    key: 'whatsapp',
    name: 'WhatsApp',
    hook: 'Ask anything, get help fast',
    color: '#25D366',
    hosts: ['chat.whatsapp.com', 'wa.me', 'whatsapp.com'],
  },
  {
    key: 'telegram',
    name: 'Telegram',
    hook: 'Updates and new drops first',
    color: '#26A5E4',
    hosts: ['t.me', 'telegram.me'],
  },
  {
    key: 'discord',
    name: 'Discord',
    hook: 'Share your work, meet builders',
    color: '#5865F2',
    hosts: ['discord.gg', 'discord.com'],
  },
] as const;

/** The platform an invite link is on, from its host; undefined for anything else. */
export function platformOf(url: string): (typeof PLATFORMS)[number] | undefined {
  let host: string;
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
  return PLATFORMS.find((p) => p.hosts.some((h) => host === h || host.endsWith(`.${h}`)));
}

export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

/** A boxed group of link buttons with a heading and an optional line of text. */
export interface LinkGroup {
  heading: string;
  text?: string;
  items: Array<{ label: string; url: string }>;
}

export interface EmailContent {
  /** The language of the email (`<html lang>`), e.g. 'bn' for Bangla. Defaults to 'en'. */
  lang?: string;
  /** Hidden preview line shown by inbox list views. */
  preview: string;
  /** Small label above the heading ("Order #1042"). */
  eyebrow?: string;
  heading: string;
  greeting?: string;
  /** Plain-text paragraphs (escaped); blank lines are not needed. */
  paragraphs: string[];
  /** A short list under the paragraphs, one dot per line ("what's new"). */
  bullets?: string[];
  /**
   * A picture that links somewhere, above the CTA: a video's thumbnail that opens the video.
   * Emails can't play video, so the picture carries the play button.
   */
  media?: { imageUrl: string; url: string; alt: string; caption?: string };
  cta?: { label: string; url: string };
  /**
   * A code shown large, above the CTA (e.g. a 6-digit sign-in code). `long` sets a longer value
   * (a license key) smaller, so it fits a phone and breaks rather than overflows.
   */
  code?: { label: string; value: string; long?: boolean };
  /** Key/value rows (order totals, account details…). */
  details?: Array<[string, string]>;
  /** Line items: name + amount. */
  items?: Array<{ name: string; amount: string }>;
  /**
   * A boxed group of links under the CTA, one button each (e.g. "Join the community" with a
   * WhatsApp group and a Discord server). Left out when it has no links.
   */
  links?: LinkGroup;
  /** The same kind of box, above `links`: how to get started (a setup guide per product). */
  guide?: LinkGroup;
  /** Smaller print under the CTA (link expiry, security notes). */
  note?: string;
  /** Tone of the accent bar at the top. */
  tone?: 'build' | 'create' | 'spark';
}

export interface LayoutContext {
  storeName: string;
  siteUrl: string;
  supportUrl: string;
}

export interface RenderedEmail {
  html: string;
  text: string;
}

export function renderEmail(content: EmailContent, ctx: LayoutContext): RenderedEmail {
  const accent = BRAND[content.tone ?? 'build'];
  const p = (text: string) =>
    `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${BRAND.ink}">${escapeHtml(text)}</p>`;

  const items = content.items?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 20px;border-top:1px solid ${BRAND.line}">${content.items
        .map(
          (item) =>
            `<tr><td style="padding:12px 0;border-bottom:1px solid ${BRAND.line};font-size:15px;color:${BRAND.ink}">${escapeHtml(item.name)}</td><td align="right" style="padding:12px 0;border-bottom:1px solid ${BRAND.line};font-size:15px;color:${BRAND.ink};white-space:nowrap">${escapeHtml(item.amount)}</td></tr>`,
        )
        .join('')}</table>`
    : '';

  const details = content.details?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;background:${BRAND.canvas};border-radius:12px">${content.details
        .map(
          ([k, v]) =>
            `<tr><td style="padding:8px 16px;font-size:14px;color:${BRAND.inkSoft}">${escapeHtml(k)}</td><td align="right" style="padding:8px 16px;font-size:14px;color:${BRAND.ink};font-weight:600">${escapeHtml(v)}</td></tr>`,
        )
        .join('')}</table>`
    : '';

  const bullets = content.bullets?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">${content.bullets
        .map(
          (b) =>
            `<tr><td width="22" style="padding:3px 0 9px;vertical-align:top"><div style="width:8px;height:8px;margin-top:8px;border-radius:999px;background:${accent}"></div></td><td style="padding:0 0 9px;font-size:16px;line-height:1.6;color:${BRAND.ink}">${escapeHtml(b)}</td></tr>`,
        )
        .join('')}</table>`
    : '';

  const media = content.media
    ? `<a href="${escapeHtml(content.media.url)}" style="display:block;margin:4px 0 ${content.media.caption ? '8px' : '24px'};text-decoration:none"><img src="${escapeHtml(content.media.imageUrl)}" width="496" alt="${escapeHtml(content.media.alt)}" style="display:block;width:100%;max-width:496px;height:auto;border:0;border-radius:14px"></a>${content.media.caption ? `<p style="margin:0 0 24px;font-size:13px;line-height:1.5;color:${BRAND.inkSoft}">${escapeHtml(content.media.caption)}</p>` : ''}`
    : '';

  const code = content.code
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 24px;background:${BRAND.canvas};border-radius:12px"><tr><td align="center" style="padding:20px 16px">
<p style="margin:0 0 8px;font-size:13px;color:${BRAND.inkSoft}">${escapeHtml(content.code.label)}</p>
<p style="margin:0;font-family:'SFMono-Regular',Menlo,Consolas,monospace;${content.code.long ? 'font-size:19px;line-height:1.4;letter-spacing:0.04em;word-break:break-all' : 'font-size:34px;line-height:1.1;letter-spacing:0.18em'};font-weight:700;color:${BRAND.ink}">${escapeHtml(content.code.value)}</p>
</td></tr></table>`
    : '';

  const cta = content.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="border-radius:999px;background:${BRAND.ink}"><a href="${escapeHtml(content.cta.url)}" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:600;color:${BRAND.canvas};text-decoration:none;border-radius:999px">${escapeHtml(content.cta.label)} &rarr;</a></td></tr></table>`
    : '';

  const group = (g?: LinkGroup) =>
    g?.items.length
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:${BRAND.canvas};border-radius:12px"><tr><td style="padding:20px 20px 8px">
<p style="margin:0 0 6px;font-size:16px;font-weight:600;color:${BRAND.ink}">${escapeHtml(g.heading)}</p>
${g.text ? `<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:${BRAND.inkSoft}">${escapeHtml(g.text)}</p>` : ''}
${g.items
  .map(
    (link) =>
      `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td style="border-radius:999px;background:${BRAND.paper};border:1px solid ${BRAND.ink}"><a href="${escapeHtml(link.url)}" style="display:inline-block;padding:10px 20px;font-size:14px;font-weight:600;color:${BRAND.ink};text-decoration:none;border-radius:999px">${escapeHtml(link.label)} &rarr;</a></td></tr></table>`,
  )
  .join('\n')}
</td></tr></table>`
      : '';
  const guide = group(content.guide);

  // The community box: a card per invite with the platform's logo, why to join and a Join pill.
  const asset = (file: string) => `${ctx.siteUrl.replace(/\/$/, '')}/brand/email/${file}`;
  const invite = (link: { label: string; url: string }) => {
    const p = platformOf(link.url);
    const color = p?.color ?? BRAND.ink;
    const icon = p
      ? `<td width="40" style="padding:0 12px 0 0;vertical-align:middle"><img src="${asset(`${p.key}.png`)}" width="40" height="40" alt="${p.name}" style="display:block;border:0;border-radius:10px"></td>`
      : '';
    return `<a href="${escapeHtml(link.url)}" style="display:block;text-decoration:none;color:${BRAND.ink}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 10px;background:${BRAND.paper};border:1px solid ${BRAND.line};border-radius:14px"><tr><td style="padding:12px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${icon}<td style="vertical-align:middle"><p style="margin:0;font-size:15px;font-weight:600;color:${BRAND.ink}">${escapeHtml(p?.name ?? link.label)}</p><p style="margin:2px 0 0;font-size:13px;color:${BRAND.inkSoft}">${escapeHtml(p?.hook ?? link.label)}</p></td><td align="right" style="vertical-align:middle;white-space:nowrap"><span style="display:inline-block;padding:8px 16px;border-radius:999px;background:${color};color:#FFFFFF;font-size:14px;font-weight:600">Join &rarr;</span></td></tr></table></td></tr></table></a>`;
  };
  const links = content.links?.items.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:${BRAND.canvas};border-radius:12px"><tr><td style="padding:20px 20px 10px">
<p style="margin:0 0 6px;font-size:16px;font-weight:600;color:${BRAND.ink}">${escapeHtml(content.links.heading)}</p>
${content.links.text ? `<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:${BRAND.inkSoft}">${escapeHtml(content.links.text)}</p>` : ''}
${content.links.items.map(invite).join('\n')}
</td></tr></table>`
    : '';

  const html = `<!doctype html>
<html lang="${escapeHtml(content.lang ?? 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(content.heading)}</title></head>
<body style="margin:0;padding:0;background:${BRAND.canvas};font-family:'Inter Tight',system-ui,-apple-system,'Segoe UI',Roboto,'Hind Siliguri','Noto Sans Bengali',sans-serif;color:${BRAND.ink}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(content.preview)}&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.canvas}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 4px 16px"><a href="${escapeHtml(ctx.siteUrl)}" style="text-decoration:none"><img src="${asset('shimanto-logo.png')}" width="158" height="32" alt="${escapeHtml(ctx.storeName)}" style="display:block;border:0;height:32px;width:auto;max-width:158px;font-size:18px;font-weight:600;color:${BRAND.ink}"></a></td></tr>
<tr><td style="background:${BRAND.paper};border-radius:20px;overflow:hidden">
<div style="height:6px;background:${accent}"></div>
<div style="padding:32px">
${content.eyebrow ? `<p style="margin:0 0 8px;font-size:13px;color:${BRAND.inkSoft}">${escapeHtml(content.eyebrow)}</p>` : ''}
<h1 style="margin:0 0 20px;font-size:26px;line-height:1.2;font-weight:600;letter-spacing:-0.03em;color:${BRAND.ink}">${escapeHtml(content.heading)}</h1>
${content.greeting ? p(content.greeting) : ''}
${content.paragraphs.map(p).join('\n')}
${bullets}${items}${details}${code}${media}${cta}${guide}${links}
${content.note ? `<p style="margin:0;font-size:13px;line-height:1.6;color:${BRAND.inkSoft}">${escapeHtml(content.note)}</p>` : ''}
</div></td></tr>
<tr><td style="padding:20px 4px 0;font-size:12px;line-height:1.6;color:${BRAND.inkSoft}">
Questions? <a href="${escapeHtml(ctx.supportUrl)}" style="color:${BRAND.ink}">Contact support</a> · <a href="${escapeHtml(ctx.siteUrl)}" style="color:${BRAND.ink}">${escapeHtml(ctx.siteUrl.replace(/^https?:\/\//, ''))}</a><br>
You're receiving this email because of activity on your ${escapeHtml(ctx.storeName)} account.
</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    content.eyebrow,
    content.heading,
    '',
    content.greeting,
    ...content.paragraphs,
    ...(content.bullets?.map((b) => `- ${b}`) ?? []),
    ...(content.items?.map((i) => `- ${i.name}: ${i.amount}`) ?? []),
    ...(content.details?.map(([k, v]) => `${k}: ${v}`) ?? []),
    content.code ? `\n${content.code.label}: ${content.code.value}` : undefined,
    content.media
      ? `\n${content.media.caption ?? content.media.alt}: ${content.media.url}`
      : undefined,
    content.cta ? `\n${content.cta.label}: ${content.cta.url}` : undefined,
    ...[content.guide, content.links].flatMap((g) =>
      g?.items.length
        ? [`\n${g.heading}`, g.text, ...g.items.map((link) => `- ${link.label}: ${link.url}`)]
        : [],
    ),
    content.note ? `\n${content.note}` : undefined,
    '',
    `— ${ctx.storeName} · ${ctx.siteUrl}`,
    `Support: ${ctx.supportUrl}`,
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  return { html, text };
}
