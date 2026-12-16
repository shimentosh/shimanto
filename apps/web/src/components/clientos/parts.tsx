/* eslint-disable @next/next/no-img-element -- a pre-sized SVG wordmark */
import { cn } from '@shimanto/ui';
import Link from 'next/link';
import { pressBlue, pressCream } from '@/components/content-os/press';
import { CLIENTOS_BD } from '@/content/clientos-bd';
import { type StoreProduct, formatPrice } from '@/lib/store';

/** The Content OS hero gradient (neon green → teal → blue), Shimanto's brand accents. */
export const glow = 'bg-gradient-to-r from-[#35f58a] via-[#5ee3c0] to-[#2E9BF7]';

/**
 * The price and the buy link. The page sells one product (`clientos-bd`, in taka): the store's
 * price once it's live, the launch price until then. Only "coming soon" in the admin turns the
 * buttons off. A running automatic offer (a coupon set in the admin) is shown as the price.
 */
export function clientOsOffer(product: StoreProduct | undefined) {
  const { fallback, slug } = CLIENTOS_BD;
  const amount = product?.amount ?? fallback.amount;
  const currency = product?.amount !== undefined ? product.currency : fallback.currency;
  const purchasable = product?.status !== 'coming-soon';
  const deal = purchasable ? product?.offer : undefined;
  const price = formatPrice(amount, currency);
  return {
    amount: deal?.amount ?? amount,
    currency,
    /** What checkout charges now. */
    price: deal?.priceLabel ?? price,
    /** The list price, struck through while an offer runs. */
    regular: deal ? price : undefined,
    offerLabel: deal?.label,
    /** When the offer ends (ISO), for a countdown; null or undefined when it doesn't. */
    endsAt: deal?.endsAt,
    /** The store's own compare-at price, struck through when no offer runs. */
    wasLabel: deal ? undefined : product?.wasLabel,
    /** Whole percent off against `wasLabel`. */
    wasSaving: deal ? undefined : product?.saving,
    purchasable,
    /** Checkout for this product: the main taka one, or a landing page's own copy of it. */
    buy: purchasable ? `/checkout?items=${product?.slug ?? slug}` : null,
  };
}

/** The ClientOS wordmark: light letters and the orange sparkle "o". */
export function ClientOsWordmark({ className }: { className?: string }) {
  return (
    <img
      src="/clientos/logo.svg"
      alt="ClientOS"
      width={548}
      height={106}
      className={cn('h-6 w-auto', className)}
    />
  );
}

/** The ClientOS mark alone, in a dark tile. */
export function ClientOsMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center bg-[#16130f] ring-1 ring-white/10',
        className,
      )}
    >
      <img src="/clientos/mark.svg" alt="" width={40} height={40} className="size-[58%]" />
    </span>
  );
}

/** The order button, with the price in it. A plain "coming soon" until it's on sale. */
export function OrderButton({
  href,
  label,
  comingSoon,
  size = 'lg',
  tone = 'blue',
  arrow = true,
  className,
}: {
  href: string | null;
  label: string;
  comingSoon: string;
  size?: 'sm' | 'lg';
  /** The → after the label; off where the button is short (the nav). */
  arrow?: boolean;
  /** Blue on the page; light on a coloured panel. */
  tone?: 'blue' | 'light';
  className?: string;
}) {
  const base = cn(
    'rounded-pill inline-flex items-center justify-center gap-2 text-center leading-snug font-medium text-balance',
    size === 'lg' ? 'px-7 py-4 text-[17px] md:text-lg' : 'px-4 py-2 text-sm',
    className,
  );
  return href ? (
    <Link href={href} className={cn(base, 'group', tone === 'light' ? pressCream : pressBlue)}>
      {label}
      {arrow && (
        <span
          aria-hidden="true"
          className="shrink-0 transition-transform group-hover:translate-x-0.5"
        >
          →
        </span>
      )}
    </Link>
  ) : (
    <span className={cn(base, 'text-ink-soft ring-1 ring-white/20')}>{comingSoon}</span>
  );
}
