import bnData from './demos-bn.json';
import data from './demos.json';

/**
 * Everything Content OS has rendered that the landing page shows: the format demos (made-up
 * brands), real work and style tests for Dot Mirror, and carousels and posts made in Shimanto's
 * brand kit. The files live in R2 under `media/content-os/`: a small preview of each (cards,
 * hover) and the original under `full/` (opened on click). `demos.json` holds their keys.
 */
export const CONTENT_OS_MEDIA = (
  process.env.NEXT_PUBLIC_CONTENT_OS_MEDIA_URL ?? 'https://media.shimanto.xyz/media/content-os'
).replace(/\/+$/, '');

/**
 * Bump when the files in R2 change: the CDN caches by URL (a 404 cached before an upload
 * included), so a new version makes every link fresh.
 */
const MEDIA_VERSION = '20261026';

const url = (key: string) => `${CONTENT_OS_MEDIA}/${key}?v=${MEDIA_VERSION}`;

export type DemoGroup = keyof typeof data.groups;

/** A video with a light preview for cards and the original for the player. */
export interface DemoVideo {
  video: string;
  poster: string;
  full: string;
}

export interface FormatDemo extends DemoVideo {
  id: string;
  name: string;
  tagline: string;
  group: DemoGroup;
  aspect: '9:16' | '16:9' | '1:1';
  /** The same format at 16:9, when it has one. */
  wide?: DemoVideo;
}

export interface CarouselDemo {
  id: string;
  hook: string;
  caption: string;
  hashtags: string[];
  slides: Array<{ src: string; full: string }>;
}

export interface GraphicDemo {
  id: string;
  channel: string | null;
  series: { name: string } | null;
  hook: string;
  caption: string;
  hashtags: string[];
  image: string;
  full: string;
}

export interface RealDemo extends DemoVideo {
  id: string;
  title: string;
  brand: string;
  aspect: string;
}

/** A style engine clip (hand-painted, collage, 3D…), keyed by the copy's `beyond.styles[].id`. */
export interface BeyondDemo extends DemoVideo {
  id: string;
  aspect: string;
}

/** A brand host character drawn from a logo: a demo, its model sheet and its emotions. */
export interface HostDemo extends DemoVideo {
  sheet: string;
  sheetFull: string;
  emotions: string;
  emotionsFull: string;
}

const clip = <T extends DemoVideo>(c: T): T => ({
  ...c,
  video: url(c.video),
  poster: url(c.poster),
  full: url(c.full),
});

export const demoGroups = data.groups as Record<DemoGroup, string>;

export const storyDemo = clip(data.story as DemoVideo);

/**
 * The voiced Content OS film in its "cyber" cut (made in portal-walkthrough, `cosvoice3`), one per
 * page language: English narration, and the same picture re-timed to a Bangla voice (so it is
 * shorter). In R2 under `film/`.
 */
export const filmDemo = {
  en: {
    full: url('film/contentos-cyber-en.mp4'),
    poster: url('film/contentos-cyber-en.jpg'),
    length: '1:34',
  },
  bn: {
    full: url('film/contentos-cyber-bn.mp4'),
    poster: url('film/contentos-cyber-bn.jpg'),
    length: '1:20',
  },
} as const;

/**
 * The "What it does" cards on the landing page: one 8 s, 4:5 loop per job, made for the card
 * (portal-walkthrough `src/coscards`; stock footage from Mixkit, the AI stills from FLUX). In R2
 * under `cards/`, originals under `full/cards/`.
 */
export const CARD_DEMOS = [
  'clipping',
  'talking-head',
  'cinematic',
  'ai-video',
  'faceless',
  'carousels',
  'everything',
] as const;
/** Bump when a card's file is replaced in R2 (the CDN caches by URL). */
const CARD_VERSION = '2';
const cardUrl = (key: string) => `${CONTENT_OS_MEDIA}/${key}?v=${MEDIA_VERSION}.${CARD_VERSION}`;
export const cardDemo = (id: string): (DemoVideo & { aspect: '4:5' }) | null =>
  (CARD_DEMOS as readonly string[]).includes(id)
    ? {
        video: cardUrl(`cards/${id}.mp4`),
        poster: cardUrl(`cards/${id}.jpg`),
        full: cardUrl(`full/cards/${id}.mp4`),
        aspect: '4:5',
      }
    : null;

export const formatDemos: FormatDemo[] = (data.formats as FormatDemo[]).map((f) => ({
  ...clip(f),
  ...(f.wide ? { wide: clip(f.wide) } : {}),
}));

export const carouselDemos: CarouselDemo[] = (data.carousels as CarouselDemo[]).map((c) => ({
  ...c,
  slides: c.slides.map((s) => ({ src: url(s.src), full: url(s.full) })),
}));

export const graphicDemos: GraphicDemo[] = (data.graphics as GraphicDemo[]).map((g) => ({
  ...g,
  image: url(g.image),
  full: url(g.full),
}));

/** Shimanto's Bangla carousels and posts, for the Bangla page (`media/content-os/bn/`). */
export const bnCarouselDemos: CarouselDemo[] = (bnData.carousels as CarouselDemo[]).map((c) => ({
  ...c,
  slides: c.slides.map((s) => ({ src: url(s.src), full: url(s.full) })),
}));

export const bnGraphicDemos: GraphicDemo[] = (bnData.graphics as GraphicDemo[]).map((g) => ({
  ...g,
  image: url(g.image),
  full: url(g.full),
}));

export const realDemos = (data.real as RealDemo[]).map(clip);
export const beyondDemos = (data.beyond as BeyondDemo[]).map(clip);

const host = data.host as Partial<HostDemo>;
export const hostDemo: HostDemo | null =
  host.sheet && host.sheetFull && host.emotions && host.emotionsFull
    ? {
        ...clip(host as HostDemo),
        sheet: url(host.sheet),
        sheetFull: url(host.sheetFull),
        emotions: url(host.emotions),
        emotionsFull: url(host.emotionsFull),
      }
    : null;

/** Every video file on the page, counting 16:9 versions. */
export const videoDemoCount = formatDemos.reduce((n, f) => n + (f.wide ? 2 : 1), 0);
