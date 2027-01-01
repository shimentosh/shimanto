import type { Accent } from '@shimanto/ui';
import type { ReactNode } from 'react';
import { ReadingProgress } from '@/components/blog/reading-progress';
import { FeedBar, FeedButton, FeedPicture, FeedRow, IconTile } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import {
  ArticleByline,
  ArticleContents,
  ArticleShare,
  ArticleTags,
  AuthorCard,
  BreadcrumbJsonLd,
  formatDate,
} from '@/components/page/article';
import type { Crumb } from '@/components/page/breadcrumbs';
import type { CaseStudyReport } from '@/content/case-study-report';
import { reportReadingMinutes, reportWorld } from '@/lib/case-studies';
import { ReportBody, chapterIds } from './report-body';
import { ReportFigure } from './report-figure';

/** formatDate, but a missing or malformed date (a draft mid-edit) prints as-is instead of throwing. */
function displayDate(iso: string): string {
  return Number.isNaN(Date.parse(iso)) ? iso : formatDate(iso);
}

/** The key numbers, two to a row: the number, then what it counts. */
function KeyMetrics({ report }: { report: CaseStudyReport }) {
  if (report.metrics.length === 0) return null;
  return (
    <section aria-label="Key numbers" className="border-ink/10 border-b px-4 py-4">
      <dl className="grid grid-cols-2 gap-2">
        {report.metrics.map((m, i) => (
          <div
            key={i}
            className="border-ink/10 flex min-w-0 flex-col rounded-2xl border px-3 py-2.5"
          >
            {/* The label is the term and the number its value; the number shows first. */}
            <dt className="text-ink-soft mt-0.5 text-[13px] leading-snug wrap-break-word">
              {m.label}
              {m.period && <span className="block text-[12px]">{m.period}</span>}
            </dt>
            <dd className="order-first text-[20px] leading-tight font-extrabold tracking-[-0.01em] wrap-break-word">
              {m.value}
              {m.sources.map((n) => (
                <sup key={n} className="ml-0.5 text-[11px] font-normal">
                  <a
                    href={`#source-${n}`}
                    aria-label={`Source ${n}`}
                    className="text-ink-soft hover:text-ink"
                  >
                    [{n}]
                  </a>
                </sup>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function hasSources(report: CaseStudyReport): boolean {
  return report.sources.length > 0 || report.method.trim() !== '';
}

function Sources({ report }: { report: CaseStudyReport }) {
  if (!hasSources(report)) return null;
  return (
    <section aria-labelledby="sources-title" className="border-ink/10 border-t px-4 pt-5 pb-6">
      <h2
        id="sources-title"
        className="scroll-mt-32 text-[20px] leading-tight font-extrabold tracking-[-0.01em]"
      >
        Sources
      </h2>
      {report.method && (
        <p className="text-ink-soft mt-2 text-[15px] leading-[1.5]">{report.method}</p>
      )}
      {report.sources.length > 0 && (
        <ol className="mt-3 space-y-1 text-[14px] leading-snug">
          {report.sources.map((s) => (
            <li
              key={s.n}
              id={`source-${s.n}`}
              className="target:bg-ink/[0.05] -mx-2 flex scroll-mt-32 gap-3 rounded-lg px-2 py-1.5"
            >
              <span className="text-ink-soft w-6 shrink-0 tabular-nums">{s.n}.</span>
              {/* Titles can be bare URLs: break anywhere rather than widen the page on phones. */}
              <span className="min-w-0 wrap-anywhere">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="decoration-build underline decoration-2 underline-offset-2"
                >
                  {s.title}
                </a>
                <span className="text-ink-soft">
                  {s.publisher && <> · {s.publisher}</>}
                  {s.published && <> · published {displayDate(s.published)}</>}
                  {s.accessed && <> · accessed {displayDate(s.accessed)}</>}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export interface CaseStudyLayoutProps {
  report: CaseStudyReport;
  crumbs: Crumb[];
  tone: Accent;
  /** Absolute URL for the share links. */
  url: string;
  /** Label after the kind, e.g. "Draft". */
  kicker?: string;
  related?: ReactNode;
}

/**
 * A long-form case study in the feed column, like a blog post: the author, headline, date and
 * reading time, the subject, cover and key numbers, the chapters, then the numbered sources every
 * claim links to, tags, share and the author row.
 */
export function CaseStudyLayout({
  report,
  crumbs,
  tone,
  url,
  kicker,
  related,
}: CaseStudyLayoutProps) {
  const ids = chapterIds(report);
  const headings = [
    ...report.chapters.map((c, i) => ({ id: ids[i] ?? c.id, text: c.title })),
    ...(hasSources(report) ? [{ id: 'sources-title', text: 'Sources' }] : []),
  ];
  const sourceCount = report.sources.length;
  const label = [`Case study · ${report.kindLabel}`, kicker].filter(Boolean).join(' · ');
  return (
    <FeedPage
      source="case-studies-rail"
      bar={<FeedBar as="p" back="/case-studies" title="Case studies" subtitle={label} />}
    >
      <BreadcrumbJsonLd crumbs={crumbs} />
      <ReadingProgress targetId="report-body" tone={tone} />
      <article>
        <header className="px-4 pt-3">
          <ArticleByline tone={tone} label={label} />
          <h1 className="mt-3 text-[26px] leading-[1.2] font-extrabold tracking-[-0.02em] text-balance">
            {report.title}
          </h1>
          <p className="text-ink-soft mt-2 text-[17px] leading-[1.5]">{report.summary}</p>
          {report.subject.name && (
            <p className="text-ink-soft mt-2 text-[15px]">
              Subject:{' '}
              {report.subject.url ? (
                <a
                  href={report.subject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="decoration-build text-ink font-medium underline decoration-2 underline-offset-2"
                >
                  {report.subject.name}
                </a>
              ) : (
                <span className="text-ink font-medium">{report.subject.name}</span>
              )}
            </p>
          )}
          {report.cover && (
            <ReportFigure
              figure={{
                type: 'figure',
                ...report.cover,
                caption: '',
                credit: '',
                kind: 'featured',
              }}
              sizes="(min-width: 640px) 608px, 100vw"
              cover
            />
          )}
          <p className="text-ink-soft mt-3 flex flex-wrap gap-x-1.5 pb-3 text-[14px]">
            <time dateTime={report.publishedAt}>{displayDate(report.publishedAt)}</time>
            <span aria-hidden="true">·</span>
            <span>{reportReadingMinutes(report)} min read</span>
            {sourceCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {sourceCount} {sourceCount === 1 ? 'source' : 'sources'}
                </span>
              </>
            )}
            {report.updatedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Updated <time dateTime={report.updatedAt}>{displayDate(report.updatedAt)}</time>
                </span>
              </>
            )}
          </p>
        </header>

        <div className="border-ink/10 border-t">
          <KeyMetrics report={report} />
        </div>
        <ArticleContents headings={headings} />

        <div id="report-body">
          <div className="px-4 pt-4 pb-6">
            <ReportBody report={report} tone={tone} />
          </div>
          <Sources report={report} />
        </div>

        <ArticleTags tags={report.tags} />
        <ArticleShare href={`/case-studies/${report.slug}`} url={url} title={report.title} />
        <AuthorCard tone={tone} />
      </article>

      {related}

      <div className="px-4 py-6">
        <FeedButton href="/case-studies" variant="outline">
          ← All case studies
        </FeedButton>
      </div>
    </FeedPage>
  );
}

/** Index row: kind, subject, date, title and summary, like a post. */
export function CaseStudyListItem({
  report,
  headingLevel,
}: {
  report: CaseStudyReport;
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <FeedRow
      href={`/case-studies/${report.slug}`}
      headingLevel={headingLevel}
      lead={<IconTile icon="search" tone={reportWorld(report)} />}
      title={report.title}
      meta={[
        report.kindLabel,
        report.subject.name,
        displayDate(report.publishedAt),
        `${reportReadingMinutes(report)} min read`,
      ]
        .filter(Boolean)
        .join(' · ')}
      text={report.summary}
    >
      {report.cover && (
        <FeedPicture
          src={report.cover.src}
          alt={report.cover.alt}
          remote={/^(https?:)?\/\//.test(report.cover.src)}
        />
      )}
    </FeedRow>
  );
}
