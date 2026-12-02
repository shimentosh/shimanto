import { Container, Icon, cn } from '@shimanto/ui';
import Link from 'next/link';
import { CONTENT_OS_MARKETS, type ContentOsCopy, type ContentOsLocale } from '@/content/content-os';
import type { StartBlock, StartCopy } from '@/content/content-os/start';
import { PORTAL_URL } from '@/lib/public-env';
import type { StoreProduct } from '@/lib/store';
import { BotMark } from './bot-chat';
import { Block } from './guides';
import { IconTile, tint } from './parts';
import { PlatformTabs } from './platform-tabs';
import { pressDark } from './press';
import { ContentOsShell } from './shell';

function StartBlockView({ block, s }: { block: StartBlock; s: StartCopy }) {
  switch (block.kind) {
    case 'platforms':
      return <PlatformTabs platforms={s.platforms} />;
    case 'link':
      return (
        <a
          href={block.href.replace('{portal}', PORTAL_URL)}
          className="inline-flex h-12 w-fit items-center gap-2 rounded-[14px] bg-[#F3EFE4] px-5 text-[15px] font-medium text-[#141618] transition hover:bg-white"
        >
          <Icon name={block.icon} className="size-4" />
          {block.label}
          <Icon name="arrowRight" className="size-4" />
        </a>
      );
    default:
      return <Block block={block} g={s} />;
  }
}

/**
 * "Start here": the page to send a new buyer. Download → unzip → open in their AI (Claude, Codex or
 * Antigravity, with the plan each needs) → one setup prompt → their page → a first video.
 */
export function ContentOsStart({
  copy,
  start,
  product,
  lang,
  path,
}: {
  copy: ContentOsCopy;
  start: StartCopy;
  product: StoreProduct | undefined;
  lang: ContentOsLocale;
  path: string;
}) {
  const s = start;
  const market = CONTENT_OS_MARKETS[lang];

  return (
    <ContentOsShell copy={copy} product={product} lang={lang} path={path} sections={s.sections}>
      {/* ───────────── Hero ───────────── */}
      <section id="top">
        <Container className="pt-6 pb-10 md:pt-12 md:pb-16">
          <p className="rounded-pill inline-flex items-center gap-2 bg-white/[0.06] py-1.5 pr-4 pl-1.5 text-sm text-[#F3EFE4] ring-1 ring-white/15">
            <BotMark className="size-6 rounded-full text-[9px]" />
            {s.hero.badge}
          </p>
          <h1 className="cos-display mt-7 text-[clamp(42px,5.6vw,80px)] leading-[0.95] font-medium tracking-[-0.05em] text-balance">
            <span className="block">{s.hero.title}</span>
            <span className="from-signal via-idea to-build block bg-gradient-to-r bg-clip-text pb-[0.06em] text-transparent">
              {s.hero.rest}
            </span>
          </h1>
          <p className="text-ink-soft mt-6 max-w-2xl text-lg md:text-xl">{s.hero.intro}</p>
          <p className="text-build mt-3 inline-flex items-center gap-2 text-sm">
            <Icon name="clock" className="size-4" />
            {s.hero.time}
          </p>
        </Container>
      </section>

      <Container className="grid gap-10 pb-16 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
        {/* Steps */}
        <nav aria-label={s.toc} className="lg:sticky lg:top-8 lg:self-start">
          <p className="text-ink-soft text-sm font-medium">{s.toc}</p>
          <ol className="mt-3 flex [scrollbar-width:none] gap-1.5 overflow-x-auto pb-1 lg:grid lg:overflow-visible">
            {s.steps.map((step, i) => (
              <li key={step.id} className="shrink-0">
                <a
                  href={`#${step.id}`}
                  className="text-ink-soft flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm transition hover:bg-white/[0.05] hover:text-[#F3EFE4]"
                >
                  <span aria-hidden="true" className="font-mono text-xs opacity-60">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {step.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <ol className="grid gap-6">
          {s.steps.map((step, i) => (
            <li
              key={step.id}
              id={step.id}
              aria-labelledby={`${step.id}-title`}
              className={cn(
                'scroll-mt-8 rounded-[24px] p-5 ring-1 ring-white/10 md:p-8',
                i % 2 ? 'bg-white/[0.02]' : tint[step.tone],
              )}
            >
              <div className="flex items-start gap-4">
                <IconTile icon={step.icon} tone={step.tone} />
                <div>
                  <p className="text-ink-soft font-mono text-xs">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h2
                    id={`${step.id}-title`}
                    className="text-2xl font-medium tracking-[-0.03em] md:text-3xl"
                  >
                    {step.title}
                  </h2>
                  <p className="text-ink-soft mt-1">{step.lead}</p>
                </div>
              </div>
              <div className="mt-6 grid gap-4">
                {step.blocks.map((block, j) => (
                  <StartBlockView key={j} block={block} s={s} />
                ))}
              </div>
            </li>
          ))}

          <li className="flex flex-wrap items-center gap-5 rounded-[24px] bg-gradient-to-br from-[#16304f] to-[#141618] p-6 ring-1 ring-white/15 md:p-8">
            <BotMark className="size-12 rounded-[14px] text-base" />
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-medium tracking-[-0.03em]">{s.help.title}</h2>
              <p className="text-ink-soft mt-1">{s.help.body}</p>
            </div>
            <Link
              href={`${market.base}/guides`}
              className={cn(
                pressDark,
                'inline-flex h-11 items-center gap-2 rounded-[14px] px-4 text-sm font-medium',
              )}
            >
              <Icon name="book" className="size-4" />
              {s.help.guides}
            </Link>
          </li>
        </ol>
      </Container>
    </ContentOsShell>
  );
}
