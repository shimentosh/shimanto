import { SKILL_AGENTS } from '@shimanto/types';
import { cn } from '@shimanto/ui';
import Link from 'next/link';
import { AgentLogo } from '@/components/skills/agent-logo';

/** The AI skills library, with the agents it works in: on the home page's rail. */
export function SkillsCard({ count, className }: { count: number; className?: string }) {
  const agents = SKILL_AGENTS.filter((a) => a.id !== 'claude');
  return (
    <Link
      href="/skills"
      className={cn(
        'border-ink/10 hover:bg-ink/[0.03] group block rounded-2xl border p-4 transition-colors',
        className,
      )}
    >
      <div className="flex items-center gap-1.5">
        {agents.map((a) => (
          <span
            key={a.id}
            title={a.label}
            className="bg-ink/[0.06] grid size-9 place-items-center rounded-full"
          >
            <AgentLogo agent={a.id} className="size-[18px]" />
          </span>
        ))}
      </div>
      <h2 className="mt-3 text-[18px] leading-tight font-extrabold">Free AI skills</h2>
      <p className="text-ink-soft mt-0.5 text-[14px]">For Claude Code, Codex, Gemini and Cursor.</p>
      <p className="mt-3 text-[15px] font-bold group-hover:underline">
        {count > 0 ? `Browse ${count} skills →` : 'Browse the library →'}
      </p>
    </Link>
  );
}
