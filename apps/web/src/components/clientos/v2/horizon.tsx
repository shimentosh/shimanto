import { cn } from '@shimanto/ui';
import type { CSSProperties } from 'react';

/** Fixed star positions (x %, y % of the sky above the rim, size px), the same on server and browser. */
const STARS = [
  [8, 10, 1.5],
  [15, 44, 1],
  [22, 18, 1],
  [31, 6, 1.5],
  [38, 30, 1],
  [46, 12, 1],
  [57, 8, 1.5],
  [63, 36, 1],
  [70, 16, 1],
  [77, 26, 1.5],
  [84, 9, 1],
  [91, 32, 1.5],
  [96, 14, 1],
  [4, 52, 1],
  [12, 70, 1],
  [27, 58, 1],
  [73, 62, 1],
  [88, 54, 1],
  [94, 72, 1],
  [52, 24, 1],
] as const;

/** The two orbit rings: size (in widths of the box), where their centre sits below the rim,
 * and the light that travels round each, its speed and direction. */
const ORBITS = [
  { size: 50, below: 13, period: 38, reverse: false, delay: 0 },
  { size: 67, below: 14, period: 56, reverse: true, delay: -21 },
] as const;

/**
 * The two colourings. `dawn` is the violet-to-azure of the picture it was drawn from (its
 * colours sampled from that picture); `brand` is ClientOS's own: mint green on the left, the
 * brand blue on the right, a mint-white core, over a sea-dark night.
 */
const TONES = {
  dawn: {
    night: '#02010f',
    sky: 'rgba(40,30,150,0.45), rgba(20,14,90,0.18) 55%',
    core: 'rgba(255,250,255,0.95), rgba(240,226,255,0.6) 40%',
    left: 'rgba(150,40,255,0.5), rgba(130,40,255,0.18) 60%',
    right: 'rgba(0,150,255,0.55), rgba(0,120,255,0.2) 60%',
    glow: 'rgb(250,246,255), rgb(212,188,253) 9%, rgb(136,101,251) 22%, rgb(63,42,217) 40%, rgba(31,16,115,0.95) 64%, rgba(15,7,57,0.7) 88%',
    rim: '#6d3cf0 31%, #9b6bff 39%, #e6d4ff 45%, #ffffff 50%, #d2fbff 55%, #4cc9ff 61%, #1a8cff 69%',
    arc: ['#8b5cf6', '#b69cff', '#efe6ff', '#ffffff', '#e0fbff', '#67d4ff', '#2b9bff'],
    rimGlow: '0 0 16px 2px rgba(175,150,255,0.85), 0 0 60px 12px rgba(95,90,255,0.4)',
    faceLeft: 'rgba(140,50,255,0.5)',
    faceRight: 'rgba(0,150,255,0.55)',
    face: 'rgb(122,101,250) 0%, rgb(64,58,220) 0.5%, rgb(31,30,170) 1.3%, rgb(12,14,100) 2.2%, rgb(3,6,59) 3%, rgb(1,1,28) 5.2%, #01000d 9%',
    ring: 'rgba(143,132,255,0.5)',
    wave: 'rgba(169,155,255,0.3)',
    light: '0 0 10px 3px rgba(190,170,255,0.9), 0 0 24px 8px rgba(110,90,255,0.45)',
    flare: 'rgba(235,215,255,0.5)',
  },
  brand: {
    night: '#010708',
    sky: 'rgba(12,110,90,0.18), rgba(6,60,60,0.06) 55%',
    core: 'rgba(246,255,250,0.95), rgba(210,255,230,0.6) 40%',
    left: 'rgba(53,245,138,0.32), rgba(25,196,107,0.08) 60%',
    right: 'rgba(46,155,247,0.36), rgba(30,120,240,0.1) 60%',
    glow: 'rgb(244,255,249), rgb(186,250,216) 6%, rgb(54,196,142) 13%, rgb(12,104,92) 24%, rgba(5,48,56,0.75) 40%, rgba(2,20,26,0.45) 62%',
    rim: '#0f8a5a 31%, #35f58a 39%, #d4ffe6 45%, #ffffff 50%, #d6f2ff 55%, #5cb8ff 61%, #2E9BF7 69%',
    arc: ['#19c46b', '#35f58a', '#d4ffe6', '#ffffff', '#d6f2ff', '#5cb8ff', '#2E9BF7'],
    rimGlow: '0 0 16px 2px rgba(140,255,200,0.8), 0 0 60px 12px rgba(30,200,150,0.35)',
    faceLeft: 'rgba(53,245,138,0.42)',
    faceRight: 'rgba(46,155,247,0.5)',
    face: 'rgb(96,232,180) 0%, rgb(34,176,136) 0.5%, rgb(14,116,104) 1.3%, rgb(6,64,66) 2.2%, rgb(2,32,38) 3%, rgb(1,13,17) 5.2%, #010507 9%',
    ring: 'rgba(95,227,176,0.45)',
    wave: 'rgba(127,245,196,0.3)',
    light: '0 0 10px 3px rgba(160,255,210,0.9), 0 0 24px 8px rgba(40,210,150,0.45)',
    flare: 'rgba(210,255,230,0.5)',
  },
} as const;

export type HorizonTone = keyof typeof TONES;

/** The top of a circle of radius 1350 centred at (500, 1600): the rim, from just past the left
 * edge of the drawing to just past the right. */
const RIM_PATH = 'M -100 391 A 1350 1350 0 0 1 1100 391';

/**
 * Dawn on a planet's rim, drawn and alive: a dark sky with twinkling stars; a glow over the
 * horizon that breathes; two orbit rings around it with a light riding each, and waves of
 * light rising off the rim; a bright curved rim with a pulsing flare at its centre. All of it
 * is CSS (no image to download), sharp at any size, and still under reduced motion.
 *
 * It fills its box (give it a size and position with `className`) and sizes itself by the
 * box's width. The rim sits `--rim` from the top (set it, e.g. `[--rim:900px]`), so a page
 * can line the rim up with its own content. `tone` picks the colouring.
 */
export function Horizon({
  id,
  tone = 'dawn',
  className,
  style,
}: {
  /** Unique on the page: names the rim's gradient and blur. */
  id: string;
  tone?: HorizonTone;
  className?: string;
  style?: CSSProperties;
}) {
  const t = TONES[tone];
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: t.night, ...style }}
      className={cn(
        '[container-type:inline-size] pointer-events-none absolute overflow-hidden select-none',
        className,
      )}
    >
      {/* The sky, a touch of colour low down */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(70cqw 45cqw at 50% var(--rim), ${t.sky}, transparent)`,
        }}
      />

      {/* Stars, above the rim only */}
      <div className="absolute inset-x-0 top-0 h-[var(--rim)]">
        {STARS.map(([x, y, size], i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white motion-safe:animate-[cos-blink_6s_ease-in-out_infinite]"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              opacity: 0.3 + (i % 4) * 0.15,
              animationDelay: `${-(i % 9) * 0.8}s`,
            }}
          />
        ))}
      </div>

      {/* The glow, breathing: near white on the rim, then the tone's colour, staying bright a
          long way up; one colour to the left, the other to the right, a hot core between. */}
      <div
        className="absolute inset-0 origin-[50%_var(--rim)] motion-safe:animate-[clos-breathe_6s_ease-in-out_infinite]"
        style={{
          backgroundImage: [
            `radial-gradient(14cqw 3.4cqw at 50% var(--rim), ${t.core}, transparent)`,
            `radial-gradient(46cqw 22cqw at 50% var(--rim), ${t.glow}, transparent)`,
          ].join(', '),
        }}
      />
      {/* The two colours over it, moving: the left one glides right while the right one glides
          left, they cross and swap places, then come back, like an aurora over the rim */}
      <div
        className="absolute inset-0 [--drift:22cqw] motion-safe:animate-[clos-drift_11s_ease-in-out_infinite]"
        style={{
          backgroundImage: `radial-gradient(30cqw 14cqw at 35% var(--rim), ${t.left}, transparent)`,
        }}
      />
      <div
        className="absolute inset-0 [--drift:-22cqw] motion-safe:animate-[clos-drift_11s_ease-in-out_infinite]"
        style={{
          backgroundImage: `radial-gradient(30cqw 14cqw at 65% var(--rim), ${t.right}, transparent)`,
        }}
      />

      {/* Waves of light rising off the rim, one after another */}
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="absolute top-[calc(var(--rim)+12cqw)] left-1/2 aspect-square w-[44cqw] -translate-x-1/2 -translate-y-1/2 rounded-full border [mask-image:linear-gradient(180deg,black_20%,transparent_48%)] opacity-0 motion-safe:animate-[clos-ripple_12s_ease-out_infinite]"
          style={{ borderColor: t.wave, animationDelay: `${-i * 4}s` }}
        />
      ))}

      {/* The orbits: two rings round the glow, each with a light travelling along it */}
      {ORBITS.map((orbit) => (
        <div
          key={orbit.size}
          className="absolute left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2"
          style={{ width: `${orbit.size}cqw`, top: `calc(var(--rim) + ${orbit.below}cqw)` }}
        >
          {/* The ring, fading out toward the rim. Only the ring is masked: a mask clips to the
              ring's circle, which would slice off the outer half of the light riding on it. */}
          <span
            className="absolute inset-0 rounded-full border [mask-image:linear-gradient(180deg,black_25%,transparent_52%)] motion-safe:animate-[clos-ring_10s_ease-in-out_infinite]"
            style={{ borderColor: t.ring, animationDelay: `${orbit.delay / 3}s` }}
          />
          {/* The light, on the same circle; below the rim the planet hides it */}
          <div
            className="absolute inset-0 motion-safe:animate-[clos-orbit_var(--period)_linear_infinite]"
            style={
              {
                '--period': `${orbit.period}s`,
                rotate: '-30deg',
                animationDirection: orbit.reverse ? 'reverse' : 'normal',
                animationDelay: `${orbit.delay}s`,
              } as CSSProperties
            }
          >
            <span
              className="absolute top-0 left-1/2 size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
              style={{ boxShadow: t.light }}
            />
          </div>
        </div>
      ))}

      {/* The planet: a huge circle whose top is the rim, one colour on the left, white in the
          middle, the other on the right; its face bright just under the rim, into night. */}
      {/* Its edge, the bright line, brightening and dimming with the rim's glow (same rhythm) */}
      <div
        className="absolute top-[var(--rim)] left-1/2 aspect-square w-[270cqw] -translate-x-1/2 rounded-full motion-safe:animate-[clos-rim_6s_ease-in-out_infinite]"
        style={{ backgroundImage: `linear-gradient(90deg, ${t.rim})`, boxShadow: t.rimGlow }}
      />
      {/* Its face, 2px inside the edge and apart from it, so the face stays dark while the
          edge dims */}
      <div
        className="absolute top-[calc(var(--rim)+2px)] left-1/2 aspect-square w-[calc(270cqw-4px)] -translate-x-1/2 rounded-full"
        style={{
          backgroundImage: [
            `radial-gradient(12% 2.4% at 37% 0%, ${t.faceLeft}, transparent)`,
            `radial-gradient(12% 2.4% at 63% 0%, ${t.faceRight}, transparent)`,
            `linear-gradient(180deg, ${t.face})`,
          ].join(', '),
        }}
      />

      {/* The rim's own light, drawn as the same curve so it follows the edge exactly: a wide
          soft glow and a bright thin one, both slowly brightening and dimming together. The drawing is 1000 units wide
          (the box's width), the rim's top at y 250 and the planet's centre 1350 below it. */}
      <svg
        viewBox="0 0 1000 500"
        overflow="visible"
        className="absolute top-[calc(var(--rim)-25cqw)] left-0 h-[50cqw] w-[100cqw]"
      >
        <defs>
          <linearGradient
            id={`${id}-arc`}
            x1="0"
            x2="1000"
            y1="0"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            {t.arc.map((color, i) => (
              <stop key={i} offset={[0, 0.2, 0.37, 0.5, 0.63, 0.8, 1][i]} stopColor={color} />
            ))}
          </linearGradient>
          <filter id={`${id}-soft`} x="-10%" y="-50%" width="120%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id={`${id}-streak`} x="-10%" y="-50%" width="120%" height="200%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
        </defs>
        <path
          d={RIM_PATH}
          fill="none"
          stroke={`url(#${id}-arc)`}
          strokeWidth="10"
          filter={`url(#${id}-soft)`}
          className="motion-safe:animate-[clos-glow_6s_ease-in-out_infinite]"
        />
        <path
          d={RIM_PATH}
          fill="none"
          stroke={`url(#${id}-arc)`}
          strokeWidth="3"
          filter={`url(#${id}-streak)`}
          className="motion-safe:animate-[clos-glow_6s_ease-in-out_infinite]"
        />
      </svg>

      {/* The flare where the sun is about to break the rim */}
      <div
        className="absolute top-[var(--rim)] left-1/2 h-[1.6cqw] w-[34cqw] -translate-x-1/2 -translate-y-1/2 blur-[2px] motion-safe:animate-[clos-flare_6s_ease-in-out_infinite]"
        style={{
          backgroundImage: `radial-gradient(closest-side, rgba(255,255,255,0.95), ${t.flare} 45%, transparent)`,
        }}
      />
    </div>
  );
}
