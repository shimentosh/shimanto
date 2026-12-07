import { cn } from '@shimanto/ui';

/** The four marbles: Shimanto's green, teal and blue (plus a little lilac), veined with white. */
const PALETTES = {
  green: [
    '#052915',
    '#19c46b',
    '#eafff3',
    '#0b5d36',
    '#8FD464',
    '#03150b',
    '#35f58a',
    '#f6fff9',
    '#0a7a52',
    '#052915',
  ],
  blue: [
    '#05163d',
    '#2E9BF7',
    '#eef6ff',
    '#0a3489',
    '#7cc4ff',
    '#020a1f',
    '#1d6fe0',
    '#ffffff',
    '#35c9f5',
    '#05163d',
  ],
  teal: [
    '#042624',
    '#2bbfa4',
    '#effffb',
    '#0a5f5b',
    '#5ee3c0',
    '#021312',
    '#2E9BF7',
    '#f2fffd',
    '#8FD464',
    '#042624',
  ],
  indigo: [
    '#120e45',
    '#5b67f5',
    '#f1efff',
    '#27209a',
    '#E6C3F5',
    '#080522',
    '#2E9BF7',
    '#ffffff',
    '#8f7bff',
    '#120e45',
  ],
} as const;

export type MarbleTone = keyof typeof PALETTES;

/**
 * Marbled paint, drawn: bands of colour pushed around by noise (an SVG turbulence displacing a
 * striped gradient), so every panel gets its own swirl without an image to download. `seed`
 * picks the swirl and keeps each instance's filter id unique on the page. Decorative.
 */
export function Marble({
  tone,
  seed = 1,
  className,
}: {
  tone: MarbleTone;
  seed?: number;
  className?: string;
}) {
  const id = `clos-marble-${tone}-${seed}`;
  const colors = PALETTES[tone];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className={cn('pointer-events-none absolute inset-0 size-full', className)}
    >
      <defs>
        <linearGradient id={`${id}-bands`} x1="0" y1="0" x2="0.36" y2="0.26" spreadMethod="reflect">
          {colors.map((color, i) => (
            <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
          ))}
        </linearGradient>
        <filter
          id={id}
          x="-400"
          y="-400"
          width="1600"
          height="1400"
          filterUnits="userSpaceOnUse"
          primitiveUnits="userSpaceOnUse"
        >
          {/* Big, slow swirls first, then smaller eddies inside them, like paint on water */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.0018 0.0026"
            numOctaves="2"
            seed={seed}
            result="flow"
          />
          <feDisplacementMap in="SourceGraphic" in2="flow" scale="520" result="swirled" />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.0075 0.009"
            numOctaves="2"
            seed={seed + 7}
            result="eddies"
          />
          <feDisplacementMap in="swirled" in2="eddies" scale="90" result="marbled" />
          <feGaussianBlur in="marbled" stdDeviation="0.8" />
        </filter>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0" />
        </filter>
      </defs>
      <rect
        x="-400"
        y="-400"
        width="1600"
        height="1400"
        fill={`url(#${id}-bands)`}
        filter={`url(#${id})`}
      />
      <rect width="800" height="600" filter={`url(#${id}-grain)`} />
    </svg>
  );
}
