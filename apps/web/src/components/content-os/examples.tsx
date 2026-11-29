/* eslint-disable @next/next/no-img-element -- pre-sized posters and renders from Content OS */
import { Container, Icon, cn } from '@shimanto/ui';
import Link from 'next/link';
import { Section } from '@/components/page/section';
import { CONTENT_OS_MARKETS, type ContentOsCopy, type ContentOsLocale } from '@/content/content-os';
import type { OutputMedia } from '@/content/content-os/types';
import {
  beyondDemos,
  bnCarouselDemos,
  bnGraphicDemos,
  type CarouselDemo,
  carouselDemos as englishCarousels,
  demoGroups,
  formatDemos,
  type GraphicDemo,
  graphicDemos as englishGraphics,
  hostDemo,
  realDemos,
  storyDemo,
  videoDemoCount,
} from '@/content/content-os/demos';
import type { StoreProduct } from '@/lib/store';
import { BotMark } from './bot-chat';
import { BrandMemory, type OutputAsset } from './brand-memory';
import { CommandFlow } from './command-flow';
import { DemoGallery } from './demo-gallery';
import { Clip, ClipGallery, HoverClip } from './media';
import {
  BuyButton,
  Headline,
  HeroGlow,
  PointItem,
  PostCard,
  SubHead,
  finalPanel,
  offer,
  rail,
} from './parts';
import { pressDark } from './press';
import { ContentOsShell } from './shell';

const reel = (demo: { video: string; poster: string }): OutputAsset => ({
  kind: 'video',
  video: demo.video,
  poster: demo.poster,
  aspect: '9:16',
});
/** The real work each brand in the memory section points at, from this page's carousels and posts. */
const outputMediaOf = (
  carousels: CarouselDemo[],
  graphics: GraphicDemo[],
): Record<OutputMedia, OutputAsset> => {
  const pickCarousel = carousels.find((d) => d.id.includes('small-team')) ?? carousels[0]!;
  const pickPost = graphics.find((d) => d.id.includes('weak-first-line')) ?? graphics[0]!;
  return {
    carousel: {
      kind: 'stack',
      images: pickCarousel.slides
        .slice(0, 3)
        .map((s) => s.src)
        .reverse(),
    },
    post: { kind: 'image', src: pickPost.image },
    story: { kind: 'video', video: storyDemo.video, poster: storyDemo.poster, aspect: '16:9' },
    'real-1': reel(realDemos[0]!),
    'real-2': reel(realDemos[1] ?? realDemos[0]!),
    host: reel(hostDemo ?? realDemos[0]!),
  };
};

/**
 * Everything Content OS has made, kept off the sales page so the sales page stays short: every
 * video demo, the styles and the brand host, real client work, brand memory, posts and commands.
 */
export function ContentOsExamples({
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
  const c = copy;
  const e = c.examples;
  const market = CONTENT_OS_MARKETS[lang];
  const { price, buy } = offer(product, market);
  // The Bangla page shows Shimanto's Bangla carousels and posts.
  const carouselDemos = lang === 'bn' ? bnCarouselDemos : englishCarousels;
  const graphicDemos = lang === 'bn' ? bnGraphicDemos : englishGraphics;
  const fill = (text: string) =>
    text
      .replaceAll('{price}', price)
      .replaceAll('{videos}', `${videoDemoCount}+`)
      .replaceAll('{carousels}', String(carouselDemos.length))
      .replaceAll('{posts}', String(graphicDemos.length));

  return (
    <ContentOsShell copy={c} product={product} lang={lang} path={path} sections={e.sections}>
      {/* ───────────── Hero ───────────── */}
      <section id="top" className="relative isolate overflow-hidden">
        <HeroGlow />
        <Container className="relative pt-6 pb-10 md:pt-12 md:pb-14">
          <p className="rounded-pill inline-flex items-center gap-2 bg-white/[0.06] py-1.5 pr-4 pl-1.5 text-sm text-[#F3EFE4] ring-1 ring-white/15 backdrop-blur">
            <BotMark className="size-6 rounded-full text-[9px]" />
            {e.badge}
          </p>
          <h1 className="cos-display mt-7 text-[clamp(42px,5.6vw,80px)] leading-[0.95] font-medium tracking-[-0.05em] text-balance">
            <span className="block">{e.title}</span>
            <span className="from-signal via-idea to-build block bg-gradient-to-r bg-clip-text pb-[0.06em] text-transparent">
              {e.rest}
            </span>
          </h1>
          <p className="text-ink-soft mt-6 max-w-[40ch] text-lg leading-snug md:text-xl">
            {e.intro}
          </p>
          {/* Jump to a section */}
          <ul className="cos-rail -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
            {e.sections.map((s) => (
              <li key={s.href} className="shrink-0">
                <a
                  href={s.href}
                  className={cn(
                    pressDark,
                    'text-ink-soft inline-flex min-h-10 items-center gap-2 rounded-[14px] px-3.5 py-1.5 text-sm font-medium whitespace-nowrap hover:text-[#F3EFE4]',
                  )}
                >
                  <Icon name={s.icon} className="size-4" />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ───────────── Every demo ───────────── */}
      <Section labelledBy="cos-demos" id="demos" className="scroll-mt-8">
        <SubHead id="cos-demos" title={fill(c.gallery.title)} intro={c.gallery.intro} />
        <div className="mt-8">
          <DemoGallery
            demos={formatDemos}
            groups={demoGroups}
            labels={{
              all: c.gallery.all,
              showMore: c.gallery.showMore,
              close: c.gallery.close,
              vertical: c.gallery.vertical,
              landscape: c.gallery.landscape,
              wideToo: c.gallery.wideToo,
              prev: c.carousels.prev,
              next: c.carousels.next,
            }}
          />
        </div>
        <p className="text-ink-soft mt-6 text-sm">{c.gallery.note}</p>
      </Section>

      {/* ───────────── Styles and the brand host ───────────── */}
      <Section divided labelledBy="cos-beyond" id="styles" className="scroll-mt-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <Headline
              compact
              id="cos-beyond"
              eyebrow={c.beyond.eyebrow}
              icon="bulb"
              tone="create"
              title={c.beyond.title}
              rest={c.beyond.rest}
              intro={c.beyond.intro}
            />
          </div>
          {/* What you could ask for, as chat bubbles */}
          <ul className="flex flex-wrap gap-2.5 lg:justify-end">
            {c.beyond.asks.map((ask, i) => (
              <li
                key={ask}
                className={cn(
                  'rounded-[18px] px-4 py-2.5 text-[15px] leading-snug',
                  i % 2
                    ? 'bg-white/[0.06] ring-1 ring-white/10'
                    : 'bg-signal rounded-br-[6px] text-[#0E0F0C]',
                )}
              >
                {ask}
              </li>
            ))}
          </ul>
        </div>

        <ClipGallery
          className={cn(
            rail,
            'mt-8 gap-3 md:mt-12 md:grid-cols-5 md:gap-4 [&>*]:w-[44%] md:[&>*]:w-auto',
          )}
          items={c.beyond.styles.flatMap((style) => {
            const clip = beyondDemos.find((b) => b.id === style.id);
            return clip ? [{ ...clip, title: style.title, body: style.body }] : [];
          })}
          labels={{ close: c.gallery.close, prev: c.carousels.prev, next: c.carousels.next }}
        />

        {hostDemo && (
          <div className="mt-10 grid gap-5 rounded-[24px] bg-white/[0.03] p-5 ring-1 ring-white/10 md:p-7 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.6fr)] lg:items-center lg:gap-8">
            <div className="flex gap-5 lg:block">
              <HoverClip
                video={hostDemo.video}
                poster={hostDemo.poster}
                full={hostDemo.full}
                title={c.beyond.host.title}
                aspect="9:16"
                closeLabel={c.gallery.close}
                className="aspect-[9/16] w-32 shrink-0 rounded-[16px] ring-1 ring-white/10 lg:w-full lg:max-w-[220px]"
              />
              <div className="lg:mt-5">
                <h3 className="text-2xl font-medium tracking-[-0.03em]">{c.beyond.host.title}</h3>
                <p className="text-ink-soft mt-2 leading-relaxed">{c.beyond.host.body}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <img
                src={hostDemo.sheet}
                srcSet={`${hostDemo.sheet} 1280w, ${hostDemo.sheetFull} 1920w`}
                sizes="(min-width: 1024px) 40vw, 92vw"
                alt={c.beyond.host.sheet}
                width={1280}
                height={720}
                loading="lazy"
                className="w-full rounded-[16px] bg-white ring-1 ring-white/10"
              />
              <img
                src={hostDemo.emotions}
                srcSet={`${hostDemo.emotions} 1280w, ${hostDemo.emotionsFull} 1920w`}
                sizes="(min-width: 1024px) 40vw, 92vw"
                alt={c.beyond.host.emotions}
                width={1280}
                height={720}
                loading="lazy"
                className="w-full rounded-[16px] bg-white ring-1 ring-white/10"
              />
            </div>
          </div>
        )}
        <p className="text-ink-soft mt-6 text-sm">{c.beyond.note}</p>
      </Section>

      {/* ───────────── Real work ───────────── */}
      {realDemos.length > 0 && (
        <Section divided labelledBy="cos-real" id="real" className="scroll-mt-8">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-16">
            <div>
              <Headline
                compact
                id="cos-real"
                eyebrow={c.real.eyebrow}
                icon="briefcase"
                tone="signal"
                title={c.real.title}
                rest={c.real.rest}
                intro={c.real.intro}
              />
            </div>
            <ul className="grid grid-cols-2 gap-4 md:gap-5">
              {realDemos.map((r) => (
                <li key={r.id}>
                  <Clip
                    video={r.full}
                    poster={r.poster}
                    label={`${r.brand}: ${r.title}`}
                    className={cn(
                      'rounded-[18px] ring-1 ring-white/10',
                      r.aspect === '9:16' ? 'aspect-[9/16]' : 'aspect-video',
                    )}
                  />
                  <p className="mt-3 text-[15px] leading-snug font-medium">{r.title}</p>
                  <p className="text-ink-soft text-sm">{r.brand}</p>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {/* ───────────── Brand memory ───────────── */}
      <Section divided labelledBy="cos-memory" id="memory" className="scroll-mt-8">
        <Headline
          compact
          id="cos-memory"
          eyebrow={c.memory.eyebrow}
          icon="cpu"
          tone="signal"
          title={c.memory.title}
          rest={c.memory.rest}
          intro={c.memory.intro}
        />
        <div className="mt-10">
          <BrandMemory memory={c.memory} media={outputMediaOf(carouselDemos, graphicDemos)} />
        </div>
      </Section>

      {/* ───────────── Text posts & graphics ───────────── */}
      <Section divided labelledBy="cos-posts" id="posts" className="scroll-mt-8">
        <Headline
          compact
          id="cos-posts"
          eyebrow={c.posts.eyebrow}
          icon="pen"
          tone="idea"
          title={c.posts.title}
          rest={c.posts.rest}
          intro={c.posts.intro}
        />
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          {c.posts.points.map((point) => (
            <PointItem key={point.text} point={point} tone="idea" />
          ))}
        </ul>
        {/* 12 posts: full rows at 1, 2, 3 and 4 columns. */}
        <ul
          className={cn(
            rail,
            'mt-8 items-start gap-4 md:mt-12 md:grid-cols-2 md:gap-5 lg:grid-cols-3 xl:grid-cols-4 [&>*]:w-[76%] md:[&>*]:w-auto',
          )}
        >
          {graphicDemos.slice(0, 12).map((post) => (
            <PostCard key={post.id} post={post} readMore={c.posts.readMore} />
          ))}
        </ul>
        <p className="text-ink-soft mt-2 text-sm">{c.posts.note}</p>
      </Section>

      {/* ───────────── Commands ───────────── */}
      <section id="commands" aria-labelledby="cos-commands" className="scroll-mt-8 pb-16 md:pb-24">
        <Container>
          <div className="grid gap-8 rounded-[24px] bg-gradient-to-br from-[#12233a] to-[#0E0F0C] p-5 ring-1 ring-white/10 md:p-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div className="self-start lg:sticky lg:top-12">
              <Headline
                compact
                id="cos-commands"
                eyebrow={c.commands.eyebrow}
                icon="code"
                tone="signal"
                title={c.commands.title}
                rest={c.commands.rest}
                intro={c.commands.intro}
              />
            </div>
            <CommandFlow commands={c.commands} />
          </div>
        </Container>
      </section>

      {/* ───────────── Back to the offer ───────────── */}
      <section className="pb-12">
        <Container>
          <div className={finalPanel}>
            <BotMark className="mx-auto size-14 rounded-[16px] text-lg" />
            <h2 className="cos-display mx-auto mt-7 max-w-[18ch] text-[clamp(34px,4.6vw,64px)] leading-[0.98] font-medium tracking-[-0.045em] text-balance">
              {c.final.title}{' '}
              <span className="from-signal via-idea to-build bg-gradient-to-r bg-clip-text text-transparent">
                {c.final.rest}
              </span>
            </h2>
            <div className="mt-10 grid gap-3 sm:flex sm:flex-wrap sm:justify-center">
              <BuyButton
                href={buy ?? `${market.base}#pricing`}
                label={fill(c.final.buy)}
                comingSoon={c.pricing.comingSoon}
              />
              <Link
                href={market.base}
                className={cn(
                  pressDark,
                  'rounded-pill inline-flex items-center justify-center gap-2 px-6 py-4 text-[17px] font-medium',
                )}
              >
                <Icon name="tag" className="size-4" />
                {e.back}
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </ContentOsShell>
  );
}
