'use client';

/* eslint-disable @next/next/no-img-element -- small pre-sized posters and slides */
import { Icon, cn, useInView, usePrefersReducedMotion } from '@shimanto/ui';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ContentOsCopy } from '@/content/content-os';
import { SocialIcon } from '@/components/page/social-icon';
import { type ChatSound, armChatSound, playChatSound } from './chat-sound';

export interface ChatAttachments {
  /** First slides of a real carousel (4:5). */
  carousel: string[];
  reel: { video: string; poster: string };
  post: { image: string; caption: string };
  youtube: { video: string; poster: string };
  /** Posters of the Shorts cut from the YouTube video (9:16). */
  shorts: string[];
}

type Bot = ContentOsCopy['bot'];
type Chat = Bot['chats'][number];

/** Seconds per phase. Typing is per character. */
const TYPE_MS = 28;
const STEP_MS = 750;
const HOLD_MS = 4200;
/** How long the growth finale stays up before the chats start over. */
const FINALE_MS = 6500;

// Sound on/off, remembered in this browser ("off" = muted). On by default; nothing plays anyway
// until the visitor's first interaction with the page.
const SOUND_KEY = 'cos-chat-sound';
const soundStore = {
  subscribe(onChange: () => void) {
    window.addEventListener('storage', onChange);
    window.addEventListener(SOUND_KEY, onChange);
    return () => {
      window.removeEventListener('storage', onChange);
      window.removeEventListener(SOUND_KEY, onChange);
    };
  },
  get: () => localStorage.getItem(SOUND_KEY) !== 'off',
  set(on: boolean) {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
    window.dispatchEvent(new Event(SOUND_KEY));
  },
};

function Speaker({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-3.5" aria-hidden="true">
      <path
        d="M4 10v4h4l5 4V6L8 10H4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {on ? (
        <path
          d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ) : (
        <path d="m16 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}

const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : `${(n / 1000).toFixed(1)}K`;

/** Counts up from 0 over ~1.6s after mounting. */
function useCountUp(to: number) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1600);
      setValue(to * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return value;
}

const CONFETTI = ['bg-spark', 'bg-create', 'bg-signal', 'bg-idea', 'bg-build'];

/** The payoff after the last chat: an example channel's month, climbing, with confetti. */
function Finale({ copy }: { copy: Bot['finale'] }) {
  const views = useCountUp(1_240_000);
  const subs = useCountUp(12_400);
  const bars = [8, 10, 9, 14, 13, 19, 24, 22, 31, 38, 46, 60, 74, 92];
  return (
    <div className="cos-rise relative space-y-2">
      <div
        aria-hidden="true"
        className="confetti pointer-events-none absolute -inset-x-4 -top-60 h-0"
      >
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className={cn(
              'confetti-bit absolute top-0 block h-2.5 w-1.5 rounded-sm',
              CONFETTI[i % CONFETTI.length],
            )}
            style={{
              left: `${(i * 97) % 100}%`,
              animationDelay: `${(i % 10) * 0.07}s`,
              animationDuration: `${1.5 + (i % 5) * 0.25}s`,
              ['--drift' as string]: `${((i * 37) % 100) - 50}px`,
              ['--spin' as string]: `${(i % 2 ? 1 : -1) * (360 + i * 20)}deg`,
            }}
          />
        ))}
      </div>
      <p className="text-[15px] leading-snug text-[#F3EFE4]">{copy.intro}</p>
      <div className="rounded-[14px] bg-gradient-to-br from-[#2E9BF7]/20 via-white/[0.04] to-[#3DDC84]/15 p-3.5 ring-1 ring-white/10">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-[#B9B4A7]">{copy.title}</p>
          <span className="rounded-pill bg-white/10 px-2 py-0.5 text-[10px] text-[#B9B4A7]">
            {copy.example}
          </span>
        </div>
        <div className="mt-2 flex items-end justify-between gap-3">
          <div>
            <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-[#F3EFE4] tabular-nums">
              {compact(views)}
            </p>
            <p className="mt-1 text-xs text-[#B9B4A7]">
              {copy.views} ·{' '}
              <span className="text-build font-semibold tabular-nums">+{compact(subs)}</span>{' '}
              {copy.subs}
            </p>
          </div>
          <span className="rounded-pill animate-pulse bg-[#F5B83D] px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-[#0E0F0C]">
            🔥 {copy.viral}
          </span>
        </div>
        <div className="mt-3 flex h-12 items-end gap-1">
          {bars.map((h, i) => (
            <span
              key={i}
              className="cos-rise flex-1 rounded-t-[3px] bg-gradient-to-t from-[#2E9BF7] to-[#3DDC84]"
              style={{ height: `${h}%`, animationDelay: `${i * 60}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** The Content OS mark on a dark tile: the bot's avatar. */
export function BotMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-9 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-[#14171c] ring-1 ring-white/10',
        className,
      )}
    >
      <img
        src="/content-os/mark.webp"
        alt=""
        width={128}
        height={128}
        className="size-[66%] object-contain"
      />
    </span>
  );
}

type MockCopy = Bot['mock'];

/** The poster's row on a mock: avatar, name, a small line, and the platform's logo. */
function MockHead({
  platform,
  name,
  sub,
}: {
  platform: 'YouTube' | 'TikTok' | 'Instagram' | 'Facebook';
  name: string;
  sub: string;
}) {
  return (
    <div className="flex items-center gap-2 px-2.5 py-2">
      <BotMark className="size-7 rounded-full" />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-[12px] font-semibold text-[#F3EFE4]">{name}</p>
        <p className="truncate text-[10px] text-[#8b877c]">{sub}</p>
      </div>
      <SocialIcon platform={platform} className="size-5 rounded-full" />
    </div>
  );
}

/** Like, comment, share: the row under a post, drawn small. */
function MockActions({ icons }: { icons: Array<'heart' | 'chat' | 'send'> }) {
  return (
    <div className="flex items-center gap-3 px-2.5 py-2 text-[#B9B4A7]">
      {icons.map((icon) => (
        <Icon key={icon} name={icon} className="size-4" />
      ))}
    </div>
  );
}

const mockCard = 'cos-rise overflow-hidden rounded-[14px] bg-[#0f1113] ring-1 ring-white/12';

/** What the bot made, shown where it will live: a YouTube card, a Short, an Instagram or Facebook post. */
function Attachment({
  show,
  files,
  mock,
}: {
  show: Chat['show'];
  files: ChatAttachments;
  mock: MockCopy;
}) {
  if (show === 'carousel') {
    return (
      <div className={cn(mockCard, 'w-[78%]')}>
        <MockHead platform="Instagram" name={mock.handle} sub={mock.ready} />
        <div className="flex snap-x gap-1 overflow-hidden">
          {files.carousel.slice(0, 3).map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              width={360}
              height={450}
              className={cn(
                'cos-rise aspect-[4/5] object-cover',
                i === 0 ? 'w-[72%] shrink-0' : 'w-[40%] shrink-0 opacity-70',
              )}
              style={{ animationDelay: `${i * 90}ms` }}
            />
          ))}
        </div>
        <div className="flex items-center justify-between pr-2.5">
          <MockActions icons={['heart', 'chat', 'send']} />
          <span aria-hidden="true" className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={cn('size-1 rounded-full', i === 0 ? 'bg-signal' : 'bg-white/25')}
              />
            ))}
          </span>
        </div>
      </div>
    );
  }
  if (show === 'reel') {
    return (
      <div className="cos-rise relative aspect-[9/16] w-[48%] overflow-hidden rounded-[18px] bg-black ring-1 ring-white/15">
        <video
          src={files.reel.video}
          poster={files.reel.poster}
          autoPlay
          muted
          loop
          playsInline
          className="size-full object-cover"
        />
        <span className="absolute top-2 left-2">
          <SocialIcon platform="TikTok" className="size-6 rounded-full" />
        </span>
        <span className="absolute right-1.5 bottom-12 flex flex-col items-center gap-2.5 text-white drop-shadow">
          <Icon name="heart" className="size-5" />
          <Icon name="chat" className="size-5" />
          <Icon name="send" className="size-5" />
        </span>
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 pt-6 pb-2">
          <span className="block truncate text-[11px] font-semibold text-white">{mock.handle}</span>
          <span className="block truncate text-[10px] text-white/75">{mock.ready}</span>
        </span>
      </div>
    );
  }
  if (show === 'youtube') {
    // The long video as a YouTube card, then the Shorts cut from it: one request, several kinds of work.
    return (
      <div className="cos-rise space-y-2">
        <div className={cn(mockCard, 'shadow-[0_18px_50px_-20px_rgba(255,0,0,0.45)]')}>
          <div className="relative">
            <video
              src={files.youtube.video}
              poster={files.youtube.poster}
              autoPlay
              muted
              loop
              playsInline
              className="aspect-video w-full object-cover"
            />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
              <span className="block h-full w-[38%] bg-[#FF0033]" />
            </span>
          </div>
          <MockHead platform="YouTube" name={mock.channel} sub={mock.ready} />
        </div>
        {files.shorts.length > 0 && (
          <div className="flex items-end gap-2">
            {files.shorts.map((src, i) => (
              <span
                key={src}
                className="cos-rise relative aspect-[9/16] w-[22%] overflow-hidden rounded-[10px] ring-1 ring-white/15"
                style={{ animationDelay: `${150 + i * 120}ms` }}
              >
                <img src={src} alt="" width={180} height={320} className="size-full object-cover" />
                <span className="absolute top-1 left-1">
                  <SocialIcon
                    platform={i === 1 ? 'Instagram' : i === 2 ? 'TikTok' : 'YouTube'}
                    className="size-4 rounded-full"
                  />
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <div className={cn(mockCard, 'w-[82%]')}>
      <MockHead platform="Facebook" name={mock.channel} sub={mock.draft} />
      <p className="line-clamp-2 px-2.5 pb-2 text-[12px] leading-snug text-[#B9B4A7]">
        {files.post.caption}
      </p>
      <img
        src={files.post.image}
        alt=""
        width={360}
        height={450}
        className="aspect-[5/4] w-full object-cover object-top"
      />
      <MockActions icons={['heart', 'chat', 'send']} />
    </div>
  );
}

/**
 * While the steps run: how far along it is, and the outline of what is being made (the same shape
 * the finished files take), so the chat is never an empty box.
 */
function Working({ show, at, of }: { show: Chat['show']; at: number; of: number }) {
  const block = 'animate-pulse rounded-[10px] bg-white/[0.07] ring-1 ring-white/10';
  return (
    <div className="cos-rise space-y-3 pt-1">
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <span
          className="from-signal to-build block h-full rounded-full bg-gradient-to-r transition-[width] duration-700 ease-out"
          style={{ width: `${Math.min(96, (at / (of + 1)) * 100)}%` }}
        />
      </div>
      {show === 'carousel' && (
        <div className="grid grid-cols-4 gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={cn(block, 'aspect-[4/5]')}
              style={{ animationDelay: `${i * 120}ms` }}
            />
          ))}
        </div>
      )}
      {show === 'reel' && <span className={cn(block, 'block aspect-[9/16] w-[46%]')} />}
      {show === 'youtube' && (
        <div className="space-y-2">
          <span className={cn(block, 'grid aspect-video w-full place-items-center')}>
            <Icon name="play" className="size-6 text-white/25" />
          </span>
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cn(block, 'aspect-[9/16] w-[22%]')}
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </div>
        </div>
      )}
      {show === 'post' && (
        <div className="grid grid-cols-[42%_1fr] gap-3">
          <span className={cn(block, 'aspect-[4/5]')} />
          <span className="space-y-2 self-center">
            {[100, 92, 96, 70].map((w) => (
              <span
                key={w}
                className="block h-2.5 animate-pulse rounded-full bg-white/[0.08]"
                style={{ width: `${w}%` }}
              />
            ))}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Content OS as a bot: a chat that types a request, shows what it does, and replies with a real
 * output, cycling through carousels, reels, posts and YouTube. Pausable; static under reduced
 * motion, where the chips switch chats by hand.
 */
export function BotChat({ bot, files }: { bot: Bot; files: ChatAttachments }) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  // Characters typed, then steps shown; past the last step the reply shows.
  const [typed, setTyped] = useState(0);
  const [steps, setSteps] = useState(0);
  const [paused, setPaused] = useState(false);
  const [finale, setFinale] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const visible = useInView(root, { once: false, rootMargin: '0px' });
  const soundOn = useSyncExternalStore(soundStore.subscribe, soundStore.get, () => true);
  const chat = bot.chats[index]!;
  const last = index === bot.chats.length - 1;
  const done = reduced || steps > chat.steps.length;
  const shownTyped = reduced ? chat.prompt.length : typed;
  const sent = shownTyped >= chat.prompt.length;

  useEffect(() => {
    if (reduced || paused) return;
    let delay: number;
    let next: () => void;
    if (!sent) {
      delay = TYPE_MS;
      next = () => setTyped((n) => n + 1);
    } else if (steps <= chat.steps.length) {
      delay = steps === 0 ? 450 : STEP_MS;
      next = () => setSteps((n) => n + 1);
    } else if (last && !finale) {
      // After the last chat, show what a month of this does to a channel.
      delay = HOLD_MS;
      next = () => setFinale(true);
    } else {
      delay = finale ? FINALE_MS : HOLD_MS;
      next = () => {
        setFinale(false);
        setIndex((i) => (i + 1) % bot.chats.length);
        setTyped(0);
        setSteps(0);
      };
    }
    const t = setTimeout(next, delay);
    return () => clearTimeout(t);
  }, [reduced, paused, sent, steps, typed, chat.steps.length, bot.chats.length, last, finale]);

  // Sound: unlocked by the visitor's first interaction; only while the chat is on screen.
  useEffect(() => armChatSound(), []);
  const cue = (sound: ChatSound) => {
    if (!reduced && soundOn && visible && !paused && document.visibilityState === 'visible') {
      playChatSound(sound);
    }
  };
  const cueRef = useRef(cue);
  useEffect(() => {
    cueRef.current = cue;
  });
  useEffect(() => {
    if (sent && steps === 0) cueRef.current('send');
  }, [sent, steps, index]);
  useEffect(() => {
    if (steps > 0 && steps <= chat.steps.length) cueRef.current('step');
    if (steps === chat.steps.length + 1) cueRef.current('reply');
  }, [steps, chat.steps.length]);
  useEffect(() => {
    if (finale) cueRef.current('jackpot');
  }, [finale]);

  // Keep the newest line in view inside the chat (never scrolls the page).
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [steps, done, reduced, finale]);

  const choose = (i: number) => {
    setFinale(false);
    setIndex(i);
    setTyped(0);
    setSteps(0);
  };

  return (
    <div
      ref={root}
      role="group"
      aria-label={bot.label}
      className="overflow-hidden rounded-[24px] bg-[#16181a]/85 shadow-[0_40px_120px_-30px_rgba(46,155,247,0.45)] ring-1 ring-white/10 backdrop-blur-xl"
    >
      {/* Title bar */}
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <BotMark />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium text-[#F3EFE4]">{bot.name}</p>
          <p className="flex items-center gap-1.5 text-xs text-[#B9B4A7]">
            <span aria-hidden="true" className="bg-build size-1.5 rounded-full" />
            {bot.status}
          </p>
        </div>
        {!reduced && (
          <button
            type="button"
            onClick={() => soundStore.set(!soundOn)}
            className="grid size-8 place-items-center rounded-full text-[#B9B4A7] ring-1 ring-white/15 hover:text-[#F3EFE4]"
            aria-label={soundOn ? bot.soundOff : bot.soundOn}
            aria-pressed={soundOn}
          >
            <Speaker on={soundOn} />
          </button>
        )}
        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="grid size-8 place-items-center rounded-full text-[#B9B4A7] ring-1 ring-white/15 hover:text-[#F3EFE4]"
            aria-label={paused ? bot.play : bot.pause}
          >
            {paused ? (
              <Icon name="play" className="size-3.5" />
            ) : (
              <span aria-hidden="true" className="flex gap-0.5">
                <span className="h-3 w-[3px] rounded bg-current" />
                <span className="h-3 w-[3px] rounded bg-current" />
              </span>
            )}
          </button>
        )}
      </div>

      {/* Messages (decorative motion; the group label says what it shows) */}
      <div
        ref={scroller}
        aria-hidden="true"
        className="h-[400px] space-y-4 overflow-hidden bg-[radial-gradient(120%_70%_at_100%_0%,rgba(46,155,247,0.10),transparent_60%)] px-4 py-5 sm:h-[460px] sm:px-5"
      >
        <div className="flex justify-end">
          <p className="max-w-[85%] rounded-[16px] rounded-br-[4px] bg-[#2E9BF7] px-4 py-2.5 text-[15px] leading-snug text-[#0E0F0C]">
            {chat.prompt.slice(0, shownTyped)}
            {!sent && <span className="cos-caret">▍</span>}
          </p>
        </div>

        {sent && (
          <div className="flex gap-3">
            <BotMark className="size-7 rounded-[8px] text-[10px]" />
            <div className="min-w-0 flex-1 space-y-2">
              {!reduced && steps === 0 && (
                <span className="inline-flex items-center gap-1 rounded-[14px] rounded-bl-[4px] bg-white/[0.06] px-3.5 py-3 ring-1 ring-white/10">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="size-1.5 animate-bounce rounded-full bg-[#B9B4A7]"
                      style={{ animationDelay: `${i * 140}ms` }}
                    />
                  ))}
                </span>
              )}
              <ul className="space-y-1.5">
                {chat.steps.map((step, i) =>
                  reduced || i < steps ? (
                    <li
                      key={step}
                      className="cos-rise flex items-center gap-2 text-[13px] text-[#B9B4A7]"
                    >
                      {reduced || i < steps - 1 || done ? (
                        <Icon name="check" className="text-build size-3.5 shrink-0" />
                      ) : (
                        <span className="border-signal size-3.5 shrink-0 animate-spin rounded-full border-2 border-t-transparent" />
                      )}
                      {step}
                    </li>
                  ) : null,
                )}
              </ul>
              {!done && steps > 0 && <Working show={chat.show} at={steps} of={chat.steps.length} />}
              {done && (
                <div className="cos-rise space-y-3">
                  <p className="text-[15px] leading-snug text-[#F3EFE4]">{chat.reply}</p>
                  <Attachment show={chat.show} files={files} mock={bot.mock} />
                </div>
              )}
              {finale && <Finale copy={bot.finale} />}
            </div>
          </div>
        )}
      </div>

      {/* Prompt chips: switch chats by hand */}
      <div className="border-t border-white/10 px-3 py-3">
        <div className="flex [scrollbar-width:none] gap-2 overflow-x-auto">
          {bot.chats.map((c, i) => (
            <button
              key={c.prompt}
              type="button"
              onClick={() => choose(i)}
              aria-pressed={i === index}
              className={cn(
                'rounded-pill inline-flex shrink-0 items-center gap-1.5 py-1 pr-3 pl-1 text-xs whitespace-nowrap ring-1 transition-colors',
                i === index
                  ? 'bg-[#F3EFE4] text-[#0E0F0C] ring-transparent'
                  : 'text-[#B9B4A7] ring-white/15 hover:text-[#F3EFE4]',
              )}
            >
              {'platform' in c.chipIcon ? (
                <SocialIcon platform={c.chipIcon.platform} className="size-5 rounded-full" />
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-5 place-items-center rounded-full',
                    i === index ? 'bg-[#0E0F0C] text-[#F3EFE4]' : 'bg-white/10',
                  )}
                >
                  <Icon name={c.chipIcon.icon} className="size-3" />
                </span>
              )}
              {c.chip}
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-[14px] bg-white/[0.05] px-4 py-3 text-[14px] text-[#8b877c] ring-1 ring-white/10">
          <span className="flex-1 truncate">{bot.placeholder}</span>
          <span
            aria-hidden="true"
            className="bg-signal grid size-7 place-items-center rounded-full text-[#0E0F0C]"
          >
            <Icon name="send" className="size-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
