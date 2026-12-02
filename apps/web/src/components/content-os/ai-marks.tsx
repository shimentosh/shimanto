/* eslint-disable @next/next/no-img-element -- tiny inline brand marks */
import { cn } from '@shimanto/ui';
import { ClaudeMark } from './claude-mark';

const BRAND = '/content-os/brands';

export type AiApp = 'claude' | 'codex' | 'antigravity';

/** The three AI apps Content OS runs in, in the order the pages name them. */
export const AI_APPS: Array<{ id: AiApp; name: string }> = [
  { id: 'claude', name: 'Claude' },
  { id: 'codex', name: 'Codex' },
  { id: 'antigravity', name: 'Antigravity' },
];

/**
 * An AI app's logo: Claude's spark, OpenAI's knot for Codex, Gemini's star for Antigravity (the
 * model it runs). Decorative: the app's name is always written next to it.
 */
export function AiMark({ app, className }: { app: AiApp; className?: string }) {
  if (app === 'claude') return <ClaudeMark className={className} />;
  return (
    <img
      src={`${BRAND}/${app === 'codex' ? 'openai' : 'googlegemini'}.svg`}
      alt=""
      aria-hidden="true"
      width={20}
      height={20}
      className={cn('shrink-0', className)}
    />
  );
}

/** The three logos side by side, overlapping a little, for "works in all three". */
export function AiMarks({ className, size = 'size-4' }: { className?: string; size?: string }) {
  return (
    <span aria-hidden="true" className={cn('inline-flex items-center -space-x-1', className)}>
      {AI_APPS.map((a) => (
        <span
          key={a.id}
          className="grid place-items-center rounded-full bg-[#1b1d20] p-1 ring-2 ring-[#141618]"
        >
          <AiMark app={a.id} className={size} />
        </span>
      ))}
    </span>
  );
}
