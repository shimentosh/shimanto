import { type Accent, accentBg, cn } from '@shimanto/ui';
import type { CaseStudyReport, ReportBlock } from '@/content/case-study-report';
import { ReportFigure } from './report-figure';
import { ReportText, reportPlainText } from './report-text';

const borderTone: Record<Accent, string> = {
  build: 'border-build',
  create: 'border-create',
  signal: 'border-signal',
  idea: 'border-idea',
  spark: 'border-spark',
};

/**
 * Anchor id per chapter, shared by the chapter headings and the contents rail. Uses the chapter's
 * own id; a missing or repeated one gets a numbered fallback so every anchor resolves.
 */
export function chapterIds(report: CaseStudyReport): string[] {
  const seen = new Set<string>();
  return report.chapters.map((chapter, c) => {
    let id = chapter.id.trim() || `chapter-${c + 1}`;
    if (seen.has(id)) id = `${id}-${c + 1}`;
    seen.add(id);
    return id;
  });
}

function ReportBlockView({
  block,
  tone,
  lead,
  figureNumber,
}: {
  block: ReportBlock;
  tone: Accent;
  lead: boolean;
  figureNumber?: number;
}) {
  switch (block.type) {
    case 'h3':
      return (
        <h3 id={block.id} className="scroll-mt-32 pt-1 text-[18px] leading-snug font-bold">
          {block.text}
        </h3>
      );
    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag className="space-y-2">
          {block.items.map((item, n) => (
            <li key={n} className="relative pl-7">
              {block.ordered ? (
                <span
                  aria-hidden="true"
                  className="text-ink-soft absolute top-0 left-0 text-[15px] leading-[inherit] font-semibold tabular-nums"
                >
                  {n + 1}.
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-[0.7em] left-1.5 size-1.5 rounded-full',
                    accentBg[tone],
                  )}
                />
              )}
              <ReportText text={item} />
            </li>
          ))}
        </ListTag>
      );
    }
    case 'quote':
      return (
        <blockquote className={cn('border-l-4 py-1 pl-4', borderTone[tone])}>
          <p className="text-[19px] leading-snug font-semibold tracking-[-0.01em]">
            <ReportText text={block.text} />
          </p>
          {block.cite && <footer className="text-ink-soft mt-2 text-[14px]">— {block.cite}</footer>}
        </blockquote>
      );
    case 'callout':
      return (
        <aside
          className={cn(
            'bg-ink/[0.04] rounded-2xl border-l-4 px-4 py-3 text-[15px] leading-[1.5]',
            borderTone[block.tone ?? tone],
          )}
        >
          {block.title && <p className="font-bold">{block.title}</p>}
          <p className={cn('text-ink-soft', block.title && 'mt-0.5')}>
            <ReportText text={block.text} />
          </p>
        </aside>
      );
    case 'code':
      return (
        <pre className="bg-night text-cream overflow-x-auto rounded-2xl border border-white/10 p-4 font-mono text-[13px] leading-relaxed">
          <code data-lang={block.lang}>{block.code}</code>
        </pre>
      );
    case 'figure':
      return <ReportFigure figure={block} number={figureNumber} />;
    case 'table': {
      const columns = block.header.map(reportPlainText).filter(Boolean).join(', ');
      return (
        // Scrolls sideways when the columns don't fit (phones); focusable so keyboards can scroll it.
        <div
          role="region"
          aria-label={columns ? `Table: ${columns}` : 'Table'}
          tabIndex={0}
          className="border-ink/10 overflow-x-auto overscroll-x-contain rounded-2xl border"
        >
          <table className="w-full border-collapse text-left text-[14px] leading-snug">
            <thead>
              <tr className="bg-ink/[0.04]">
                {block.header.map((h, c) => (
                  <th
                    key={c}
                    scope="col"
                    className="text-ink-soft px-3 py-2 align-bottom text-[13px] font-semibold"
                  >
                    <ReportText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-ink/10 border-t">
                  {row.map((cell, c) => (
                    <td key={c} className="min-w-[12ch] px-3 py-2 align-top">
                      <ReportText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    default:
      return (
        <p className={cn(lead && 'text-[18px]')}>
          <ReportText text={block.text} />
        </p>
      );
  }
}

/**
 * The chapters in the feed's reading column: numbered chapter heads (h2), subsections (h3),
 * the blog's block styles, plus numbered figures, data tables and `[n]` citations that jump to the
 * source list.
 */
export function ReportBody({ report, tone }: { report: CaseStudyReport; tone: Accent }) {
  const ids = chapterIds(report);
  let figures = 0;
  return (
    <div className="space-y-5 text-[17px] leading-[1.65] break-words">
      {report.chapters.map((chapter, c) => {
        const id = ids[c] ?? chapter.id;
        const firstParagraph = c === 0 ? chapter.blocks.findIndex((b) => b.type === 'p') : -1;
        return (
          <section key={id} aria-labelledby={id} className="space-y-5">
            <h2
              id={id}
              className={cn(
                'scroll-mt-32 text-[22px] leading-tight font-extrabold tracking-[-0.01em]',
                c > 0 && 'pt-4',
              )}
            >
              <span aria-hidden="true" className="text-ink-soft mr-2 tabular-nums">
                {c + 1}.
              </span>
              {chapter.title}
            </h2>
            {chapter.blocks.map((block, i) => (
              <ReportBlockView
                key={i}
                block={block}
                tone={tone}
                lead={i === firstParagraph}
                figureNumber={block.type === 'figure' ? ++figures : undefined}
              />
            ))}
          </section>
        );
      })}
    </div>
  );
}
