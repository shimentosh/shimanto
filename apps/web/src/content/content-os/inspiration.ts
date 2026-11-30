import { CONTENT_OS_MEDIA } from './demos';

/**
 * Other creators' reels that are doing well, shown on the Content OS landing page's wall as
 * inspiration: the kinds of content the product is built to make. They are NOT made with Content OS
 * and each card says whose it is; videos really made with it go in made.ts instead.
 *
 * A card shows a small thumbnail (R2: `media/content-os/made/ig-<id>.jpg`, 720px on the long side)
 * and opens Instagram's own embed. To add one: the code after instagram.com/p/ or /reel/, the
 * account's name, and upload its thumbnail under that key.
 */
export const inspirationThumb = (id: string) => `${CONTENT_OS_MEDIA}/made/ig-${id}.jpg`;

export const INSPIRATION: Array<{ id: string; by: string }> = [
  { id: 'DdrV62axEVr', by: 'Sairam Veereddy' },
  { id: 'DfY3CZ_BkXd', by: 'Do Agenticly' },
  { id: 'DfhumMUEbCu', by: 'Shane Duggan' },
  { id: 'DfFKLr2gao6', by: 'Elian Vox' },
  { id: 'DfURhDBkzpw', by: 'Meghana Chandani' },
  { id: 'DfN_Zw2iQtY', by: 'Avi Grondin' },
  { id: 'DfOm-NzEbw0', by: 'madgeniusprevis' },
  { id: 'De-vYtvinJB', by: 'Ibra AI' },
  { id: 'DfLENmoO7e7', by: 'Your Trainer Arc' },
  { id: 'DfKnQ97hvmE', by: 'Elian Vox' },
  { id: 'DfKEQRUoIyd', by: 'Adilet' },
  { id: 'DfFdUJLlSl9', by: 'Keshan' },
  { id: 'DeUQm8QzyJS', by: 'Shane Duggan' },
  { id: 'DfII6u2Nl_p', by: 'Gian Angioletti' },
  { id: 'DfEpwT9SRHe', by: 'BreakingBreach' },
  { id: 'De_3hwXIBYi', by: 'Adilet' },
  { id: 'DeuTZmsxdzS', by: 'Neuron Visuals' },
  { id: 'DfCGNT9ldeb', by: 'The Creative Dudes' },
  { id: 'De_3AsJO9Ah', by: 'TAPPI' },
  { id: 'De3j7xpoPJj', by: 'Zhakko' },
  { id: 'DfEFBQ4PW5N', by: 'BYBO' },
  { id: 'De-YnCbAq3g', by: 'Your Trainer Arc' },
  { id: 'De2Ap1yEUJ2', by: 'Gui Paulino' },
  { id: 'De5Ur0HNvIt', by: 'Gui Paulino' },
  { id: 'De6cx6MRxbZ', by: 'Adilet' },
  { id: 'De5dsuzDx6X', by: 'Jesse Rurka' },
  { id: 'De167Hmhesj', by: 'Aperture Motion' },
  { id: 'Detu9zAKHHa', by: 'Farshan Mohd' },
  { id: 'Dew02u3FTfe', by: 'Jesse Rurka' },
];

/**
 * Bangla pages' Facebook videos that are doing well: the same idea, shown first on the Bangla
 * page. `id` is the number in facebook.com/reel/<id>; the thumbnail is `made/fbr-<id>.jpg` in R2.
 * `stat` is what Facebook showed on the day it was added; `wide` for a 16:9 video.
 */
export const BN_INSPIRATION: Array<{ id: string; by: string; stat?: string; wide?: boolean }> = [
  { id: '4506449049685068', by: 'Kidspare', stat: '2.7M views' },
  { id: '2222107081989847', by: 'StoryLab Bangla', stat: '2.3M views' },
  { id: '4460247947452850', by: 'Jibonjapon', stat: '1.3M views' },
  { id: '1761857395503517', by: 'Sohan’s Universe', stat: '547K views', wide: true },
  { id: '2151995298858519', by: 'Islam Vibes', stat: '489K views', wide: true },
  { id: '1152149180733064', by: 'Bulbul Islam', stat: '365K views' },
  { id: '1476122120642696', by: 'Syed Mahbubur Rahman Ridwhen', stat: '137K views', wide: true },
  { id: '2665579983914073', by: 'Jubair Talks' },
  { id: '1010886322061836', by: 'Toon Golpo' },
];
export const bnInspirationThumb = (id: string) => `${CONTENT_OS_MEDIA}/made/fbr-${id}.jpg`;
