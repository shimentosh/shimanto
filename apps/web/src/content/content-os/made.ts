import { CONTENT_OS_MEDIA } from './demos';

/**
 * Real videos people made with Content OS, shown in the "Made with Content OS" section of the
 * landing page, grouped by what the system was used for.
 *
 * To add one: append an entry.
 * - YouTube: `id` is the part after `youtu.be/` or `v=`; the thumbnail comes from YouTube.
 * - Facebook / Instagram / TikTok: paste the `url`, and upload a thumbnail to R2 under
 *   `media/content-os/made/<file>.jpg` (their own image links expire), then name it in `thumb`.
 * `title` and `channel` as they appear on the platform; `stat` only if it is true today.
 */
export type MadeUse = 'faceless' | 'reels' | 'clipping' | 'talking' | 'carousel';

export type MadeItem = {
  use: MadeUse;
  title: string;
  channel?: string;
  /** A real number from the platform, e.g. "2.7M views". Leave out rather than guess. */
  stat?: string;
} & (
  | { platform: 'YouTube'; id: string; short?: boolean }
  // `wide` for a 16:9 video; these platforms' videos are shown 9:16 otherwise.
  | { platform: 'Facebook' | 'Instagram' | 'TikTok'; url: string; thumb: string; wide?: boolean }
);

const thumb = (file: string) => `${CONTENT_OS_MEDIA}/made/${file}`;

export const MADE: MadeItem[] = [
  {
    use: 'reels',
    platform: 'Facebook',
    url: 'https://www.facebook.com/reel/2397347854349070',
    thumb: thumb('fb-2397347854349070.jpg'),
    title: 'The same child in two homes',
    stat: '2.7M views',
  },
  {
    use: 'faceless',
    platform: 'Facebook',
    url: 'https://www.facebook.com/reel/1030541543419549',
    thumb: thumb('fb-1030541543419549.jpg'),
    wide: true,
    title: 'আম্মার প্রিয় পোড়া ভাত',
    channel: 'মানচিত্রে ইতিহাস',
    stat: '30K views',
  },
  {
    use: 'faceless',
    platform: 'YouTube',
    id: '3o7N4O__QOU',
    title: 'What Happens to Your Brain When You Stop Scrolling for 30 Days',
    channel: 'Daily Dose of Mind',
  },
  {
    use: 'faceless',
    platform: 'YouTube',
    id: 'cIT3QMPhiec',
    title: 'Why You’re Tired After Doing Nothing (7 Hidden Reasons)',
    channel: 'Daily Dose of Mind',
  },
];
