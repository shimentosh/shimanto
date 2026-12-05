/* eslint-disable @next/next/no-img-element -- pre-sized posters and renders from Content OS */
import { Container, Icon, cn } from '@shimanto/ui';
import Link from 'next/link';
import { TrackViewItem } from '@/components/analytics/analytics';
import { JsonLd } from '@/components/page/json-ld';
import { Section } from '@/components/page/section';
import { SocialIcon } from '@/components/page/social-icon';
import { FaqSection } from '@/components/page/toolbox';
import { CONTENT_OS_MARKETS, type ContentOsCopy, type ContentOsLocale } from '@/content/content-os';
import { MADE } from '@/content/content-os/made';
import { community } from '@/content/navigation';
import {
  beyondDemos,
  bnCarouselDemos,
  bnGraphicDemos,
  cardDemo,
  carouselDemos as englishCarousels,
  filmDemo,
  formatDemos,
  graphicDemos as englishGraphics,
  hostDemo,
  videoDemoCount,
} from '@/content/content-os/demos';
import { absoluteUrl, site } from '@/lib/site';
import { type StoreProduct, majorUnits } from '@/lib/store';
import { BotsVisual } from './bots-visual';
import { CardRail } from './card-rail';
import { BotChat, BotMark, type ChatAttachments } from './bot-chat';
import { ClaudeMark, WithClaude } from './claude-mark';
import { CopyCode } from './copy-code';
import { GrowthMock } from './growth-mock';
import { HowVisual } from './how-visuals';
import { ExitOffer } from './exit-offer';
import { HeroHud } from './hero-hud';
import { TeamAtWork } from './team-at-work';
import { MadeWith } from './made-with';
import { HoverClip, PlayFilmButton, StoryVideo } from './media';
import { BuyButton, Headline, IconTile, offer, tint, toneText } from './parts';
import { pressDark } from './press';
import { ContentOsReviews } from './reviews';
import { ContentOsShell } from './shell';
import { StickyBuy } from './sticky-buy';

type CardMedia =
  | { kind: 'video'; video: string; poster: string; full: string; aspect: string }
  | { kind: 'image'; src: string };

/** The platforms each line of the chat section is about, shown as logos beside it. */
const ASK_PLATFORMS = [
  ['YouTube', 'TikTok'],
  ['Instagram', 'Facebook'],
  ['LinkedIn', 'X', 'Threads'],
] as const;

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const digits = (value: string, lang: ContentOsLocale) =>
  lang === 'bn' ? value.replace(/\d/g, (d) => BN_DIGITS[Number(d)]!) : value;

/**
 * The Content OS sales page: a standalone, always-dark landing for ads. Short on purpose: the
 * offer, what it does, how it works, the price, what you need, questions, and the order button
 * again. Every demo lives on the examples page. Rendered entirely from one language's
 * copy, so English and Bangla share this layout. Price and availability come from the store,
 * with the launch price as fallback.
 */
export function ContentOsLanding({
  copy,
  product,
  lang,
  path,
}: {
  copy: ContentOsCopy;
  product: StoreProduct | undefined;
  lang: ContentOsLocale;
  path: string;
}) {
  const market = CONTENT_OS_MARKETS[lang];
  const { amount, currency, price, fullPrice, saving, purchasable, buy } = offer(product, market);
  // The store's automatic offer (e.g. the first 100 buyers), set in the admin under Coupons.
  // Checkout applies it by itself, so the order buttons only show its price.
  const deal = purchasable ? product?.offer : undefined;
  // "7 of 100 left" only once it is true and low: a full quota is not a reason to hurry.
  const fewLeft =
    deal !== undefined &&
    deal.remaining !== null &&
    deal.limit !== null &&
    deal.remaining <= Math.max(10, Math.round(deal.limit * 0.3));
  const count = (n: number | null) => (n === null ? '' : digits(String(n), lang));
  const dealText = (text: string) =>
    text
      .replaceAll('{price}', deal?.priceLabel ?? price)
      .replaceAll('{regular}', price)
      .replaceAll('{limit}', count(deal?.limit ?? null))
      .replaceAll('{remaining}', count(deal?.remaining ?? null));
  const orderLabel = (label: string) => (deal ? dealText(copy.offer.buy) : fill(label));
  const orderHref = buy;
  const offerText =
    deal && (deal.limit === null ? dealText(copy.offer.sale) : dealText(copy.offer.text));
  const offerBadge = deal ? (deal.label ?? copy.offer.badge) : '';
  // The big price is what checkout charges now: the offer's price while it runs, against the
  // full price struck through. The pill under it then says how long, and the price after.
  const shownPrice = deal?.priceLabel ?? price;
  const shownSaving =
    deal && fullPrice && market.fullPrice
      ? Math.round((1 - deal.amount / market.fullPrice) * 100)
      : saving;
  const offerUntil =
    deal && (deal.limit === null ? dealText(copy.offer.sale) : dealText(copy.offer.then));
  // The Bangla page shows Shimanto's Bangla carousels and posts.
  const carouselDemos = lang === 'bn' ? bnCarouselDemos : englishCarousels;
  const graphicDemos = lang === 'bn' ? bnGraphicDemos : englishGraphics;
  const fill = (text: string) =>
    text.replaceAll('{price}', price).replaceAll('{videos}', `${videoDemoCount}+`);
  const c = copy;

  const vertical = formatDemos.filter((d) => d.aspect === '9:16');
  // The hero chat shows the most striking work: a cinematic animated film for YouTube, the paper
  // diorama for a Short, and three more styles as the Shorts cut from the film.
  const byId = (id: string) => formatDemos.find((d) => d.id === id);
  const reel = byId('vr-paper-diorama') ?? vertical[0]!;
  const youtube =
    byId('yt-animated-fable') ??
    formatDemos.find((d) => d.group === 'youtube' && d.aspect === '16:9')!;
  const shorts = ['vr-clay-cast', 'mx-glass-depth', 'mx-product-hero']
    .map(byId)
    .filter((d) => d !== undefined);
  const firstPost = graphicDemos[0]!;
  /** A card's picture, by id: its own loop (`card:<id>`), a format or style demo, the host, or a carousel. */
  const mediaOf = (id: string): CardMedia | null => {
    if (id === 'carousel') {
      const slide = carouselDemos[0]?.slides[0];
      return slide ? { kind: 'image', src: slide.src } : null;
    }
    if (id.startsWith('card:')) {
      const card = cardDemo(id.slice(5));
      return card ? { kind: 'video', ...card } : null;
    }
    const demo =
      id === 'host'
        ? hostDemo
        : (formatDemos.find((d) => d.id === id) ?? beyondDemos.find((d) => d.id === id));
    return demo
      ? {
          kind: 'video',
          video: demo.video,
          poster: demo.poster,
          full: demo.full,
          aspect: 'aspect' in demo ? demo.aspect : '9:16',
        }
      : null;
  };
  // The examples card's mosaic: four more formats, none of them already on a card.
  const used = new Set(c.does.items.map((item) => item.media));
  const peek = ['vr-paper-diorama', 'hl-typed-number', 'mx-product-hero', 'storytelling']
    .filter((id) => !used.has(id))
    .flatMap((id) => formatDemos.filter((d) => d.id === id))
    .slice(0, 4);

  const attachments: ChatAttachments = {
    carousel: carouselDemos[0]!.slides.map((slide) => slide.src),
    reel: { video: reel.video, poster: reel.poster },
    post: { image: firstPost.image, caption: firstPost.caption },
    youtube: { video: youtube.video, poster: youtube.poster },
    shorts: shorts.map((d) => d.poster),
  };

  return (
    <ContentOsShell
      copy={c}
      product={product}
      lang={lang}
      path={path}
      sections={[]}
      funnel
      dealPrice={deal?.priceLabel}
    >
      {purchasable && (
        <TrackViewItem
          item={{
            item_id: market.slug,
            item_name: 'Content OS',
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
          name: 'Content OS',
          description: fill(c.meta.description),
          url: absoluteUrl(path),
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'macOS, Windows',
          author: { '@type': 'Person', name: site.name },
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
          mainEntity: c.faq.list.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: fill(item.a) },
          })),
        }}
      />

      {/* ───── 1. Hero: promise, price, one-time, order (above the fold on a phone), and the film ───── */}
      {/* The section starts under the header (negative margin), so one backdrop runs behind both */}
      <section
        id="top"
        className="relative isolate -mt-16 overflow-hidden pt-16 md:-mt-20 md:pt-20"
      >
        <HeroHud mock={c.shift.mock} poster={cardDemo('talking-head')?.poster} />
        <Container className="relative pt-4 pb-12 md:pt-12 md:pb-16 lg:pb-24">
          <div className="relative mx-auto flex max-w-[860px] flex-col items-center text-center">
            {/* A dark halo behind the words: whatever floats around them, the headline reads first */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-16 -top-6 -z-10 h-[460px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(14,15,12,0.85),transparent)]"
            />
            {/* The badge: "an AI content team in ✳ Claude". Pops in once, with one soft sheen. */}
            <p className="group rounded-pill relative inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 overflow-hidden bg-white/[0.05] py-1.5 pr-1.5 pl-3.5 text-sm leading-snug text-[#F3EFE4]/85 shadow-[0_8px_30px_-12px_rgba(217,119,87,0.45)] ring-1 ring-white/[0.12] backdrop-blur motion-safe:animate-[pop-in_0.6s_cubic-bezier(0.22,1,0.36,1)_both]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.12] to-transparent motion-safe:animate-[motif-shimmer_1.6s_ease-out_0.5s_1_both]"
              />
              <WithClaude text={c.hero.badge.text} />
            </p>
            <h1 className="cos-display mt-5 text-[clamp(42px,6.4vw,88px)] leading-[0.95] font-medium tracking-[-0.05em] text-balance md:mt-7">
              <span className="block">{c.hero.title.line1}</span>
              <span className="cos-neon block bg-gradient-to-r from-[#35f58a] via-[#5ee3c0] to-[#2E9BF7] bg-clip-text pb-[0.08em] text-transparent">
                {c.hero.title.line2}
              </span>
            </h1>
            <p className="text-ink-soft mt-5 max-w-[46ch] text-lg leading-snug text-balance md:mt-6 md:text-xl">
              {c.hero.intro}
            </p>

            {/* Where the work goes: the platforms, as logos */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span className="text-ink-soft text-sm">{c.hero.madeFor}</span>
              <ul className="flex gap-2" aria-label={c.grow.platforms.join(', ')}>
                {c.grow.platforms.map((platform) => (
                  <li key={platform}>
                    <SocialIcon platform={platform} className="size-7" />
                  </li>
                ))}
              </ul>
            </div>

            {/* The offer: price, the full price struck through, and one-time */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span className="text-[36px] leading-[1.1] font-medium tracking-[-0.03em] md:text-[44px]">
                {shownPrice}
              </span>
              {fullPrice && <s className="text-ink-soft text-lg">{fullPrice}</s>}
              {shownSaving !== undefined && (
                <span className="bg-spark rounded-pill px-2.5 py-0.5 text-sm leading-normal font-semibold text-[#0E0F0C]">
                  −{shownSaving}%
                </span>
              )}
            </div>
            <p className="text-ink-soft mt-1 text-[15px]">
              {[c.hero.oneTime, c.hero.offer].filter(Boolean).join(' · ')}
            </p>
            {deal && (
              <p className="bg-spark/10 ring-spark/30 mt-4 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-[14px] px-3.5 py-2 text-[15px] ring-1">
                <span className="bg-spark rounded-pill px-2 py-0.5 text-xs font-semibold tracking-wide text-[#0E0F0C] uppercase">
                  {offerBadge}
                </span>
                <span className="font-medium">{offerUntil}</span>
                {fewLeft && <span className="text-ink-soft">· {dealText(c.offer.left)}</span>}
              </p>
            )}

            <div
              id="hero-buy"
              className="mt-6 grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-center"
            >
              <BuyButton
                href={orderHref}
                label={orderLabel(c.hero.buy)}
                comingSoon={c.pricing.comingSoon}
                className="w-full sm:w-auto"
              />
              <PlayFilmButton
                className={cn(
                  pressDark,
                  'rounded-pill inline-flex cursor-pointer items-center justify-center gap-2 px-6 py-4 text-[17px] font-medium',
                )}
              >
                <Icon name="play" className="size-4 shrink-0" />
                {c.hero.watch}
              </PlayFilmButton>
            </div>
            <p className="text-ink-soft mt-5 text-sm">
              {c.hero.points.map((point) => point.text).join(' · ')}
            </p>
          </div>
          {/* The film: everything it makes, in a minute and a half */}
          <div className="relative mx-auto mt-10 max-w-[1040px] md:mt-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -top-10 -bottom-6 -z-10 rounded-[60px] bg-[radial-gradient(60%_60%_at_50%_40%,rgba(46,155,247,0.28),transparent_70%)] blur-2xl"
            />
            <StoryVideo
              src={filmDemo[lang].full}
              poster={filmDemo[lang].poster}
              width={1920}
              height={1080}
              label={c.does.video.label}
              duration={filmDemo[lang].length}
              cta={c.hero.watch}
              sound
            />
            <p className="text-ink-soft mt-3 flex items-center justify-center gap-2 text-sm">
              <Icon name="play" className="text-signal size-3.5 shrink-0" />
              {c.does.video.caption}
            </p>
          </div>
        </Container>
      </section>

      {/* ───── 2. What it does: one card per job, the way to the examples ───── */}
      <Section divided labelledBy="cos-does" id="does" className="scroll-mt-8">
        <Headline
          compact
          id="cos-does"
          eyebrow={c.does.eyebrow}
          icon="video"
          tone="create"
          title={c.does.title}
          rest={c.does.rest}
          intro={c.does.intro}
        />
        {/* One card per job, each showing real work: plays on screen, opens full size on tap */}
        <CardRail
          className="mt-8 md:mt-10"
          labels={
            lang === 'bn'
              ? { prev: 'আগের কাজগুলো', next: 'আরও কাজ দেখুন' }
              : { prev: 'Previous', next: 'More' }
          }
        >
          {c.does.items.map((item) => {
            const media = mediaOf(item.media);
            return (
              <li
                key={item.title}
                className="rounded-card flex flex-col overflow-hidden bg-white/[0.03] ring-1 ring-white/10"
              >
                {media?.kind === 'video' && (
                  <HoverClip
                    video={media.video}
                    poster={media.poster}
                    full={media.full}
                    title={item.title}
                    aspect={media.aspect}
                    closeLabel={c.gallery.close}
                    className="aspect-[4/5]"
                  />
                )}
                {media?.kind === 'image' && (
                  <img
                    src={media.src}
                    alt=""
                    width={720}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/5] w-full bg-black object-cover"
                  />
                )}
                <div className="flex-1 p-5">
                  <h3 className="text-[17px] leading-snug font-medium tracking-[-0.02em]">
                    {item.title}
                  </h3>
                  <p className="text-ink-soft mt-1.5 text-[15px] leading-relaxed">{item.body}</p>
                </div>
              </li>
            );
          })}
          {/* The last card: same shape as the rest, a mosaic of more work, the whole card a link */}
          <li className="rounded-card overflow-hidden bg-white/[0.03] ring-1 ring-white/10 transition hover:ring-white/25">
            <Link href={`${market.base}/examples`} className="group flex h-full flex-col">
              <span
                aria-hidden="true"
                className="grid aspect-[4/5] grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden bg-black"
              >
                {peek.map((demo) => (
                  <img
                    key={demo.id}
                    src={demo.poster}
                    alt=""
                    width={180}
                    height={320}
                    loading="lazy"
                    decoding="async"
                    className="size-full min-h-0 object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                ))}
              </span>
              <span className="block flex-1 p-5">
                <span className="text-signal flex items-center gap-1.5 text-[17px] leading-snug font-medium tracking-[-0.02em]">
                  {c.does.examples.title}
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </span>
                <span className="text-ink-soft mt-1.5 block text-[15px] leading-relaxed">
                  {fill(c.does.examples.body)}
                </span>
              </span>
            </Link>
          </li>
        </CardRail>
      </Section>

      {/* ───── Just ask: the chat. One line in, finished files out ───── */}
      <Section divided labelledBy="cos-ask" id="ask" className="scroll-mt-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14">
          <div>
            <Headline
              compact
              id="cos-ask"
              eyebrow={c.bot.ask.eyebrow}
              icon="chat"
              tone="signal"
              title={c.bot.ask.title}
              rest={c.bot.ask.rest}
            />
            <p className="text-ink-soft mt-5 max-w-[40ch] text-[17px] leading-relaxed md:text-lg">
              {c.bot.ask.intro}
            </p>
            <ul className="mt-6 space-y-3">
              {c.bot.ask.points.map((point, i) => (
                <li key={point} className="flex items-start gap-3 text-[17px] leading-snug">
                  <span className="bg-build/15 text-build mt-0.5 grid size-6 shrink-0 place-items-center rounded-full">
                    <Icon name="check" className="size-3.5" />
                  </span>
                  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    {point}
                    <span className="flex gap-1.5">
                      {ASK_PLATFORMS[i]?.map((platform) => (
                        <SocialIcon key={platform} platform={platform} className="size-6" />
                      ))}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <BotChat bot={c.bot} files={attachments} />
        </div>
      </Section>

      {/* ───── The shift: shown, not told. An example channel growing once Content OS posts daily ───── */}
      <Section divided labelledBy="cos-shift" id="shift" className="scroll-mt-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-14">
          {/* Text on the right from lg, so the page alternates sides with the chat above */}
          <div className="lg:order-2">
            <Headline
              compact
              id="cos-shift"
              eyebrow={c.shift.eyebrow}
              icon="chart"
              tone="build"
              title={c.shift.title}
              rest={c.shift.rest}
            />
            <p className="text-ink-soft mt-5 max-w-[40ch] text-[17px] leading-relaxed md:text-lg">
              {c.shift.story}
            </p>
            <TeamAtWork team={c.shift.team} />
          </div>
          <GrowthMock mock={c.shift.mock} />
        </div>
      </Section>

      {/* ───── 3. How it works: four steps, the install prompt folded away ───── */}
      <Section divided labelledBy="cos-how" id="how" className="scroll-mt-8">
        <Headline
          compact
          id="cos-how"
          eyebrow={c.how.eyebrow}
          icon="compass"
          tone="spark"
          title={c.how.title}
          rest={c.how.rest}
          intro={c.how.intro}
        />
        <ol className="relative mt-8 grid gap-x-4 gap-y-8 sm:grid-cols-2 md:mt-12 xl:grid-cols-4 xl:gap-x-5">
          {/* The rail through the four numbers: one path from paying to the first video */}
          <li
            aria-hidden="true"
            className="from-spark via-signal to-build pointer-events-none absolute top-[22px] right-[12.5%] left-[12.5%] hidden h-px bg-gradient-to-r xl:block"
          >
            <span className="absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgba(255,255,255,0.8)] motion-safe:animate-[cos-wire-x_3.2s_linear_infinite]" />
          </li>
          {c.how.steps.map((step, i) => (
            <li key={step.title} className="flex flex-col">
              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 grid size-11 place-items-center rounded-full border border-current bg-[#0E0F0C] font-mono text-sm font-medium shadow-[0_0_24px_-4px_currentColor] xl:mx-auto',
                  toneText[step.tone],
                )}
              >
                0{i + 1}
              </span>
              <div className="rounded-card relative mt-4 flex flex-1 flex-col overflow-hidden bg-white/[0.03] p-5 ring-1 ring-white/10 md:p-6">
                <div className="flex items-center justify-between gap-3">
                  <IconTile icon={step.icon} tone={step.tone} />
                  <span
                    className={cn(
                      'rounded-pill inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium ring-1',
                      step.who === 'ai'
                        ? 'bg-[#D97757]/[0.14] text-[#F2B59B] ring-[#D97757]/35'
                        : 'text-ink-soft bg-white/[0.05] ring-white/15',
                    )}
                  >
                    <Icon name={step.who === 'ai' ? 'spark' : 'user'} className="size-3.5" />
                    {c.how.who[step.who]}
                  </span>
                </div>
                <h3 className="mt-4 text-[19px] leading-snug font-medium tracking-[-0.02em]">
                  {step.title}
                </h3>
                <p className="text-ink-soft mt-1.5 text-[15px] leading-snug">{step.body}</p>
                <div className="mt-5 flex flex-1 flex-col justify-end">
                  <HowVisual index={i} v={c.how.visual} price={price} ask={step.command} />
                </div>
              </div>
            </li>
          ))}
        </ol>
        <details className="group mt-4 rounded-[24px] bg-white/[0.03] ring-1 ring-white/10">
          <summary className="flex cursor-pointer list-none items-center gap-2 p-5 text-[15px] font-medium md:px-7 [&::-webkit-details-marker]:hidden">
            <Icon name="spark" className="text-spark size-4 shrink-0" />
            {c.how.prompt.show}
            <Icon
              name="plus"
              className="text-ink-soft ml-auto size-4 shrink-0 transition-transform group-open:rotate-45"
            />
          </summary>
          <div className="px-5 pb-5 md:px-7 md:pb-7">
            <CopyCode
              code={c.how.prompt.text}
              copyLabel={c.how.prompt.copy}
              copiedLabel={c.how.prompt.copied}
              prompt
            />
            <p className="text-ink-soft mt-4 text-sm leading-relaxed">{c.how.prompt.note}</p>
          </div>
        </details>
      </Section>

      {/* ───── Bring your own bot: the built-in MCP server lets a Grok bot or any agent run it ───── */}
      <Section divided labelledBy="cos-bots" id="bots" className="scroll-mt-8">
        <Headline
          compact
          id="cos-bots"
          eyebrow={c.bots.eyebrow}
          icon="cpu"
          tone="signal"
          title={c.bots.title}
          rest={c.bots.rest}
          intro={c.bots.intro}
        />
        <div className="mt-8 md:mt-12">
          <BotsVisual copy={c.bots.visual} />
        </div>
        {/* Four short promises under the picture */}
        <ul className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2 md:mt-8 lg:grid-cols-4">
          {c.bots.items.map((item) => (
            <li key={item.title} className="flex items-start gap-3">
              <IconTile icon={item.icon} tone={item.tone} />
              <div className="min-w-0">
                <h3 className="text-[17px] leading-snug font-medium tracking-[-0.02em]">
                  {item.title}
                </h3>
                <p className="text-ink-soft mt-1 text-[15px] leading-snug">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* ───── The wall: videos made with Content OS and other creators' reels, each labelled ───── */}
      {MADE.length > 0 && (
        <Section divided labelledBy="cos-made" id="made" className="scroll-mt-8">
          <Headline
            compact
            id="cos-made"
            eyebrow={c.made.eyebrow}
            icon="heart"
            tone="create"
            title={c.made.title}
            rest={c.made.rest}
            intro={c.made.intro}
          />
          <div className="mt-8 md:mt-12">
            <MadeWith copy={c.made} lang={lang} />
          </div>
        </Section>
      )}

      {/* ───── 4. Price ───── */}
      <Section divided labelledBy="cos-pricing" id="pricing" className="scroll-mt-8">
        <Headline
          compact
          id="cos-pricing"
          eyebrow={c.pricing.eyebrow}
          icon="tag"
          tone="spark"
          title={c.pricing.title}
          rest={c.pricing.rest}
          className="text-center"
        />
        <div className="relative mx-auto mt-10 max-w-5xl overflow-hidden rounded-[32px] bg-[#121417] shadow-[0_60px_140px_-50px_rgba(46,155,247,0.55)] ring-1 ring-white/15 md:mt-14">
          {/* A blue glow behind the price */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -left-24 size-[480px] rounded-full bg-[radial-gradient(circle,rgba(46,155,247,0.28),transparent_65%)]"
          />
          <div className="relative grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            {/* The price and the way in */}
            <div className="flex flex-col p-7 md:p-10">
              <div className="flex items-center gap-3">
                <BotMark className="size-10 rounded-[12px] text-sm" />
                <p className="text-lg font-medium">{c.pricing.plan}</p>
              </div>
              <p className="mt-8 text-[clamp(60px,7vw,92px)] leading-[1.05] font-medium tracking-[-0.05em]">
                {shownPrice}
              </p>
              {fullPrice && (
                <p className="mt-3 flex flex-wrap items-center gap-2.5">
                  <s className="text-ink-soft text-lg">{fullPrice}</s>
                  {shownSaving !== undefined && (
                    <span className="rounded-pill bg-white/10 px-2.5 py-0.5 text-sm leading-normal font-semibold">
                      −{shownSaving}%
                    </span>
                  )}
                  {c.pricing.offer && (
                    <span className="cos-script bg-spark rounded-pill px-3 py-0.5 text-[15px] leading-normal text-[#0E0F0C]">
                      {c.pricing.offer}
                    </span>
                  )}
                </p>
              )}
              <p className="text-ink-soft mt-3">{c.pricing.priceNote}</p>
              {deal && (
                <div className="bg-spark/10 ring-spark/30 mt-6 rounded-[16px] p-4 ring-1">
                  <p className="flex flex-wrap items-center gap-2.5">
                    <span className="bg-spark rounded-pill px-2 py-0.5 text-xs font-semibold tracking-wide text-[#0E0F0C] uppercase">
                      {offerBadge}
                    </span>
                    <span className="font-medium">{offerText}</span>
                  </p>
                  <p className="text-ink-soft mt-1.5 text-sm">
                    {fewLeft && `${dealText(c.offer.left)} · `}
                    {dealText(c.offer.note)}
                  </p>
                </div>
              )}
              <BuyButton
                href={orderHref}
                label={orderLabel(c.pricing.buy)}
                comingSoon={c.pricing.comingSoon}
                className="mt-8 w-full"
              />
              <p className="text-ink-soft mt-auto pt-6 text-[13px] leading-relaxed">
                {c.pricing.refund.before}
                <Link href="/legal/refund" className="text-[#F3EFE4] underline underline-offset-4">
                  {c.pricing.refund.link}
                </Link>
                {c.pricing.refund.after}
              </p>
            </div>
            {/* What's included */}
            <div className="border-t border-white/10 bg-white/[0.02] p-7 md:border-t-0 md:border-l md:p-10">
              <p className="text-sm font-medium">{c.pricing.includedTitle}</p>
              <ul className="mt-5 grid gap-3.5">
                {c.pricing.included.map((item) => (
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
              {/* After you buy: the community */}
              <div className="bg-spark/10 ring-spark/25 mt-7 rounded-[20px] p-5 ring-1">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="bg-spark grid size-9 shrink-0 place-items-center rounded-[11px] text-[#0E0F0C]"
                  >
                    <Icon name="users" className="size-4" />
                  </span>
                  <p className="font-medium">{c.pricing.community.title}</p>
                </div>
                <p className="text-ink-soft mt-3 text-[15px] leading-relaxed">
                  {c.pricing.community.body}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {c.pricing.community.channels.map((channel) => (
                    <li
                      key={channel}
                      className="rounded-pill bg-white/[0.06] px-3 py-1 text-[13px] ring-1 ring-white/10"
                    >
                      {channel}
                    </li>
                  ))}
                </ul>
                <p className="text-ink-soft mt-4 text-[14px] leading-relaxed">
                  {c.pricing.community.openNow}
                </p>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {community.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener"
                        className="rounded-pill inline-flex items-center gap-2 bg-white/[0.08] py-1 pr-3.5 pl-1 text-[14px] font-medium ring-1 ring-white/15 transition-colors hover:bg-white/[0.14]"
                      >
                        <SocialIcon platform={link.label} className="size-7 rounded-full" />
                        {link.label} ↗<span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ───── Reviews: approved ones only, hidden while there are none ───── */}
      <ContentOsReviews slug={market.slug} copy={c.reviews} lang={lang} />

      {/* ───── 5. What you need ───── */}
      <Section divided labelledBy="cos-requirements" id="needs" className="scroll-mt-8">
        <Headline
          compact
          id="cos-requirements"
          eyebrow={c.requirements.eyebrow}
          icon="wrench"
          tone="idea"
          title={c.requirements.title}
          rest={c.requirements.rest}
        />
        <ul className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
          {c.requirements.items.map((item) => (
            <li
              key={item.title}
              className={cn(
                'rounded-card flex gap-4 p-5 ring-1 ring-white/10 md:block md:p-6',
                tint[item.tone],
              )}
            >
              {item.mark === 'claude' ? (
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#F3EFE4]"
                >
                  <ClaudeMark className="size-6" />
                </span>
              ) : (
                <IconTile icon={item.icon} tone={item.tone} />
              )}
              <div className="min-w-0">
                <h3 className="text-lg leading-snug font-medium tracking-[-0.02em] md:mt-4">
                  {item.title}
                </h3>
                <p className="text-ink-soft mt-1.5 text-[15px] leading-relaxed">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-[24px] bg-white/[0.03] p-5 ring-1 ring-white/10 md:p-6">
          <p className="text-sm font-medium">{c.requirements.keys.title}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {c.requirements.keys.list.map((item) => (
              <li
                key={item.key}
                className="rounded-pill inline-flex items-center gap-2 bg-white/[0.05] px-3 py-1 text-[13px] leading-normal ring-1 ring-white/10"
              >
                <span className="font-mono">{item.key}</span>
                <span className="text-ink-soft">{item.unlocks}</span>
              </li>
            ))}
          </ul>
          <p className="text-ink-soft mt-4 text-sm leading-relaxed">{c.requirements.keys.note}</p>
        </div>
      </Section>

      {/* ───── 6. Questions ───── */}
      <div id="faq" className="scroll-mt-8">
        <FaqSection
          heading={
            <Headline
              compact
              id="faq-title"
              eyebrow={c.faq.eyebrow}
              icon="chat"
              tone="signal"
              title={c.faq.title}
              rest={c.faq.rest}
            />
          }
          faq={c.faq.list.map((item) => ({ q: item.q, a: fill(item.a) }))}
        />
      </div>

      {/* ───── 7. Final call ───── */}
      <section className="pb-20 md:pb-28">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[32px] bg-[radial-gradient(ellipse_at_top,rgba(46,155,247,0.18),transparent_70%)] px-7 py-14 text-center ring-1 ring-white/10 md:px-12 md:py-20">
            <BotMark className="mx-auto size-14 rounded-[16px] text-lg" />
            <h2 className="cos-display mx-auto mt-7 max-w-[18ch] text-[clamp(34px,4.6vw,64px)] leading-[0.98] font-medium tracking-[-0.045em] text-balance">
              {c.final.title}{' '}
              <span className="from-signal via-idea to-build bg-gradient-to-r bg-clip-text text-transparent">
                {c.final.rest}
              </span>
            </h2>
            <div className="mt-10 flex justify-center">
              <BuyButton
                href={orderHref}
                label={orderLabel(c.final.buy)}
                comingSoon={c.pricing.comingSoon}
              />
            </div>
            <p className="text-ink-soft mt-5 text-[15px]">{c.final.note}</p>
          </div>
        </Container>
      </section>

      <StickyBuy
        watch="hero-buy"
        price={
          deal ? (
            <>
              {deal.priceLabel}
              <s className="text-ink-soft ml-2 text-sm font-normal">{price}</s>
            </>
          ) : (
            <>
              {price}
              {fullPrice && <s className="text-ink-soft ml-2 text-sm font-normal">{fullPrice}</s>}
            </>
          )
        }
        note={
          deal
            ? fewLeft
              ? `${offerText} · ${dealText(c.offer.left)}`
              : (offerText ?? '')
            : c.hero.oneTime
        }
      >
        <BuyButton
          href={orderHref}
          label={c.hero.order}
          comingSoon={c.pricing.comingSoon}
          size="sm"
          className="min-h-11 px-5 whitespace-nowrap"
        />
      </StickyBuy>
      {purchasable && (
        <ExitOffer
          copy={c.exit}
          price={deal ? deal.priceLabel : price}
          fullPrice={deal ? price : fullPrice}
          deal={offerText}
        >
          <BuyButton
            href={orderHref}
            label={orderLabel(c.hero.buy)}
            comingSoon={c.pricing.comingSoon}
            className="w-full"
          />
        </ExitOffer>
      )}
    </ContentOsShell>
  );
}
