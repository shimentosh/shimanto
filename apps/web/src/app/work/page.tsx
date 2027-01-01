import { FeedBar, FeedButton, FeedIntro } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { VentureRow } from '@/components/page/venture-row';
import { ventures } from '@/content/catalog';
import { home } from '@/content/home';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Work',
  description: `Ventures and builds by Shimanto: ${new Intl.ListFormat('en', { type: 'conjunction' }).format(ventures.map((v) => v.name))}.`,
  path: '/work',
});

export default function WorkPage() {
  const { journey } = home.hero;
  const live = ventures.filter((v) => v.status === 'LIVE').length;
  const years = new Date().getFullYear() - journey.since;

  return (
    <FeedPage
      source="work-rail"
      bar={
        <FeedBar
          title="Work"
          subtitle={`${ventures.length} ventures · ${live} live · ${years}+ years building online`}
        />
      }
    >
      <FeedIntro>
        <p className="text-ink-soft">
          Companies, products and systems. Each one has a full case study: why it exists, how it
          works, what it taught me.
        </p>
      </FeedIntro>

      <ul>
        {ventures.map((venture, i) => (
          <li key={venture.slug}>
            <VentureRow venture={venture} index={i} />
          </li>
        ))}
      </ul>

      <p className="text-ink-soft border-ink/10 border-b px-4 py-4 text-[15px]">
        These are the ones that made it. I’ve built a lot more, and plenty of them failed.{' '}
        <span className="text-ink font-semibold">Still building.</span>
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">Got something to build?</span>
          <span className="text-ink-soft">Let’s make the next one together.</span>
        </p>
        <FeedButton href="/collaborate?intent=BUILD_SOMETHING">Start a project</FeedButton>
      </div>
    </FeedPage>
  );
}
