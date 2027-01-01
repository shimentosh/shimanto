import type { ReactNode } from 'react';
import { FreeBox } from '@/components/timeline/free-box';
import { RailSearch } from '@/components/timeline/rail';
import { SkillsCard } from '@/components/timeline/skills-card';
import { getSkills } from '@/lib/skills';

/** The right-hand rail: search, the newsletter card and the AI skills card. */
export async function FeedRail({ source }: { source?: string }) {
  const skills = await getSkills();
  return (
    <aside
      aria-label="More"
      className="sticky top-0 hidden h-dvh w-[350px] shrink-0 [scrollbar-width:none] flex-col gap-4 overflow-y-auto py-3 xl:flex [&>*]:shrink-0"
    >
      <RailSearch />
      <FreeBox source={source} />
      <SkillsCard count={skills.length} />
    </aside>
  );
}

/** A page in the feed layout: the column with its bar, and the rail beside it. */
export function FeedPage({
  bar,
  rail = true,
  source,
  children,
}: {
  bar: ReactNode;
  rail?: boolean;
  /** Where sign-ups from the rail's newsletter card came from. */
  source?: string;
  children: ReactNode;
}) {
  return (
    <main id="main" className="flex justify-center gap-8 pt-16 lg:justify-start lg:pt-0">
      <div className="bg-canvas border-ink/10 min-h-dvh w-full max-w-[640px] min-w-0 pb-16 sm:border-x">
        {bar}
        {children}
      </div>
      {rail && <FeedRail source={source} />}
    </main>
  );
}
