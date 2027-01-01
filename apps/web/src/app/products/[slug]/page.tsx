import { Button, Chip, Container, Icon, accentBg, cn } from '@shimanto/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/page/breadcrumbs';
import { JsonLd } from '@/components/page/json-ld';
import { ScreenshotSlider } from '@/components/page/screenshot-slider';
import { Section, SectionTitle } from '@/components/page/section';
import { YouTubeLite } from '@/components/page/youtube-lite';
import { CancelledNotice } from '@/components/store/cancelled-notice';
import { type OrderOption, OrderPanel } from '@/components/store/order-panel';
import { TrackViewItem } from '@/components/analytics/analytics';
import { PriceTag } from '@/components/store/price-tag';
import { ProductArt } from '@/components/store/product-art';
import { ProductCard, StatusChip } from '@/components/store/product-card';
import { IconTile, TONES, iconFor } from '@/components/store/feature-icon';
import { ProductReviews } from '@/components/store/product-reviews';
import { kindLabel } from '@/content/products';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';
import {
  type StoreProduct,
  getStoreProduct,
  getStoreProducts,
  majorUnits,
  livePrice,
} from '@/lib/store';
import { ventures } from '@/content/catalog';

/** Products added later in the admin render on demand, then stay cached until revalidated. */
export const dynamicParams = true;
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getStoreProducts()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStoreProduct(slug);
  if (!product) return {};
  return {
    ...pageMetadata({
      title: product.name,
      description: `${product.tagline} ${product.summary}`.trim(),
      path: `/products/${product.slug}`,
    }),
    // Samples and unlisted products are reachable, never indexed.
    ...(product.status === 'sample' || !product.listed
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

/** Questions every product answers, plus the product's own. */
/**
 * A name with a note in brackets, "Content OS (বাংলাদেশ)": the main part leads the headline and
 * the note sits beside it, small, instead of wrapping onto a line of its own.
 */
function splitName(name: string): { main: string; note?: string } {
  const m = name.match(/^(.*\S)\s*\(([^()]+)\)\s*$/);
  return m ? { main: m[1]!, note: m[2]! } : { main: name };
}

function faqFor(product: StoreProduct) {
  const delivery =
    product.kind === 'service'
      ? 'Right after payment you get an email with the next steps, including how to book.'
      : product.kind === 'course'
        ? 'Right after payment you get an email with your access link.'
        : 'Right after checkout it’s in your account: files download from there any time (fresh secure links every time), and repository products invite your connected GitHub account automatically.';
  return [
    ...(product.faq ?? []),
    { q: 'How do I get it after buying?', a: delivery },
    {
      q: 'Is payment secure?',
      a: 'Yes. Checkout runs on Stripe, and your card details never touch this site.',
    },
    {
      q: 'What if it doesn’t work for me?',
      a: 'Write to support and I’ll help you get it running. Digital products are final sale, so check what’s included and what it needs before you buy. See the refund policy for details.',
    },
    {
      q: 'Can I get an invoice for my company?',
      a: 'Yes. A receipt is emailed automatically, and you can add company details on the Stripe checkout page.',
    },
  ];
}

function orderOptions(product: StoreProduct): OrderOption[] {
  if (product.tiers?.length) {
    return product.tiers.map((t) => ({
      slug: t.slug,
      name: t.name,
      blurb: t.blurb,
      features: t.features,
      priceLabel: t.priceLabel,
      wasLabel: t.wasLabel,
      saving: t.saving,
      amount: t.amount,
      currency: t.currency,
      purchasable: t.purchasable,
      highlight: t.highlight,
    }));
  }
  // What checkout charges right now: a running offer wins over the list price.
  const live = livePrice(product);
  return [
    {
      slug: product.slug,
      name: kindLabel[product.kind],
      features: product.included ?? product.highlights,
      priceLabel: product.priceLabel === undefined ? undefined : live.label,
      wasLabel: live.wasLabel,
      saving: live.saving,
      note: live.note,
      amount: live.amount,
      currency: product.currency,
      purchasable: product.purchasable,
    },
  ];
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, all] = await Promise.all([getStoreProduct(slug), getStoreProducts()]);
  if (!product) notFound();
  const tone = product.world;
  const live = livePrice(product);
  const faq = faqFor(product);
  const related = all
    .filter((p) => p.slug !== product.slug && p.status === product.status)
    .slice(0, 3);
  const buyLabel =
    product.status === 'available'
      ? live.amount === 0
        ? 'Get it free'
        : 'Buy now'
      : product.status === 'sample'
        ? 'See pricing'
        : 'Get early access';

  return (
    <main id="main" className="pb-24 md:pb-0">
      {product.status === 'available' && (
        <TrackViewItem
          item={{
            item_id: product.slug,
            item_name: product.name,
            price: live.amount ?? 0,
            quantity: 1,
            item_category: product.kind,
          }}
          currency={product.currency}
        />
      )}
      {product.status !== 'sample' && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.summary || product.tagline,
            url: absoluteUrl(`/products/${product.slug}`),
            brand: { '@type': 'Person', name: site.name },
            ...(live.amount !== undefined && product.status === 'available'
              ? {
                  offers: {
                    '@type': 'Offer',
                    price: majorUnits(live.amount, product.currency),
                    priceCurrency: product.currency,
                    availability: 'https://schema.org/InStock',
                    url: absoluteUrl(`/products/${product.slug}`),
                  },
                }
              : {}),
          }}
        />
      )}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }}
      />

      {/* Hero */}
      <section className="pt-28 pb-12 md:pt-36 md:pb-16 lg:pt-12">
        <Container>
          <Breadcrumbs
            items={[
              { label: 'Products', href: '/products' },
              { label: product.name, href: `/products/${product.slug}` },
            ]}
          />
          <div className="mt-10 grid items-center gap-10 md:grid-cols-[1.05fr_1fr] md:gap-14">
            <div className="rounded-card overflow-hidden">
              <ProductArt product={product} size="hero" className="aspect-4/3 rounded-none" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <Chip variant="status" tone={tone}>
                  {kindLabel[product.kind]}
                </Chip>
                {product.badge && (
                  <Chip variant="status" tone="spark">
                    {product.badge}
                  </Chip>
                )}
                <StatusChip product={product} />
              </div>
              <h1 className="mt-4 text-[clamp(38px,5vw,64px)] leading-[1.02] font-medium tracking-[-0.045em] text-balance">
                {splitName(product.name).main}
                {splitName(product.name).note && (
                  <span className="text-ink-soft ml-3 inline-block align-middle text-[0.38em] leading-none font-medium tracking-normal">
                    <span className="border-ink/15 rounded-pill inline-block border px-3 py-1.5">
                      {splitName(product.name).note}
                    </span>
                  </span>
                )}
              </h1>
              <p className="text-ink-soft mt-4 text-lg leading-relaxed md:text-xl">
                {product.tagline}
              </p>
              <ul className="mt-6 grid gap-2.5">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 leading-snug">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'text-on-world mt-0.5 grid size-5 shrink-0 place-items-center rounded-full',
                        accentBg[tone],
                      )}
                    >
                      <Icon name="check" className="size-3" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
              <div className="border-ink/10 mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-t pt-6">
                <div className="mr-auto">
                  <p className="text-3xl font-medium tracking-[-0.03em]">
                    <PriceTag
                      label={live.label}
                      wasLabel={live.wasLabel}
                      saving={live.saving}
                      tone={tone}
                    />
                  </p>
                  {live.note && <p className="mt-1 text-sm font-medium">{live.note}</p>}
                  <p className="text-ink-soft text-sm">
                    {product.priceLabel && live.amount !== 0
                      ? `${product.currency} · one-time payment`
                      : product.status === 'coming-soon'
                        ? 'Pricing announced at launch'
                        : 'No card needed'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.demoUrl && (
                    <a
                      href={product.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-ink/20 hover:border-ink/50 rounded-pill inline-flex items-center gap-2 border px-5 py-3 font-medium transition-colors"
                    >
                      Live demo
                      <Icon name="external" className="size-4" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                  <Button
                    href="#order"
                    variant={product.status === 'available' ? 'buy' : 'primary'}
                  >
                    {buyLabel}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Preview: the gallery (with the video over the first image), or the video alone */}
      {(product.gallery.length > 0 || product.videoId) && (
        <Section divided labelledBy="preview-title">
          <SectionTitle id="preview-title" eyebrow="Preview" title="See it before you buy." />
          <div className="mx-auto mt-10 max-w-5xl">
            {product.gallery.length > 0 ? (
              <ScreenshotSlider
                shots={product.gallery}
                unoptimized
                video={
                  product.videoId
                    ? { id: product.videoId, title: `${product.name} video` }
                    : undefined
                }
              />
            ) : (
              <YouTubeLite
                id={product.videoId!}
                title={`${product.name} video`}
                className="rounded-card overflow-hidden"
              />
            )}
          </div>
        </Section>
      )}

      {/* What it is: the story on the left, what's included and the facts on the right */}
      {(product.summary ||
        product.description ||
        product.included?.length ||
        product.specs?.length) && (
        <Section divided labelledBy="what-title">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
            <div>
              <p className="text-ink-soft text-sm font-medium">What it is</p>
              <h2
                id="what-title"
                className="mt-3 text-[22px] leading-snug font-medium tracking-[-0.02em] text-balance md:text-[26px]"
              >
                {product.summary || product.tagline}
              </h2>
              {product.description && (
                <div className="text-ink-soft mt-6 space-y-4 text-[17px] leading-relaxed">
                  {product.description
                    .split(/\n\s*\n/)
                    .map((paragraph) => paragraph.trim())
                    .filter(Boolean)
                    .map((paragraph) => (
                      <p key={paragraph} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}
                </div>
              )}
            </div>
            <div className="space-y-5">
              {product.included && product.included.length > 0 && (
                <div className="rounded-card bg-ink/[0.03] ring-ink/10 p-5 ring-1 md:p-6">
                  <p className="text-sm font-medium">What you get</p>
                  <ul className="mt-4 grid gap-3">
                    {product.included.map((item, i) => (
                      <li key={item} className="flex items-center gap-3.5 leading-snug">
                        <IconTile icon={iconFor(item)} tone={TONES[i % TONES.length]!} size="sm" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  {product.fileCount !== undefined && product.fileCount > 0 && (
                    <p className="text-ink-soft border-ink/10 mt-4 border-t pt-4 text-sm">
                      {product.fileCount} file{product.fileCount === 1 ? '' : 's'}, delivered by
                      email.
                    </p>
                  )}
                </div>
              )}
              {product.specs && product.specs.length > 0 && (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className={cn(
                        'rounded-card ring-ink/10 flex gap-3.5 p-4 ring-1',
                        spec.value.length > 40 && 'sm:col-span-2',
                      )}
                    >
                      <IconTile icon={iconFor(spec.label)} tone={tone} size="sm" />
                      <div className="min-w-0">
                        <dt className="text-ink-soft text-sm">{spec.label}</dt>
                        <dd className="mt-0.5 leading-snug font-medium">{spec.value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </Section>
      )}

      {/* Features */}
      {product.features && product.features.length > 0 && (
        <Section divided labelledBy="features-title">
          <SectionTitle
            id="features-title"
            eyebrow="Inside"
            title="Built to be used, not just read."
          />
          <ul
            className={cn(
              'mt-10 grid gap-4 sm:grid-cols-2',
              product.features.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
            )}
          >
            {product.features.map((f, i) => (
              <li
                key={f.title}
                className="rounded-card bg-ink/[0.03] ring-ink/10 hover:ring-ink/20 flex flex-col p-6 ring-1 transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <IconTile icon={iconFor(f.title, f.body)} tone={TONES[i % TONES.length]!} />
                  <span className="text-ink-soft font-mono text-xs" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <p className="mt-5 text-lg leading-snug font-medium">{f.title}</p>
                <p className="text-ink-soft mt-1.5 leading-relaxed">{f.body}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Pricing + order */}
      <section id="order" className="scroll-mt-20 pb-16 md:pb-24">
        <Container>
          <div className="border-ink/10 border-t pt-12 md:pt-16">
            <CancelledNotice />
            <SectionTitle
              eyebrow="Pricing"
              title={product.tiers?.length ? 'Pick your plan.' : 'One price. Yours to keep.'}
            />
            <div className="mt-10">
              <OrderPanel
                productName={product.name}
                options={orderOptions(product)}
                tone={tone}
                status={product.status}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Reviews from customers, once any are approved */}
      <ProductReviews slug={product.slug} />

      {/* FAQ */}
      <Section divided labelledBy="faq-title">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <SectionTitle eyebrow="FAQ" title="Questions, answered." id="faq-title" />
            <p className="text-ink-soft mt-4">
              Something else?{' '}
              <Link
                href="/collaborate?intent=OTHER"
                className="text-ink font-medium underline underline-offset-4"
              >
                Ask me directly
              </Link>
              .
            </p>
          </div>
          <div className="border-ink/10 border-b">
            {faq.map((item) => (
              <details key={item.q} className="group border-ink/10 border-t py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="text-ink-soft text-xl transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="text-ink-soft mt-3 max-w-[60ch]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* Related */}
      <Section divided className="pb-24 md:pb-32">
        {related.length > 0 && (
          <>
            <SectionTitle
              eyebrow="More from the store"
              title="You might also like."
              action={
                <Button href="/products" variant="text">
                  All products →
                </Button>
              }
            />
            <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </>
        )}
        {product.ventureSlug && ventures.some((v) => v.slug === product.ventureSlug) && (
          <p className="text-ink-soft mt-12 text-lg">
            Curious how {product.name} came to be?{' '}
            <Link
              href={`/work/${product.ventureSlug}`}
              className="text-ink font-medium underline underline-offset-4"
            >
              Read the story behind it
            </Link>
            .
          </p>
        )}
      </Section>

      {/* Sticky mobile buy bar (brief §5) */}
      <div className="bg-canvas/95 border-ink/10 fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 flex items-center justify-between gap-3 border-t px-5 py-3 backdrop-blur md:hidden">
        <span className="min-w-0 truncate font-medium">
          {product.name}
          <PriceTag
            label={live.label}
            wasLabel={live.wasLabel}
            compact
            className="text-ink-soft ml-2 text-sm"
          />
        </span>
        <Button
          href="#order"
          variant={product.status === 'available' ? 'buy' : 'primary'}
          className="shrink-0 px-4 py-2 text-sm"
        >
          {product.status === 'available' ? 'Buy' : 'Details'}
        </Button>
      </div>
    </main>
  );
}
