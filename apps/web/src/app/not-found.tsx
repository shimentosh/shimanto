import { FeedBar, FeedButton } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';

export default function NotFound() {
  return (
    <FeedPage rail={false} bar={<FeedBar as="p" title="Page not found" subtitle="Error 404" />}>
      <div className="px-4 py-14 text-center">
        <h1 className="text-[24px] leading-tight font-extrabold tracking-[-0.02em]">
          This page wasn&apos;t built yet.
        </h1>
        <p className="text-ink-soft mx-auto mt-1 max-w-sm text-[15px]">
          The link might be old, or the page moved. Everything else is still here.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <FeedButton href="/">Back to home</FeedButton>
          <FeedButton href="/search" variant="outline">
            Search the site
          </FeedButton>
        </div>
      </div>
    </FeedPage>
  );
}
