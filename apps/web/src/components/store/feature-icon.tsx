import { type Accent, Icon, type IconName, cn } from '@shimanto/ui';

/**
 * Icons for product copy that has none of its own (features, what's included, specs), picked
 * from the words, in English and Bangla. First match wins, so the more specific rules go first.
 */
const RULES: Array<[RegExp, IconName]> = [
  [/github|repository|repo\b|git pull/i, 'github'],
  [/skill|agent|claude|\bai\b/i, 'cpu'],
  [/source code|সোর্স|\bcode\b|কোড/i, 'code'],
  [/update|আপডেট/i, 'repeat'],
  [/sync|team|টিম/i, 'users'],
  [/setup|সেটআপ|install|ইনস্টল|guide|গাইড|health|doctor/i, 'wrench'],
  [/studio|স্টুডিও|dashboard/i, 'monitor'],
  [/voice|ভয়েস|কণ্ঠ|audio|অডিও/i, 'mic'],
  [/reel|video|ভিডিও|youtube|shorts|render/i, 'video'],
  [/carousel|ক্যারোসেল|পোস্ট|post|graphic|template|layout/i, 'grid'],
  [/check|চেক|quality|কোয়ালিটি/i, 'shield'],
  [/file|ফাইল|account|অ্যাকাউন্ট|private|privacy/i, 'lock'],
  [/brand|ব্র্যান্ড|memory|মেমরি|মনে রাখে/i, 'palette'],
  [/\bask\b|বলুন|কথায়|shortcut|command|chat/i, 'chat'],
  [/format|headline|motion|স্টাইল|style/i, 'layers'],
  [/idea|আইডিয়া/i, 'bulb'],
  [/version/i, 'tag'],
  [/deliver/i, 'download'],
  [/require|needs/i, 'list'],
];

/** The icon for a line of copy; the second text is tried when the first matches nothing. */
export function iconFor(text: string, fallback?: string): IconName {
  for (const source of [text, fallback ?? '']) {
    for (const [pattern, icon] of RULES) if (pattern.test(source)) return icon;
  }
  return 'spark';
}

/** Accents in turn, so a grid of icons isn't one colour. */
export const TONES: Accent[] = ['signal', 'build', 'create', 'spark', 'idea'];

const tile: Record<Accent, string> = {
  build: 'bg-build/15 text-build',
  create: 'bg-create/15 text-create',
  spark: 'bg-spark/25 text-ink',
  signal: 'bg-signal/15 text-signal',
  idea: 'bg-idea/30 text-ink',
};

/** An icon on a soft tile in one of the five accents. */
export function IconTile({
  icon,
  tone,
  size = 'md',
  className,
}: {
  icon: IconName;
  tone: Accent;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center',
        size === 'sm' ? 'size-8 rounded-[10px]' : 'size-11 rounded-[14px]',
        tile[tone],
        className,
      )}
    >
      <Icon name={icon} className={size === 'sm' ? 'size-4' : 'size-5'} />
    </span>
  );
}
