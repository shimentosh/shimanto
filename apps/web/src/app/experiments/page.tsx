import { Chip, type IconName } from '@shimanto/ui';
import type { ExperimentStage } from '@shimanto/types';
import { RelatedPosts } from '@/components/blog/related-posts';
import {
  FeedBar,
  FeedButton,
  FeedEmpty,
  FeedHeading,
  FeedIntro,
  IconTile,
} from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbJsonLd, EntryList } from '@/components/page/article';
import { experimentStages, experiments } from '@/content/catalog';
import { postsIn } from '@/lib/blog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Experiments',
  description:
    'Prototypes, AI and tech experiments, and failed experiments with what they taught, by Shimanto.',
  path: '/experiments',
});

const stageIcon: Record<ExperimentStage, IconName> = {
  IDEA: 'bulb',
  PROTOTYPE: 'wrench',
  TESTING: 'flask',
  SHIPPED: 'rocket',
  FAILED: 'book',
};

export default function ExperimentsPage() {
  const stageOf = Object.fromEntries(experimentStages.map((s) => [s.stage, s]));
  return (
    <FeedPage
      source="experiments-rail"
      bar={<FeedBar title="Experiments" subtitle={`${experiments.length} logged`} />}
    >
      <BreadcrumbJsonLd crumbs={[{ label: 'Experiments', href: '/experiments' }]} />
      <FeedIntro>
        <p className="font-bold">Testing in public.</p>
        <p className="text-ink-soft">
          Prototypes, AI experiments and the things that didn&apos;t work. Failures stay up, with
          what they taught me.
        </p>
      </FeedIntro>

      <section aria-labelledby="log-title">
        <FeedHeading id="log-title">What’s on the bench</FeedHeading>
        {experiments.length > 0 ? (
          <EntryList
            basePath="/experiments"
            label="Experiments"
            entries={experiments.map((e) => ({
              ...e,
              badge: (
                <Chip variant="status" tone={stageOf[e.stage]?.tone}>
                  {stageOf[e.stage]?.label}
                </Chip>
              ),
            }))}
          />
        ) : (
          <FeedEmpty
            title="The lab notebook opens soon."
            body="Experiments get logged here from the idea stage, so you can follow along before anything is polished."
          >
            <FeedButton href="/tools" variant="outline">
              Try my free tools
            </FeedButton>
          </FeedEmpty>
        )}
      </section>

      <section aria-labelledby="stages-title">
        <FeedHeading id="stages-title">Every experiment has a stage</FeedHeading>
        <ol aria-label="Experiment stages">
          {experimentStages.map((stage) => {
            const count = experiments.filter((e) => e.stage === stage.stage).length;
            return (
              <li
                key={stage.stage}
                className="border-ink/10 flex items-center gap-3 border-b px-4 py-3"
              >
                <IconTile icon={stageIcon[stage.stage]} tone={stage.tone} />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold">{stage.label}</p>
                  <p className="text-ink-soft text-[14px]">{stage.note}</p>
                </div>
                <span className="text-ink-soft shrink-0 text-[14px] tabular-nums">{count}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <RelatedPosts posts={postsIn(['AI', 'Product building'])} />

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">Got an idea worth testing?</span>
          <span className="text-ink-soft">
            Some of the best experiments start as someone else’s question.
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          <FeedButton href="/collaborate?intent=OTHER">Send an idea</FeedButton>
          <FeedButton href="/lab" variant="outline">
            Marketing Lab
          </FeedButton>
        </div>
      </div>
    </FeedPage>
  );
}
