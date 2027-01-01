import type { Accent, IconName } from '@shimanto/ui';
import {
  FeedBar,
  FeedButton,
  FeedEmpty,
  FeedHeading,
  FeedIntro,
  IconTile,
} from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema, FeedCta, FeedNotes, FeedStaticRow } from '@/components/page/feed-bits';
import { postsIn } from '@/lib/blog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Marketing Lab',
  description:
    'Marketing experiments, breakdowns and growth tests by Shimanto: what was tried, what moved the needle.',
  path: '/lab',
});

const tracks: Array<{ name: string; note: string; tone: Accent; icon: IconName }> = [
  { name: 'Positioning', note: 'Who it is for, and why them', tone: 'build', icon: 'target' },
  { name: 'Distribution', note: 'Channels, loops and timing', tone: 'create', icon: 'megaphone' },
  { name: 'Content engines', note: 'Systems that publish daily', tone: 'idea', icon: 'repeat' },
  { name: 'Conversion', note: 'Pages, offers and funnels', tone: 'signal', icon: 'funnel' },
];

/** The shape of every lab report: setup, test, numbers, decision. */
const method: Array<{ label: string; note: string; tone: Accent; icon: IconName }> = [
  { label: 'Hypothesis', note: 'What I expect, and why', tone: 'idea', icon: 'bulb' },
  { label: 'Setup', note: 'The test, the audience, the budget', tone: 'signal', icon: 'gear' },
  { label: 'Numbers', note: 'What actually happened', tone: 'spark', icon: 'chart' },
  {
    label: 'The call',
    note: 'Keep, kill or change, and the lesson',
    tone: 'build',
    icon: 'target',
  },
];

export default function LabPage() {
  return (
    <FeedPage
      source="lab-rail"
      bar={<FeedBar title="Marketing Lab" subtitle="Growth tests, run like experiments" />}
    >
      <BreadcrumbSchema items={[{ label: 'Marketing Lab', href: '/lab' }]} />
      <FeedIntro>
        <p className="text-ink-soft">
          Hypothesis, test, result. The growth work behind the ventures, including the tests that
          flopped.
        </p>
      </FeedIntro>

      {/* The method as a thread: one step per row, joined by a line */}
      <section aria-labelledby="method-title">
        <FeedHeading id="method-title">How every lab report works</FeedHeading>
        <ol aria-label="Lab method" className="border-ink/10 border-b">
          {method.map((step, i) => (
            <li key={step.label} className="flex gap-3 px-4 pt-3">
              <div className="flex flex-col items-center">
                <IconTile icon={step.icon} tone={step.tone} />
                {i < method.length - 1 && (
                  <span aria-hidden="true" className="bg-ink/15 mt-1 w-0.5 flex-1" />
                )}
              </div>
              <div className="min-w-0 flex-1 pb-3">
                <h3 className="text-[15px] leading-snug font-bold">
                  {step.label} <span className="text-ink-soft font-normal">· Step {i + 1}</span>
                </h3>
                <p className="text-[15px] leading-[1.45]">{step.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="tracks-title">
        <FeedHeading id="tracks-title">What gets tested here</FeedHeading>
        <ul aria-label="Lab tracks">
          {tracks.map((track) => (
            <li key={track.name}>
              <FeedStaticRow
                lead={<IconTile icon={track.icon} tone={track.tone} />}
                title={track.name}
                text={track.note}
              />
            </li>
          ))}
        </ul>
      </section>

      <div className="border-ink/10 border-b">
        <FeedEmpty
          title="The first lab reports are on the bench."
          body="Every report shows the setup, the numbers and the call I made, so you can steal what worked."
        >
          <FeedButton href="/experiments" variant="outline">
            See the experiments
          </FeedButton>
        </FeedEmpty>
      </div>

      <FeedNotes
        posts={postsIn(['Marketing', 'Founder notes'])}
        title="Marketing notes, meanwhile"
      />

      <FeedCta
        title="Want this for your product?"
        body="Positioning, distribution and funnels, tested on real numbers."
      >
        <FeedButton href="/collaborate">Work with me</FeedButton>
        <FeedButton href="/experiments" variant="outline">
          All experiments
        </FeedButton>
      </FeedCta>
    </FeedPage>
  );
}
