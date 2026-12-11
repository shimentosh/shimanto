/* eslint-disable @next/next/no-img-element -- pre-sized logos */
import { Container, Icon, type IconName, cn } from '@shimanto/ui';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { TrackViewItem } from '@/components/analytics/analytics';
import { ExitOffer } from '@/components/content-os/exit-offer';
import { HoverClip, PlayFilmButton } from '@/components/content-os/media';
import { OrderModal } from '@/components/content-os/order-modal';
import { JsonLd } from '@/components/page/json-ld';
import { CLIENTOS_BD, type ClientOsBdCopy, tutorial } from '@/content/clientos-bd';
import type { ClientOsBdV2Copy } from '@/content/clientos-bd-v2';
import { absoluteUrl } from '@/lib/site';
import { type StoreProduct, majorUnits } from '@/lib/store';
import { BrowserBar } from '../order-mock';
import { ClientOsMark, ClientOsWordmark, OrderButton, clientOsOffer } from '../parts';
import { HeroFilm } from './hero-film';
import { Horizon } from './horizon';
import { Marble } from './marble';
import { StepFilm } from './step-film';
import { RatingPill, ReviewCard, SAMPLE_REVIEWS, Stars, VideoReviewCard } from './reviews';

const PAY = '/content-os/brands/pay';
const WALLETS = [
  { name: 'bKash', logo: `${PAY}/bkash.png`, color: '#E2136E' },
  { name: 'Nagad', logo: `${PAY}/nagad.png`, color: '#EC1C24' },
] as const;

/** Taka to the dollar, the rate the page's price comparisons use. */
const TAKA_PER_DOLLAR = 122;

/** Headlines: Inter Tight, heavy and tight. */
const display = 'font-[family-name:var(--font-inter-tight)] tracking-[-0.045em]';
/** A card: near-black, a hairline edge, big corners. */
const card = 'rounded-[32px] bg-white/[0.02] ring-1 ring-white/[0.08]';
/** The green of the second headline line and the small ticks. */
const mint = 'text-[#6ff0b0]';

/**
 * A product's own mark (a one-colour Simple Icons SVG under /clientos/brands), drawn in the
 * current text colour by using the file as a mask, so one file serves any colour.
 */
function BrandMark({
  name,
  className,
  style,
}: {
  name: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 bg-current', className)}
      style={{
        mask: `url(/clientos/brands/${name}.svg) center / contain no-repeat`,
        WebkitMask: `url(/clientos/brands/${name}.svg) center / contain no-repeat`,
        ...style,
      }}
    />
  );
}

/** A small all-caps label in a pill, over a section title. */
function Kicker({
  children,
  className,
  bn,
}: {
  children: ReactNode;
  className?: string;
  bn?: boolean;
}) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-4 py-2 font-medium text-zinc-300 ring-1 ring-white/[0.14]',
        bn ? 'text-sm' : 'font-mono text-xs tracking-[0.18em] uppercase',
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-[#35f58a]" />
      {children}
    </p>
  );
}

/** A section's centred head: the label, the title, a line under it. */
function Head({
  id,
  kicker,
  title,
  intro,
  bn,
}: {
  id: string;
  kicker: string;
  title: string;
  intro?: string;
  bn?: boolean;
}) {
  return (
    <div className="mx-auto max-w-[820px] text-center">
      <Kicker bn={bn}>{kicker}</Kicker>
      <h2
        id={id}
        className={cn(
          'mt-5 text-balance',
          bn
            ? 'text-[clamp(28px,4vw,46px)] font-semibold'
            : cn('text-[clamp(36px,4.6vw,58px)] leading-[1] font-extrabold', display),
        )}
      >
        {title}
      </h2>
      {intro && <p className="mt-5 text-lg text-zinc-400 md:text-[18.5px]">{intro}</p>}
    </div>
  );
}

/** A small "+" just outside a card's corner, where the page's guide lines would cross. */
function Cross({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute hidden size-3.5 text-white/30 md:block',
        "before:absolute before:top-1/2 before:left-0 before:h-px before:w-full before:-translate-y-1/2 before:bg-current before:content-['']",
        "after:absolute after:top-0 after:left-1/2 after:h-full after:w-px after:-translate-x-1/2 after:bg-current after:content-['']",
        className,
      )}
    />
  );
}

/** The four corner crosses of a card. */
function Corners() {
  return (
    <>
      <Cross className="-top-[23px] -left-[23px]" />
      <Cross className="-top-[23px] -right-[23px]" />
      <Cross className="-bottom-[23px] -left-[23px]" />
      <Cross className="-right-[23px] -bottom-[23px]" />
    </>
  );
}

/** An icon in a small dark square, beside a line of text. */
function IconSquare({ icon, className }: { icon: IconName; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-[9px] bg-white/[0.05] text-zinc-300 ring-1 ring-white/10',
        className,
      )}
    >
      <Icon name={icon} className="size-4" />
    </span>
  );
}

/**
 * The second ClientOS sales page for Bangladesh, built section for section like a lifetime-deal
 * page: an offer bar, a floating menu, a hero over the clouds with the portal playing in a window,
 * a strip of what it replaces, numbers with the first reviews, a real agency, four steps on
 * marbled art, reviews on camera, the maths, the price, questions and a closing panel over the
 * clouds again. Same product and price as v1; the questions, the price list and the leaving popup
 * come from v1's copy.
 */
export function ClientOsBdLandingV2({
  copy: c,
  base: b,
  product,
  lang = 'en',
  path = CLIENTOS_BD.base,
}: {
  copy: ClientOsBdV2Copy;
  base: ClientOsBdCopy;
  product: StoreProduct | undefined;
  /**
   * `bn`: the Bangla page. Plain white headlines in Anek Bangla (no gradients, no coloured
   * highlights) and no all-caps mono labels, which Bangla has no use for. Wrap it in `.cos-bn`.
   */
  lang?: 'en' | 'bn';
  /** Where this page lives, for its links and structured data. */
  path?: string;
}) {
  const { amount, currency, price, regular, offerLabel, purchasable, buy } = clientOsOffer(product);
  const fill = (text: string) =>
    text.replaceAll('{price}', price).replaceAll('{world}', CLIENTOS_BD.worldPrice);
  const comingSoon = b.pricing.comingSoon;
  const bn = lang === 'bn';
  /** Small all-caps mono labels in English; plain small text in Bangla. */
  const caps = (latin: string) => (bn ? 'text-[13px]' : latin);

  // What the taka price saves against the worldwide one ($297 at ৳122 to the dollar).
  const world = Number(CLIENTOS_BD.worldPrice.replace(/\D/g, '')) * TAKA_PER_DOLLAR;
  const saving =
    currency === 'BDT' ? Math.round((1 - majorUnits(amount, currency) / world) * 100) : 0;

  // Reviews: the real list, or (in development only, while it's empty) marked stand-ins that
  // show where each one sits. The live page with no reviews simply leaves those places out.
  const sample = c.reviews.list.length === 0 && process.env.NODE_ENV === 'development';
  const reviews = sample ? SAMPLE_REVIEWS : c.reviews.list;
  const rating = c.reviews.rating;
  /** The intro's first highlighted phrase is green, any after it blue. */
  const firstMark = c.hero.intro.findIndex((part) => typeof part !== 'string');
  const filmed = sample ? reviews.slice(0, 2) : reviews.filter((review) => review.video);
  const written = sample ? reviews : reviews.filter((review) => !review.video);
  const links = reviews.length
    ? [
        ...c.nav.links.slice(0, 1),
        { href: '#reviews', label: c.reviews.nav },
        ...c.nav.links.slice(1),
      ]
    : c.nav.links;

  return (
    <main id="main" lang={lang} data-standalone="" className="cos-dark clos-v2 min-h-dvh">
      {purchasable && (
        <TrackViewItem
          item={{
            item_id: CLIENTOS_BD.slug,
            item_name: 'ClientOS',
            price: amount,
            quantity: 1,
            item_category: 'software',
          }}
          currency={currency}
        />
      )}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'ClientOS',
          description: fill(b.meta.description),
          url: absoluteUrl(path),
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Linux (self-hosted, Docker)',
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
          mainEntity: b.faq.list.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: fill(item.a) },
          })),
        }}
      />

      {/* ───── The offer, in one line ───── */}
      <p className="relative z-20 bg-[linear-gradient(90deg,#1559c4,#2E9BF7_50%,#1559c4)] px-4 py-2.5 text-center text-[13px] leading-snug font-semibold text-white sm:text-sm">
        {fill(c.bar)}
      </p>

      {/* ───── Floating menu ───── */}
      <div className="sticky top-3 z-40 px-3 pt-3">
        <nav
          aria-label="ClientOS"
          className="mx-auto flex h-[62px] max-w-[1150px] items-center gap-3 rounded-[18px] bg-[#0a0a0b]/75 pr-2 pl-3.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 backdrop-blur-xl max-[359px]:gap-2 max-[359px]:pr-1.5 max-[359px]:pl-3 sm:gap-4 sm:pr-2.5 sm:pl-4 md:pl-5"
        >
          <Link href={path} className="flex shrink-0 items-center gap-2.5">
            <ClientOsWordmark className="h-4 sm:h-[18px] md:h-5" />
            <span
              className={cn(
                'hidden rounded-[6px] px-1.5 py-0.5 font-semibold text-[#8FD464] ring-1 ring-[#8FD464]/50 sm:inline',
                bn ? 'text-xs' : 'font-mono text-[10px] tracking-[0.12em]',
              )}
            >
              {c.nav.tag}
            </span>
          </Link>
          <ul className="ml-4 hidden items-center gap-7 text-[15px] text-zinc-400 lg:flex">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3 md:gap-4">
            {rating && (
              <span className="hidden items-center gap-2 text-sm xl:flex">
                <Stars value={Number(rating.score)} className="[&>span]:size-4" />
                <strong className="font-semibold">{rating.score}</strong>
              </span>
            )}
            <a
              href={CLIENTOS_BD.demoUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] bg-white/[0.06] px-2.5 text-[13px] font-medium whitespace-nowrap text-zinc-100 ring-1 ring-white/15 transition hover:bg-white/[0.1] hover:text-white hover:ring-white/30 max-[359px]:px-2 sm:px-3 sm:text-sm md:h-10 md:gap-2 md:rounded-[11px] md:px-3.5 md:text-[14.5px]"
            >
              <span aria-hidden="true" className="relative hidden size-[7px] sm:flex">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#8FD464] opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-[7px] rounded-full bg-[#8FD464]" />
              </span>
              {c.nav.demo}
              <span className="sr-only"> {c.ui.newTab}</span>
            </a>
            <OrderButton
              href={buy}
              label={fill(c.nav.buy)}
              comingSoon={comingSoon}
              size="sm"
              arrow={false}
              className="h-10 rounded-[11px] px-3 text-[13px] font-semibold whitespace-nowrap max-[359px]:px-2.5 sm:px-3.5 sm:text-sm md:h-11 md:rounded-[12px] md:px-4"
            />
          </div>
        </nav>
      </div>

      {/* ───── 1. Hero: a planet's rim at first light, the portal playing below ───── */}
      <section
        id="top"
        aria-labelledby="clos2-hero"
        className="relative isolate -mt-[74px] overflow-hidden pt-[74px]"
      >
        <Container className="relative pt-12 pb-20 md:pt-16 md:pb-28">
          <div className="relative mx-auto flex max-w-[1160px] flex-col items-center text-center">
            {/* Dawn on a planet's rim, animated, drawn wide so the curve stays gentle and placed
                so the rim lies just under the last line of the hero's words whatever their
                height. It fades out at the top and bottom into the page. */}
            <Horizon
              id="clos-hero-horizon"
              tone="brand"
              className="top-[calc(100%+72px-900px)] left-1/2 -z-10 h-[1500px] w-[max(125vw,1500px)] -translate-x-1/2 [mask-image:linear-gradient(180deg,transparent,black_22%,black_76%,transparent)] [--rim:900px]"
            />
            <ul className="flex flex-wrap justify-center gap-2.5">
              {rating && (
                <li>
                  <RatingPill rating={rating} />
                </li>
              )}
              {c.hero.badges.slice(0, rating ? 2 : 3).map((badge) => (
                <li
                  key={badge.text}
                  className="rounded-pill inline-flex items-center gap-2 bg-black/30 py-2 pr-4 pl-2.5 text-sm ring-1 ring-white/15 backdrop-blur"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-white/10 text-white">
                    <Icon name={badge.icon} className="size-3.5" />
                  </span>
                  <strong className="font-semibold text-white">{badge.strong}</strong>
                  <span className="text-white/70">{badge.text}</span>
                </li>
              ))}
            </ul>
            {bn ? (
              <h1
                id="clos2-hero"
                className="mt-8 text-[clamp(34px,6.4vw,72px)] font-semibold text-balance text-white"
              >
                <span className="block">{c.hero.title}</span>
                <span className="block">{c.hero.rest}</span>
              </h1>
            ) : (
              <h1
                id="clos2-hero"
                className={cn(
                  // Two lines from tablets up: the type shrinks with the screen so the longer line
                  // (about 10.8em wide) always fits on one line. Phones wrap as they must.
                  'mt-8 text-[clamp(46px,7.2vw,104px)] leading-[0.94] font-black tracking-[-0.055em] text-balance sm:text-[min(100px,calc((100vw-80px)/11.2))] sm:[&>span]:whitespace-nowrap',
                  display,
                )}
              >
                <span className="-mb-[0.18em] block bg-gradient-to-b from-white to-[#dfe3ea] bg-clip-text pb-[0.22em] text-transparent">
                  {c.hero.title}
                </span>
                {/* Bright white into a pale mint, lifted off the green glow by a soft shadow */}
                <span className="-mb-[0.16em] block bg-gradient-to-b from-white via-[#e6fff1] to-[#9ff7c8] bg-clip-text pb-[0.22em] text-transparent [filter:drop-shadow(0_4px_24px_rgba(0,24,16,0.55))]">
                  {c.hero.rest}
                </span>
              </h1>
            )}
            <p className="mt-7 max-w-[46ch] text-lg leading-relaxed text-balance text-white [text-shadow:0_1px_10px_rgba(5,15,40,0.9)] sm:max-w-[600px] md:max-w-[700px] md:text-[21px]">
              {c.hero.intro.map((part, i) =>
                typeof part === 'string' ? (
                  part
                ) : (
                  <mark
                    key={i}
                    className={cn(
                      bn
                        ? 'bg-transparent font-semibold text-white'
                        : 'rounded-[7px] [box-decoration-break:clone] px-2 py-0.5 font-semibold sm:whitespace-nowrap',
                      bn
                        ? undefined
                        : // Dark-tinted chips so they read over the green glow
                          i === firstMark
                          ? 'bg-[#03140c]/55 text-[#86f7bd] ring-1 ring-[#35f58a]/35'
                          : 'bg-[#03101c]/55 text-[#a6d5ff] ring-1 ring-[#2E9BF7]/40',
                    )}
                  >
                    {part.mark}
                  </mark>
                ),
              )}
            </p>

            <div
              id="hero-buy"
              className="mt-9 grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-center sm:gap-4"
            >
              <OrderButton
                href={buy}
                label={fill(c.hero.buy)}
                comingSoon={comingSoon}
                arrow={false}
                className="w-full rounded-[16px] px-9 py-5 text-lg font-semibold sm:w-auto md:text-xl"
              />
              <PlayFilmButton className="inline-flex items-center justify-center gap-2.5 rounded-[16px] bg-white/[0.12] px-9 py-5 text-lg font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/[0.18] md:text-xl">
                <Icon name="play" className="size-5 shrink-0" />
                {c.hero.watch}
              </PlayFilmButton>
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] font-medium text-white/90 [text-shadow:0_1px_10px_rgba(5,15,40,0.9)]">
              {c.hero.ticks.map((tick) => (
                <li key={tick.text} className="flex items-center gap-1.5">
                  <Icon name={tick.icon} className={cn('size-4', mint)} />
                  {tick.text}
                </li>
              ))}
              {/* The price elsewhere, on the same line as the ticks, set apart by a thin rule */}
              <li className="flex items-center gap-x-6 text-white/75">
                <span aria-hidden="true" className="hidden h-4 w-px bg-white/25 sm:block" />
                <span>
                  {regular ? (
                    <>
                      <s>{regular}</s> {offerLabel}
                    </>
                  ) : (
                    <>
                      {b.hero.world} <s>{CLIENTOS_BD.worldPrice}</s>
                    </>
                  )}
                </span>
              </li>
            </ul>
          </div>

          {/* The portal, playing in a window; a review and a paid invoice float at its corners */}
          <div className="relative mx-auto mt-14 max-w-[1080px] md:mt-20">
            {/* A bezel of frosted glass: the glow behind shows through it, blurred and whitened
                (a milky frost, a diagonal shine), with a lit top edge and a bright inner rim, like
                a pane catching the light */}
            <div
              className="overflow-hidden rounded-[22px] p-2 ring-1 ring-white/35 backdrop-blur-2xl backdrop-saturate-[1.1] md:rounded-[28px] md:p-3"
              style={{
                backgroundImage: [
                  'linear-gradient(125deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 30%, rgba(255,255,255,0) 62%, rgba(255,255,255,0.14))',
                  'linear-gradient(180deg, rgba(255,255,255,0.3), rgba(255,255,255,0.13) 40%, rgba(255,255,255,0.18))',
                ].join(', '),
                boxShadow: [
                  'inset 0 1px 0 rgba(255,255,255,0.75)',
                  'inset 0 0 0 1px rgba(255,255,255,0.18)',
                  'inset 0 -1px 0 rgba(255,255,255,0.25)',
                  '0 60px 160px -40px rgba(0,0,0,0.95)',
                ].join(', '),
              }}
            >
              <div className="overflow-hidden rounded-[14px] bg-[#0a0a0b] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_10px_30px_-10px_rgba(0,0,0,0.7)] md:rounded-[17px]">
                <BrowserBar url={c.hero.window} />
                <HeroFilm
                  loop={{
                    small: 'https://media.shimanto.xyz/media/clientos/hero/orders-loop-v4-960.mp4',
                    large: 'https://media.shimanto.xyz/media/clientos/hero/orders-loop-v4.mp4',
                  }}
                  poster="/clientos/hero/orders-loop-v4.webp"
                  full={c.hero.film.src}
                  fullPoster={c.hero.film.poster}
                  title={b.hero.film.label}
                  closeLabel={b.close}
                />
              </div>
            </div>
            {written[0] ? (
              <div className="absolute -bottom-10 -left-14 hidden w-[330px] motion-safe:animate-[cos-float_8s_ease-in-out_-5s_infinite] xl:block">
                <ReviewCard
                  review={written[0]}
                  sample={sample}
                  verified={c.reviews.verified}
                  className="bg-[#0c0c0d]/95 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] backdrop-blur"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="absolute -bottom-10 -left-14 hidden w-64 rounded-[20px] bg-[#0c0c0d]/95 p-5 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/[0.08] backdrop-blur motion-safe:animate-[cos-float_8s_ease-in-out_-5s_infinite] xl:block"
              >
                <img
                  src="/content-os/brands/dotmirror-logo.svg"
                  alt=""
                  width={120}
                  height={28}
                  className="h-4 w-auto opacity-85"
                />
                <p className={cn('mt-3 text-4xl font-black', display, mint)}>{c.hero.proof.stat}</p>
                <p className="mt-1 text-xs text-zinc-400">{c.hero.proof.statLabel}</p>
                <p className="mt-3 text-[13px] leading-snug">“{c.hero.proof.text}”</p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="absolute top-14 -right-16 hidden items-center gap-3 rounded-[16px] bg-[#0c0c0d]/95 p-3.5 pr-5 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 backdrop-blur motion-safe:animate-[cos-float_7s_ease-in-out_infinite] xl:flex"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#35f58a]/15 text-[#6ff0b0]">
                <Icon name="receipt" className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{c.hero.toast.title}</span>
                <span className="block text-[13px] text-zinc-400">{c.hero.toast.body}</span>
              </span>
            </div>
          </div>
        </Container>
      </section>

      {/* ───── 2. What it replaces, sliding by; how clients pay ───── */}
      <section aria-label={c.replaces.label} className="pt-4 pb-16 md:pb-20">
        <p
          className={cn(
            'text-center text-zinc-500',
            caps('font-mono text-xs tracking-[0.2em] uppercase'),
          )}
        >
          {c.replaces.label}
        </p>
        <div className="relative mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <ul className="flex w-max gap-3 motion-safe:animate-[clos-marquee_45s_linear_infinite] motion-safe:hover:[animation-play-state:paused]">
            {[...c.replaces.apps, ...c.replaces.apps].map((app, i) => (
              <li
                key={`${app.name}-${i}`}
                aria-hidden={i >= c.replaces.apps.length ? true : undefined}
                className="flex shrink-0 items-center gap-3 rounded-[14px] bg-white/[0.03] py-2.5 pr-5 pl-2.5 text-[15px] font-semibold whitespace-nowrap ring-1 ring-white/[0.08]"
              >
                <span
                  className="grid size-9 place-items-center rounded-[9px] text-white"
                  style={{ background: app.color }}
                >
                  {app.image ? (
                    <img
                      src={app.image}
                      alt=""
                      width={20}
                      height={20}
                      className="size-5 object-contain"
                    />
                  ) : app.logo ? (
                    <BrandMark name={app.logo} className="size-[19px]" />
                  ) : (
                    <Icon name={app.icon} className="size-[18px]" />
                  )}
                </span>
                {app.name}
              </li>
            ))}
          </ul>
        </div>
        <Container className="mt-7 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-sm">
          <span className="mr-1 text-zinc-400">{c.replaces.payLabel}</span>
          {c.replaces.pay.map((way) => (
            <span
              key={way.text}
              className="inline-flex items-center gap-2 rounded-[10px] bg-white/[0.03] px-3 py-2 font-semibold ring-1 ring-white/[0.08]"
            >
              {way.image ? (
                <img
                  src={way.image}
                  alt=""
                  width={16}
                  height={16}
                  className="size-4 rounded-[3px] object-contain"
                />
              ) : way.logo ? (
                <BrandMark name={way.logo} className="size-4" style={{ color: way.color }} />
              ) : (
                <Icon name={way.icon} className="size-4 text-zinc-300" />
              )}
              {way.text}
            </span>
          ))}
        </Container>
      </section>

      {/* ───── 3. The numbers, and the first reviews in the same panel ───── */}
      <section
        id="reviews"
        aria-label={reviews.length ? c.reviews.title : c.ui.numbers}
        className="scroll-mt-28 pb-6"
      >
        <Container className="max-w-[1220px]">
          <div className={cn('relative p-3 md:p-4', card)}>
            <Corners />
            <dl className="grid grid-cols-2 md:grid-cols-4">
              {c.stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={cn(
                    'p-4 md:px-6 md:py-5',
                    i % 2 === 1 && 'border-l border-white/[0.08]',
                    i >= 2 && 'border-t border-white/[0.08] md:border-t-0',
                    i === 2 && 'md:border-l',
                  )}
                >
                  <dt className="flex items-center gap-2 text-[15px] font-semibold">
                    <Icon name={stat.icon} className="size-4 text-zinc-300" />
                    {stat.label}
                  </dt>
                  <dd className="mt-4">
                    <span
                      className={cn(
                        'block text-[clamp(34px,3.4vw,42px)] leading-none font-extrabold tabular-nums',
                        display,
                      )}
                    >
                      {stat.value}
                    </span>
                    <span className="mt-3 block text-sm leading-snug text-zinc-400">
                      {stat.note}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            {written.length > 0 && (
              <ul className="mt-3 grid gap-3 md:grid-cols-3">
                {written.slice(0, 3).map((review, i) => (
                  <li key={`${review.name}-${i}`} className="flex">
                    <ReviewCard
                      review={review}
                      sample={sample}
                      verified={c.reviews.verified}
                      className="w-full"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Container>
      </section>

      {/* ───── 4. A real agency ───── */}
      <section aria-labelledby="clos2-case" className="pt-6 pb-20 md:pb-28">
        <Container className="max-w-[1220px]">
          <figure
            className={cn(
              'relative grid overflow-hidden md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]',
              card,
            )}
          >
            <div className="relative isolate grid min-h-[280px] place-items-center overflow-hidden">
              <Marble tone="blue" seed={4} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
              <span className="relative grid size-28 place-items-center rounded-[28px] bg-black/45 ring-1 ring-white/20 backdrop-blur-md md:size-36">
                <img
                  src="/content-os/brands/dotmirror-logo.svg"
                  alt=""
                  width={120}
                  height={28}
                  className="w-[78%]"
                />
              </span>
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur">
                <Icon name="briefcase" className="size-3.5" />
                {c.case.name} · {c.case.photo}
              </span>
            </div>
            <div className="flex flex-col p-7 md:p-10">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-[#0b1226] ring-1 ring-white/15">
                    <img
                      src="/content-os/brands/dotmirror-logo.svg"
                      alt=""
                      width={120}
                      height={28}
                      className="w-[70%]"
                    />
                  </span>
                  <span>
                    <span id="clos2-case" className="block font-semibold">
                      {c.case.name}
                    </span>
                    <span className="block text-sm text-zinc-400">{c.case.what}</span>
                  </span>
                </div>
                <span
                  className={cn(
                    'rounded-[8px] bg-[#35f58a]/10 px-2.5 py-1 font-semibold text-[#8FD464] ring-1 ring-[#35f58a]/30',
                    caps('font-mono text-[11px] tracking-[0.12em]'),
                  )}
                >
                  {c.case.tag}
                </span>
              </div>
              <p
                className={cn(
                  'mt-7 text-[clamp(64px,7vw,96px)] leading-[0.9] font-black tracking-[-0.06em]',
                  display,
                )}
              >
                {c.case.stat}
              </p>
              <p className="mt-2 text-lg text-zinc-400">{c.case.statLabel}</p>
              <blockquote className="mt-6 border-l-2 border-[#2E9BF7] pl-4 text-lg leading-snug font-semibold text-balance md:text-[20px]">
                “{c.case.quote}”
              </blockquote>
              <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
                {c.case.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="sr-only">{fact.label}</dt>
                    <dd>
                      <span className={cn('block text-2xl font-extrabold', display)}>
                        {fact.value}
                      </span>
                      <span className="mt-1 block text-xs leading-snug text-zinc-500 md:text-sm">
                        {fact.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
              <a
                href={b.proof.href}
                target="_blank"
                rel="noopener"
                className="mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-zinc-300 underline-offset-4 hover:text-white hover:underline"
              >
                {c.case.link} ↗<span className="sr-only">{c.ui.newTab}</span>
              </a>
            </div>
          </figure>
        </Container>
      </section>

      {/* ───── 5. How it works: four steps, each in a card with marbled art ───── */}
      <section id="how" aria-labelledby="clos2-how" className="scroll-mt-28 py-16 md:py-24">
        <Container className="max-w-[1220px]">
          <Head
            bn={bn}
            id="clos2-how"
            kicker={c.how.kicker}
            title={c.how.title}
            intro={c.how.intro}
          />
          <ol className="mt-14 grid gap-12 md:mt-20 md:gap-[46px]">
            {c.how.steps.map((step, i) => {
              const media = tutorial(step.video);
              return (
                <li
                  key={step.title}
                  className={cn(
                    'relative grid items-center gap-2 p-2.5 lg:gap-0 lg:p-3.5',
                    i % 2 === 1
                      ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.67fr)]'
                      : 'lg:grid-cols-[minmax(0,0.67fr)_minmax(0,1fr)]',
                    card,
                  )}
                >
                  <Corners />
                  <div className={cn('p-5 md:p-10', i % 2 === 1 && 'lg:order-2')}>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'block text-[clamp(64px,6vw,84px)] leading-[0.85] font-black text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.28)]',
                        display,
                      )}
                    >
                      {bn ? `০${'১২৩৪৫৬৭৮৯'[i]}` : `0${i + 1}`}
                    </span>
                    <h3
                      className={cn(
                        'mt-5 text-balance',
                        bn
                          ? 'text-[clamp(24px,2.6vw,32px)] font-semibold'
                          : cn('text-[clamp(30px,3vw,40px)] leading-[1] font-extrabold', display),
                      )}
                    >
                      {step.title}
                    </h3>
                    <p className="mt-4 text-[17px] leading-relaxed text-zinc-400">{step.body}</p>
                    <ul className="mt-6 grid gap-3.5">
                      {step.points.map((point) => (
                        <li
                          key={point.text}
                          className="flex items-center gap-3 text-[15px] leading-snug font-medium"
                        >
                          <IconSquare icon={point.icon} />
                          {point.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {step.loop ? (
                    <div className="relative isolate overflow-hidden rounded-[24px] ring-1 ring-white/10">
                      <StepFilm loop={step.loop} />
                    </div>
                  ) : (
                    <div className="relative isolate overflow-hidden rounded-[24px] p-4 sm:p-8 md:p-10">
                      <Marble tone={step.marble} seed={i * 3 + 2} />
                      <div className="relative overflow-hidden rounded-[14px] bg-[#0a0a0b] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)] ring-1 ring-white/20">
                        <BrowserBar
                          url={`portal.youragency.com / ${step.video.replace(/^\d+-/, '').replaceAll('-', ' ')}`}
                        />
                        <HoverClip
                          video={media.video}
                          poster={media.poster}
                          full={media.full}
                          title={step.title}
                          aspect="16:9"
                          closeLabel={b.close}
                          className="aspect-video"
                        />
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      {/* ───── 6. On camera: filmed reviews beside written ones ───── */}
      {(filmed.length > 0 || written.length > 3) && (
        <section aria-labelledby="clos2-camera" className="py-16 md:py-24">
          <Container className="max-w-[1220px]">
            <Head
              bn={bn}
              id="clos2-camera"
              kicker={filmed.length ? c.reviews.camera.kicker : c.reviews.kicker}
              title={filmed.length ? c.reviews.camera.title : c.reviews.title}
            />
            <div className="mt-12 grid gap-4 md:mt-14 md:grid-cols-2 lg:grid-cols-3">
              {filmed.slice(0, 2).map((review, i) => (
                <VideoReviewCard
                  key={`${review.name}-${i}`}
                  review={review}
                  sample={sample}
                  closeLabel={b.close}
                />
              ))}
              <ul
                className={cn(
                  'grid content-start gap-4',
                  filmed.length
                    ? 'md:col-span-2 lg:col-span-1'
                    : 'md:col-span-2 md:grid-cols-2 lg:col-span-3 lg:grid-cols-3',
                )}
              >
                {written.slice(3, 6).map((review, i) => (
                  <li key={`${review.name}-${i}`}>
                    <ReviewCard review={review} sample={sample} verified={c.reviews.verified} />
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      )}

      {/* ───── 7. The maths ───── */}
      <section id="maths" aria-labelledby="clos2-maths" className="scroll-mt-28 py-16 md:py-24">
        <Container className="max-w-[1220px]">
          <Head bn={bn} id="clos2-maths" kicker={c.maths.kicker} title={c.maths.title} />
          <div className="relative mt-12 grid gap-4 md:mt-14 lg:grid-cols-2">
            <Corners />
            <div className={cn('flex min-w-0 flex-col p-6 md:p-9', card)}>
              <p className={cn('text-zinc-500', caps('font-mono text-xs tracking-[0.18em]'))}>
                {c.maths.rentedLabel}
              </p>
              <ul className="mt-5 divide-y divide-white/[0.08]">
                {c.maths.rented.map((row) => (
                  <li key={row.name} className="flex items-center gap-3.5 py-4">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'grid size-10 shrink-0 place-items-center overflow-hidden rounded-[10px] ring-1 ring-white/10',
                        row.logoBg && 'p-1.5',
                      )}
                      style={{ background: row.logoBg }}
                    >
                      <img
                        src={row.logo}
                        alt=""
                        width={40}
                        height={40}
                        className="size-full object-contain"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{row.name}</span>
                      <span className="block text-[13px] text-zinc-500">{row.note}</span>
                    </span>
                    <s className="text-sm font-semibold whitespace-nowrap text-[#f87171] tabular-nums decoration-[#f87171]/80 sm:text-base">
                      {row.price}
                    </s>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-white/[0.08] pt-6">
                <p className="max-w-[22ch] text-[15px] text-zinc-400">{c.maths.yearLabel}</p>
                <s
                  className={cn(
                    'text-[clamp(38px,4vw,52px)] leading-none font-black text-[#f87171] tabular-nums decoration-[#f87171] decoration-[3px]',
                    display,
                  )}
                >
                  {c.maths.year}
                </s>
              </div>
            </div>
            <div className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-[32px] p-6 ring-1 ring-white/15 md:p-9">
              <Marble tone="green" seed={9} />
              <div className="absolute inset-0 bg-gradient-to-br from-black/55 via-black/25 to-black/55" />
              <p
                className={cn(
                  'relative text-white/85',
                  caps('font-mono text-xs tracking-[0.18em]'),
                )}
              >
                {c.maths.oursLabel}
              </p>
              <p className="relative mt-5 flex flex-wrap items-baseline gap-x-3">
                <span
                  className={cn(
                    'text-[clamp(64px,8.6vw,112px)] leading-[0.95] font-black tracking-[-0.06em] text-white',
                    display,
                  )}
                >
                  {price}
                </span>
                <span className="text-xl font-semibold text-white/85">{c.maths.once}</span>
              </p>
              <ul className="relative mt-7 grid gap-3">
                {c.maths.points.map((point) => (
                  <li key={point.text} className="flex items-center gap-3 font-medium text-white">
                    <IconSquare
                      icon={point.icon}
                      className="bg-black/30 text-white ring-white/20 backdrop-blur"
                    />
                    {point.text}
                  </li>
                ))}
              </ul>
              <div className="relative mt-auto pt-8">
                <OrderButton
                  href={buy}
                  label={fill(c.maths.buy)}
                  comingSoon={comingSoon}
                  tone="light"
                  className="w-full rounded-[16px] py-5 font-semibold"
                />
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-zinc-500">{c.maths.source}</p>
        </Container>
      </section>

      {/* ───── 8. The price ───── */}
      <section id="pricing" aria-labelledby="clos2-pricing" className="scroll-mt-28 py-16 md:py-24">
        <Container className="max-w-[1220px]">
          <Head
            bn={bn}
            id="clos2-pricing"
            kicker={c.pricing.kicker}
            title={c.pricing.title}
            intro={fill(c.pricing.intro)}
          />

          <div
            className={cn(
              'relative mx-auto mt-12 grid max-w-[1000px] gap-2 p-2.5 shadow-[0_60px_140px_-60px_rgba(46,155,247,0.55)] md:mt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]',
              card,
              'ring-[#2E9BF7]/45',
            )}
          >
            <Corners />
            <div className="flex flex-col">
              {/* The art: marble, with what you get floating on it */}
              <div className="relative isolate grid min-h-[200px] place-items-center overflow-hidden rounded-[22px] p-5">
                <Marble tone="blue" seed={12} />
                <div className="relative w-full max-w-[300px] rounded-[16px] bg-[#0a0a0b]/80 p-4 ring-1 ring-white/15 backdrop-blur-md">
                  <p className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                    {c.pricing.card.panel.label}
                    <span className="truncate rounded-[6px] bg-[#35f58a]/15 px-1.5 py-0.5 font-semibold text-[#8FD464]">
                      {c.pricing.card.portalUrl}
                    </span>
                  </p>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className={cn('text-3xl font-black', display)}>
                      {c.pricing.card.panel.value}
                    </span>
                    <span className="text-sm text-zinc-400">{c.pricing.card.panel.note}</span>
                  </p>
                  <p className="mt-3 flex flex-wrap gap-1.5">
                    {c.pricing.card.panel.chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-[7px] bg-white/[0.07] px-2 py-1 text-xs font-medium ring-1 ring-white/10"
                      >
                        {chip}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="flex items-center gap-2.5 text-xl font-bold">
                    <ClientOsMark className="size-8 rounded-[9px]" />
                    {c.pricing.card.name}
                  </p>
                  <span
                    className={cn(
                      'rounded-full bg-white px-2.5 py-1 font-bold text-[#0a0a0b]',
                      caps('font-mono text-[11px] tracking-[0.1em]'),
                    )}
                  >
                    {c.pricing.card.chip}
                  </span>
                </div>
                <p className="mt-2 text-zinc-400">{c.pricing.card.line}</p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
                  <span
                    className={cn(
                      'text-[clamp(56px,6vw,72px)] leading-none font-black tracking-[-0.055em]',
                      display,
                    )}
                  >
                    {price}
                  </span>
                  <s className="text-xl font-semibold text-zinc-500">
                    {regular ?? CLIENTOS_BD.worldPrice}
                  </s>
                </p>
                <p className="mt-3">
                  <span className="rounded-[8px] bg-[#35f58a]/12 px-2.5 py-1 text-[13px] font-semibold text-[#6ff0b0]">
                    {offerLabel ??
                      (saving > 0
                        ? c.pricing.card.saving.replace('{pct}', String(saving))
                        : b.pricing.once)}
                  </span>
                </p>
                <OrderButton
                  href={buy}
                  label={fill(b.pricing.buy)}
                  comingSoon={comingSoon}
                  className="mt-7 w-full rounded-[14px] py-4 font-semibold"
                />
                <p className="mt-3 text-center text-[13px] text-zinc-500">{c.pricing.after}</p>
              </div>
            </div>
            <div className="rounded-[22px] bg-white/[0.02] p-5 md:p-8">
              <p
                className={cn(
                  'text-zinc-500',
                  caps('font-mono text-xs tracking-[0.16em] uppercase'),
                )}
              >
                {b.pricing.includedTitle}
              </p>
              <ul className="mt-5 grid gap-4">
                {b.pricing.included.map((item) => (
                  <li key={item.text} className="flex items-start gap-3 leading-snug font-semibold">
                    <Icon name={item.icon} className={cn('mt-0.5 size-[18px] shrink-0', mint)} />
                    {item.text}
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-[13px] leading-relaxed text-zinc-500">
                {b.pricing.refund.before}
                <Link href="/legal/refund" className="text-zinc-200 underline underline-offset-4">
                  {b.pricing.refund.link}
                </Link>
                {b.pricing.refund.after}
              </p>
            </div>
          </div>

          {/* Four promises in one strip */}
          <ul className="mx-auto mt-4 grid max-w-[1000px] grid-cols-2 rounded-[20px] bg-white/[0.02] ring-1 ring-white/[0.08] md:grid-cols-4">
            {c.pricing.promises.map((promise, i) => (
              <li
                key={promise.title}
                className={cn(
                  'flex items-start gap-3 p-4 md:p-5',
                  i % 2 === 1 && 'border-l border-white/[0.08]',
                  i >= 2 && 'border-t border-white/[0.08] md:border-t-0',
                  i === 2 && 'md:border-l',
                )}
              >
                <Icon name={promise.icon} className="mt-0.5 size-[18px] shrink-0 text-zinc-300" />
                <span>
                  <span className="block text-[15px] font-semibold">{promise.title}</span>
                  <span className="block text-[13px] text-zinc-500">{promise.body}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-sm text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Icon name="lock" className="size-4" />
              {c.pricing.secure}
            </span>
            <Wallets />
          </div>
        </Container>
      </section>

      {/* ───── 9. Questions, with the answers open ───── */}
      <section id="faq" aria-labelledby="clos2-faq" className="scroll-mt-28 py-16 md:py-24">
        <Container className="max-w-[1220px]">
          <Head bn={bn} id="clos2-faq" kicker={c.faq.kicker} title={c.faq.title} />
          <dl className="mt-12 grid gap-3 md:mt-14 md:grid-cols-2">
            {b.faq.list.map((item) => (
              <div
                key={item.q}
                className="rounded-[18px] bg-white/[0.02] p-5 ring-1 ring-white/[0.08] md:p-6"
              >
                <dt className="flex items-start justify-between gap-4 text-[16px] leading-snug font-bold">
                  {item.q}
                  <Icon name="plus" className="mt-0.5 size-4 shrink-0 text-zinc-500" />
                </dt>
                <dd className="mt-3 text-[15px] leading-relaxed text-zinc-400">{fill(item.a)}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ───── 10. The closing panel, at the same planet's rim as the hero ───── */}
      <section aria-labelledby="clos2-final" className="px-3 pb-16 md:px-6 md:pb-20">
        <div className="relative isolate mx-auto max-w-[1400px] overflow-hidden rounded-[32px] bg-[#010708] px-6 pt-16 pb-24 text-center ring-1 ring-white/10 md:rounded-[40px] md:pt-24 md:pb-36">
          {/* The same dawn, its rim just under the panel's last line */}
          <Horizon
            id="clos-final-horizon"
            tone="brand"
            className="inset-y-0 left-1/2 -z-10 w-[1100px] -translate-x-1/2 [--rim:calc(100%-72px)] md:w-[1600px] md:[--rim:calc(100%-104px)]"
          />
          <Kicker bn={bn} className="bg-black/30 backdrop-blur">
            {c.final.kicker}
          </Kicker>
          <h2
            id="clos2-final"
            className={cn(
              'mx-auto mt-6 max-w-[16ch] text-balance text-white',
              bn
                ? 'text-[clamp(32px,5vw,60px)] font-semibold'
                : cn(
                    'text-[clamp(40px,5.8vw,84px)] leading-[0.94] font-black tracking-[-0.055em]',
                    display,
                  ),
            )}
          >
            <span className="block">{c.final.title}</span>
            <span className="block">{c.final.rest}</span>
          </h2>
          <div className="mt-10 flex justify-center">
            <OrderButton
              href={buy}
              label={fill(c.final.buy)}
              comingSoon={comingSoon}
              className="rounded-[16px] px-9 py-5 text-lg font-semibold md:text-xl"
            />
          </div>
          <p className="mt-5 text-[15px] font-medium text-white/90 [text-shadow:0_1px_10px_rgba(5,15,40,0.9)]">
            {c.final.note}
          </p>
          {rating && (
            <p className="mt-5 flex justify-center">
              <RatingPill rating={rating} />
            </p>
          )}
        </div>
      </section>

      {/* One last look for a visitor about to leave */}
      {purchasable && (
        <ExitOffer
          copy={b.exit}
          price={price}
          fullPrice={regular ?? CLIENTOS_BD.worldPrice}
          deal={offerLabel}
        >
          <OrderButton
            href={buy}
            label={fill(b.hero.buy)}
            comingSoon={comingSoon}
            className="w-full"
          />
        </ExitOffer>
      )}
      <OrderModal title={fill(b.pricing.buy)} closeLabel={b.close} />

      <footer className="overflow-hidden pt-6">
        <Container className="grid max-w-[1220px] gap-10 md:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,0.55fr))]">
          <div>
            <ClientOsWordmark className="h-6" />
            <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-zinc-400">
              {c.footer.line}
            </p>
            {rating && <RatingPill rating={rating} className="mt-5" />}
          </div>
          {c.footer.columns.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold">{column.title}</p>
              <ul className="mt-4 grid gap-2.5 text-sm text-zinc-400">
                {column.links.map((link) =>
                  link.href.startsWith('http') ? (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener"
                        className="hover:text-white"
                      >
                        {link.label}
                        <span className="sr-only"> {c.ui.newTab}</span>
                      </a>
                    </li>
                  ) : (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:text-white">
                        {link.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </Container>
        {/* The name, huge, in lit stripes */}
        <Container className="mt-14 max-w-[1000px]">
          <div
            aria-hidden="true"
            className="aspect-[548/106] w-full bg-[repeating-linear-gradient(90deg,rgba(53,245,138,0.9)_0_3px,rgba(94,227,192,0.35)_3px_6px,rgba(46,155,247,0.85)_6px_9px,rgba(10,10,11,0.2)_9px_13px)] [mask-image:url(/clientos/logo.svg)] [mask-size:100%_100%] [mask-repeat:no-repeat]"
          />
        </Container>
        <Container className="mt-10 flex max-w-[1220px] flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] py-6 text-sm text-zinc-500">
          <span>{c.footer.copyright}</span>
          <Wallets />
        </Container>
      </footer>
    </main>
  );
}

/** bKash and Nagad, as white chips with their own logos. */
function Wallets({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {WALLETS.map((method) => (
        <li
          key={method.name}
          className="flex h-9 items-center gap-1.5 rounded-[8px] bg-white pr-3 pl-1"
        >
          <img src={method.logo} alt="" className="size-7 rounded-md object-contain" />
          <span className="text-sm font-bold tracking-[-0.02em]" style={{ color: method.color }}>
            {method.name}
          </span>
        </li>
      ))}
    </ul>
  );
}
