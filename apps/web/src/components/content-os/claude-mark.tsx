import { cn } from '@shimanto/ui';

/** Claude's clay orange. */
const CLAY = '#D97757';

// A hand-tuned starburst: twelve rounded rays with slightly uneven lengths and angles, so it reads
// as Claude's spark rather than a mechanical asterisk.
const RAYS = [
  [0, 10.4],
  [31, 8.7],
  [58, 10.1],
  [92, 9.1],
  [121, 10.6],
  [149, 8.9],
  [181, 10.2],
  [209, 9],
  [241, 10.5],
  [268, 8.6],
  [301, 9.9],
  [329, 9.3],
] as const;

const rays = RAYS.map(([deg, length]) => {
  const rad = (deg * Math.PI) / 180;
  const at = (r: number) =>
    [12 + r * Math.sin(rad), 12 - r * Math.cos(rad)].map((n) => n.toFixed(2));
  const [x1, y1] = at(0.4);
  const [x2, y2] = at(length);
  return `M${x1} ${y1}L${x2} ${y2}`;
}).join('');

/** Claude's spark, drawn inline so it stays crisp at any size. Decorative: pair it with the word. */
export function ClaudeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('shrink-0', className)}>
      <path d={rays} stroke={CLAY} strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** "✳ Claude" as one inline chip. The spark turns a little when the surrounding group is hovered. */
export function ClaudeChip({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'rounded-pill inline-flex items-center gap-1.5 bg-[#D97757]/[0.14] py-0.5 pr-2.5 pl-1.5 align-middle font-medium whitespace-nowrap text-[#F2B59B] ring-1 ring-[#D97757]/35',
        className,
      )}
    >
      <ClaudeMark className="size-4 transition-transform duration-700 ease-out motion-safe:group-hover:rotate-[60deg]" />
      Claude
    </span>
  );
}

/** Renders copy with a `{claude}` placeholder, putting the Claude chip where the placeholder sits. */
export function WithClaude({ text }: { text: string }) {
  const [before, after] = text.split('{claude}');
  if (after === undefined) return <>{text}</>;
  return (
    <>
      {before}
      <ClaudeChip />
      {after}
    </>
  );
}
