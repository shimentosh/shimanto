import { FeedBar, FeedButton, FeedIntro } from '@/components/feed/feed';
import { FeedFilter } from '@/components/feed/feed-filter';
import { FeedPage } from '@/components/feed/feed-page';
import { JsonLd } from '@/components/page/json-ld';
import { ToolRow } from '@/components/page/tool-row';
import { tools } from '@/content/tools';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Tools',
  description:
    'Tools Shimanto built and shares: Chrome extensions, apps and scripts anyone can use, free.',
  path: '/tools',
});

/** Newest first, by the day each tool was first pushed. */
const sorted = [...tools].sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));

export default function ToolsPage() {
  const free = tools.filter((t) => !t.price).length;
  return (
    <FeedPage
      source="tools-rail"
      bar={<FeedBar title="Tools" subtitle={`${tools.length} tools · ${free} free to use`} />}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: sorted.map((t, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/tools/${t.slug}`),
            name: t.name,
          })),
        }}
      />
      <FeedIntro>
        <p className="text-ink-soft">
          Extensions, apps, scripts and open-source code I made for my own work, shared so you can
          use them too.
        </p>
      </FeedIntro>

      <FeedFilter
        label="Kinds of tools"
        items={sorted.map((tool) => ({
          key: tool.slug,
          group: tool.kind,
          node: <ToolRow tool={tool} headingLevel="h2" />,
        }))}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">Missing something?</span>
          <span className="text-ink-soft">Tell me the tool you wish existed.</span>
        </p>
        <FeedButton href="/collaborate?intent=OTHER" variant="outline">
          Suggest a tool
        </FeedButton>
      </div>
    </FeedPage>
  );
}
