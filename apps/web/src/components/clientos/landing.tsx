/* eslint-disable @next/next/no-img-element -- pre-sized posters, logos and a portrait */
import { Container, Icon, cn } from '@shimanto/ui';
import Link from 'next/link';
import { TrackViewItem } from '@/components/analytics/analytics';
import { CardRail } from '@/components/content-os/card-rail';
import { ExitOffer } from '@/components/content-os/exit-offer';
import { Clip, HoverClip, StoryVideo } from '@/components/content-os/media';
import { OrderModal } from '@/components/content-os/order-modal';
import { Headline, IconTile, tint, toneText } from '@/components/content-os/parts';
import { StickyBuy } from '@/components/content-os/sticky-buy';
import { JsonLd } from '@/components/page/json-ld';
import { Section } from '@/components/page/section';
import { FaqSection } from '@/components/page/toolbox';
import { CLIENTOS_BD, type ClientOsBdCopy, showreel, tutorial } from '@/content/clientos-bd';
import { absoluteUrl } from '@/lib/site';
import { type StoreProduct, majorUnits } from '@/lib/store';
import { HeroBackdrop } from './hero-backdrop';
import { BrowserBar, OrderMock } from './order-mock';
import { ClientOsMark, ClientOsWordmark, OrderButton, clientOsOffer, glow } from './parts';
import { Scattered } from './scattered';

const PAY = '/content-os/brands/pay';
/** The ways buyers here pay: the wallets' own logos, with the name in brand colour. */
const WALLETS = [
  { name: 'bKash', logo: `${PAY}/bkash.png`, color: '#E2136E' },
  { name: 'Nagad', logo: `${PAY}/nagad.png`, color: '#EC1C24' },
] as const;

/** The secondary hero button and other quiet links: a raised dark surface. */
const quiet =
  'rounded-pill inline-flex items-center justify-center gap-2 bg-gradient-to-b from-white/[0.11] to-white/[0.03] px-6 py-4 text-[17px] font-medium ring-1 ring-black/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-2px_0_rgba(0,0,0,0.45),0_2px_6px_rgba(0,0,0,0.4)] transition hover:brightness-125 active:translate-y-px';

/**
 * The ClientOS sales page for Bangladesh: a standalone, always-dark ad landing built like the
 * Content OS one (hero with the film, cards of real footage, a picture of the problem, how it
 * works, the price, what you need, questions, the order button again), in ClientOS's own colours.
 * One product, in taka, paid by bKash or Nagad. Price and availability come from the store, with
 * the launch price as fallback.
 */
export function ClientOsBdLanding({
  copy: c,
  product,
}: {
  copy: ClientOsBdCopy;
  product: StoreProduct | undefined;
}) {
  const { amount, currency, price, regular, offerLabel, purchasable, buy } = clientOsOffer(product);
  const fill = (text: string) =>
    text.replaceAll('{price}', price).replaceAll('{world}', CLIENTOS_BD.worldPrice);
  const comingSoon = c.pricing.comingSoon;

  return (
    <main id="main" lang="en" data-standalone="" className="cos-dark min-h-dvh pb-24">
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
          description: fill(c.meta.description),
          url: absoluteUrl(CLIENTOS_BD.base),
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Linux (self-hosted, Docker)',
          ...(purchasable
            ? {
                offers: {
                  '@type': 'Offer',
                  price: majorUnits(amount, currency),
                  priceCurrency: currency,
                  availability: 'https://schema.org/InStock',
                  url: absoluteUrl(CLIENTOS_BD.base),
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

      {/* Header: the name and the order button, nothing else (an ad funnel) */}
      <header className="relative z-10">
        <Container className="flex h-16 items-center md:h-20">
          <Link href={CLIENTOS_BD.base} className="shrink-0">
            <ClientOsWordmark className="h-5 md:h-6" />
          </Link>
          <OrderButton
            href={buy}
            label={fill(c.nav.buy)}
            comingSoon={comingSoon}
            size="sm"
            className="ml-auto h-9 rounded-[12px] whitespace-nowrap"
          />
        </Container>
      </header>

      {/* ───── 1. Hero: promise, price, order, demo, and the film ───── */}
      <section
        id="top"
        className="relative isolate -mt-16 overflow-hidden pt-16 md:-mt-20 md:pt-20"
      >
        <HeroBackdrop hud={c.hud} />
        <Container className="relative pt-4 pb-12 md:pt-12 md:pb-16 lg:pb-24">
          <div className="relative mx-auto flex max-w-[1040px] flex-col items-center text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-16 -top-6 -z-10 h-[460px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(14,15,12,0.85),transparent)]"
            />
            <p className="rounded-pill relative inline-flex max-w-full items-center gap-2.5 overflow-hidden bg-white/[0.05] py-1.5 pr-3.5 pl-1.5 text-sm leading-snug text-[#F3EFE4]/90 shadow-[0_8px_30px_-12px_rgba(46,155,247,0.5)] ring-1 ring-white/[0.12] backdrop-blur motion-safe:animate-[pop-in_0.6s_cubic-bezier(0.22,1,0.36,1)_both]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.12] to-transparent motion-safe:animate-[motif-shimmer_1.6s_ease-out_0.5s_1_both]"
              />
              {/* Bangladesh's flag, drawn: green with the red disc a little toward the hoist */}
              <span
                aria-hidden="true"
                className="relative inline-block h-4 w-6 shrink-0 overflow-hidden rounded-[3px] bg-[#006a4e]"
              >
                <span className="absolute top-1/2 left-[45%] size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f42a41]" />
              </span>
              {c.hero.badge}
            </p>
            <h1 className="cos-display mt-5 text-[clamp(42px,6.4vw,88px)] leading-[0.95] font-medium tracking-[-0.05em] text-balance md:mt-7">
              <span className="block">{c.hero.title.line1}</span>
              <span
                className={cn('cos-neon block bg-clip-text pb-[0.08em] text-transparent', glow)}
              >
                {c.hero.title.line2}
              </span>
            </h1>
            <p className="text-ink-soft mt-5 max-w-[50ch] text-lg leading-snug text-balance md:mt-6 md:text-xl">
              {c.hero.intro}
            </p>

            {/* Who it's for */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
              <span className="text-ink-soft mr-1 text-sm">{c.hero.madeFor}</span>
              {c.hero.audiences.map((who) => (
                <span
                  key={who}
                  className="rounded-pill bg-white/[0.05] px-3 py-1 text-[13px] ring-1 ring-white/10"
                >
                  {who}
                </span>
              ))}
            </div>

            {/* The offer: the taka price, once, against the worldwide price */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span className="text-[40px] leading-[1.1] font-semibold tracking-[-0.03em] md:text-[48px]">
                {price}
              </span>
              {regular && <s className="text-ink-soft text-lg">{regular}</s>}
              <span className="rounded-pill bg-[#8FD464] px-2.5 py-0.5 text-sm leading-normal font-semibold text-[#0E0F0C]">
                {offerLabel ?? c.hero.oneTime}
              </span>
            </div>
            <p className="text-ink-soft mt-1 text-[15px]">
              {c.hero.world} <s>{CLIENTOS_BD.worldPrice}</s>
            </p>

            <div
              id="hero-buy"
              className="mt-6 grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-center"
            >
              <OrderButton
                href={buy}
                label={fill(c.hero.buy)}
                comingSoon={comingSoon}
                className="w-full sm:w-auto"
              />
              <a href={CLIENTOS_BD.demoUrl} target="_blank" rel="noopener" className={quiet}>
                <Icon name="eye" className="size-4 shrink-0" />
                {c.hero.demo}
                <span aria-hidden="true">↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
            <ul className="text-ink-soft mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-sm">
              {c.hero.points.map((point) => (
                <li key={point} className="flex items-center gap-1.5">
                  <Icon name="check" className="size-3.5 text-[#8FD464]" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* The showreel: the whole portal in 42 seconds */}
          <div className="relative mx-auto mt-10 max-w-[1040px] md:mt-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -top-10 -bottom-6 -z-10 rounded-[60px] bg-[radial-gradient(60%_60%_at_50%_40%,rgba(46,155,247,0.28),transparent_70%)] blur-2xl"
            />
            <StoryVideo
              src={showreel.full}
              poster={showreel.poster}
              width={1920}
              height={1080}
              label={c.hero.film.label}
              duration={showreel.length}
              cta={c.hero.film.cta}
              sound
            />
            <p className="text-ink-soft mt-3 flex items-center justify-center gap-2 text-sm">
              <Icon name="play" className="size-3.5 shrink-0 text-[#35f58a]" />
              {c.hero.film.caption}
            </p>
          </div>
        </Container>
      </section>

      {/* ───── 2. Sound familiar: the scattered way, then one portal ───── */}
      <Section divided labelledBy="clos-pain" id="pain" className="scroll-mt-8">
        <Headline
          compact
          id="clos-pain"
          eyebrow={c.pain.eyebrow}
          icon="alert"
          tone="create"
          title={c.pain.title}
          rest={c.pain.rest}
          intro={c.pain.intro}
        />
        <div className="mt-8 md:mt-12">
          <Scattered pain={c.pain} />
        </div>
      </Section>

      {/* ───── 3. Everything in one portal: one card per module, real footage ───── */}
      <Section divided labelledBy="clos-modules" id="modules" className="scroll-mt-8">
        <Headline
          compact
          id="clos-modules"
          eyebrow={c.modules.eyebrow}
          icon="layers"
          tone="spark"
          title={c.modules.title}
          rest={c.modules.rest}
          intro={c.modules.intro}
        />
        <CardRail className="mt-8 md:mt-10" labels={c.rail}>
          {c.modules.items.map((item) => {
            const media = tutorial(item.media);
            return (
              <li
                key={item.title}
                className="rounded-card flex flex-col overflow-hidden bg-white/[0.03] ring-1 ring-white/10"
              >
                <HoverClip
                  video={media.video}
                  poster={media.poster}
                  full={media.full}
                  title={item.title}
                  aspect="16:9"
                  closeLabel={c.close}
                  className="aspect-video"
                />
                <div className="flex-1 p-5">
                  <h3 className="text-[17px] leading-snug font-medium tracking-[-0.02em]">
                    {item.title}
                  </h3>
                  <p className="text-ink-soft mt-1.5 text-[15px] leading-relaxed">{item.body}</p>
                </div>
              </li>
            );
          })}
          {/* The last card: every feature, on getclientos.com */}
          <li className="rounded-card overflow-hidden bg-white/[0.03] ring-1 ring-white/10 transition hover:ring-white/25">
            <a
              href={`${CLIENTOS_BD.siteUrl}/features`}
              target="_blank"
              rel="noopener"
              className="group relative flex h-full flex-col"
            >
              <span
                aria-hidden="true"
                className="relative grid aspect-video place-items-center overflow-hidden bg-[#16130f]"
              >
                <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(53,245,138,0.3),transparent_55%),radial-gradient(circle_at_75%_70%,rgba(46,155,247,0.3),transparent_55%)]" />
                <span className="relative text-[56px] leading-none font-semibold tracking-[-0.05em]">
                  78
                </span>
              </span>
              <span className="block flex-1 p-5">
                <span className="flex items-center gap-1.5 text-[17px] leading-snug font-medium tracking-[-0.02em] text-[#8FD464]">
                  {c.modules.more.title}
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5"
                  >
                    ↗
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
                <span className="text-ink-soft mt-1.5 block text-[15px] leading-relaxed">
                  {c.modules.more.body}
                </span>
              </span>
            </a>
          </li>
        </CardRail>
      </Section>

      {/* ───── 4. How an order flows: five steps beside a live order page ───── */}
      <Section divided labelledBy="clos-flow" id="flow" className="scroll-mt-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14">
          <div>
            <Headline
              compact
              id="clos-flow"
              eyebrow={c.flow.eyebrow}
              icon="repeat"
              tone="signal"
              title={c.flow.title}
              rest={c.flow.rest}
              intro={c.flow.intro}
            />
            <ol className="relative mt-8 space-y-5">
              <li
                aria-hidden="true"
                className="absolute top-3 bottom-3 left-[21px] w-px bg-gradient-to-b from-[#35f58a] via-[#5ee3c0] to-[#2E9BF7]"
              />
              {c.flow.steps.map((step) => (
                <li key={step.title} className="relative flex items-start gap-4">
                  <IconTile icon={step.icon} tone={step.tone} />
                  <div className="min-w-0 pt-0.5">
                    <h3 className="text-[17px] leading-snug font-medium tracking-[-0.02em]">
                      {step.title}
                    </h3>
                    <p className="text-ink-soft mt-0.5 text-[15px] leading-snug">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <OrderMock mock={c.flow.mock} />
        </div>
      </Section>

      {/* ───── 5. White label: the branding tutorial in a browser on your own domain ───── */}
      <Section divided labelledBy="clos-brand" id="brand" className="scroll-mt-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-14">
          <div className="lg:order-2">
            <Headline
              compact
              id="clos-brand"
              eyebrow={c.brand.eyebrow}
              icon="palette"
              tone="create"
              title={c.brand.title}
              rest={c.brand.rest}
              intro={c.brand.intro}
            />
            <ul className="mt-7 grid gap-3.5">
              {c.brand.points.map((point) => (
                <li key={point.text} className="flex items-start gap-3 text-[16px] leading-snug">
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#5ee3c0]/15 text-[#5ee3c0]"
                  >
                    <Icon name={point.icon} className="size-4" />
                  </span>
                  <span className="pt-1">{point.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-card overflow-hidden bg-[#121110] shadow-[0_60px_140px_-50px_rgba(53,245,138,0.5)] ring-1 ring-white/15">
            <BrowserBar url={c.brand.url} />
            <HoverClip
              {...tutorial('25-branding')}
              title={c.brand.eyebrow}
              aspect="16:9"
              closeLabel={c.close}
              className="aspect-video"
            />
          </div>
        </div>
      </Section>

      {/* ───── 6. The maths: three years rented against one payment ───── */}
      <Section divided labelledBy="clos-maths" id="maths" className="scroll-mt-8">
        <Headline
          compact
          id="clos-maths"
          eyebrow={c.maths.eyebrow}
          icon="chart"
          tone="build"
          title={c.maths.title}
          rest={c.maths.rest}
          intro={c.maths.intro}
        />
        <div className="mt-8 grid gap-4 md:mt-12 md:grid-cols-2">
          <div className="rounded-card bg-white/[0.03] p-7 ring-1 ring-white/10 md:p-9">
            <p className="text-ink-soft text-sm font-medium">{c.maths.rented.label}</p>
            <p className="text-ink-soft mt-4 text-[clamp(44px,6vw,72px)] leading-none font-semibold tracking-[-0.05em] tabular-nums line-through decoration-[#ff5f57]/70 decoration-[3px]">
              {c.maths.rented.value}
            </p>
            <p className="text-ink-soft mt-4 text-[15px] leading-relaxed">{c.maths.rented.note}</p>
          </div>
          <div className="rounded-card relative overflow-hidden bg-[#16130f] p-7 shadow-[0_40px_100px_-40px_rgba(46,155,247,0.55)] ring-1 ring-[#35f58a]/35 md:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[radial-gradient(circle,rgba(53,245,138,0.25),transparent_65%)]"
            />
            <p className="relative text-sm font-medium">{c.maths.ours.label}</p>
            <p
              className={cn(
                'relative mt-4 inline-block bg-clip-text pb-1 text-[clamp(44px,6vw,72px)] leading-none font-semibold tracking-[-0.05em] text-transparent tabular-nums',
                glow,
              )}
            >
              {price}
            </p>
            <p className="text-ink-soft relative mt-4 text-[15px] leading-relaxed">
              {c.maths.ours.note}
            </p>
          </div>
        </div>
        <p className="text-ink-soft mt-3 text-center text-xs">{c.maths.source}</p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-3">
          {c.maths.reasons.map((reason) => (
            <li key={reason.title} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#35f58a]/15 text-[#8FD464]"
              >
                <Icon name={reason.icon} className="size-4" />
              </span>
              <span>
                <span className="block font-medium tracking-[-0.015em]">{reason.title}</span>
                <span className="text-ink-soft mt-0.5 block text-sm leading-snug">
                  {reason.body}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* ───── 7. Proof: an agency that moved ───── */}
      <Section labelledBy="clos-proof" id="proof" className="scroll-mt-8">
        <figure className="relative overflow-hidden rounded-[32px] bg-[#121110] ring-1 ring-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-24 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(46,155,247,0.18),transparent_65%)]"
          />
          <div className="relative p-7 md:p-12 lg:p-14">
            <p
              id="clos-proof"
              className="rounded-pill inline-flex items-center gap-2 bg-white/[0.05] py-1 pr-3.5 pl-1 text-[13px] font-medium ring-1 ring-white/10"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-6 place-items-center rounded-full',
                  tint.idea,
                  toneText.idea,
                )}
              >
                <Icon name="heart" className="size-3.5" />
              </span>
              {c.proof.eyebrow}
            </p>
            <blockquote className="mt-6 max-w-[880px] text-[clamp(20px,2.3vw,30px)] leading-[1.35] font-medium tracking-[-0.025em] text-balance">
              “{c.proof.quote}”
            </blockquote>
            <figcaption className="mt-8">
              <img
                src="/content-os/brands/dotmirror-logo.svg"
                alt="Dot Mirror"
                width={120}
                height={28}
                loading="lazy"
                className="h-6 w-auto opacity-80"
              />
            </figcaption>
            <dl className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
              {c.proof.results.map((result) => (
                <div key={result.label}>
                  <dt className="sr-only">{result.label}</dt>
                  <dd>
                    <span
                      className={cn(
                        'inline-block bg-clip-text text-[clamp(32px,4vw,46px)] leading-none font-semibold tracking-[-0.05em] text-transparent',
                        glow,
                      )}
                    >
                      {result.n}
                    </span>
                    <span className="text-ink-soft mt-2 block text-sm">{result.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href={c.proof.href}
              target="_blank"
              rel="noopener"
              className="text-ink-soft mt-7 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:text-[#F3EFE4] hover:underline"
            >
              {c.proof.link} ↗<span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </figure>
      </Section>

      {/* ───── 8. After you pay: four steps, two with their tutorial ───── */}
      <Section divided labelledBy="clos-setup" id="setup" className="scroll-mt-8">
        <Headline
          compact
          id="clos-setup"
          eyebrow={c.setup.eyebrow}
          icon="compass"
          tone="spark"
          title={c.setup.title}
          rest={c.setup.rest}
          intro={c.setup.intro}
        />
        <ol className="relative mt-8 grid gap-x-4 gap-y-8 sm:grid-cols-2 md:mt-12 xl:grid-cols-4 xl:gap-x-5">
          <li
            aria-hidden="true"
            className="pointer-events-none absolute top-[22px] right-[12.5%] left-[12.5%] hidden h-px bg-gradient-to-r from-[#35f58a] via-[#5ee3c0] to-[#2E9BF7] xl:block"
          >
            <span className="absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgba(255,255,255,0.8)] motion-safe:animate-[cos-wire-x_3.2s_linear_infinite]" />
          </li>
          {c.setup.steps.map((step, i) => (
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
              <div className="rounded-card relative mt-4 flex flex-1 flex-col overflow-hidden bg-white/[0.03] ring-1 ring-white/10">
                {step.video ? (
                  <Clip
                    video={tutorial(step.video).full}
                    poster={tutorial(step.video).poster}
                    label={`${c.setup.watch}: ${step.title}`}
                    className="aspect-video"
                  />
                ) : (
                  <StepArt kind={step.who === 'us' ? 'key' : 'wallet'} copy={c.setup.art} />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3">
                    <IconTile icon={step.icon} tone={step.tone} />
                    <span
                      className={cn(
                        'rounded-pill inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium ring-1',
                        step.who === 'us'
                          ? 'bg-[#35f58a]/[0.14] text-[#8FD464] ring-[#35f58a]/35'
                          : 'text-ink-soft bg-white/[0.05] ring-white/15',
                      )}
                    >
                      <Icon name={step.who === 'us' ? 'spark' : 'user'} className="size-3.5" />
                      {c.setup.who[step.who]}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[19px] leading-snug font-medium tracking-[-0.02em]">
                    {step.title}
                  </h3>
                  <p className="text-ink-soft mt-1.5 text-[15px] leading-snug">{step.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* ───── 9. Price ───── */}
      <Section divided labelledBy="clos-pricing" id="pricing" className="scroll-mt-8">
        <Headline
          compact
          id="clos-pricing"
          eyebrow={c.pricing.eyebrow}
          icon="tag"
          tone="spark"
          title={c.pricing.title}
          rest={c.pricing.rest}
          className="text-center"
        />
        <div className="relative mx-auto mt-10 max-w-5xl overflow-hidden rounded-[32px] bg-[#141210] shadow-[0_60px_140px_-50px_rgba(46,155,247,0.5)] ring-1 ring-white/15 md:mt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -left-24 size-[480px] rounded-full bg-[radial-gradient(circle,rgba(53,245,138,0.25),transparent_65%)]"
          />
          <div className="relative grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div className="flex flex-col p-7 md:p-10">
              <div className="flex flex-wrap items-center gap-3">
                <ClientOsMark className="size-10 rounded-[12px]" />
                <p className="text-lg font-medium">{c.pricing.plan}</p>
                <span className="rounded-pill ml-auto bg-[#006a4e] px-2.5 py-0.5 text-xs font-semibold text-white">
                  {c.pricing.badge}
                </span>
              </div>
              <p className="mt-8 flex flex-wrap items-baseline gap-x-3">
                <span className="text-[clamp(60px,7vw,92px)] leading-[1.05] font-semibold tracking-[-0.05em]">
                  {price}
                </span>
                <span className="text-ink-soft">{c.pricing.once}</span>
              </p>
              {regular && (
                <p className="mt-2 flex items-center gap-2.5">
                  <s className="text-ink-soft text-lg">{regular}</s>
                  {offerLabel && (
                    <span className="rounded-pill bg-[#8FD464] px-2.5 py-0.5 text-sm font-semibold text-[#0E0F0C]">
                      {offerLabel}
                    </span>
                  )}
                </p>
              )}
              <p className="text-ink-soft mt-3">
                {fill(c.pricing.worldNote)} {c.pricing.note}
              </p>
              <OrderButton
                href={buy}
                label={fill(c.pricing.buy)}
                comingSoon={comingSoon}
                className="mt-8 w-full"
              />
              <p className="text-ink-soft mt-3 text-center text-[13px] leading-relaxed">
                {c.pricing.pay}
              </p>
              <Wallets className="mt-4 justify-center" />
              <p className="text-ink-soft mt-auto pt-6 text-[13px] leading-relaxed">
                {c.pricing.refund.before}
                <Link href="/legal/refund" className="text-[#F3EFE4] underline underline-offset-4">
                  {c.pricing.refund.link}
                </Link>
                {c.pricing.refund.after}
              </p>
            </div>
            <div className="border-t border-white/10 bg-white/[0.02] p-7 md:border-t-0 md:border-l md:p-10">
              <p className="text-sm font-medium">{c.pricing.includedTitle}</p>
              <ul className="mt-5 grid gap-3.5">
                {c.pricing.included.map((item) => (
                  <li key={item.text} className="flex items-start gap-3 leading-snug">
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#35f58a]/15 text-[#8FD464]"
                    >
                      <Icon name={item.icon} className="size-4" />
                    </span>
                    <span className="pt-1">{item.text}</span>
                  </li>
                ))}
              </ul>
              <a
                href={CLIENTOS_BD.demoUrl}
                target="_blank"
                rel="noopener"
                className="mt-7 flex items-center gap-3 rounded-[20px] bg-[#2E9BF7]/10 p-4 ring-1 ring-[#2E9BF7]/25 transition hover:bg-[#2E9BF7]/15"
              >
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#2E9BF7] text-[#0E0F0C]"
                >
                  <Icon name="eye" className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium">{c.hero.demo} ↗</span>
                  <span className="text-ink-soft block text-sm">{c.pricing.demo}</span>
                </span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* ───── 10. What you need ───── */}
      <Section divided labelledBy="clos-needs" id="needs" className="scroll-mt-8">
        <Headline
          compact
          id="clos-needs"
          eyebrow={c.needs.eyebrow}
          icon="wrench"
          tone="idea"
          title={c.needs.title}
          rest={c.needs.rest}
        />
        <ul className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
          {c.needs.items.map((item) => (
            <li
              key={item.title}
              className={cn(
                'rounded-card flex gap-4 p-5 ring-1 ring-white/10 md:block md:p-6',
                tint[item.tone],
              )}
            >
              <IconTile icon={item.icon} tone={item.tone} />
              <div className="min-w-0">
                <h3 className="text-lg leading-snug font-medium tracking-[-0.02em] md:mt-4">
                  {item.title}
                </h3>
                <p className="text-ink-soft mt-1.5 text-[15px] leading-relaxed">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* ───── 11. Questions ───── */}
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

      {/* ───── 12. Final call ───── */}
      <section className="pb-20 md:pb-28">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[32px] bg-[radial-gradient(ellipse_at_top,rgba(46,155,247,0.2),transparent_70%)] px-7 py-14 text-center ring-1 ring-white/10 md:px-12 md:py-20">
            <ClientOsMark className="mx-auto size-14 rounded-[16px]" />
            <h2 className="cos-display mx-auto mt-7 max-w-[18ch] text-[clamp(34px,4.6vw,64px)] leading-[0.98] font-medium tracking-[-0.045em] text-balance">
              {c.final.title}{' '}
              <span className={cn('bg-clip-text text-transparent', glow)}>{c.final.rest}</span>
            </h2>
            <div className="mt-10 flex justify-center">
              <OrderButton href={buy} label={fill(c.final.buy)} comingSoon={comingSoon} />
            </div>
            <p className="text-ink-soft mt-5 text-[15px]">{fill(c.final.note)}</p>
          </div>
        </Container>
      </section>

      <StickyBuy
        watch="hero-buy"
        price={
          <>
            {price}
            <s className="text-ink-soft ml-2 text-sm font-normal">
              {regular ?? CLIENTOS_BD.worldPrice}
            </s>
          </>
        }
        note={`${c.hero.oneTime} · bKash / Nagad`}
      >
        <OrderButton
          href={buy}
          label={c.nav.order}
          comingSoon={comingSoon}
          size="sm"
          className="min-h-11 px-5 whitespace-nowrap"
        />
      </StickyBuy>
      {/* One last look for a visitor about to leave: the price, the order button, the tour */}
      {purchasable && (
        <ExitOffer
          copy={c.exit}
          price={price}
          fullPrice={regular ?? CLIENTOS_BD.worldPrice}
          deal={offerLabel}
        >
          <OrderButton
            href={buy}
            label={fill(c.hero.buy)}
            comingSoon={comingSoon}
            className="w-full"
          />
        </ExitOffer>
      )}
      {/* Order buttons open the checkout over the page instead of leaving it */}
      <OrderModal title={fill(c.pricing.buy)} closeLabel={c.close} />

      <footer className="border-t border-white/10 py-10">
        <Container className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-b border-white/10 pb-8">
          <p className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#F3EFE4] uppercase">
            <Icon name="lock" className="size-4 text-[#8FD464]" />
            {c.footer.secure.title}
          </p>
          <Wallets />
          <p className="text-ink-soft text-sm md:ml-auto">{c.footer.secure.note}</p>
        </Container>
        <Container className="text-ink-soft flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <ClientOsWordmark className="h-5" />
          <ul className="flex flex-wrap gap-4 md:ml-auto">
            {c.footer.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-[#F3EFE4]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </footer>
    </main>
  );
}

/** bKash and Nagad, as white chips with their own logos. */
function Wallets({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-2.5', className)}>
      {WALLETS.map((method) => (
        <li
          key={method.name}
          className="flex h-11 items-center gap-2 rounded-[10px] bg-white pr-3.5 pl-1.5 shadow-[0_0_0_3px_rgba(255,255,255,0.12)]"
        >
          <img src={method.logo} alt="" className="size-8 rounded-md object-contain" />
          <span
            className="text-[15px] font-bold tracking-[-0.02em]"
            style={{ color: method.color }}
          >
            {method.name}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The picture for a step without a video: paying in taka (the wallets), or the license arriving
 * (a key on an email). Drawn, so every step card has the same shape.
 */
function StepArt({ kind, copy }: { kind: 'wallet' | 'key'; copy: ClientOsBdCopy['setup']['art'] }) {
  return (
    <div
      aria-hidden="true"
      className="relative grid aspect-video place-items-center overflow-hidden bg-[#16130f]"
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(53,245,138,0.28),transparent_60%)]" />
      {kind === 'wallet' ? (
        <div className="relative flex flex-col items-center gap-2.5">
          <Wallets className="justify-center" />
          <span className="rounded-pill bg-[#8FD464]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#8FD464]">
            ৳ PAID
          </span>
        </div>
      ) : (
        <div className="relative w-[78%] rounded-[12px] bg-white/[0.06] p-3 ring-1 ring-white/10">
          <p className="flex items-center gap-2 text-xs font-medium">
            <Icon name="mail" className="size-3.5 text-[#8FD464]" />
            {copy.email}
          </p>
          <p className="mt-2 truncate rounded-[8px] bg-black/40 px-2.5 py-1.5 font-mono text-[11px] tracking-wider text-[#8FD464]">
            XXXX-XXXX-XXXX-XXXX
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#B9B4A7]">
            <Icon name="book" className="size-3" />
            {copy.guide}
          </p>
        </div>
      )}
    </div>
  );
}
