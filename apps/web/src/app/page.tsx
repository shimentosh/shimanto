import { Icon, type IconName } from '@shimanto/ui';
import Link from 'next/link';
import { FreeBox } from '@/components/timeline/free-box';
import { ProfileHeader } from '@/components/timeline/profile';
import { RailSearch } from '@/components/timeline/rail';
import { SkillsCard } from '@/components/timeline/skills-card';
import { Timeline } from '@/components/timeline/timeline';
import { tools } from '@/content/tools';
import { getTimeline } from '@/lib/timeline';

/** The timeline reads posts, articles and skills from the API: re-rendered every 5 minutes. */
export const revalidate = 300;

const startHere: Array<{ href: string; label: string; body: string; icon: IconName }> = [
  { href: '/about', label: 'About me', body: 'Who I am and how I got here', icon: 'user' },
  { href: '/work', label: 'Work', body: 'Systems I’ve built for businesses', icon: 'briefcase' },
  { href: '/products', label: 'Products', body: 'Courses and kits you can buy', icon: 'cart' },
  {
    href: '/collaborate',
    label: 'Work with me',
    body: 'Tell me what you’re building',
    icon: 'chat',
  },
];

/**
 * The home page, laid out like a profile on X: the profile up top, then one timeline of
 * everything I post and ship, each with its date. On wide screens a rail on the right holds
 * search, the free-stuff email box and the starting points.
 */
export default async function HomePage() {
  const entries = await getTimeline();
  const count = (kind: string) => entries.filter((e) => e.kind === kind).length;
  const counts = [
    { value: count('update'), label: 'Posts', href: '/#timeline' },
    { value: count('article'), label: 'Articles', href: '/blog' },
    { value: tools.length, label: 'Tools', href: '/tools' },
    { value: count('skill'), label: 'AI skills', href: '/skills' },
  ].filter((c) => c.value > 0 || c.href === '/skills');

  return (
    <main id="main" className="flex justify-center gap-8 pt-16 lg:justify-start lg:pt-0 xl:gap-8">
      <div className="border-ink/10 flex min-h-dvh w-full max-w-[640px] min-w-0 flex-col sm:border-x">
        {/* The cover stays see-through so the halftone art behind the page shows in it. */}
        <ProfileHeader counts={counts} />
        <div className="bg-canvas flex-1">
          <div className="grid gap-3 px-4 pb-4 xl:hidden">
            <FreeBox id="free" />
            <SkillsCard count={count('skill')} />
          </div>
          <div id="timeline" className="scroll-mt-16 lg:scroll-mt-0">
            <Timeline entries={entries} />
          </div>
        </div>
      </div>
      <aside
        aria-label="More"
        className="sticky top-0 hidden h-dvh w-[350px] shrink-0 [scrollbar-width:none] flex-col gap-4 overflow-y-auto py-3 xl:flex"
      >
        <RailSearch />
        <FreeBox />
        <SkillsCard count={count('skill')} />
        <section className="border-ink/10 rounded-2xl border">
          <h2 className="px-4 pt-3 pb-1 text-[20px] font-extrabold">Start here</h2>
          <ul>
            {startHere.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="hover:bg-ink/[0.04] flex items-center gap-3 px-4 py-3 transition-colors"
                >
                  <span className="bg-ink/[0.06] grid size-10 shrink-0 place-items-center rounded-full">
                    <Icon name={s.icon} className="size-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-bold">{s.label}</span>
                    <span className="text-ink-soft block truncate text-[13px]">{s.body}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </main>
  );
}
