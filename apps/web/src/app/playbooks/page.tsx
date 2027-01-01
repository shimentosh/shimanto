import { FeedBar, FeedButton, FeedEmpty, FeedIntro } from '@/components/feed/feed';
import { FeedFilter } from '@/components/feed/feed-filter';
import { FeedPage } from '@/components/feed/feed-page';
import { JsonLd } from '@/components/page/json-ld';
import { PlaybookRow } from '@/components/playbook/playbook-row';
import { sortedPlaybooks } from '@/lib/playbooks';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Playbooks',
  description:
    'Frameworks, systems, workflows and SOPs from Shimanto, with steps, checklists and templates you can download.',
  path: '/playbooks',
});

export default function PlaybooksPage() {
  const all = sortedPlaybooks();
  const templates = all.reduce((n, p) => n + p.templates.length, 0);

  return (
    <FeedPage
      source="playbooks-rail"
      bar={
        <FeedBar
          title="Playbooks"
          subtitle={`${all.length} playbooks · ${templates} templates to download`}
        />
      }
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: all.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/playbooks/${p.slug}`),
            name: p.title,
          })),
        }}
      />
      <FeedIntro>
        <p className="text-ink-soft">
          Frameworks, workflows and SOPs pulled out of real businesses, with steps, a checklist and
          templates you can use the same day.
        </p>
      </FeedIntro>

      {all.length > 0 ? (
        <FeedFilter
          label="Kinds of playbook"
          items={all.map((p) => ({
            key: p.slug,
            group: p.category,
            node: <PlaybookRow playbook={p} />,
          }))}
        />
      ) : (
        <FeedEmpty
          title="The first playbooks are being documented."
          body="Each one ships with steps, a checklist and a template you can download."
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">Want it done for you?</span>
          <span className="text-ink-soft">I can set the system up inside your business.</span>
        </p>
        <FeedButton href="/collaborate">Build it with me</FeedButton>
      </div>
    </FeedPage>
  );
}
