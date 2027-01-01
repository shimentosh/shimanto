import { CaseStudyListItem } from '@/components/case-study/report-layout';
import { FeedBar, FeedButton, FeedEmpty, FeedIntro } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbJsonLd } from '@/components/page/article';
import { caseStudyReports } from '@/content/case-study-report';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Case studies',
  description:
    'Long-form case studies on how companies grow, rank and build, from cited public sources, by Shimanto.',
  path: '/case-studies',
});

export default function CaseStudiesPage() {
  return (
    <FeedPage
      source="case-studies-rail"
      bar={<FeedBar title="Case studies" subtitle={`${caseStudyReports.length} published`} />}
    >
      <BreadcrumbJsonLd crumbs={[{ label: 'Case studies', href: '/case-studies' }]} />
      <FeedIntro>
        <p className="font-bold">How it actually happened.</p>
        <p className="text-ink-soft">
          Long reads on how companies grew, ranked and built. Every number links to the source that
          states it.
        </p>
      </FeedIntro>
      {caseStudyReports.length > 0 ? (
        <ul aria-label="Case studies">
          {caseStudyReports.map((r) => (
            <li key={r.slug}>
              <CaseStudyListItem report={r} headingLevel="h2" />
            </li>
          ))}
        </ul>
      ) : (
        <FeedEmpty
          title="The first case study is being researched."
          body="Each one is built from public sources, with every number cited."
        >
          <FeedButton href="/blog" variant="outline">
            Read the blog
          </FeedButton>
        </FeedEmpty>
      )}
    </FeedPage>
  );
}
