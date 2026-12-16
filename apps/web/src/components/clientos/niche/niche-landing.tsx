/* eslint-disable @next/next/no-img-element -- screenshots on R2 and logos, pre-sized */
import { Icon, type IconName, cn } from '@shimanto/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { TrackViewItem } from '@/components/analytics/analytics';
import { StoryVideo } from '@/components/content-os/media';
import { OrderModal } from '@/components/content-os/order-modal';
import { JsonLd } from '@/components/page/json-ld';
import { CLIENTOS_BD } from '@/content/clientos-bd';
import { clientOsBdV2 } from '@/content/clientos-bd-v2';
import {
  GUIDES,
  NICHE_LINKS,
  SLIDES,
  type NicheCopy,
  type NicheSlug,
  type ShotKey,
  nicheShared as s,
  shot,
  uiPhone,
  uiShot,
} from '@/content/clientos-bd-niches';
import type { ManualWallet } from '@/lib/manual-wallets';
import { absoluteUrl } from '@/lib/site';
import { type StoreProduct, formatPrice, majorUnits } from '@/lib/store';
import { clientOsOffer } from '../parts';
import { CallMock } from './call-mock';
import { FeatureSlider } from './feature-slider';
import { FilmButton } from './film-button';
import { Rivals } from './rivals';
import { ScreenGallery } from './screen-gallery';
import { AutoHideHeader } from './scroll-chrome';
import { Roadmap } from './roadmap';
import { LinksScreen, VideoScreen } from './hero-screens';
import {
  ACCENT,
  ACCENT_SOFT,
  BrandMarquee,
  DreamBento,
  Glow,
  Head,
  MonoLabel,
  StatsBanner,
  Journey,
  WIDE,
  bn,
  card,
  dots,
} from './niche-parts';
import { HostCta, HostPhoto } from './host-cta';
import { LaunchBar, OfferClock } from './launch-bar';
import { MessScene } from './mess-scene';
import { OwnSection } from './own-section';
import { DiySection } from './diy-section';
import { StayPopup } from './stay-popup';
import { ToolsStrip } from './tools-strip';

/** A label lower-cased at the start, to sit inside a sentence: "One-time payment" → "one-time payment". */
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** Taka to the dollar, the rate the page's price comparisons use. */
const TAKA_PER_DOLLAR = 122;

/** The film: ClientOS in Bangla, with a voice, 90 seconds at 1440p. */
const FILM = { ...clientOsBdV2.hero.film, width: 2560, height: 1440 };

/** bKash and Nagad, with their own logos (the store's checkout takes both). */
const PAY = '/content-os/brands/pay';
const WALLETS = [
  { name: 'bKash', logo: `${PAY}/bkash.png`, color: '#E2136E' },
  { name: 'Nagad', logo: `${PAY}/nagad.png`, color: '#EC1C24' },
] as const;

/** A section: room above and below, the page's full width, and a stop for the menu's links. */
function Section({
  id,
  labelledBy,
  className,
  children,
}: {
  id?: string;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn('scroll-mt-24 py-16 md:py-28', className)}
    >
      <div className={WIDE}>{children}</div>
    </section>
  );
}

/** The buy button: a link to the checkout, orange, or a plain "coming soon" before the sale. */
function Buy({
  href,
  label,
  comingSoon,
  small = false,
  ghost = false,
  className,
}: {
  href: string | null;
  label: string;
  comingSoon: string;
  small?: boolean;
  /** A quiet glass button, for when booking the demo is the main ask. */
  ghost?: boolean;
  className?: string;
}) {
  const base = cn(
    'inline-flex items-center justify-center gap-2 rounded-full text-center font-semibold whitespace-nowrap',
    small ? 'h-10 px-4 text-[15px]' : 'h-[52px] px-7 text-[17px]',
    className,
  );
  return href ? (
    <Link
      href={href}
      className={cn(
        base,
        ghost
          ? 'bg-white/[0.04] font-medium text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/[0.08] active:scale-[0.98]'
          : 'text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_30px_-8px_rgba(253,65,5,0.75)] transition hover:brightness-110 active:scale-[0.98]',
      )}
      style={ghost ? undefined : { background: `linear-gradient(180deg, #ff5a1f, ${ACCENT})` }}
    >
      {label}
    </Link>
  ) : (
    <span className={cn(base, 'bg-white/[0.06] text-[#a1a1aa]')}>{comingSoon}</span>
  );
}

/** Where the live demo is booked: a WhatsApp chat, with the message already written for them. */
function bookHref(slug: NicheSlug) {
  const text = s.book.message.replace('{audience}', s.book.audience[slug]);
  return `https://wa.me/${CLIENTOS_BD.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** WhatsApp's mark, white, for buttons that open a chat. */
function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <img
      src="/clientos/brands/color/whatsapp.svg"
      alt=""
      width={18}
      height={18}
      className={cn('brightness-0 invert', className)}
    />
  );
}

/** The main ask: book a free live demo, which opens WhatsApp in a new tab. Orange, like buying. */
function Book({
  href,
  label,
  small = false,
  className,
}: {
  href: string;
  label: string;
  small?: boolean;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full text-center font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_30px_-8px_rgba(253,65,5,0.75)] transition hover:brightness-110 active:scale-[0.98]',
        small ? 'h-10 px-4 text-[15px]' : 'h-[52px] px-7 text-[17px]',
        className,
      )}
      style={{ background: `linear-gradient(180deg, #ff5a1f, ${ACCENT})` }}
    >
      <WhatsAppGlyph className={small ? 'size-4' : 'size-[18px]'} />
      {label}
      <span className="sr-only"> {s.newTab}</span>
    </a>
  );
}

/** A macOS window in dark mode: the title bar with its three lights, the address in the middle. */
function Window({
  url,
  children,
  className,
}: {
  url: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[14px] bg-[#0f0f12] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_40px_120px_-40px_rgba(0,0,0,0.9)] md:rounded-[18px]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="flex h-8 items-center border-b border-white/[0.06] bg-[#17171a] px-3 md:h-10 md:px-4"
      >
        <span className="flex w-12 gap-1.5 md:w-14 md:gap-2">
          {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
            <span
              key={color}
              className="size-2.5 rounded-full md:size-3"
              style={{ backgroundColor: color }}
            />
          ))}
        </span>
        <span className="mx-auto max-w-[70%] truncate rounded-[6px] bg-white/[0.06] px-3 py-0.5 text-[11px] text-white/50 md:text-xs">
          {url}
        </span>
        <span className="w-12 md:w-14" />
      </div>
      {children}
    </div>
  );
}

/**
 * A real screenshot. A whole 1600px screen shrunk to a phone is too small to read, so on a phone
 * (`crop="phone"`) or always (`crop="always"`, the smaller cards) it shows the screen's working
 * part bigger: past the sidebar, the top of the page.
 */
function Screenshot({
  name,
  alt,
  crop,
  eager = false,
}: {
  name: ShotKey;
  alt: string;
  crop: 'phone' | 'always';
  eager?: boolean;
}) {
  const image = shot(name);
  const always = crop === 'always';
  return (
    <div className={cn('relative aspect-[4/3] overflow-hidden', !always && 'md:aspect-auto')}>
      <img
        src={image.src}
        srcSet={`${image.small} 900w, ${image.src} 1600w`}
        sizes={always ? '(max-width: 767px) 150vw, 900px' : '(max-width: 767px) 180vw, 1240px'}
        width={image.width}
        height={image.height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        className={cn(
          'absolute top-0 left-[-26%] h-auto w-[180%] max-w-none',
          !always && 'md:static md:w-full',
        )}
      />
    </div>
  );
}

/** Fiverr's wordmark, drawn in type: light letters for a dark page, and the green full stop. */
function FiverrLogo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Fiverr"
      className={cn('inline-flex items-baseline leading-none font-extrabold', className)}
      style={{
        fontFamily: 'var(--font-inter-tight), Helvetica, Arial, sans-serif',
        letterSpacing: '-0.05em',
        color: '#e4e4e7',
      }}
    >
      fiverr<span style={{ color: '#1dbf73' }}>.</span>
    </span>
  );
}

/** The ClientOS sparkle, on its own. */
function Mark({ className }: { className?: string }) {
  return (
    <img
      src="/clientos/mark.svg"
      alt=""
      width={40}
      height={40}
      className={cn('size-5', className)}
    />
  );
}

/** A mark in a small round badge: orange for what ClientOS does, grey for how it is now. */
function Tick({ icon, tone }: { icon: IconName; tone: 'accent' | 'grey' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full',
        tone === 'grey' && 'bg-white/[0.07] text-[#a1a1aa]',
      )}
      style={tone === 'accent' ? { backgroundColor: ACCENT_SOFT, color: '#ff7a45' } : undefined}
    >
      <Icon name={icon} className="size-3" />
    </span>
  );
}

/** The saving against the price elsewhere, as a small orange chip. */
function Saving({ children }: { children: ReactNode }) {
  return (
    <span
      className="rounded-full px-2 py-0.5 text-[13px] font-semibold ring-1 ring-[#fd4105]/30"
      style={{ backgroundColor: ACCENT_SOFT, color: '#ff7a45' }}
    >
      {children}
    </span>
  );
}

/** A moment from a working day, floating at a corner of the hero's window. */
function Moment({
  icon,
  color,
  title,
  line,
  className,
}: {
  icon: IconName;
  color: string;
  title: string;
  line: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'absolute z-10 flex items-center gap-2.5 rounded-[14px] border border-white/10 bg-[#141417]/90 py-2 pr-3.5 pl-2 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl md:py-2.5',
        className,
      )}
    >
      <span
        className="grid size-8 place-items-center rounded-[10px]"
        style={{ background: `${color}22`, color }}
      >
        <Icon name={icon} className="size-4" />
      </span>
      <span className="leading-tight">
        <span className="niche-latin block text-[13px] font-semibold text-white md:text-[14px]">
          {title}
        </span>
        <span className="niche-latin block text-[12px] font-medium text-white/50 md:text-[13px]">
          {line}
        </span>
      </span>
    </div>
  );
}

/** The lines in the hero's backdrop: from both edges, curving into the tools row and ClientOS. */
const STREAMS = [
  { d: 'M-40 150 C 300 150, 470 430, 720 480', color: '#74d39c', dur: 5.2, delay: 0 },
  { d: 'M-40 400 C 260 400, 470 545, 720 480', color: '#a6e6c1', dur: 6.4, delay: 1.6 },
  { d: 'M-40 740 C 320 740, 500 580, 720 480', color: '#74d39c', dur: 5.8, delay: 3.1 },
  { d: 'M1480 130 C 1140 130, 970 430, 720 480', color: '#74d39c', dur: 6, delay: 0.8 },
  { d: 'M1480 420 C 1180 420, 970 545, 720 480', color: '#74d39c', dur: 5.4, delay: 2.4 },
  { d: 'M1480 760 C 1120 760, 940 580, 720 480', color: '#a6e6c1', dur: 6.8, delay: 4 },
];

/**
 * The hero's backdrop: a soft light from above, a faint grid, and lines from both edges curving
 * into the middle, where the tools row sits, with small lights running down them into ClientOS:
 * work arriving from everywhere and landing in one place. Drawn, not an image; the lights stop
 * for readers who prefer less motion.
 */
function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] [mask-image:radial-gradient(55%_45%_at_50%_30%,#000,transparent)] [background-size:56px_56px] md:[background-size:72px_72px]" />
      <div className="absolute top-[-260px] left-1/2 size-[620px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,122,69,0.13),transparent)]" />
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-0 h-[900px] w-full [mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_70%,transparent)]"
      >
        <defs>
          {/* A hole in the middle, so the lines fade out before they reach the words */}
          <radialGradient id="hero-hole">
            <stop offset="0.55" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </radialGradient>
          <mask id="hero-mask">
            <ellipse cx="720" cy="430" rx="560" ry="330" fill="url(#hero-hole)" />
            <path
              d="M0 0H1440V900H0Z M160 430a560 330 0 1 0 1120 0a560 330 0 1 0 -1120 0Z"
              fill="#fff"
              fillRule="evenodd"
            />
          </mask>
        </defs>
        <g mask="url(#hero-mask)">
          {STREAMS.map((s) => (
            <g key={s.d}>
              <path d={s.d} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              <path
                d={s.d}
                pathLength={1000}
                fill="none"
                stroke={s.color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="60 940"
                className="cos-stream"
                style={{
                  color: s.color,
                  animationDuration: `${s.dur}s`,
                  animationDelay: `${s.delay}s`,
                }}
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

/**
 * An iPhone's status bar over the phone screenshot: the time, the Dynamic Island, then signal,
 * Wi-Fi and a charged battery, so the frame reads as a real phone. A picture, hidden from readers.
 */
function IosStatusBar() {
  return (
    <div
      aria-hidden="true"
      className="niche-latin relative grid h-9 grid-cols-[1fr_auto_1fr] items-center px-5 text-white md:h-7 md:px-4"
    >
      <span className="text-[13px] font-semibold tracking-[-0.01em] md:text-[10.5px]">9:41</span>
      <span className="h-[22px] w-[86px] rounded-full bg-black md:h-[17px] md:w-[66px]" />
      <span className="flex items-center justify-end gap-[5px] md:gap-1">
        {/* Signal: four rising bars */}
        <svg viewBox="0 0 18 12" className="h-[11px] w-auto md:h-[8px]" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        {/* Wi-Fi: three arcs and a dot */}
        <svg viewBox="0 0 16 12" className="h-[11px] w-auto md:h-[8px]" fill="currentColor">
          <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.3-1.4A10.6 10.6 0 0 0 8 .3 10.6 10.6 0 0 0 .7 3.2L2 4.6a8.6 8.6 0 0 1 6-2.4Z" />
          <path d="M8 5.6c1.4 0 2.6.5 3.6 1.4l1.3-1.4A7.1 7.1 0 0 0 8 3.7a7.1 7.1 0 0 0-4.9 1.9L4.4 7c1-.9 2.2-1.4 3.6-1.4Z" />
          <path d="M8 9c.5 0 1 .2 1.3.5L8 11.8 6.7 9.5c.3-.3.8-.5 1.3-.5Z" />
        </svg>
        {/* Battery: full, with its cap */}
        <span className="flex items-center gap-[1.5px]">
          <span className="flex h-[12px] w-[24px] rounded-[3.5px] border border-white/45 p-[1.5px] md:h-[9px] md:w-[18px] md:rounded-[2.5px] md:p-px">
            <span className="block h-full w-full rounded-[1.5px] bg-white" />
          </span>
          <span className="h-[4px] w-[1.5px] rounded-r-full bg-white/45 md:h-[3px]" />
        </span>
      </span>
    </div>
  );
}

/**
 * A ClientOS niche page for Bangladesh, in Bangla: one kind of buyer from a Facebook ad, on a
 * phone. Dark and full-width, one idea a section: the promise and a real screen, the everyday
 * mess against the fix, (for freelancers) Fiverr against your own store, the dream as a bento,
 * real screens to swipe, what you get, every part of ClientOS, the film, (for SEO) a real agency,
 * the price with the server's cost and how to pay, the questions and one last push. Same product,
 * price, checkout and setup promise as `/clientos/bd`.
 */
export function ClientOsNicheLanding({
  copy: c,
  product,
  wallets = [],
  path,
  checkout,
}: {
  copy: NicheCopy;
  product: StoreProduct | undefined;
  /** Where the price card's Buy goes, when not the plain checkout link (e.g. with ad tags). */
  checkout?: string;
  /** bKash / Nagad as the store's checkout shows them: names, numbers, logos. */
  wallets?: ManualWallet[];
  path: string;
}) {
  const {
    amount,
    currency,
    price,
    regular,
    offerLabel,
    endsAt,
    wasLabel,
    wasSaving,
    purchasable,
    buy: plainBuy,
  } = clientOsOffer(product);
  const buy = plainBuy && (checkout ?? plainBuy);
  const fill = (text: string) => text.replaceAll('{price}', price);
  const book = bookHref(c.slug);
  // Every tool logo the pain section names, once each, for the 3D mess.
  const painLogos = [
    ...new Set(c.pain.items.flatMap((item) => item.tools.flatMap((tool) => tool.logo ?? []))),
  ];
  /** Shimanto, at the foot of a section, with the line that fits it. */
  const host = (key: keyof typeof s.host.lines) => (
    <HostCta
      line={s.host.lines[key]}
      name={s.host.name}
      role={s.host.role}
      site={s.host.site}
      siteHref={s.host.siteHref}
      swap={s.host.swap}
      book={s.host.book}
      bookHref={book}
      callLabel={s.host.call}
      phone={CLIENTOS_BD.phone}
    />
  );
  const comingSoon = s.comingSoon;
  const l = s.labels;

  // The struck price, always in taka: the offer's list price, else the store's compare-at price,
  // else the worldwide price at ৳122 to the dollar. The saving is against whichever is struck.
  const world = Number(s.worldPrice.replace(/\D/g, '')) * TAKA_PER_DOLLAR;
  const worldSaving =
    currency === 'BDT' ? Math.round((1 - majorUnits(amount, currency) / world) * 100) : 0;
  const saving = regular ? 0 : (wasSaving ?? worldSaving);
  const savingChip =
    offerLabel ?? (saving > 0 ? s.pricing.saving.replace('{pct}', String(saving)) : undefined);
  const struck =
    regular ?? wasLabel ?? (currency === 'BDT' ? formatPrice(world * 100, 'BDT') : s.worldPrice);
  const hasUi = 'ui' in c.hero.visual;
  // Every "Buy now" leads to the price card first; its own button is the one that checks out.
  const toPricing = buy ? '#pricing' : null;

  return (
    <main
      id="main"
      lang="en"
      data-standalone=""
      data-niche=""
      className="min-h-dvh overflow-x-clip bg-[#09090b] text-white [color-scheme:dark] [&_h1,&_h2,&_h3]:font-[family-name:var(--font-inter-tight)] [&_h1,&_h2,&_h3]:tracking-[-0.025em]"
    >
      {purchasable && (
        <TrackViewItem
          item={{
            item_id: product?.slug ?? CLIENTOS_BD.slug,
            item_name: 'ClientOS',
            price: amount,
            quantity: 1,
            // The niche, so each page's views read apart in GA4 and GTM; orders keep their
            // landing page in their attribution.
            item_category: c.track,
          }}
          currency={currency}
        />
      )}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'ClientOS',
          description: fill(c.meta.description),
          url: absoluteUrl(path),
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Linux (self-hosted, Docker)',
          inLanguage: 'bn',
          ...(purchasable
            ? {
                offers: {
                  '@type': 'Offer',
                  price: majorUnits(amount, currency),
                  priceCurrency: currency,
                  availability: 'https://schema.org/InStock',
                  url: absoluteUrl(path),
                },
              }
            : {}),
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: c.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: fill(item.a) },
          })),
        }}
      />

      {/* ───── The menu: a floating dark glass pill with the name, the price, the demo, order ───── */}
      <AutoHideHeader className="sticky top-0 z-40 px-3 pt-3">
        <div className="mx-auto flex h-14 max-w-[920px] items-center gap-3 rounded-full border border-white/10 bg-[#111113]/70 pr-2 pl-5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl">
          <Link href={path} className="flex shrink-0 items-center">
            <img
              src="/clientos/logo.svg"
              alt="ClientOS"
              width={548}
              height={106}
              className="h-[17px] w-auto md:h-5"
            />
          </Link>
          <nav aria-label="ClientOS" className="ml-auto flex items-center gap-1 sm:gap-2">
            <a
              href="#suite"
              className="hidden h-10 items-center px-3 text-[15px] text-white/60 transition hover:text-white md:flex"
            >
              {l.nav.features}
            </a>
            <a
              href="#pricing"
              className="hidden h-10 items-center px-3 text-[15px] text-white/60 transition hover:text-white sm:flex"
            >
              {l.nav.pricing}
            </a>
            <a
              href={CLIENTOS_BD.demoUrl}
              target="_blank"
              rel="noopener"
              className="flex h-10 items-center px-2 text-[15px] text-white/60 transition hover:text-white sm:px-3"
            >
              {l.nav.demo}
              <span className="sr-only"> {s.newTab}</span>
            </a>
            <Book href={book} label={l.nav.book} small />
          </nav>
        </div>
      </AutoHideHeader>

      {/* ───── 1. Hero: who it's for, the promise, the price, a real screen ───── */}
      <section aria-labelledby="niche-hero" className="relative isolate -mt-[68px] overflow-hidden">
        <HeroBackdrop />
        {/* The horizon's glow fades into the page, so the hero has no hard bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-[360px] bg-[linear-gradient(to_bottom,transparent,#09090b_85%)]"
        />
        <div className={cn(WIDE, 'relative pt-[118px] pb-10 text-center md:pt-[168px] md:pb-16')}>
          {/* What ClientOS is, as a badge: a lit edge, the mark, "AI" in green */}
          <p className="inline-flex rounded-full bg-[linear-gradient(90deg,rgba(255,122,69,0.7),rgba(255,255,255,0.12)_45%,rgba(116,211,156,0.7))] p-px shadow-[0_10px_40px_-12px_rgba(116,211,156,0.45)]">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0f] py-1.5 pr-4 pl-1.5 text-[14px] font-medium text-white md:text-[15px]">
              <Mark className="size-[22px]" />
              {s.kicker.before}{' '}
              <span className="bg-[linear-gradient(180deg,#d9f5e4,#74d39c)] bg-clip-text font-semibold text-transparent">
                {s.kicker.ai}
              </span>{' '}
              {s.kicker.after}
            </span>
          </p>
          <h1
            id="niche-hero"
            className="mx-auto mt-6 text-[clamp(28px,7.6vw,40px)] leading-[1.18] font-semibold tracking-[-0.01em] text-balance text-white md:max-w-[22ch] md:text-[52px] xl:text-[58px]"
          >
            {c.hero.title}
            <Glow>{c.hero.rest}</Glow>
          </h1>
          {c.hero.tools && <ToolsStrip tools={c.hero.tools} caption={c.hero.toolsCaption ?? ''} />}
          <p
            className={cn(
              'mx-auto max-w-[36ch] text-[18px] text-balance text-[#a1a1aa] md:text-[21px]',
              c.hero.tools ? 'mt-6' : 'mt-5',
            )}
          >
            {c.hero.intro}
          </p>

          <div
            id="hero-buy"
            className="mx-auto mt-9 grid max-w-sm gap-3 sm:flex sm:max-w-none sm:justify-center"
          >
            {c.hero.lead === 'buy' ? (
              <>
                <Buy href={toPricing} label={s.book.buyNow} comingSoon={comingSoon} />
                <a
                  href={CLIENTOS_BD.demoUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-white/[0.04] px-7 text-[17px] font-medium whitespace-nowrap text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/[0.08] active:scale-[0.98]"
                >
                  <Icon name="eye" className="size-[18px] text-[#74d39c]" />
                  {s.book.tryDemo}
                  <span className="sr-only"> {s.newTab}</span>
                </a>
              </>
            ) : (
              <>
                <Book href={book} label={s.book.cta} />
                <Buy href={toPricing} label={s.book.buyNow} comingSoon={comingSoon} ghost />
              </>
            )}
          </div>
          <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] md:text-[14px]">
            <span className="text-white/60">
              <span className="text-[15px] font-semibold text-white md:text-[16px]">{price}</span>{' '}
              {s.book.priceNote}
            </span>
            <s className="text-white/40">{struck}</s>
            {savingChip && <Saving>{savingChip}</Saving>}
          </p>
          <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-[#74d39c]/[0.08] px-3.5 py-1.5 text-[14px] text-[#a6e6c1] ring-1 ring-[#74d39c]/25">
            <span aria-hidden="true" className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#74d39c] opacity-60 motion-reduce:hidden" />
              <span className="relative size-2 rounded-full bg-[#74d39c]" />
            </span>
            {s.updates}
          </p>

          {/* The product, rising out of a glowing horizon */}
          <div className="relative mx-auto mt-14 max-w-[1080px] text-left md:mt-20">
            {/* The film, one press away, over the product itself */}
            <div className="pointer-events-none absolute inset-x-0 bottom-[6%] z-20 flex justify-center md:top-1/2 md:bottom-auto md:-translate-y-1/2">
              <div className="pointer-events-auto">
                <FilmButton
                  src={FILM.src}
                  poster={FILM.poster}
                  label={s.film.hero}
                  length={s.film.length}
                  note={s.film.heroNote}
                  title={s.film.label}
                  close={s.film.close}
                />
              </div>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[14%] left-1/2 -z-10 aspect-[2/1] w-[260%] -translate-x-1/2 rounded-[50%] border-t border-white/20 bg-[#09090b] shadow-[0_-40px_140px_-20px_rgba(116,211,156,0.18),inset_0_60px_120px_-60px_rgba(255,255,255,0.08)] md:w-[180%]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-[10%] left-1/2 -z-10 h-[70%] w-[80%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(116,211,156,0.1),transparent)] blur-2xl"
            />
            <Moment
              icon="cart"
              color="#e4e4e7"
              title="New order"
              line="ORD-9014 · $450"
              className={cn('md:-top-7 md:-left-8', hasUi ? 'max-md:hidden' : '-top-5 left-3')}
            />
            <Moment
              icon="receipt"
              color="#ff7a45"
              title="Invoice paid"
              line="INV-0042 · Stripe"
              className={cn(
                'md:-bottom-7',
                hasUi ? 'max-md:hidden md:-left-8' : 'right-3 -bottom-5 md:-right-8',
              )}
            />
            {/* On a phone the phone screen leads; the whole desktop is too small to read there */}
            <Window url={c.hero.visual.url} className={hasUi ? 'hidden md:block' : undefined}>
              {'ui' in c.hero.visual ? (
                <img
                  src={uiShot(c.hero.visual.ui).src}
                  srcSet={`${uiShot(c.hero.visual.ui).small} 900w, ${uiShot(c.hero.visual.ui).src} 1600w`}
                  sizes="(max-width: 767px) 94vw, 1240px"
                  width={1600}
                  height={1000}
                  alt={c.hero.intro}
                  fetchPriority="high"
                  decoding="async"
                  className="block h-auto w-full"
                />
              ) : 'shot' in c.hero.visual ? (
                <Screenshot name={c.hero.visual.shot} alt={c.hero.intro} crop="phone" eager />
              ) : c.hero.visual.drawn === 'links' ? (
                <LinksScreen />
              ) : (
                <VideoScreen />
              )}
            </Window>
            {/* The agency's own screen on a phone: alone on a phone, over the window's corner on a
                desktop. The notch has its own bar, so it never covers the screen. */}
            {'ui' in c.hero.visual && (
              <div className="relative z-[1] mx-auto w-[74%] max-w-[300px] rounded-[2.4rem] bg-[#1c1c1f] p-[7px] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.12)] md:absolute md:-right-10 md:-bottom-12 md:z-10 md:mx-0 md:w-[21%] md:max-w-[250px]">
                <div className="overflow-hidden rounded-[2rem] bg-[#101014]">
                  <IosStatusBar />
                  <img
                    src={uiPhone(c.hero.visual.ui).src}
                    alt={c.hero.intro}
                    width={780}
                    height={1688}
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </div>
              </div>
            )}
          </div>

          <ul className="relative mx-auto mt-14 grid max-w-4xl gap-3 text-left sm:grid-cols-3 md:mt-20">
            {c.hero.ticks.map((tick) => (
              <li
                key={tick.text}
                className="flex items-start gap-2.5 rounded-[16px] border border-white/[0.07] bg-white/[0.025] px-4 py-3 text-[15px] text-white/80"
              >
                <Tick icon={tick.icon} tone="accent" />
                {tick.text}
              </li>
            ))}
          </ul>
          <p className="relative mx-auto mt-4 inline-flex items-start gap-2 rounded-full bg-white/[0.04] px-4 py-2 text-left text-[14px] text-white/75 ring-1 ring-white/10">
            <Tick icon="rocket" tone="accent" />
            {s.setup.title}
          </p>
        </div>
      </section>

      {/* ───── The tools it works with, two rows sliding by ───── */}
      <BrandMarquee />

      {/* ───── 2. The real ClientOS, screen by screen, right under the hero ───── */}
      <Section
        id="screens"
        labelledBy="niche-tour"
        className="relative overflow-x-clip pt-24 md:pt-36"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_62%,rgba(116,211,156,0.07),transparent)]"
        />
        <div className="relative">
          <Head id="niche-tour" eyebrow={l.tour} title={c.tour.title} rest={c.tour.rest} />
          <div className="mt-12 md:mt-16">
            <FeatureSlider
              slides={c.tour.slides.map((key) => SLIDES[key])}
              guides={GUIDES}
              labels={l}
              guide={s.guide}
              bookHref={book}
              phone={CLIENTOS_BD.phone}
              face={<HostPhoto className="mx-auto size-20" sizes="80px" />}
            />
          </div>
          {/* Past the eight, every screen of the demo */}
          <div className="mt-8 flex justify-center md:mt-10">
            <ScreenGallery copy={s.gallery} />
          </div>
        </div>
        {host('tour')}
      </Section>

      {/* ───── 2. The everyday mess, each with its fix ───── */}
      <Section id="pain" labelledBy="niche-pain">
        <Head id="niche-pain" eyebrow={l.pain} title={c.pain.title} rest={c.pain.rest} />
        <div className="mx-auto mt-8 max-w-[1180px] md:mt-10">
          <MessScene
            logos={painLogos}
            notes={s.mess.notes}
            before={s.mess.before}
            after={s.mess.after}
          />
        </div>
        {/* Each mess, and its fix, in one line */}
        <ul className="mx-auto mt-6 grid max-w-[1000px] gap-2.5 md:mt-8 md:grid-cols-2">
          {c.pain.items.map((item) => (
            <li
              key={item.pain}
              className="flex items-start gap-3 rounded-[18px] bg-white/[0.03] p-4 ring-1 ring-white/[0.07]"
            >
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0d]">
                <Icon name="check" className="size-3" strokeWidth={3} />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-medium text-white">{fill(item.fix)}</span>
                <span className="mt-0.5 block text-[13px] text-white/40 line-through decoration-white/20">
                  <span className="sr-only">{l.before}: </span>
                  {item.pain}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* ───── Fiverr against your own store (freelancers) ───── */}
      {c.compare && (
        <Section id="compare" labelledBy="niche-compare" className="pt-0 md:pt-0">
          <Head
            id="niche-compare"
            eyebrow={l.compare}
            title={c.compare.title}
            rest={c.compare.rest}
          />
          {/* On a phone, one card a row: the topic, then Fiverr and your store under it */}
          <ul className="mt-10 grid gap-3 md:hidden">
            {c.compare.rows.map((row) => (
              <li key={row.topic} className={cn('p-4', card)}>
                <p className="flex items-center gap-3 text-[16px] font-semibold text-white">
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-white/[0.05] text-white/85 ring-1 ring-white/10"
                  >
                    <Icon name={row.icon} className="size-[18px]" />
                  </span>
                  {row.topic}
                </p>
                <p className="mt-3 flex items-center gap-3 rounded-[12px] bg-white/[0.03] px-3 py-2.5 text-[14px] text-[#a1a1aa]">
                  <FiverrLogo className="w-14 shrink-0 text-[15px]" />
                  <span
                    aria-hidden="true"
                    className="grid size-5 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/40"
                  >
                    <Icon name="x" className="size-3" />
                  </span>
                  {row.them}
                </p>
                <p className="mt-2 flex items-center gap-3 rounded-[12px] bg-[#fd4105]/[0.09] px-3 py-2.5 text-[14px] font-semibold text-white ring-1 ring-[#fd4105]/25">
                  <span className="flex w-14 shrink-0 items-center">
                    <Mark className="size-5" />
                    <span className="sr-only">{c.compare?.us}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-5 shrink-0 place-items-center rounded-full bg-[#74d39c]/[0.14] text-[#74d39c]"
                  >
                    <Icon name="check" className="size-3" />
                  </span>
                  {row.us}
                </p>
              </li>
            ))}
          </ul>
          <div className={cn('mx-auto mt-16 hidden max-w-[980px] overflow-hidden md:block', card)}>
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">Fiverr / {c.compare.us}</caption>
              <colgroup>
                <col className="w-[28%] md:w-[24%]" />
                <col />
                <col />
              </colgroup>
              <thead>
                <tr className="border-b border-white/[0.07]">
                  <th scope="col" className="p-4 md:p-6">
                    <span className="sr-only">{l.compareTopic}</span>
                  </th>
                  <th scope="col" className="p-4 md:p-6">
                    <FiverrLogo className="text-[22px] md:text-[26px]" />
                  </th>
                  <th scope="col" className="bg-[#fd4105]/[0.08] p-4 md:p-6">
                    <span className="flex items-center gap-2 text-[15px] font-semibold text-white md:text-[17px]">
                      <Mark className="size-5 md:size-6" />
                      {c.compare.us}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {c.compare.rows.map((row) => (
                  <tr key={row.topic} className="border-b border-white/[0.07] last:border-b-0">
                    <th
                      scope="row"
                      className="p-4 align-top text-[13px] font-medium text-white/70 md:p-6 md:text-[15px]"
                    >
                      <span className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
                        <span
                          aria-hidden="true"
                          className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-white/[0.05] text-white/85 ring-1 ring-white/10 md:size-9"
                        >
                          <Icon name={row.icon} className="size-4" />
                        </span>
                        {row.topic}
                      </span>
                    </th>
                    <td className="p-4 align-top text-[14px] text-[#a1a1aa] md:p-6 md:align-middle md:text-[16px]">
                      <span className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/40"
                        >
                          <Icon name="x" className="size-3" />
                        </span>
                        {row.them}
                      </span>
                    </td>
                    <td className="bg-[#fd4105]/[0.08] p-4 align-top text-[14px] font-semibold text-white md:p-6 md:align-middle md:text-[16px]">
                      <span className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#74d39c]/[0.14] text-[#74d39c]"
                        >
                          <Icon name="check" className="size-3" />
                        </span>
                        {row.us}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mx-auto mt-5 max-w-2xl text-center text-[15px] text-[#a1a1aa]">
            {c.compare.note}
          </p>
          <p className="mx-auto mt-2 max-w-2xl text-center text-[12px] text-[#71717a]">
            {c.compare.legal}
          </p>
        </Section>
      )}

      {/* ───── 3. The dream: a shop that runs itself, in your name ───── */}
      <Section id="dream" labelledBy="niche-dream" className="pt-0 md:pt-0">
        <DreamBento title={c.dream.title} rest={c.dream.rest} />
      </Section>

      {/* ───── 5. Everything inside, as one order's journey, with this buyer's highlights ───── */}
      <Section id="features" labelledBy="niche-features" className="pt-0 md:pt-0">
        <Journey
          id="niche-features"
          eyebrow={l.features}
          title={c.features.title}
          rest={c.features.rest}
          highlights={c.features.items}
        />
      </Section>

      {/* ───── The band of figures ───── */}
      <section aria-label={s.banner.eyebrow} className="pb-16 md:pb-28">
        <div className={WIDE}>
          <StatsBanner />
        </div>
      </section>

      {/* ───── 6. The film ───── */}
      <Section id="film" labelledBy="niche-film" className="pt-0 md:pt-0">
        <Head id="niche-film" eyebrow={s.film.kicker} title={s.film.title} />
        <div className="relative isolate mx-auto mt-12 max-w-[1100px] md:mt-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[10%] top-[20%] -z-10 h-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(116,211,156,0.12),transparent)] blur-3xl"
          />
          <Window url="ClientOS">
            <StoryVideo
              src={FILM.src}
              poster={FILM.poster}
              width={FILM.width}
              height={FILM.height}
              label={s.film.label}
              duration={s.film.length}
              cta={s.film.cta}
              sound
              className="rounded-none shadow-none"
            />
          </Window>
          <p className="mt-5 text-center text-[14px] text-[#8b8b94]">{s.film.caption}</p>
        </div>
      </Section>

      {/* ───── A real agency on ClientOS (SEO) ───── */}
      {c.proof && (
        <Section labelledBy="niche-proof" className="pt-0 md:pt-0">
          <figure
            className={cn(
              'mx-auto grid max-w-[980px] gap-6 p-6 md:p-12',
              card,
              'bg-[#111113] bg-[image:radial-gradient(80%_100%_at_0%_0%,rgba(116,211,156,0.1),transparent_60%)]',
            )}
          >
            <div className="flex items-center gap-3">
              <img
                src="/content-os/brands/dotmirror-mark.svg"
                alt=""
                width={44}
                height={44}
                className="size-11 rounded-[12px]"
              />
              <div>
                <h2 id="niche-proof" className="text-[20px] font-semibold text-white">
                  {c.proof.name}
                </h2>
                <p className="text-[14px] text-[#8b8b94]">{c.proof.what}</p>
              </div>
            </div>
            <blockquote
              lang="en"
              className="text-[20px] leading-snug font-medium text-white md:text-[28px]"
            >
              “{c.proof.quote}”
            </blockquote>
            <figcaption className="-mt-3 text-[13px] text-[#8b8b94]">{l.proofOriginal}</figcaption>
            <dl className="grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-6">
              {c.proof.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="niche-display block text-[28px] leading-none font-semibold text-white md:text-[40px]">
                      {stat.value}
                    </span>
                    <span className="mt-2 block text-[13px] text-[#8b8b94]">{stat.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href={c.proof.href}
              target="_blank"
              rel="noopener"
              className="text-[15px] font-medium text-[#ff7a45] hover:underline"
            >
              {c.proof.link} ↗<span className="sr-only"> {s.newTab}</span>
            </a>
          </figure>
        </Section>
      )}

      {/* ───── Against Wayfront and the other rented portals ───── */}
      <Section id="compare" labelledBy="niche-rivals">
        <Head
          id="niche-rivals"
          eyebrow={s.rivals.eyebrow}
          title={s.rivals.title}
          rest={s.rivals.rest}
        />
        <div className={WIDE}>
          <Rivals ours={currency === 'BDT' ? majorUnits(amount, currency) : 0} price={price} />
        </div>
        {host('compare')}
      </Section>

      {/* ───── Yours to change, even with Claude ───── */}
      <Section id="own" labelledBy="niche-own" className="pt-0 md:pt-0">
        <OwnSection id="niche-own" />
      </Section>

      {/* ───── Build it yourself? Yes, and what that takes ───── */}
      <Section id="diy" labelledBy="niche-diy" className="pt-0 md:pt-0">
        <DiySection id="niche-diy" />
      </Section>

      {/* ───── What is live, and what is on the way ───── */}
      <Section id="roadmap" labelledBy="niche-roadmap" className="pt-0 md:pt-0">
        <Roadmap id="niche-roadmap" />
      </Section>

      {/* ───── The free live demo: how the call goes, beside the call itself ───── */}
      <Section id="live-demo" labelledBy="niche-book" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_40%_at_70%_55%,rgba(116,211,156,0.08),transparent)]"
        />
        <div className="relative">
          <Head id="niche-book" eyebrow={s.book.eyebrow} title={s.book.title} rest={s.book.rest} />
          <div
            className={cn(
              WIDE,
              'mt-12 grid items-center gap-8 md:mt-16 md:grid-cols-[1fr_1.2fr] md:gap-12',
            )}
          >
            <div className="order-2 md:order-1">
              <ol className="relative grid gap-6">
                <span
                  aria-hidden="true"
                  className="absolute top-6 bottom-6 left-[23px] w-px bg-[linear-gradient(to_bottom,rgba(116,211,156,0.55),rgba(116,211,156,0.15))]"
                />
                {s.book.steps.map((step, i) => {
                  const last = i === s.book.steps.length - 1;
                  return (
                    <li key={step.title} className="relative flex items-center gap-4">
                      <span
                        className={cn(
                          'relative z-[1] grid size-12 shrink-0 place-items-center rounded-full shadow-[0_0_0_6px_#09090b]',
                          last
                            ? 'bg-[#74d39c] text-[#0b0b0d] shadow-[0_0_0_6px_#09090b,0_0_30px_-4px_rgba(116,211,156,0.8)]'
                            : 'bg-[#0f1a14] text-[#74d39c] ring-1 ring-[#74d39c]/35',
                        )}
                      >
                        <Icon name={step.icon} className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="niche-latin block text-[11px] font-semibold tracking-[0.14em] text-white/35">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="block text-[18px] leading-snug font-semibold text-white">
                          {step.title}
                        </span>
                        <span className="block text-[14px] text-white/55">{fill(step.body)}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
              <div className="mt-9 grid gap-3 sm:flex sm:items-center sm:gap-5">
                <Book href={book} label={s.book.cta} />
                <a
                  href={`tel:${CLIENTOS_BD.phone.tel}`}
                  className="text-center text-[15px] text-white/55 transition hover:text-white sm:text-left"
                >
                  {s.book.orCall}{' '}
                  <span className="niche-latin font-semibold text-white tabular-nums">
                    {CLIENTOS_BD.phone.display}
                  </span>
                </a>
              </div>
              <p className="mt-3 text-center text-[13px] text-white/45 sm:text-left">
                {s.book.note}
              </p>
            </div>
            <CallMock
              screen={uiShot('admin-dashboard').small}
              title={s.book.call}
              presenting={s.book.presenting}
              host={{
                name: s.host.name,
                face: <HostPhoto className="size-7 md:size-10" sizes="40px" />,
              }}
              className="order-1 md:order-2"
            />
          </div>
        </div>
      </Section>

      {/* ───── 7. The price, what's in it, the server's cost and how to pay ───── */}
      <Section id="pricing" labelledBy="niche-pricing" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_58%,rgba(253,65,5,0.09),transparent)]"
        />
        <div className="relative">
          <Head
            id="niche-pricing"
            eyebrow={s.pricing.eyebrow}
            title={s.pricing.title}
            rest={s.pricing.rest}
          />
          <div
            className={cn(
              'mx-auto mt-12 grid max-w-[560px] overflow-hidden md:mt-16 md:max-w-[1100px] md:grid-cols-[1.1fr_1fr]',
              card,
              'shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_40px_120px_-40px_rgba(253,65,5,0.18)]',
            )}
          >
            <div className="relative p-6 md:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#ff8a4c,transparent)]"
              />
              <p className="text-[17px] font-semibold text-white">{s.pricing.plan}</p>
              <p className="text-[14px] text-[#8b8b94]">{c.pricing.line}</p>
              <p className="niche-display mt-6 text-[60px] leading-none font-semibold text-white md:text-[76px]">
                {price}
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-[15px]">
                <s className="text-white/40">{struck}</s>
                {savingChip && <Saving>{savingChip}</Saving>}
                <span className="text-[#8b8b94]">{s.pricing.once}</span>
              </p>
              <OfferClock endsAt={endsAt} endsIn={l.endsIn} className="mt-4" />
              <Buy
                href={buy}
                label={fill(c.final.buy)}
                comingSoon={comingSoon}
                className="mt-7 w-full"
              />
              <ul className="mt-4 flex items-center justify-center gap-2">
                {WALLETS.map((wallet) => (
                  <li
                    key={wallet.name}
                    className="flex h-8 items-center gap-1.5 rounded-[8px] bg-white pr-2.5 pl-1"
                  >
                    <img
                      src={wallet.logo}
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 rounded object-contain"
                    />
                    <span className="text-[13px] font-bold" style={{ color: wallet.color }}>
                      {wallet.name}
                    </span>
                  </li>
                ))}
              </ul>
              <a
                href={book}
                target="_blank"
                rel="noopener"
                className="mt-4 flex items-center justify-center gap-2 text-[14px] text-[#a6e6c1] transition hover:text-white"
              >
                <WhatsAppGlyph className="size-4 opacity-80" />
                {s.book.notSure}
                <span className="sr-only"> {s.newTab}</span>
              </a>

              <div className="mt-7 grid gap-4 border-t border-white/[0.07] pt-6">
                <p className="flex items-start gap-3">
                  <Tick icon="rocket" tone="accent" />
                  <span className="text-[15px] text-white/75">
                    <strong className="font-semibold text-white">{s.setup.title}</strong>,{' '}
                    {s.setup.body}
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Tick icon="cloud" tone="grey" />
                  <span className="text-[15px] text-white/75">
                    <strong className="font-semibold text-white">
                      {s.pricing.server.title}: {s.pricing.server.value}
                    </strong>
                    <span className="mt-1 block text-[14px] text-[#8b8b94]">
                      {s.pricing.server.body}
                    </span>
                  </span>
                </p>
              </div>

              <details className="group mt-6 rounded-[16px] bg-white/[0.03] ring-1 ring-white/[0.08]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-[15px] font-semibold text-white [&::-webkit-details-marker]:hidden">
                  {l.howToPay}
                  <Icon
                    name="chevronDown"
                    className="size-4 shrink-0 text-[#8b8b94] transition-transform group-open:rotate-180"
                  />
                </summary>
                <div className="px-4 pb-4">
                  <ol className="grid gap-2.5">
                    {s.pricing.pay.steps
                      .filter((_, i) => wallets.length > 0 || i !== 1)
                      .map((step, i) => (
                        <li key={step} className="flex items-start gap-3 text-[14px] text-white/75">
                          <span
                            aria-hidden="true"
                            className="grid size-5 shrink-0 place-items-center rounded-full bg-white/[0.08] text-[11px] font-semibold text-white"
                          >
                            {bn(i + 1)}
                          </span>
                          {fill(step)}
                        </li>
                      ))}
                  </ol>
                  {wallets.length > 0 && (
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {wallets.map((wallet) => {
                        const [number, ...rest] = wallet.fields;
                        return (
                          <li
                            key={wallet.name}
                            className="flex items-center gap-3 rounded-[12px] bg-white/[0.04] p-3 ring-1 ring-white/[0.06]"
                          >
                            {wallet.logoUrl && (
                              <img
                                src={wallet.logoUrl}
                                alt=""
                                width={36}
                                height={36}
                                loading="lazy"
                                className="size-9 shrink-0 rounded-[8px] bg-white object-contain p-0.5"
                              />
                            )}
                            <span className="min-w-0">
                              <span className="block text-[12px] text-[#8b8b94]">
                                {number ? number.label : wallet.name}
                              </span>
                              {number && (
                                <span className="niche-latin block text-[17px] font-semibold text-white select-all">
                                  {number.value}
                                </span>
                              )}
                              {rest.map((field) => (
                                <span
                                  key={field.label}
                                  className="block text-[12px] text-[#8b8b94]"
                                >
                                  {field.label}: {field.value}
                                </span>
                              ))}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </details>

              <p className="mt-5 text-center text-[13px] text-[#8b8b94]">
                {s.refund.before}
                <Link href="/legal/refund" className="text-white/80 underline underline-offset-4">
                  {s.refund.link}
                </Link>
                {s.refund.after}
              </p>
            </div>
            <div
              className={cn(
                'relative border-t border-white/[0.07] bg-white/[0.02] p-6 md:border-t-0 md:border-l md:p-10',
              )}
            >
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_60%)]',
                  dots,
                )}
              />
              <MonoLabel className="relative">INCLUDED</MonoLabel>
              <p className="relative mt-2 text-[20px] font-semibold text-white md:text-[22px]">
                {l.included}
              </p>
              <ul className="relative mt-5 grid gap-2">
                {s.included.map((item) => (
                  <li
                    key={item.text}
                    className="flex items-start gap-3 rounded-[12px] bg-white/[0.03] px-3.5 py-3 text-[15px] text-white/85 ring-1 ring-white/[0.06]"
                  >
                    <Tick icon="check" tone="accent" />
                    {item.text}
                  </li>
                ))}
              </ul>
              <a
                href={s.community.href}
                target="_blank"
                rel="noopener"
                className="relative mt-3 flex items-center gap-3 rounded-[14px] bg-[#74d39c]/[0.07] px-3.5 py-3 ring-1 ring-[#74d39c]/20 transition hover:bg-[#74d39c]/[0.12]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#25d366]">
                  <WhatsAppGlyph className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-[15px] font-semibold text-white">
                    {s.community.title}
                  </span>
                  <span className="block text-[13px] text-white/55">{s.community.body}</span>
                </span>
                <span aria-hidden="true" className="text-[#74d39c]">
                  ↗
                </span>
                <span className="sr-only"> {s.newTab}</span>
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* ───── 8. Their questions, as one list ───── */}
      <Section id="faq" labelledBy="niche-faq" className="pt-0 md:pt-0">
        <Head id="niche-faq" eyebrow={l.faq} title={l.faqTitle} rest={l.faqRest} />
        <div className="mx-auto mt-12 grid max-w-[900px] gap-2.5 md:mt-16">
          {c.faq.map((item) => (
            <details
              key={item.q}
              className="group rounded-[18px] border border-white/[0.07] bg-[#111113] transition-colors open:border-white/[0.12] open:bg-[#141417]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-[16px] font-semibold text-white md:px-6 md:text-[17px] [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/70 transition-transform group-open:rotate-45"
                >
                  <Icon name="plus" className="size-3.5" />
                </span>
              </summary>
              <p className="-mt-1 px-5 pb-5 text-[15px] text-[#a1a1aa] md:px-6">{fill(item.a)}</p>
            </details>
          ))}
        </div>
        {host('faq')}
      </Section>

      {/* ───── 9. One last push, as a bento: the ask, and the four reasons to say yes now ───── */}
      <section aria-labelledby="niche-final" className="pb-14">
        <div className={cn(WIDE, 'grid gap-4 md:grid-cols-4 md:grid-rows-[auto_auto] md:gap-5')}>
          {/* The ask: the headline, the two buttons, the price */}
          <div className="relative overflow-hidden rounded-[32px] border border-white/[0.08] bg-[#0e0e10] bg-[image:radial-gradient(80%_90%_at_20%_120%,rgba(116,211,156,0.2),transparent_65%)] px-6 py-12 md:col-span-2 md:row-span-2 md:rounded-[40px] md:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent)]"
            />
            <img
              src="/clientos/mark.svg"
              alt=""
              width={40}
              height={40}
              className="relative size-12 rounded-[14px] bg-white/[0.06] p-2.5 shadow-[0_0_40px_-8px_rgba(116,211,156,0.5)] ring-1 ring-white/10"
            />
            <p className="relative mt-8 text-[14px] font-semibold text-[#a6e6c1]">{l.final}</p>
            <h2
              id="niche-final"
              className="relative mt-2 max-w-[17ch] text-[30px] leading-[1.12] font-semibold text-balance text-white md:text-[42px]"
            >
              {c.final.title}
              <Glow>{c.final.rest}</Glow>
            </h2>
            <div className="relative mt-9 grid gap-3 whitespace-nowrap sm:flex sm:flex-wrap">
              <Book href={book} label={s.book.cta} />
              <Buy href={toPricing} label={s.book.buyNow} comingSoon={comingSoon} ghost />
            </div>
            <p className="relative mt-5 text-[13px] text-white/55">
              {price} {lower(s.oneTime)} · {lower(l.noMonthly)}
            </p>
          </div>

          {/* The real portal, on a phone, the way their client will see it */}
          <a
            href={CLIENTOS_BD.demoUrl}
            target="_blank"
            rel="noopener"
            className={cn(
              'group relative flex min-h-[480px] flex-col overflow-hidden p-6 md:row-span-2 md:min-h-0',
              card,
            )}
          >
            <MonoLabel className="text-[#74d39c]">Live demo</MonoLabel>
            <p className="mt-2 flex items-center gap-1.5 text-[16px] font-semibold text-white">
              Try the real portal
              <span
                aria-hidden="true"
                className="text-white/40 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#74d39c]"
              >
                ↗
              </span>
            </p>
            <span className="sr-only"> {s.newTab}</span>
            <div className="relative mt-5 flex-1">
              {/* The agency's dashboard, on a phone with its status bar */}
              <div className="absolute inset-x-0 top-0 overflow-hidden rounded-t-[28px] bg-[#1c1c1f] p-[6px] pb-0 shadow-[0_0_0_1px_rgba(255,255,255,0.12)] transition duration-500 group-hover:-translate-y-2">
                <div className="overflow-hidden rounded-t-[22px] bg-[#101014]">
                  <IosStatusBar />
                  <img
                    src={uiPhone('admin-dashboard').src}
                    alt=""
                    width={780}
                    height={1688}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </div>
              </div>
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(to_top,#111113,transparent)]"
            />
          </a>

          {/* We set it up: three steps, all ticked */}
          <div className={cn('flex flex-col p-6', card)}>
            <MonoLabel className="text-[#74d39c]">Setup</MonoLabel>
            <p className="mt-2 text-[16px] font-semibold text-white">{s.setup.title}</p>
            <ol className="mt-auto grid gap-3 pt-5">
              {s.setup.steps.map((step, i) => (
                <li
                  key={step}
                  className="relative flex items-center gap-2.5 text-[13.5px] text-white/75 [&:not(:last-child)]:after:absolute [&:not(:last-child)]:after:top-6 [&:not(:last-child)]:after:left-3 [&:not(:last-child)]:after:h-3 [&:not(:last-child)]:after:w-px [&:not(:last-child)]:after:bg-[#74d39c]/30"
                >
                  <span className="niche-latin grid size-6 shrink-0 place-items-center rounded-full bg-[#74d39c]/[0.14] text-[12px] font-semibold text-[#74d39c]">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <a
              href={`tel:${CLIENTOS_BD.phone.tel}`}
              className="mt-4 inline-flex items-center gap-2 self-start rounded-full bg-white/[0.04] px-3 py-1.5 text-[13px] text-white/70 ring-1 ring-white/10 transition hover:bg-[#74d39c]/10 hover:text-[#a6e6c1] hover:ring-[#74d39c]/30"
            >
              {l.callUs}{' '}
              <span className="niche-latin font-semibold text-white tabular-nums">
                {CLIENTOS_BD.phone.display}
              </span>
            </a>
          </div>

          {/* Paid once, and it keeps getting better */}
          <div className={cn('flex flex-col p-6', card)}>
            <MonoLabel className="text-[#74d39c]">Price</MonoLabel>
            <p className="niche-display mt-2 text-[34px] leading-none font-semibold text-white">
              {price}
            </p>
            <p className="mt-2 text-[13px] text-white/55">
              {s.oneTime} · {lower(s.book.fullSetup)}
            </p>
            <p className="mt-auto flex items-start gap-2 pt-5 text-[12.5px] leading-snug text-[#a6e6c1]">
              <span aria-hidden="true" className="relative mt-[5px] flex size-2 shrink-0">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#74d39c] opacity-60 motion-reduce:hidden" />
                <span className="relative size-2 rounded-full bg-[#74d39c]" />
              </span>
              {s.updatesShort}
            </p>
          </div>
        </div>
      </section>

      {/* One order bar on phones, once the hero's buttons have scrolled away */}
      <div className="cos-dark">
        <LaunchBar
          watch="hero-buy"
          lead={<Mark className="size-10 rounded-full bg-white/[0.06] p-2 ring-1 ring-white/10" />}
          tag={regular || wasLabel ? (offerLabel ?? l.launch) : undefined}
          price={price}
          struck={regular ?? wasLabel}
          note={`${s.oneTime} · ${lower(s.book.fullSetup)}`}
          endsAt={endsAt}
          endsIn={l.endsIn}
        >
          <span className="flex items-center gap-2">
            <Buy
              href={toPricing}
              label={s.book.buyNow}
              comingSoon={comingSoon}
              small
              ghost
              className="hidden sm:inline-flex"
            />
            <Book href={book} label={l.nav.book} small />
          </span>
        </LaunchBar>
      </div>
      <div className="cos-dark">
        <StayPopup
          phone={CLIENTOS_BD.phone}
          book={book}
          orCall={s.book.orCall}
          copy={l.popup}
          tag={regular || wasLabel ? (offerLabel ?? l.launch) : undefined}
          price={price}
          struck={regular ?? wasLabel}
          endsAt={endsAt}
          endsIn={l.endsIn}
        >
          <Buy href={toPricing} label={s.book.buyNow} comingSoon={comingSoon} small />
        </StayPopup>
      </div>
      <OrderModal title={fill(c.final.buy)} closeLabel={s.close} />

      <footer className="border-t border-white/[0.06] pt-10 pb-28 text-[13px] text-[#8b8b94] md:pb-12">
        <div
          className={cn(WIDE, 'flex flex-col gap-5 md:flex-row md:items-start md:justify-between')}
        >
          <div>
            <img
              src="/clientos/logo.svg"
              alt="ClientOS"
              width={548}
              height={106}
              className="h-4 w-auto"
            />
            <p className="mt-2 max-w-[36ch]">{c.footer}</p>
          </div>
          <nav aria-label={l.more} className="flex flex-col gap-2 md:items-end">
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
              <li>
                <Link href={CLIENTOS_BD.base} className="hover:text-white">
                  {l.base}
                </Link>
              </li>
              {NICHE_LINKS.filter((link) => link.slug !== c.slug).map((link) => (
                <li key={link.slug}>
                  <Link href={`${CLIENTOS_BD.base}/${link.slug}`} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
              {s.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>{clientOsBdV2.footer.copyright}</li>
            </ul>
          </nav>
        </div>
      </footer>
    </main>
  );
}
