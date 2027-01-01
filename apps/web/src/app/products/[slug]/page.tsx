import { Icon, accentBg, cn } from '@shimanto/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TrackViewItem } from '@/components/analytics/analytics';
import {
  FeedBar,
  FeedButton,
  FeedFaq,
  FeedHeading,
  IconTile as FeedIcon,
  FeedRow,
} from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { JsonLd } from '@/components/page/json-ld';
import { ScreenshotSlider } from '@/components/page/screenshot-slider';
import { YouTubeLite } from '@/components/page/youtube-lite';
import { CancelledNotice } from '@/components/store/cancelled-notice';
import { IconTile, TONES, iconFor } from '@/components/store/feature-icon';
import { type OrderOption, OrderPanel } from '@/components/store/order-panel';
import { PriceTag } from '@/components/store/price-tag';
import { ProductArt } from '@/components/store/product-art';
import { StatusChip } from '@/components/store/product-card';
import { ProductReviews } from '@/components/store/product-reviews';
import { ProductRow } from '@/components/store/product-row';
import { ventures } from '@/content/catalog';
import { kindLabel } from '@/content/products';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';
import {
  type StoreProduct,
  getStoreProduct,
  getStoreProducts,
  livePrice,
  majorUnits,
} from '@/lib/store';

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
  const name = splitName(product.name);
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
  const story =
    product.ventureSlug && ventures.some((v) => v.slug === product.ventureSlug)
      ? product.ventureSlug
      : undefined;
  const hasAbout = Boolean(product.summary || product.description);

  return (
    <FeedPage
      source="product-rail"
      bar={
        <FeedBar
          as="p"
          back="/products"
          title={name.main}
          subtitle={[kindLabel[product.kind], live.label].filter(Boolean).join(' · ')}
        />
      }
    >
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

      {/* Header, like a profile: the art, the name, the price and the buy button */}
      <header className="border-ink/10 border-b px-4 pt-3 pb-4">
        <ProductArt
          product={product}
          size="hero"
          className="border-ink/10 aspect-[16/9] rounded-2xl border"
        />
        <p className="text-ink-soft mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={cn('size-2 rounded-full', accentBg[tone])} />
            {kindLabel[product.kind]}
          </span>
          {product.badge && (
            <>
              <span aria-hidden="true">·</span>
              <span>{product.badge}</span>
            </>
          )}
          <StatusChip product={product} className="ml-1" />
        </p>
        <h1 className="mt-1.5 text-[24px] leading-tight font-extrabold tracking-[-0.02em] text-balance">
          {name.main}
          {name.note && (
            <span className="border-ink/15 text-ink-soft rounded-pill ml-2 inline-block border px-2.5 py-0.5 align-middle text-[13px] font-medium tracking-normal">
              {name.note}
            </span>
          )}
        </h1>
        <p className="text-ink-soft mt-1 text-[15px] leading-[1.5]">{product.tagline}</p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <p className="text-[22px] leading-tight font-extrabold tracking-[-0.02em]">
              <PriceTag
                label={live.label}
                wasLabel={live.wasLabel}
                saving={live.saving}
                tone={tone}
              />
            </p>
            {live.note && <p className="mt-0.5 text-[13px] font-medium">{live.note}</p>}
            <p className="text-ink-soft text-[13px]">
              {product.priceLabel && live.amount !== 0
                ? `${product.currency} · one-time payment`
                : product.status === 'coming-soon'
                  ? 'Pricing announced at launch'
                  : 'No card needed'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.demoUrl && (
              <a
                href={product.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="border-ink/25 hover:bg-ink/5 rounded-pill inline-flex h-9 items-center gap-1.5 border px-4 text-[15px] font-bold transition-colors"
              >
                Live demo
                <Icon name="external" className="size-4" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
            <FeedButton href="#order" variant={product.status === 'available' ? 'green' : 'solid'}>
              {buyLabel}
            </FeedButton>
          </div>
        </div>

        {product.highlights.length > 0 && (
          <ul className="mt-4 grid gap-1.5 text-[15px] leading-snug">
            {product.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    'text-on-world mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full',
                    accentBg[tone],
                  )}
                >
                  <Icon name="check" className="size-3" />
                </span>
                {h}
              </li>
            ))}
          </ul>
        )}
      </header>

      {/* Preview: the gallery (with the video over the first image), or the video alone */}
      {(product.gallery.length > 0 || product.videoId) && (
        <section aria-labelledby="preview-title">
          <FeedHeading id="preview-title">Preview</FeedHeading>
          <div className="border-ink/10 border-b px-4 py-4">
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
                className="overflow-hidden rounded-2xl"
              />
            )}
          </div>
        </section>
      )}

      {/* What it is */}
      {hasAbout && (
        <section aria-labelledby="what-title">
          <FeedHeading id="what-title">What it is</FeedHeading>
          <div className="border-ink/10 space-y-3 border-b px-4 py-4 text-[15px] leading-[1.5]">
            <p className="font-semibold">{product.summary || product.tagline}</p>
            {product.description
              ?.split(/\n\s*\n/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)
              .map((paragraph) => (
                <p key={paragraph} className="text-ink-soft whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
          </div>
        </section>
      )}

      {/* What's included */}
      {product.included && product.included.length > 0 && (
        <section aria-labelledby="included-title">
          <FeedHeading id="included-title">What you get</FeedHeading>
          <ul>
            {product.included.map((item, i) => (
              <li
                key={item}
                className="border-ink/10 flex items-center gap-3 border-b px-4 py-2.5 text-[15px] leading-snug"
              >
                <IconTile icon={iconFor(item)} tone={TONES[i % TONES.length]!} size="sm" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {product.fileCount !== undefined && product.fileCount > 0 && (
            <p className="text-ink-soft border-ink/10 border-b px-4 py-3 text-[14px]">
              {product.fileCount} file{product.fileCount === 1 ? '' : 's'}, delivered by email.
            </p>
          )}
        </section>
      )}

      {/* The facts */}
      {product.specs && product.specs.length > 0 && (
        <section aria-labelledby="specs-title">
          <FeedHeading id="specs-title">Details</FeedHeading>
          <dl>
            {product.specs.map((spec) => (
              <div key={spec.label} className="border-ink/10 flex gap-3 border-b px-4 py-2.5">
                <IconTile icon={iconFor(spec.label)} tone={tone} size="sm" />
                <div className="min-w-0">
                  <dt className="text-ink-soft text-[13px]">{spec.label}</dt>
                  <dd className="text-[15px] leading-snug font-medium">{spec.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Features */}
      {product.features && product.features.length > 0 && (
        <section aria-labelledby="features-title">
          <FeedHeading id="features-title">Inside</FeedHeading>
          <ul>
            {product.features.map((f, i) => (
              <li key={f.title} className="border-ink/10 flex gap-3 border-b px-4 py-3">
                <IconTile icon={iconFor(f.title, f.body)} tone={TONES[i % TONES.length]!} />
                <div className="min-w-0">
                  <h3 className="text-[15px] leading-snug font-bold">{f.title}</h3>
                  <p className="text-ink-soft mt-0.5 text-[15px] leading-[1.45]">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Pricing + order */}
      <section id="order" aria-labelledby="order-title" className="scroll-mt-32">
        <FeedHeading id="order-title">
          {product.tiers?.length ? 'Pick your plan.' : 'One price. Yours to keep.'}
        </FeedHeading>
        <div className="border-ink/10 border-b px-4 py-4">
          <CancelledNotice />
          <OrderPanel
            productName={product.name}
            options={orderOptions(product)}
            tone={tone}
            status={product.status}
          />
        </div>
      </section>

      {/* Reviews from customers, once any are approved */}
      <ProductReviews slug={product.slug} />

      {/* FAQ */}
      <section aria-labelledby="faq-title">
        <FeedHeading id="faq-title">Questions</FeedHeading>
        <FeedFaq items={faq} />
        <p className="text-ink-soft border-ink/10 border-b px-4 py-3 text-[15px]">
          Something else?{' '}
          <Link
            href="/collaborate?intent=OTHER"
            className="text-ink decoration-build font-medium underline decoration-2 underline-offset-4"
          >
            Ask me directly
          </Link>
          .
        </p>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <FeedHeading
            id="related-title"
            action={
              <Link href="/products" className="hover:underline">
                All products
              </Link>
            }
          >
            More from the store
          </FeedHeading>
          {related.map((p) => (
            <ProductRow key={p.slug} product={p} />
          ))}
        </section>
      )}

      {story && (
        <FeedRow
          href={`/work/${story}`}
          lead={<FeedIcon icon="book" tone={tone} />}
          title="The story behind it"
          meta={`How ${product.name} came to be`}
        />
      )}

      {/* Room for the mobile buy bar */}
      <div aria-hidden="true" className="h-20 md:hidden" />

      {/* Sticky mobile buy bar */}
      <div className="bg-canvas/95 border-ink/10 fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 flex items-center justify-between gap-3 border-t px-4 py-2.5 backdrop-blur md:hidden">
        <span className="min-w-0 truncate text-[15px] font-bold">
          {product.name}
          <PriceTag
            label={live.label}
            wasLabel={live.wasLabel}
            compact
            className="text-ink-soft ml-2 text-[13px] font-medium"
          />
        </span>
        <FeedButton href="#order" variant={product.status === 'available' ? 'green' : 'solid'}>
          {product.status === 'available' ? 'Buy' : 'Details'}
        </FeedButton>
      </div>
    </FeedPage>
  );
}
