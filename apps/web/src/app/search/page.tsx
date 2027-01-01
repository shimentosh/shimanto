import { FeedBar } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema } from '@/components/page/feed-bits';
import { SearchBox } from '@/components/page/search-box';
import { pageMetadata } from '@/lib/seo';
import { buildSearchIndex } from '@/lib/search-index';

export const metadata = {
  ...pageMetadata({
    title: 'Search',
    description: 'Search ventures, products, notes, playbooks and experiments on shimanto.xyz.',
    path: '/search',
  }),
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

const kbd = 'border-ink/15 rounded-md border px-1.5 py-0.5 font-mono text-[12px]';

export default async function SearchPage({ searchParams }: Props) {
  const q = (await searchParams).q;
  return (
    <FeedPage
      source="search-rail"
      bar={<FeedBar title="Search" subtitle="Ventures, products, notes, skills" />}
    >
      <BreadcrumbSchema items={[{ label: 'Search', href: '/search' }]} />
      <div className="px-4 py-3">
        <SearchBox docs={await buildSearchIndex()} initialQuery={Array.isArray(q) ? q[0] : q} />
        <p className="text-ink-soft mt-4 text-[13px]">
          Tip: press <kbd className={kbd}>Ctrl</kbd> + <kbd className={kbd}>K</kbd> anywhere to jump
          straight to a page.
        </p>
      </div>
    </FeedPage>
  );
}
