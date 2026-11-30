import { Icon, type IconName, cn } from '@shimanto/ui';
import type { ContentOsCopy } from '@/content/content-os';
import { BotMark } from './bot-chat';

type Team = ContentOsCopy['shift']['team'];

const ROLES: Array<{ icon: IconName; tone: string; bar: string }> = [
  { icon: 'search', tone: 'bg-signal/15 text-signal', bar: 'bg-signal' },
  { icon: 'pen', tone: 'bg-create/15 text-create', bar: 'bg-create' },
  { icon: 'mic', tone: 'bg-spark/15 text-spark', bar: 'bg-spark' },
  { icon: 'video', tone: 'bg-build/15 text-build', bar: 'bg-build' },
  { icon: 'palette', tone: 'bg-idea/15 text-idea', bar: 'bg-idea' },
];

/**
 * "Now you have the team", shown: the five jobs a content team does, each busy on today's video,
 * one after the other. Sits beside the growing channel, so the section shows both halves: the
 * team at work, and what daily posting does. Decorative motion; the roles are read as a list.
 */
export function TeamAtWork({ team }: { team: Team }) {
  return (
    <div className="rounded-card mt-7 bg-white/[0.03] p-4 ring-1 ring-white/10 md:p-5">
      <div className="flex items-center gap-3">
        <BotMark className="size-9" />
        <p className="min-w-0 flex-1 text-[15px] font-medium">{team.title}</p>
        <span className="rounded-pill bg-build/15 text-build inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium">
          <span className="bg-build size-1.5 animate-pulse rounded-full" />
          {team.live}
        </span>
      </div>
      <ul className="mt-4 space-y-2.5">
        {team.roles.map((role, i) => {
          const look = ROLES[i % ROLES.length]!;
          return (
            <li key={role.name} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={cn('grid size-9 shrink-0 place-items-center rounded-[12px]', look.tone)}
              >
                <Icon name={look.icon} className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-3 text-[15px] leading-tight">
                  <span className="font-medium">{role.name}</span>
                  <span className="text-ink-soft truncate text-sm">{role.doing}</span>
                </p>
                <span
                  aria-hidden="true"
                  className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/10"
                >
                  <span
                    className={cn(
                      'block h-full origin-left rounded-full motion-safe:animate-[cos-render_6s_ease-in-out_infinite]',
                      look.bar,
                    )}
                    style={{ animationDelay: `${-i * 1.1}s` }}
                  />
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
