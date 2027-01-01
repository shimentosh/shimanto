import { SKILL_CATEGORIES } from '@shimanto/types';
import { Squiggle } from '@shimanto/ui';
import { JsonLd } from '@/components/page/json-ld';
import { PageHero } from '@/components/page/page-hero';
import { Section, SectionTitle } from '@/components/page/section';
import { SkillLibrary } from '@/components/skills/skill-library';
import { AgentLinks, CategoryLinks } from '@/components/skills/skill-shelf';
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
    <main id="main">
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
      <PageHero
        art="toolbox"
        eyebrow="Free AI skills"
        world="build"
        index={
          skills.length > 0
            ? `${skills.length} skill${skills.length === 1 ? '' : 's'} · ${shelves} categor${shelves === 1 ? 'y' : 'ies'}`
            : undefined
        }
        crumbs={[{ label: 'Skills', href: '/skills' }]}
        title={
          <>
            AI skills that do the work, <Squiggle world="build">free</Squiggle>.
          </>
        }
        intro="Ready-made skills for Claude Code and other AI agents, sorted by the job they do. Pick one, enter your email, and it lands in your inbox."
      >
        <ol className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-ink/10 rounded-card border p-4">
              <p className="text-ink-soft text-sm font-medium">Step {i + 1}</p>
              <p className="mt-1 font-medium">{step.title}</p>
              <p className="text-ink-soft mt-1 text-sm leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </PageHero>

      <Section labelledBy="library-title">
        <h2 id="library-title" className="sr-only">
          The library
        </h2>
        {skills.length > 0 ? (
          <SkillLibrary skills={skills} />
        ) : (
          <div className="border-ink/15 rounded-card border border-dashed p-8 md:p-12">
            <p className="text-ink-soft text-sm font-medium">Opening soon</p>
            <p className="mt-3 max-w-[30ch] text-2xl leading-tight font-medium tracking-[-0.03em]">
              The first skills are being packed.
            </p>
            <p className="text-ink-soft mt-3 max-w-[52ch]">
              Leave your email and the link comes to you the day they’re up, across{' '}
              {SKILL_CATEGORIES.slice(0, 5)
                .map((c) => c.label.toLowerCase())
                .join(', ')}{' '}
              and more.
            </p>
            <SubscribeForm source="skills-soon" cta="Tell me when" className="mt-6 max-w-xl" />
          </div>
        )}
      </Section>

      {skills.length > 0 && (
        <Section>
          <div className="bg-night text-cream rounded-card grid gap-8 p-8 md:grid-cols-[1fr_1.1fr] md:items-center md:p-12">
            <div>
              <p className="text-cream/70 text-sm font-medium">New skills, first</p>
              <h2 className="font-display mt-3 text-[clamp(28px,3.4vw,42px)] leading-[1.05] font-semibold tracking-[-0.03em]">
                Get every new skill in your inbox.
              </h2>
              <p className="text-cream/75 mt-3 leading-relaxed">
                One email unlocks the whole library on your browser, and you hear first when a new
                skill goes up.
              </p>
            </div>
            <SubscribeForm source="skills-library" cta="Unlock the library" tone="dark" />
          </div>
        </Section>
      )}

      <Section labelledBy="browse-title" divided>
        <SectionTitle id="browse-title" eyebrow="Browse" title="Skills by category." />
        <CategoryLinks skills={skills} className="mt-10" />
        <h3 className="mt-14 text-2xl font-medium tracking-[-0.02em]">Skills by AI tool</h3>
        <AgentLinks className="mt-6" />
      </Section>

      <Section className="pb-32 md:pb-40" labelledBy="skills-faq-title" divided>
        <SectionTitle id="skills-faq-title" eyebrow="Questions" title="Good to know." />
        <dl className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {FAQ.map((item) => (
            <div key={item.q}>
              <dt className="text-xl font-medium">{item.q}</dt>
              <dd className="text-ink-soft mt-2 leading-relaxed">{item.a}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </main>
  );
}
