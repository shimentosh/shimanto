import type { Block } from '@/content/catalog';

/** "Why it matters" → "why-it-matters", for heading anchors (kept unique by the caller). */
const anchor = (text: string) =>
  text
    .toLowerCase()
    .replace(/[*_`[\]()]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'section';

/**
 * Light markdown (as articles are written in the admin or by a bot) → the blocks the site's article
 * layout renders. Paragraphs, "## " and "### " headings, "- " and "1. " lists, "> " quotes and
 * ``` code. Inline marks (**bold**, *italic*, [links](…)) stay in the text for InlineText.
 * A leading "# " title is dropped: the page shows the title above the body.
 */
export function markdownBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  const ids = new Map<string, number>();
  const uniqueId = (text: string) => {
    const base = anchor(text);
    const n = ids.get(base) ?? 0;
    ids.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  };

  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    const trimmed = line.trim();
    if (!trimmed) {
      i++;
      continue;
    }
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || undefined;
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.trim().startsWith('```')) code.push(lines[i++]!);
      i++;
      blocks.push({ type: 'code', code: code.join('\n'), lang });
      continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(trimmed);
    if (heading) {
      const text = heading[2]!.trim();
      if (heading[1] === '#') {
        if (blocks.length > 0) blocks.push({ type: 'h2', text, id: uniqueId(text) });
      } else {
        blocks.push({ type: heading[1] === '##' ? 'h2' : 'h3', text, id: uniqueId(text) });
      }
      i++;
      continue;
    }
    if (/^>\s?/.test(trimmed)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i]!.trim())) {
        quote.push(lines[i++]!.trim().replace(/^>\s?/, ''));
      }
      const cite = /^[-—–]\s*(.+)$/.exec(quote.at(-1) ?? '');
      blocks.push({
        type: 'quote',
        text: (cite ? quote.slice(0, -1) : quote).join(' '),
        ...(cite ? { cite: cite[1] } : {}),
      });
      continue;
    }
    const bullet = /^[-*+]\s+/;
    const numbered = /^\d+[.)]\s+/;
    if (bullet.test(trimmed) || numbered.test(trimmed)) {
      const ordered = numbered.test(trimmed);
      const marker = ordered ? numbered : bullet;
      const items: string[] = [];
      while (i < lines.length) {
        const t = lines[i]!.trim();
        if (marker.test(t)) items.push(t.replace(marker, ''));
        else if (
          t &&
          !bullet.test(t) &&
          !numbered.test(t) &&
          items.length &&
          /^\s+/.test(lines[i]!)
        ) {
          items[items.length - 1] += ` ${t}`;
        } else break;
        i++;
      }
      blocks.push({ type: 'list', items, ...(ordered ? { ordered } : {}) });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length) {
      const t = lines[i]!.trim();
      if (!t || /^(#{1,3}\s|>|```|[-*+]\s|\d+[.)]\s)/.test(t)) break;
      para.push(t);
      i++;
    }
    blocks.push({ type: 'p', text: para.join(' ') });
  }
  return blocks;
}
