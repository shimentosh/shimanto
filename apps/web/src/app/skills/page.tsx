import { SKILL_CATEGORIES } from '@shimanto/types';
import {
  FeedBar,
  FeedEmpty,
  FeedFaq,
  FeedHeading,
  FeedIntro,
  FeedTabs,
} from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { JsonLd } from '@/components/page/json-ld';
import { SkillLibrary } from '@/components/skills/skill-library';
import { AgentLinks, skillTabs } from '@/components/skills/skill-shelf';
import { SubscribeForm } from '@/components/skills/subscribe-form';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { getSkills } from '@/lib/skills';

/** New skills come in through the admin or the MCP; publishing one refreshes this page. */
export const revalidate = 3600;

export const metadata = {
  ...pageMetadata({
    title: 'Free Claude Code Skills & AI Agent Skills Library',
    description:
      'Free, ready-made AI skills (SKILL.md) for Claude Code, Claude, Codex, Gemini and Cursor, sorted by category: video, design, content, marketing, SEO, coding and more.',
    path: '/skills',
  }),
  keywords: [
    'claude code skills',
    'claude skills',
    'free ai skills',
    'agent skills',
    'SKILL.md',
    'codex skills',
    'ai agent skills library',
  ],
};

const STEPS = [
  { title: 'Pick a skill', body: 'Browse by category or search for the job you want done.' },
  {
    title: 'Get the link by email',
    body: 'Enter your email once. The link unlocks every skill here.',
  },
  {
    title: 'Drop it into your AI',
    body: 'Add the skill to Claude Code or your agent and ask for the job.',
  },
];

const FAQ = [
  {
    q: 'What is an AI skill?',
    a: 'A folder with a SKILL.md file (and sometimes scripts or templates) that teaches an AI agent one job, step by step, so it does that job the same good way every time.',
  },
  {
    q: 'Which AI tools do they work with?',
    a: 'Every skill is made for Claude Code, and each page lists the other tools it runs in, such as the Claude app, Codex or Cursor.',
  },
  {
    q: 'Is it really free?',
    a: 'Yes. You give an email, the link arrives, and the skill is yours. Now and then you’ll get an email when a new skill is added.',
  },
  {
    q: 'How do I install a skill in Claude Code?',
    a: 'Unzip the download and put the folder in ~/.claude/skills/ (or .claude/skills/ inside one project). Restart Claude Code and ask for the job; it picks the skill up by itself.',
  },
  {
    q: 'What happens to my email?',
    a: 'It’s used only to send you skills and the occasional update from Shimanto. It’s never sold or shared, and you can unsubscribe from any email.',
  },
];

export default async function SkillsPage() {
  const skills = await getSkills();
  const shelves = new Set(skills.map((s) => s.category)).size;

  return (
    <FeedPage
      source="skills-rail"
      bar={
        <FeedBar
          title="AI skills"
          subtitle={
            skills.length > 0
              ? `${skills.length} free skill${skills.length === 1 ? '' : 's'} · ${shelves} categor${shelves === 1 ? 'y' : 'ies'}`
              : 'Free skills for Claude Code and other AI agents'
          }
        >
          <FeedTabs label="Skill categories" items={skillTabs(skills)} current="/skills" />
        </FeedBar>
      }
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: 'Free Claude Code Skills & AI Agent Skills Library',
              url: absoluteUrl('/skills'),
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: skills.length,
                itemListElement: skills.map((s, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  url: absoluteUrl(`/skills/${s.slug}`),
                  name: s.name,
                })),
              },
            },
            {
              '@type': 'FAQPage',
              mainEntity: FAQ.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
              })),
            },
          ],
        }}
      />
      <FeedIntro>
        <p>
          Free, ready-made skills for Claude Code, Codex, Gemini and Cursor, sorted by the job they
          do. Pick one, get the link by email, drop it into your AI.
        </p>
        <AgentLinks className="mt-3" />
      </FeedIntro>

      <section aria-labelledby="library-title">
        <h2 id="library-title" className="sr-only">
          The library
        </h2>
        {skills.length > 0 ? (
          <SkillLibrary skills={skills} />
        ) : (
          <FeedEmpty
            title="The first skills are being packed."
            body={`Leave your email and the link comes to you the day they’re up, across ${SKILL_CATEGORIES.slice(
              0,
              5,
            )
              .map((c) => c.label.toLowerCase())
              .join(', ')} and more.`}
          >
            <SubscribeForm
              source="skills-soon"
              cta="Tell me when"
              stacked
              className="mx-auto max-w-sm text-left"
            />
          </FeedEmpty>
        )}
      </section>

      <FeedHeading id="how-title">How it works</FeedHeading>
      <ol className="border-ink/10 grid gap-3 border-b px-4 py-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span className="bg-build text-night grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold">
              {i + 1}
            </span>
            <span className="min-w-0 text-[15px] leading-snug">
              <span className="block font-bold">{step.title}</span>
              <span className="text-ink-soft">{step.body}</span>
            </span>
          </li>
        ))}
      </ol>

      <FeedHeading id="skills-faq-title">Good to know</FeedHeading>
      <FeedFaq items={FAQ} />
    </FeedPage>
  );
}
