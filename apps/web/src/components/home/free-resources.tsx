import { type Accent, Icon, type IconName, Squiggle, accentBg, cn } from '@shimanto/ui';
import Link from 'next/link';
import { Section, SectionTitle } from '@/components/page/section';
import { SubscribeForm } from '@/components/skills/subscribe-form';
import { posts } from '@/content/catalog';
import { tools } from '@/content/tools';
import { sortedPlaybooks } from '@/lib/playbooks';
import { getSkills } from '@/lib/skills';

/**
 * ② Everything free on the site, one tile per shelf, and the one email box that unlocks it all:
 * the home page leads with what a visitor can take away today.
 */
export async function FreeResourcesSection() {
  const skills = await getSkills();
  const freeTools = tools.filter((t) => !t.price);
  const playbooks = sortedPlaybooks();

  const shelves: Array<{
    href: string;
    title: string;
    body: string;
    count: string;
    icon: IconName;
    tone: Accent;
  }> = [
    {
      href: '/tools',
      title: 'Free tools',
      body: 'Apps, Chrome extensions and source code I built for my own work.',
      count: `${freeTools.length} tools`,
      icon: 'wrench',
      tone: 'create',
    },
    {
      href: '/skills',
      title: 'AI skills',
      body: 'Ready-made skills for Claude Code and other agents, sorted by the job.',
      count: skills.length > 0 ? `${skills.length} skills` : 'Opening soon',
      icon: 'spark',
      tone: 'build',
    },
    {
      href: '/playbooks',
      title: 'Playbooks',
      body: 'Step-by-step guides with the templates to follow along.',
      count: `${playbooks.length} playbooks`,
      icon: 'book',
      tone: 'signal',
    },
    {
      href: '/blog',
      title: 'Blog',
      body: 'What I learn building products, content and marketing, written up.',
      count: `${posts.length} posts`,
      icon: 'pen',
      tone: 'idea',
    },
  ];

  return (
    <Section id="free" labelledBy="free-title" className="scroll-mt-24">
      <SectionTitle
        eyebrow="Free for you"
        id="free-title"
        title={<Squiggle world="build">Take</Squiggle>}
        rest="what helps. It’s free."
      />
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shelves.map((shelf) => (
          <li key={shelf.href}>
            <Link
              href={shelf.href}
              className="group border-ink/10 bg-paper rounded-card flex h-full flex-col border p-6 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)]"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'text-on-world grid size-11 place-items-center rounded-2xl',
                  accentBg[shelf.tone],
                )}
              >
                <Icon name={shelf.icon} />
              </span>
              <span className="mt-5 text-xl font-medium tracking-[-0.02em]">{shelf.title}</span>
              <span className="text-ink-soft mt-2 leading-relaxed">{shelf.body}</span>
              <span className="mt-auto flex items-center justify-between pt-6 text-sm font-medium">
                <span className="text-ink-soft">{shelf.count}</span>
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="bg-night text-cream rounded-card mt-6 grid gap-6 p-6 md:grid-cols-[1fr_1.15fr] md:items-center md:p-10">
        <div>
          <p className="font-display text-[clamp(24px,2.6vw,34px)] leading-[1.1] font-semibold tracking-[-0.03em]">
            One email unlocks every free tool and skill.
          </p>
          <p className="text-cream/75 mt-2 leading-relaxed">
            Downloads come by email, and you hear first when something new is out.
          </p>
        </div>
        <SubscribeForm source="home" cta="Unlock everything" tone="dark" />
      </div>
    </Section>
  );
}
