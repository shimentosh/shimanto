import type { Metadata } from 'next';
import { CONTENT_OS_MARKETS, type ContentOsLocale, contentOsCopy } from '@/content/content-os';
import { storyDemo, videoDemoCount } from '@/content/content-os/demos';
import { featuresEn } from '@/content/content-os/features';
import { featuresBn } from '@/content/content-os/features-bn';
import { guidesEn } from '@/content/content-os/guides';
import { guidesBn } from '@/content/content-os/guides-bn';
import { startEn } from '@/content/content-os/start';
import { startBn } from '@/content/content-os/start-bn';
import { pageMetadata } from '@/lib/seo';
import { formatPrice, getStoreProduct } from '@/lib/store';
import { ContentOsExamples } from './examples';
import { ContentOsFeatures } from './features';
import { ContentOsGuides } from './guides';
import { ContentOsLanding } from './landing';
import { ContentOsStart } from './start';

/**
 * The Content OS pages (sales page, examples, features, guides, start here), built once for each market:
 * `/content-os/*` in English and `/content-os/bn/*` in Bangla (Bangladesh, taka). The route files
 * only pick the language. Each page names its other-language twin for search engines.
 */

const featuresCopy = { en: featuresEn, bn: featuresBn };
const guidesCopy = { en: guidesEn, bn: guidesBn };
const startCopy = { en: startEn, bn: startBn };

type SubPage = '' | '/examples' | '/features' | '/guides' | '/start';

function metadata(
  title: string,
  description: string,
  lang: ContentOsLocale,
  sub: SubPage,
): Metadata {
  const path = `${CONTENT_OS_MARKETS[lang].base}${sub}`;
  const en = `${CONTENT_OS_MARKETS.en.base}${sub}`;
  const meta = pageMetadata({ title, description, path });
  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      languages: { en, bn: `${CONTENT_OS_MARKETS.bn.base}${sub}`, 'x-default': en },
    },
    icons: { icon: [{ url: '/content-os/mark.webp', type: 'image/webp' }] },
    openGraph: {
      ...meta.openGraph,
      images: [{ url: storyDemo.poster, width: 1280, height: 720, alt: 'Content OS' }],
    },
  };
}

const productOf = (lang: ContentOsLocale) => getStoreProduct(CONTENT_OS_MARKETS[lang].slug);

export async function landingMetadata(lang: ContentOsLocale): Promise<Metadata> {
  const market = CONTENT_OS_MARKETS[lang];
  const product = await productOf(lang);
  const price =
    product?.priceLabel ?? formatPrice(market.fallback.amount, market.fallback.currency);
  const copy = contentOsCopy[lang];
  return metadata(copy.meta.title, copy.meta.description.replaceAll('{price}', price), lang, '');
}

export async function LandingRoute({ lang }: { lang: ContentOsLocale }) {
  return (
    <ContentOsLanding
      copy={contentOsCopy[lang]}
      product={await productOf(lang)}
      lang={lang}
      path={CONTENT_OS_MARKETS[lang].base}
    />
  );
}

export function examplesMetadata(lang: ContentOsLocale): Metadata {
  const e = contentOsCopy[lang].examples;
  return metadata(
    e.meta.title,
    e.meta.description.replaceAll('{videos}', `${videoDemoCount}+`),
    lang,
    '/examples',
  );
}

export async function ExamplesRoute({ lang }: { lang: ContentOsLocale }) {
  return (
    <ContentOsExamples
      copy={contentOsCopy[lang]}
      product={await productOf(lang)}
      lang={lang}
      path={`${CONTENT_OS_MARKETS[lang].base}/examples`}
    />
  );
}

export function featuresMetadata(lang: ContentOsLocale): Metadata {
  const f = featuresCopy[lang];
  return metadata(f.meta.title, f.meta.description, lang, '/features');
}

export async function FeaturesRoute({ lang }: { lang: ContentOsLocale }) {
  return (
    <ContentOsFeatures
      copy={contentOsCopy[lang]}
      features={featuresCopy[lang]}
      product={await productOf(lang)}
      lang={lang}
      path={`${CONTENT_OS_MARKETS[lang].base}/features`}
    />
  );
}

export function guidesMetadata(lang: ContentOsLocale): Metadata {
  const g = guidesCopy[lang];
  return metadata(g.meta.title, g.meta.description, lang, '/guides');
}

export async function GuidesRoute({ lang }: { lang: ContentOsLocale }) {
  return (
    <ContentOsGuides
      copy={contentOsCopy[lang]}
      guides={guidesCopy[lang]}
      product={await productOf(lang)}
      lang={lang}
      path={`${CONTENT_OS_MARKETS[lang].base}/guides`}
    />
  );
}

export function startMetadata(lang: ContentOsLocale): Metadata {
  const st = startCopy[lang];
  return metadata(st.meta.title, st.meta.description, lang, '/start');
}

export async function StartRoute({ lang }: { lang: ContentOsLocale }) {
  return (
    <ContentOsStart
      copy={contentOsCopy[lang]}
      start={startCopy[lang]}
      product={await productOf(lang)}
      lang={lang}
      path={`${CONTENT_OS_MARKETS[lang].base}/start`}
    />
  );
}
