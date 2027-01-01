import { FeedBar, FeedButton, FeedEmpty, FeedIntro } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema } from '@/components/page/feed-bits';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Featured',
  description: 'Media, press, podcasts and talks featuring Shimanto.',
  path: '/featured',
});

export default function FeaturedPage() {
  return (
    <FeedPage
      source="featured-rail"
      bar={<FeedBar title="Featured" subtitle="Press · Podcasts · Talks" />}
    >
      <BreadcrumbSchema items={[{ label: 'Featured', href: '/featured' }]} />
      <FeedIntro>
        <p className="font-bold">Press, podcasts &amp; talks.</p>
        <p className="text-ink-soft">
          Interviews, features and stages. Listed only when they have actually happened.
        </p>
      </FeedIntro>
      <FeedEmpty
        title="Nothing listed yet, by design."
        body="No logo walls of maybes. For interviews, podcasts or speaking, get in touch directly."
      >
        <FeedButton href="/collaborate?intent=SPEAKING">Invite me to speak</FeedButton>
      </FeedEmpty>
    </FeedPage>
  );
}
