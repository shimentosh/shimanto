import { FeedChips, FeedRow } from '@/components/feed/feed';
import { type Venture, toneFor, ventureStatusLabel } from '@/content/catalog';
import { VentureLogo } from './venture-card';

/** One venture in a list, laid out like a post: logo, name, status and years, the one-liner. */
export function VentureRow({ venture, index }: { venture: Venture; index: number }) {
  const highlights = venture.caseStudy?.highlights.slice(0, 3) ?? [];
  return (
    <FeedRow
      href={`/work/${venture.slug}`}
      headingLevel="h2"
      lead={
        <VentureLogo venture={venture} tone={toneFor(index)} size={40} className="rounded-full" />
      }
      title={venture.name}
      meta={[venture.category, venture.role, venture.years].filter(Boolean).join(' · ')}
      aside={
        <span className="text-ink-soft text-[13px] font-medium">
          {ventureStatusLabel[venture.status]}
        </span>
      }
      text={venture.oneLiner}
    >
      {highlights.length > 0 && <FeedChips items={highlights.map((h) => h.title)} />}
    </FeedRow>
  );
}
