import { Container, Icon, type IconName, cn } from '@shimanto/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CONTENT_OS_MARKETS, type ContentOsCopy, type ContentOsLocale } from '@/content/content-os';
import type { StoreProduct } from '@/lib/store';
import { Dock } from './dock';
import { OrderModal } from './order-modal';
import { BuyButton, Wordmark, offer } from './parts';
import { pressDark } from './press';

const PAY = '/content-os/brands/pay';
/** How each market pays: cards through Stripe, or bKash and Nagad in Bangladesh. */
const PAY_EN = [
  { name: 'Visa', src: `${PAY}/visa.svg` },
  { name: 'Mastercard', src: `${PAY}/mastercard.svg` },
  { name: 'American Express', src: `${PAY}/americanexpress.svg` },
  { name: 'Stripe', src: `${PAY}/stripe.svg` },
] as const;
/** The wallets' own logos (the ones uploaded for checkout), with the name in brand colour. */
const PAY_BN = [
  { name: 'bKash', logo: `${PAY}/bkash.png`, color: '#E2136E' },
  { name: 'Nagad', logo: `${PAY}/nagad.png`, color: '#EC1C24' },
] as const;

/**
 * The frame every Content OS page shares: the header, the footer, and one way to move around.
 * The sales page is an ad funnel (`funnel`): its header is just the name and the order button,
 * with no menu and no dock; the page brings its own sticky order bar. The other pages keep the
 * header menu on desktop and a dock on phones, never both on one screen. The header lists only the
 * pages: this page's sections don't fit beside them at the site width, and each page carries its
 * own jump links (a chip row or a contents list). Standalone and always dark.
 */
export function ContentOsShell({
  copy,
  product,
  lang,
  path,
  sections,
  funnel = false,
  dealPrice,
  children,
}: {
  copy: ContentOsCopy;
  product: StoreProduct | undefined;
  lang: ContentOsLocale;
  /** This page's path, to mark it in the nav. */
  path: string;
  /** This page's sections, as `#id` links, for the phone dock. */
  sections: Array<{ href: string; label: string; icon: IconName }>;
  /** The sales page: no menu, no dock, only the order button. */
  funnel?: boolean;
  /** The price of an offer running now (the store applies it at checkout). */
  dealPrice?: string;
  children: ReactNode;
}) {
  const c = copy;
  const market = CONTENT_OS_MARKETS[lang];
  const { price, buy } = offer(product, market);
  const buyLabel = c.nav.buy.replaceAll('{price}', dealPrice ?? price);
  // Not on sale yet: the buttons lead to the pricing section on the landing.
  const href = buy ?? `${market.base}#pricing`;

  return (
    <main
      id="main"
      lang={lang}
      data-standalone=""
      className={cn('cos-dark min-h-dvh', funnel ? 'pb-24' : 'pb-28 md:pb-24 lg:pb-0')}
    >
      {/* Above the hero's backdrop, which reaches up behind it on the landing */}
      <header className="relative z-10">
        <Container className="flex h-16 items-center md:h-20">
          <Link href={market.base} className="shrink-0">
            <Wordmark className="h-6 md:h-7" />
          </Link>
          {!funnel && (
            <nav aria-label={c.nav.label} className="ml-auto hidden pl-6 lg:block">
              <ul className="flex items-center gap-1.5">
                {c.nav.pages.map((page) => {
                  const here = page.href === path;
                  return (
                    <li key={page.href}>
                      <Link
                        href={page.href}
                        aria-current={here ? 'page' : undefined}
                        className={cn(
                          pressDark,
                          'flex h-9 items-center gap-2 rounded-[12px] px-3 text-sm font-medium whitespace-nowrap',
                          here
                            ? 'text-[#F3EFE4] shadow-[inset_0_-2px_0_#2e9bf7]'
                            : 'text-ink-soft hover:text-[#F3EFE4]',
                        )}
                      >
                        <Icon name={page.icon} className="size-4 shrink-0" />
                        {page.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
          <BuyButton
            href={href}
            label={buyLabel}
            comingSoon={c.pricing.comingSoon}
            size="sm"
            className={cn('ml-auto h-9 rounded-[12px] whitespace-nowrap', !funnel && 'lg:ml-4')}
          />
        </Container>
      </header>
      {!funnel && (
        // Phones only: on desktop the header menu does this job.
        <div className="lg:hidden">
          <Dock
            label={c.nav.label}
            pages={c.nav.pages}
            links={sections}
            buy={
              <BuyButton
                href={href}
                label={buyLabel}
                comingSoon={c.pricing.comingSoon}
                size="sm"
                className="h-12 rounded-[14px] px-4 whitespace-nowrap sm:h-10"
              />
            }
          />
        </div>
      )}

      {children}
      {/* Order buttons open the checkout over the page instead of leaving it */}
      <OrderModal title={c.pricing.buy} closeLabel={c.exit.close} />

      <footer className="border-t border-white/10 py-10">
        {/* Secure payment: only the ways this market can really pay */}
        <Container className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-b border-white/10 pb-8">
          <p className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#F3EFE4] uppercase">
            <Icon name="lock" className="text-build size-4" />
            {c.footer.secure.title}
          </p>
          <ul className="flex flex-wrap gap-2.5">
            {lang === 'bn'
              ? PAY_BN.map((method) => (
                  <li
                    key={method.name}
                    className="flex h-11 items-center gap-2 rounded-[10px] bg-white pr-3.5 pl-1.5 shadow-[0_0_0_3px_rgba(255,255,255,0.12)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- a tiny brand mark */}
                    <img src={method.logo} alt="" className="size-8 rounded-md object-contain" />
                    <span
                      className="text-[15px] font-bold tracking-[-0.02em]"
                      style={{ color: method.color }}
                    >
                      {method.name}
                    </span>
                  </li>
                ))
              : PAY_EN.map((method) => (
                  <li
                    key={method.name}
                    title={method.name}
                    className="grid h-11 w-[68px] place-items-center rounded-[10px] bg-white shadow-[0_0_0_3px_rgba(255,255,255,0.12)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- a tiny brand mark */}
                    <img src={method.src} alt={method.name} className="h-6 w-10 object-contain" />
                  </li>
                ))}
          </ul>
          <p className="text-ink-soft text-sm md:ml-auto">{c.footer.secure.note}</p>
        </Container>
        <Container className="text-ink-soft flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <Wordmark className="h-6" />
          <span>{c.footer.by}</span>
          <Link href="/" className="underline underline-offset-4 hover:text-[#F3EFE4]">
            {c.footer.back}
          </Link>
          <ul className="flex flex-wrap gap-4 md:ml-auto">
            {[...c.nav.pages, ...c.footer.links].map((link) => (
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
