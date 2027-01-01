import {
  FeedBar,
  FeedButton,
  FeedEmpty,
  FeedHeading,
  FeedIntro,
  IconTile,
} from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema, FeedNotes, FeedStaticRow } from '@/components/page/feed-bits';
import { nowEntries, toneFor } from '@/content/catalog';
import { postsIn } from '@/lib/blog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Currently exploring',
  description: 'Topics, tools and questions Shimanto is digging into right now.',
  path: '/exploring',
});

export default function ExploringPage() {
  const current = nowEntries[0];
  return (
    <FeedPage
      source="exploring-rail"
      bar={<FeedBar title="Currently exploring" subtitle="Reading · Testing · Questioning" />}
    >
      <BreadcrumbSchema items={[{ label: 'Currently exploring', href: '/exploring' }]} />
      <FeedIntro>
        <p className="font-bold">Rabbit holes, on purpose.</p>
        <p className="text-ink-soft">
          The questions and tools I&apos;m digging into before they turn into products, playbooks or
          notes.
        </p>
      </FeedIntro>

      {current && (
        <section aria-labelledby="focus-title">
          <FeedHeading
            id="focus-title"
            action={
              <span className="text-ink-soft text-[14px] font-normal">As of {current.label}</span>
            }
          >
            Where my head is
          </FeedHeading>
          <ul aria-label="Current focus">
            {current.building.map((item, i) => (
              <li key={item}>
                <FeedStaticRow
                  lead={<IconTile icon="spark" tone={toneFor(i)} />}
                  title={item}
                  meta="Building now"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="border-ink/10 border-b">
        <FeedEmpty
          title="The exploration log opens soon."
          body="Short entries on what I'm reading, testing and questioning, with links to wherever each thread ends up."
        >
          <FeedButton href="/experiments" variant="outline">
            See the experiments
          </FeedButton>
        </FeedEmpty>
      </div>

      <FeedNotes posts={postsIn(['AI', 'Founder notes'])} title="What I've been thinking about" />
    </FeedPage>
  );
}
