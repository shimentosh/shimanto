import { Section } from '@/components/page/section';
import type { ContentOsCopy, ContentOsLocale } from '@/content/content-os';
import { type ReviewLabels, ReviewGrid, ReviewSummary } from '@/components/store/review-list';
import { getProductReviews } from '@/lib/reviews';
import { Headline } from './parts';

/**
 * Reviews of this market's Content OS product: verified buyers' from the portal, and real reviews
 * given elsewhere that an admin added (shown "via Facebook"). Renders nothing while there are
 * none, so the sales page never shows an empty block.
 */
export async function ContentOsReviews({
  slug,
  copy,
  lang,
}: {
  slug: string;
  copy: ContentOsCopy['reviews'];
  lang: ContentOsLocale;
}) {
  const data = await getProductReviews(slug);
  if (data.count === 0) return null;
  const labels: ReviewLabels = {
    verified: copy.verified,
    via: copy.via,
    basedOn: copy.basedOn,
    basedOnOne: copy.basedOnOne,
    locale: lang === 'bn' ? 'bn-BD' : 'en',
  };

  return (
    <Section divided labelledBy="cos-reviews" id="reviews" className="scroll-mt-8">
      <Headline
        compact
        id="cos-reviews"
        eyebrow={copy.eyebrow}
        icon="heart"
        tone="idea"
        title={copy.title}
        rest={copy.rest}
      />
      <div className="mt-8 grid gap-6 md:mt-12 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <ReviewSummary data={data} labels={labels} className="lg:sticky lg:top-24" />
        <ReviewGrid
          reviews={data.reviews.slice(0, 6)}
          labels={labels}
          className="md:columns-2 xl:columns-2"
        />
      </div>
    </Section>
  );
}
