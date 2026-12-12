/* eslint-disable @next/next/no-img-element -- pre-sized logos and posters */
import { Container, Icon, type IconName, cn } from '@shimanto/ui';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { TrackViewItem } from '@/components/analytics/analytics';
import { PlayFilmButton, StoryVideo } from '@/components/content-os/media';
import { OrderModal } from '@/components/content-os/order-modal';
import { Headline } from '@/components/content-os/parts';
import { pressDark } from '@/components/content-os/press';
import { StickyBuy } from '@/components/content-os/sticky-buy';
import { JsonLd } from '@/components/page/json-ld';
import { CLIENTOS_BD, type ClientOsBdCopy } from '@/content/clientos-bd';
import type { ClientOsBnCopy } from '@/content/clientos-bd-bn';
import { clientOsBdV2 } from '@/content/clientos-bd-v2';
import { absoluteUrl } from '@/lib/site';
import { type StoreProduct, majorUnits } from '@/lib/store';
import { BrowserBar } from '../order-mock';
import { ClientOsMark, ClientOsWordmark, OrderButton, clientOsOffer } from '../parts';
import { Marble } from '../v2/marble';
import { RatingPill, ReviewCard, Stars } from '../v2/reviews';
import { ExitPopup } from './exit-popup';
import { HeartCompare, Journey } from './heart';
import { FinalPortal } from './final-portal';
import { HeroGlow } from './hero-glow';
import { TrackingGrid } from './tracking';
import { StepCards } from './steps';
import { PainVisual } from './pain-visuals';

const PAY = '/content-os/brands/pay';
const WALLETS = [
  { name: 'bKash', logo: `${PAY}/bkash.png`, color: '#E2136E' },
  { name: 'Nagad', logo: `${PAY}/nagad.png`, color: '#EC1C24' },
] as const;

/** Taka to the dollar, the rate the page's price comparisons use. */
const TAKA_PER_DOLLAR = 122;

/** The film in the hero: ClientOS in Bangla, with a voice, 90 seconds at 1440p. */
const FILM = { ...clientOsBdV2.hero.film, width: 2560, height: 1440 };
/** The orders screen, for the live demo's window. */
const DEMO_SHOT = '/clientos/hero/orders-loop-v4.webp';

/** A card: near-black, a hairline edge, big corners. */
const card = 'rounded-[28px] bg-white/[0.025] ring-1 ring-white/[0.09]';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** A product's own mark (a one-colour SVG), drawn in the current text colour through a mask. */
function BrandMark({ name, className }: { name: string; className?: string }) {
  const mask = `url(/clientos/brands/${name}.svg) center / contain no-repeat`;
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 bg-current', className)}
      style={{ mask, WebkitMask: mask } as CSSProperties}
    />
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

/** One section of the page: room above and below, and a stop for the menu's links. */
function Block({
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
      className={cn('scroll-mt-24 py-14 md:py-24', className)}
    >
      <Container className="max-w-[1180px]">{children}</Container>
    </section>
  );
}

/** The live demo link, as a quiet raised button with a pulsing green dot. */
function DemoButton({
  label,
  newTab,
  className,
}: {
  label: string;
  newTab: string;
  className?: string;
}) {
  return (
    <a
      href={CLIENTOS_BD.demoUrl}
      target="_blank"
      rel="noopener"
      className={cn(
        pressDark,
        'rounded-pill inline-flex items-center justify-center gap-2.5 px-7 py-4 text-[17px] font-medium text-white md:text-lg',
        className,
      )}
    >
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#35f58a] opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-[#35f58a]" />
      </span>
      {label}
      <Icon name="external" className="size-4 shrink-0 opacity-70" />
      <span className="sr-only"> {newTab}</span>
    </a>
  );
}

/**
 * The ClientOS Bangladesh page in Bangla, built for a visitor from a Facebook ad, one question
 * per section in the order they come up: is this for me (the hero), show me (the film), does it
 * fix my mess (the everyday problems, each with its fix), how (four steps), can I try it (the
 * live demo), who uses it, what it costs against renting, what I get and
 * what happens after paying, then the questions and one last push. One order bar follows on
 * phones once the hero's buttons scroll away. Laid out like the Bangla Content OS page: an icon
 * pill over each headline, a bright first line and Shimanto's gradient second line.
 */
export function ClientOsBnLanding({
  copy: c,
  base: b,
  product,
  path,
}: {
  copy: ClientOsBnCopy;
  /** The questions, the price list and the leaving popup, in the first page's copy shape. */
  base: ClientOsBdCopy;
  product: StoreProduct | undefined;
  /** Where this page lives, for its structured data. */
  path: string;
}) {
  const { amount, currency, price, regular, offerLabel, purchasable, buy } = clientOsOffer(product);
  const fill = (text: string) =>
    text.replaceAll('{price}', price).replaceAll('{world}', CLIENTOS_BD.worldPrice);
  const comingSoon = b.pricing.comingSoon;

  // What the taka price saves against the worldwide one ($297 at ৳122 to the dollar).
  const world = Number(CLIENTOS_BD.worldPrice.replace(/\D/g, '')) * TAKA_PER_DOLLAR;
  const saving =
    currency === 'BDT' ? Math.round((1 - majorUnits(amount, currency) / world) * 100) : 0;
  const savingChip =
    offerLabel ?? (saving > 0 ? c.pricing.saving.replace('{pct}', String(saving)) : undefined);
  const struck = regular ?? CLIENTOS_BD.worldPrice;

  const reviews = clientOsBdV2.reviews.list;
  const rating = clientOsBdV2.reviews.rating;
  const caseStudy = clientOsBdV2.case;
  const replaces = clientOsBdV2.replaces;
  /** The ways clients pay, crypto left out on purpose, with Bangla names where they help. */
  const payWays = replaces.pay.filter((way) => way.logo !== 'bitcoin');
  const payNames: Record<string, string> = {
    'Card (Stripe)': 'কার্ড (Stripe)',
    'Bank Transfer': 'ব্যাংক ট্রান্সফার',
  };

  return (
    <main id="main" lang="bn" data-standalone="" className="cos-dark clos-v2 min-h-dvh">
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
      <p className="relative z-20 bg-[linear-gradient(90deg,#0f7a4a,#1d9a8a_35%,#2E9BF7_70%,#1559c4)] px-4 py-2.5 text-center text-[13px] leading-snug font-semibold text-white sm:text-[15px]">
        {fill(c.bar)}
      </p>

      {/* ───── Floating menu: the name, the demo, the order ───── */}
      <div className="sticky top-3 z-40 px-3 pt-3">
        <nav
          aria-label="ClientOS"
          className="mx-auto flex h-[60px] max-w-[1150px] items-center gap-3 rounded-[18px] bg-[#0a0a0b]/75 pr-2 pl-3.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 backdrop-blur-xl sm:gap-4 sm:pl-4 md:pl-5"
        >
          <Link href={path} className="flex shrink-0 items-center">
            <ClientOsWordmark className="h-4 sm:h-[18px] md:h-5" />
          </Link>
          <ul className="ml-4 hidden items-center gap-6 text-[15px] text-zinc-400 lg:flex">
            {c.nav.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
            <a
              href={CLIENTOS_BD.demoUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[11px] bg-white/[0.06] px-3 text-[14px] font-medium whitespace-nowrap text-zinc-100 ring-1 ring-white/15 transition hover:bg-white/[0.1] hover:text-white"
            >
              <span aria-hidden="true" className="size-[7px] rounded-full bg-[#35f58a]" />
              {c.nav.demo}
              <span className="sr-only"> {c.ui.newTab}</span>
            </a>
            <OrderButton
              href={buy}
              label={c.nav.buy}
              comingSoon={comingSoon}
              size="sm"
              arrow={false}
              className="h-10 rounded-[11px] px-3.5 text-[14px] font-semibold whitespace-nowrap"
            />
          </div>
        </nav>
      </div>

      {/* ───── 1. Hero: the promise, the price, buy or try, then the film ───── */}
      <section
        id="top"
        aria-labelledby="clos-bn-hero"
        className="relative isolate -mt-[72px] overflow-hidden pt-[72px]"
      >
        <HeroGlow className="inset-x-0 top-0 h-[1200px]" />
        <Container className="relative pt-10 pb-14 md:pt-16 md:pb-24">
          <div className="relative mx-auto flex max-w-[900px] flex-col items-center text-center">
            <p className="rounded-pill inline-flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 bg-white/[0.05] py-1.5 pr-4 pl-2.5 text-sm text-zinc-200 ring-1 ring-white/[0.14] backdrop-blur">
              {rating && (
                <span className="flex items-center gap-1.5">
                  <Stars value={Number(rating.score)} className="[&>span]:size-3.5" />
                  <strong className="font-semibold text-white">{rating.score}</strong>
                  <span aria-hidden="true" className="h-3.5 w-px bg-white/20" />
                </span>
              )}
              {c.hero.badge}
            </p>
            <h1 id="clos-bn-hero" className="cos-display mt-6 text-balance md:mt-7">
              <span className="block text-white">{c.hero.title}</span>
              <span className="cos-neon block bg-gradient-to-r from-[#35f58a] via-[#5ee3c0] to-[#2E9BF7] bg-clip-text pb-[0.08em] text-transparent">
                {c.hero.rest}
              </span>
            </h1>
            <p className="mt-5 max-w-[44ch] text-lg text-balance text-zinc-300 md:text-xl">
              {c.hero.intro}
            </p>

            {/* The setup promise: help until the portal is live */}
            <p className="mt-6 inline-flex max-w-full items-center gap-3 rounded-[18px] bg-[#35f58a]/[0.07] py-2.5 pr-5 pl-2.5 text-left ring-1 ring-[#35f58a]/30">
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#35f58a] text-[#03140c] shadow-[0_0_24px_-4px_rgba(53,245,138,0.7)]"
              >
                <Icon name="rocket" className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[16px] leading-snug font-semibold text-white md:text-[17px]">
                  {c.hero.setup.title}
                </span>
                <span className="block text-[14px] leading-snug text-[#9ff7c8] md:text-[15px]">
                  {c.hero.setup.body}
                </span>
              </span>
            </p>

            {/* The price: the taka price, the price elsewhere struck through, the saving */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-white md:text-[48px]">
                {price}
              </span>
              <span className="flex items-center gap-2 text-zinc-400">
                {!regular && <span className="text-sm">{c.hero.world}</span>}
                <s className="text-lg">{struck}</s>
              </span>
              {savingChip && (
                <span className="rounded-pill bg-[#35f58a] px-2.5 py-0.5 text-sm font-semibold text-[#03140c]">
                  {savingChip}
                </span>
              )}
            </div>
            <p className="mt-1 text-[15px] text-zinc-400">{c.hero.oneTime}</p>

            <div
              id="hero-buy"
              className="mt-7 grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-center"
            >
              <OrderButton
                href={buy}
                label={c.hero.buy}
                comingSoon={comingSoon}
                className="w-full px-9 font-semibold sm:w-auto"
              />
              <DemoButton label={c.hero.demo} newTab={c.ui.newTab} className="w-full sm:w-auto" />
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[15px] text-zinc-300">
              {c.hero.ticks.map((tick) => (
                <li key={tick.text} className="flex items-center gap-1.5">
                  <Icon name={tick.icon} className="size-4 text-[#6ff0b0]" />
                  {tick.text}
                </li>
              ))}
            </ul>
          </div>

          {/* The film, right under the buttons: watch it before you buy */}
          <div id="film" className="relative mx-auto mt-12 max-w-[1040px] scroll-mt-24 md:mt-16">
            <p className="flex items-center justify-center gap-2 text-center text-[15px] font-medium text-white md:text-base">
              <span className="grid size-6 place-items-center rounded-full bg-[#2E9BF7]/20 text-[#7cc4ff]">
                <Icon name="play" className="size-3" />
              </span>
              {c.film.kicker}
              <span aria-hidden="true" className="text-zinc-500">
                ·
              </span>
              <span className="text-zinc-300">{c.film.title}</span>
            </p>
            {/* A bezel of frosted glass, lit along its top edge */}
            <div
              className="mt-4 rounded-[24px] p-2 ring-1 ring-white/30 backdrop-blur-2xl md:rounded-[32px] md:p-3"
              style={{
                backgroundImage:
                  'linear-gradient(125deg, rgba(255,255,255,0.2), rgba(255,255,255,0) 30%, rgba(255,255,255,0) 62%, rgba(255,255,255,0.12)), linear-gradient(180deg, rgba(255,255,255,0.24), rgba(255,255,255,0.1) 40%, rgba(255,255,255,0.14))',
                boxShadow:
                  'inset 0 1px 0 rgba(255,255,255,0.7), inset 0 0 0 1px rgba(255,255,255,0.15), 0 60px 160px -40px rgba(0,0,0,0.95)',
              }}
            >
              <StoryVideo
                src={FILM.src}
                poster={FILM.poster}
                width={FILM.width}
                height={FILM.height}
                label={c.film.label}
                duration={c.film.length}
                cta={c.film.cta}
                sound
                className="rounded-[16px] shadow-none md:rounded-[22px]"
              />
            </div>
            <p className="mt-3 text-center text-sm text-zinc-400">{c.film.caption}</p>
            {/* A paid invoice floating at the film's corner, on wide screens */}
            <div
              aria-hidden="true"
              className="absolute top-24 -right-16 hidden items-center gap-3 rounded-[16px] bg-[#0c0c0d]/95 p-3.5 pr-5 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 backdrop-blur motion-safe:animate-[cos-float_7s_ease-in-out_infinite] xl:flex"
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

      {/* ───── 3. The everyday mess, each with its fix ───── */}
      <Block id="pain" labelledBy="clos-bn-pain">
        <Headline
          compact
          id="clos-bn-pain"
          eyebrow={c.pain.eyebrow}
          icon="alert"
          tone="create"
          title={c.pain.title}
          rest={c.pain.rest}
          className="flex flex-col items-center text-center"
        />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 md:mt-14 md:gap-4 lg:grid-cols-3">
          {c.pain.items.map((item, i) => (
            <li key={item.pain} className={cn('flex flex-col p-3 pb-5 md:p-3.5 md:pb-6', card)}>
              <PainVisual index={i} />
              <p className="mt-5 flex items-start gap-2.5 px-2 text-[15px] text-zinc-400 md:px-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-[#f87171]/15 text-[#f87171]"
                >
                  <Icon name="x" className="size-3" />
                </span>
                <span>
                  <span className="sr-only">{c.pain.before}: </span>
                  {item.pain}
                </span>
              </p>
              <p className="mx-2 mt-3 flex items-start gap-2.5 border-t border-white/[0.07] pt-3 text-[16px] leading-snug font-semibold text-white md:mx-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-[#35f58a]/15 text-[#6ff0b0]"
                >
                  <Icon name="check" className="size-3" />
                </span>
                <span>
                  <span className="sr-only">{c.pain.after}: </span>
                  {fill(item.fix)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </Block>

      {/* ───── The heart: eight tools that don't talk, then ClientOS with everything wired in ───── */}
      <Block id="heart" labelledBy="clos-bn-heart">
        <Headline
          compact
          id="clos-bn-heart"
          eyebrow={c.heart.eyebrow}
          icon="heart"
          tone="build"
          title={c.heart.title}
          rest={c.heart.rest}
          intro={c.heart.intro}
          className="flex flex-col items-center text-center"
        />
        <div className="mt-10 md:mt-14">
          <HeartCompare copy={c.heart} tools={replaces.apps} />
        </div>
        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-sm">
          <span className="mr-1 text-zinc-400">{c.replaces.payLabel}</span>
          {payWays.map((way) => (
            <span
              key={way.text}
              className="inline-flex items-center gap-2 rounded-[10px] bg-white/[0.03] px-3 py-2 font-semibold ring-1 ring-white/[0.08]"
            >
              {way.logo ? (
                <span style={{ color: way.color }}>
                  <BrandMark name={way.logo} className="size-4" />
                </span>
              ) : (
                <Icon name={way.icon} className="size-4 text-zinc-300" />
              )}
              {payNames[way.text] ?? way.text}
            </span>
          ))}
        </p>
      </Block>

      {/* ───── A client's whole path, from the ad to the next bill ───── */}
      <Block id="journey" labelledBy="clos-bn-journey">
        <Headline
          compact
          id="clos-bn-journey"
          eyebrow={c.journey.eyebrow}
          icon="map"
          tone="idea"
          title={c.journey.title}
          rest={c.journey.rest}
          intro={c.journey.intro}
          className="flex flex-col items-center text-center"
        />
        <div className="mt-10 md:mt-14">
          <Journey stages={c.journey.stages} />
        </div>
      </Block>

      {/* ───── 4. How it works: four steps, each with its screen playing ───── */}
      <Block id="how" labelledBy="clos-bn-how">
        <Headline
          compact
          id="clos-bn-how"
          eyebrow={c.how.eyebrow}
          icon="compass"
          tone="signal"
          title={c.how.title}
          rest={c.how.rest}
          intro={c.how.intro}
          className="flex flex-col items-center text-center"
        />
        <div className="mt-10 md:mt-14">
          <StepCards steps={c.how.steps} />
        </div>
      </Block>

      {/* ───── Ads and leads: which ad brought the client, as a wall of small cards ───── */}
      <Block id="ads" labelledBy="clos-bn-ads">
        <Headline
          compact
          id="clos-bn-ads"
          eyebrow={c.ads.eyebrow}
          icon="target"
          tone="signal"
          title={c.ads.title}
          rest={c.ads.rest}
          intro={c.ads.intro}
          className="flex flex-col items-center text-center"
        />
        <div className="mt-10 md:mt-14">
          <TrackingGrid cards={c.ads.cards} />
        </div>
      </Block>

      {/* ───── 5. Try it first: the live demo ───── */}
      <Block id="demo" labelledBy="clos-bn-demo" className="py-6 md:py-10">
        <div
          className={cn(
            'relative isolate grid overflow-hidden lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]',
            card,
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -left-24 -z-10 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(53,245,138,0.2),transparent_65%)]"
          />
          <div className="p-6 md:p-10">
            <Headline
              compact
              id="clos-bn-demo"
              eyebrow={c.demo.eyebrow}
              icon="eye"
              tone="build"
              title={c.demo.title}
              rest={c.demo.rest}
              intro={c.demo.intro}
            />
            <ul className="mt-6 grid gap-3">
              {c.demo.points.map((point) => (
                <li
                  key={point.text}
                  className="flex items-center gap-3 text-[15px] leading-snug font-medium"
                >
                  <IconSquare icon={point.icon} />
                  {point.text}
                </li>
              ))}
            </ul>
            <DemoButton
              label={c.demo.open}
              newTab={c.ui.newTab}
              className="mt-8 w-full sm:w-auto"
            />
          </div>
          <a
            href={CLIENTOS_BD.demoUrl}
            target="_blank"
            rel="noopener"
            tabIndex={-1}
            aria-hidden="true"
            className="group relative isolate grid place-items-center overflow-hidden p-4 sm:p-8"
          >
            <Marble tone="green" seed={6} />
            <span className="relative block w-full overflow-hidden rounded-[14px] bg-[#0a0a0b] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)] ring-1 ring-white/20 transition duration-500 group-hover:-translate-y-1">
              <BrowserBar url={c.demo.window} />
              <img
                src={DEMO_SHOT}
                alt=""
                width={1600}
                height={1000}
                loading="lazy"
                decoding="async"
                className="block w-full"
              />
            </span>
          </a>
        </div>
      </Block>

      {/* ───── 7. Proof: the numbers, a real agency, the reviews ───── */}
      <Block id="reviews" labelledBy="clos-bn-proof">
        <Headline
          compact
          id="clos-bn-proof"
          eyebrow={c.proof.eyebrow}
          icon="heart"
          tone="spark"
          title={c.proof.title}
          rest={c.proof.rest}
          className="flex flex-col items-center text-center"
        />
        <dl className={cn('mt-10 grid grid-cols-2 md:mt-12 md:grid-cols-4', card)}>
          {c.stats.map((stat, i) => (
            <div
              key={stat.label}
              className={cn(
                'p-5 md:p-6',
                i % 2 === 1 && 'border-l border-white/[0.08]',
                i >= 2 && 'border-t border-white/[0.08] md:border-t-0',
                i === 2 && 'md:border-l',
              )}
            >
              <dt className="text-[15px] font-semibold text-zinc-300">{stat.label}</dt>
              <dd className="mt-2">
                <span className="block text-[clamp(34px,3.6vw,44px)] leading-none font-semibold text-white">
                  {stat.value}
                </span>
                <span className="mt-2 block text-sm leading-snug text-zinc-400">{stat.note}</span>
              </dd>
            </div>
          ))}
        </dl>

        <figure
          className={cn(
            'relative mt-4 grid overflow-hidden md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]',
            card,
          )}
        >
          <div className="relative isolate grid min-h-[200px] place-items-center overflow-hidden">
            <Marble tone="blue" seed={4} />
            <span className="relative grid size-28 place-items-center rounded-[28px] bg-black/45 ring-1 ring-white/20 backdrop-blur-md md:size-32">
              <img
                src="/content-os/brands/dotmirror-logo.svg"
                alt=""
                width={120}
                height={28}
                className="w-[78%]"
              />
            </span>
          </div>
          <div className="flex flex-col p-6 md:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                <span className="block font-semibold text-white">{caseStudy.name}</span>
                <span className="block text-sm text-zinc-400">{c.proof.case.what}</span>
              </span>
              <span className="rounded-[8px] bg-[#35f58a]/10 px-2.5 py-1 text-[13px] font-semibold text-[#8FD464] ring-1 ring-[#35f58a]/30">
                {c.proof.case.tag}
              </span>
            </div>
            <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[clamp(56px,6vw,80px)] leading-none font-semibold text-white">
                {caseStudy.stat}
              </span>
              <span className="text-zinc-400">{c.proof.case.statLabel}</span>
            </p>
            <blockquote className="mt-6 border-l-2 border-[#2E9BF7] pl-4 text-[17px] leading-snug font-semibold text-balance text-white md:text-lg">
              “{c.proof.case.quote}”
            </blockquote>
            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-5">
              {c.proof.case.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="sr-only">{fact.label}</dt>
                  <dd>
                    <span className="block text-2xl font-semibold text-white">{fact.value}</span>
                    <span className="mt-1 block text-xs leading-snug text-zinc-400 md:text-sm">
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
              className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-zinc-300 underline-offset-4 hover:text-white hover:underline"
            >
              {c.proof.case.link} ↗<span className="sr-only"> {c.ui.newTab}</span>
            </a>
          </div>
        </figure>

        {reviews.length > 0 && (
          <>
            <p className="mt-12 flex flex-wrap items-center justify-center gap-3 text-center text-[15px] font-medium text-zinc-300">
              {c.proof.reviews}
              {rating && <RatingPill rating={rating} />}
            </p>
            <ul className="mt-6 grid gap-3 md:grid-cols-3 md:gap-4">
              {reviews.slice(0, 6).map((review, i) => (
                <li key={`${review.name}-${i}`} className={cn('flex', i >= 3 && 'hidden md:flex')}>
                  <ReviewCard review={review} verified={c.proof.verified} className="w-full" />
                </li>
              ))}
            </ul>
          </>
        )}
      </Block>

      {/* ───── 8. The maths: renting a portal every month against owning one ───── */}
      <Block id="maths" labelledBy="clos-bn-maths">
        <Headline
          compact
          id="clos-bn-maths"
          eyebrow={c.maths.eyebrow}
          icon="chart"
          tone="build"
          title={c.maths.title}
          rest={c.maths.rest}
          className="flex flex-col items-center text-center"
        />
        <div className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-2">
          <div className={cn('flex min-w-0 flex-col p-6 md:p-9', card)}>
            <p className="text-sm text-zinc-400">{c.maths.rentedLabel}</p>
            <ul className="mt-4 divide-y divide-white/[0.08]">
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
                  <s className="text-sm font-semibold whitespace-nowrap text-[#f87171] decoration-[#f87171]/80 sm:text-base">
                    {row.price}
                  </s>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-white/[0.08] pt-6">
              <p className="max-w-[22ch] text-[15px] text-zinc-400">{c.maths.yearLabel}</p>
              <s className="text-[clamp(34px,4vw,48px)] leading-none font-semibold text-[#f87171] decoration-[#f87171] decoration-[3px]">
                {c.maths.year}
              </s>
            </div>
          </div>
          <div className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-[28px] p-6 ring-1 ring-white/15 md:p-9">
            <Marble tone="green" seed={9} />
            <div className="absolute inset-0 bg-gradient-to-br from-black/55 via-black/25 to-black/55" />
            <p className="relative text-sm text-white/85">{c.maths.oursLabel}</p>
            <p className="relative mt-4 flex flex-wrap items-baseline gap-x-3">
              <span className="text-[clamp(60px,8vw,104px)] leading-none font-semibold text-white">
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
                label={fill(b.hero.buy)}
                comingSoon={comingSoon}
                tone="light"
                className="w-full py-5 font-semibold"
              />
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-zinc-500">{c.maths.source}</p>
      </Block>

      {/* ───── 9. The price, what's in it, and what happens after paying ───── */}
      <Block id="pricing" labelledBy="clos-bn-pricing">
        <Headline
          compact
          id="clos-bn-pricing"
          eyebrow={c.pricing.eyebrow}
          icon="tag"
          tone="spark"
          title={c.pricing.title}
          rest={c.pricing.rest}
          className="flex flex-col items-center text-center"
        />
        <div className="relative mx-auto mt-10 max-w-5xl overflow-hidden rounded-[32px] bg-[#0f1114] shadow-[0_60px_140px_-50px_rgba(46,155,247,0.55)] ring-1 ring-white/15 md:mt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -left-24 size-[480px] rounded-full bg-[radial-gradient(circle,rgba(46,155,247,0.26),transparent_65%)]"
          />
          <div className="relative grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div className="flex flex-col p-6 md:p-10">
              <div className="flex items-center gap-3">
                <ClientOsMark className="size-10 rounded-[12px]" />
                <span>
                  <span className="block text-lg font-semibold">{c.pricing.plan}</span>
                  <span className="block text-sm text-zinc-400">{c.pricing.line}</span>
                </span>
              </div>
              <p className="mt-8 text-[clamp(60px,7vw,88px)] leading-[1.05] font-semibold tracking-[-0.02em] text-white">
                {price}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-2.5">
                <s className="text-lg text-zinc-500">{struck}</s>
                {savingChip && (
                  <span className="rounded-pill bg-[#35f58a] px-2.5 py-0.5 text-sm font-semibold text-[#03140c]">
                    {savingChip}
                  </span>
                )}
              </p>
              <p className="mt-3 text-zinc-400">{c.pricing.once}</p>
              <OrderButton
                href={buy}
                label={fill(b.pricing.buy)}
                comingSoon={comingSoon}
                className="mt-8 w-full font-semibold"
              />
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-sm text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Icon name="lock" className="size-4" />
                  {c.pricing.secure}
                </span>
                <Wallets />
              </div>
              <p className="mt-auto pt-6 text-[13px] leading-relaxed text-zinc-500">
                {b.pricing.refund.before}
                <Link href="/legal/refund" className="text-zinc-200 underline underline-offset-4">
                  {b.pricing.refund.link}
                </Link>
                {b.pricing.refund.after}
              </p>
            </div>
            <div className="border-t border-white/10 bg-white/[0.02] p-6 md:border-t-0 md:border-l md:p-10">
              <p className="text-sm font-semibold text-zinc-300">{b.pricing.includedTitle}</p>
              <ul className="mt-5 grid gap-3.5">
                {b.pricing.included.map((item) => (
                  <li key={item.text} className="flex items-start gap-3 leading-snug">
                    <span
                      aria-hidden="true"
                      className="bg-signal/15 text-signal grid size-8 shrink-0 place-items-center rounded-[10px]"
                    >
                      <Icon name={item.icon} className="size-4" />
                    </span>
                    <span className="pt-1">{item.text}</span>
                  </li>
                ))}
              </ul>
              {/* After paying: three plain steps, so nobody wonders what comes next */}
              <div className="mt-7 rounded-[20px] bg-[#35f58a]/[0.07] p-5 ring-1 ring-[#35f58a]/20">
                <p className="font-semibold text-white">{c.pricing.next.title}</p>
                <ol className="mt-4 grid gap-3">
                  {c.pricing.next.steps.map((step, i) => (
                    <li key={step.text} className="flex items-start gap-3 text-[15px] leading-snug">
                      <span
                        aria-hidden="true"
                        className="grid size-7 shrink-0 place-items-center rounded-full bg-[#35f58a] text-[13px] font-semibold text-[#03140c]"
                      >
                        {BN_DIGITS[i + 1]}
                      </span>
                      <span className="pt-0.5 text-zinc-200">{step.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
        <ul className="mx-auto mt-4 grid max-w-5xl grid-cols-2 rounded-[20px] bg-white/[0.02] ring-1 ring-white/[0.08] md:grid-cols-4">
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
              <Icon name={promise.icon} className="mt-1 size-[18px] shrink-0 text-[#6ff0b0]" />
              <span>
                <span className="block text-[15px] font-semibold">{promise.title}</span>
                <span className="block text-[13px] text-zinc-500">{promise.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </Block>

      {/* ───── 10. Questions: tap one to open it ───── */}
      <Block id="faq" labelledBy="clos-bn-faq">
        <Headline
          compact
          id="clos-bn-faq"
          eyebrow={c.faq.eyebrow}
          icon="chat"
          tone="signal"
          title={c.faq.title}
          rest={c.faq.rest}
          className="flex flex-col items-center text-center"
        />
        <div className="mx-auto mt-10 grid max-w-3xl gap-3 md:mt-12">
          {b.faq.list.map((item, i) => (
            <details
              key={item.q}
              open={i === 0}
              className="group rounded-[20px] bg-white/[0.025] ring-1 ring-white/[0.09] open:bg-white/[0.04]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-[16px] leading-snug font-semibold md:px-6 [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-white/[0.06] text-zinc-300 transition-transform group-open:rotate-45"
                >
                  <Icon name="plus" className="size-3.5" />
                </span>
              </summary>
              <p className="px-5 pb-5 text-[15px] text-zinc-400 md:px-6 md:pb-6">{fill(item.a)}</p>
            </details>
          ))}
        </div>
      </Block>

      {/* ───── 11. The closing panel: the after picture, the promise, the buttons ───── */}
      <section aria-labelledby="clos-bn-final" className="px-3 pb-24 md:px-6 md:pb-20">
        <div className="relative isolate mx-auto max-w-[1280px] overflow-hidden rounded-[32px] bg-[#040706] ring-1 ring-white/10 md:rounded-[40px]">
          <HeroGlow className="inset-0" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[10%] top-0 h-px bg-gradient-to-r from-transparent via-[#35f58a]/70 to-transparent"
          />
          <div className="grid items-center gap-12 px-5 py-14 md:px-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:py-20">
            <div className="text-center lg:text-left">
              <span className="rounded-pill inline-flex items-center gap-2 bg-white/[0.05] py-1 pr-3.5 pl-1 text-sm font-medium text-zinc-200 ring-1 ring-white/[0.12]">
                <ClientOsMark className="size-6 rounded-full" />
                {c.final.eyebrow}
              </span>
              <h2 id="clos-bn-final" className="cos-display mt-5 text-balance">
                <span className="block text-white">{c.final.title}</span>
                <span className="block bg-gradient-to-r from-[#35f58a] via-[#5ee3c0] to-[#2E9BF7] bg-clip-text text-transparent">
                  {c.final.rest}
                </span>
              </h2>
              <p className="mx-auto mt-4 max-w-[40ch] text-[17px] text-zinc-300 md:text-lg lg:mx-0">
                {c.final.intro}
              </p>
              <ul className="mx-auto mt-6 grid max-w-md gap-2.5 text-left lg:mx-0">
                {c.final.points.map((point, i) => (
                  <li
                    key={point.text}
                    className={cn(
                      'flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-[15px] leading-snug font-medium ring-1',
                      i === 0
                        ? 'bg-[#35f58a]/[0.08] text-white ring-[#35f58a]/30'
                        : 'bg-white/[0.03] text-zinc-200 ring-white/[0.08]',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'grid size-8 shrink-0 place-items-center rounded-[10px]',
                        i === 0 ? 'bg-[#35f58a] text-[#03140c]' : 'bg-white/[0.07] text-[#6ff0b0]',
                      )}
                    >
                      <Icon name={point.icon} className="size-4" />
                    </span>
                    {point.text}
                  </li>
                ))}
              </ul>
              <div className="mx-auto mt-8 grid max-w-md gap-3 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center lg:justify-start">
                <OrderButton
                  href={buy}
                  label={fill(c.final.buy)}
                  comingSoon={comingSoon}
                  className="w-full px-8 font-semibold sm:w-auto"
                />
                <DemoButton
                  label={c.final.demo}
                  newTab={c.ui.newTab}
                  className="w-full sm:w-auto"
                />
              </div>
              <p className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-zinc-400 lg:justify-start">
                <span>{c.final.note}</span>
                <PlayFilmButton className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-white/80 underline-offset-4 hover:text-white hover:underline">
                  <Icon name="play" className="size-3.5" />
                  {c.film.watch}
                </PlayFilmButton>
              </p>
            </div>
            <FinalPortal />
          </div>
        </div>
      </section>

      {/* One order bar on phones, once the hero's buttons have scrolled away */}
      <StickyBuy
        watch="hero-buy"
        price={
          <>
            {price}
            <s className="ml-2 text-sm font-normal text-zinc-500">{struck}</s>
          </>
        }
        note={c.sticky.note}
      >
        <OrderButton
          href={buy}
          label={c.sticky.buy}
          comingSoon={comingSoon}
          size="sm"
          arrow={false}
          className="min-h-11 px-5 font-semibold whitespace-nowrap"
        />
      </StickyBuy>

      {/* One last look for a visitor about to leave */}
      {purchasable && (
        <ExitPopup
          copy={c.exit}
          price={price}
          struck={struck}
          saving={savingChip}
          demoUrl={CLIENTOS_BD.demoUrl}
        >
          <OrderButton
            href={buy}
            label={fill(b.hero.buy)}
            comingSoon={comingSoon}
            className="w-full font-semibold"
          />
        </ExitPopup>
      )}
      <OrderModal title={fill(b.pricing.buy)} closeLabel={b.close} />

      <footer className="overflow-hidden pt-4 pb-24 md:pb-0">
        <Container className="grid max-w-[1180px] gap-10 md:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,0.55fr))]">
          <div>
            <ClientOsWordmark className="h-6" />
            <p className="mt-4 max-w-[40ch] text-sm text-zinc-400">{c.footer.line}</p>
          </div>
          {c.footer.columns.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold">{column.title}</p>
              <ul className="mt-4 grid gap-2.5 text-sm text-zinc-400">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith('http') ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener"
                        className="hover:text-white"
                      >
                        {link.label}
                        <span className="sr-only"> {c.ui.newTab}</span>
                      </a>
                    ) : (
                      <Link href={link.href} className="hover:text-white">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Container>
        <Container className="mt-10 flex max-w-[1180px] flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] py-6 text-sm text-zinc-500">
          <span>{clientOsBdV2.footer.copyright}</span>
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
          <span className="text-sm font-bold" style={{ color: method.color }}>
            {method.name}
          </span>
        </li>
      ))}
    </ul>
  );
}
