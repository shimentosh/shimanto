/* eslint-disable @next/next/no-img-element -- a small brand SVG */
import { cn } from '@shimanto/ui';
import Image from 'next/image';
import photo from '../../../../public/me/shimanto.png';

/** Shimanto's photo in a round, softly lit frame; used by the section strips and the demo call. */
export function HostPhoto({ className, sizes = '64px' }: { className?: string; sizes?: string }) {
  return (
    <span
      className={cn(
        'relative block shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#2b4a39,#121a15_70%)] ring-1 ring-[#74d39c]/35',
        className,
      )}
    >
      <Image
        src={photo}
        alt=""
        sizes={sizes}
        className="absolute inset-x-0 top-[6%] h-auto w-full scale-[1.35] object-cover object-top"
        style={{ transformOrigin: '50% 12%' }}
      />
    </span>
  );
}

/**
 * The person behind the demo, at the foot of a section: his photo, the agency he runs on
 * ClientOS (dotmirror.com, which left Wayfront for it), one line in his own voice about what
 * the reader just saw, and two ways to reach him: book the call on WhatsApp, or ring.
 */
export function HostCta({
  line,
  name,
  role,
  site,
  siteHref,
  swap,
  book,
  bookHref,
  callLabel,
  phone,
  className,
}: {
  line: string;
  name: string;
  role: string;
  site: string;
  siteHref: string;
  swap: string;
  book: string;
  bookHref: string;
  callLabel: string;
  phone: { display: string; tel: string };
  className?: string;
}) {
  return (
    <aside
      className={cn(
        'relative isolate mx-auto mt-12 max-w-[920px] overflow-hidden rounded-[28px] bg-[#101012] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_30px_80px_-40px_rgba(0,0,0,0.9)] ring-1 ring-white/[0.08] md:mt-16 md:p-6',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(116,211,156,0.16),transparent)]"
      />
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-7">
        <div className="flex items-center gap-4 md:contents">
          <span className="relative shrink-0">
            <HostPhoto className="size-16 md:size-[84px]" sizes="84px" />
            <span
              aria-hidden="true"
              className="absolute right-0.5 bottom-0.5 size-3.5 rounded-full bg-[#74d39c] ring-[3px] ring-[#101012] md:size-4"
            />
          </span>
          {/* On a phone the name sits beside the photo; on a wide screen, over the quote */}
          <div className="min-w-0 md:hidden">
            <Who name={name} role={role} site={site} siteHref={siteHref} swap={swap} />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="hidden md:block">
            <Who name={name} role={role} site={site} siteHref={siteHref} swap={swap} />
          </div>
          <p className="text-[17px] leading-snug font-medium text-balance text-white md:mt-2.5 md:text-[19px]">
            “{line}”
          </p>
        </div>

        <div className="grid shrink-0 grid-cols-[1fr_auto] gap-2 md:grid-cols-1">
          <a
            href={bookHref}
            target="_blank"
            rel="noopener"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#74d39c] px-5 text-[15px] font-semibold whitespace-nowrap text-[#0b0b0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_30px_-10px_rgba(116,211,156,0.6)] transition hover:brightness-105 active:scale-[0.98]"
          >
            <img
              src="/clientos/brands/color/whatsapp.svg"
              alt=""
              width={18}
              height={18}
              className="size-[18px] brightness-0"
            />
            {book}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            href={`tel:${phone.tel}`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white/[0.05] px-4 text-[14px] whitespace-nowrap text-white/80 ring-1 ring-white/10 transition hover:bg-white/[0.09] hover:text-white"
          >
            <PhoneGlyph />
            <span className="sr-only md:not-sr-only">{callLabel}</span>
            <span className="niche-latin hidden font-semibold tabular-nums md:inline">
              {phone.display}
            </span>
            <span className="sr-only md:hidden"> {phone.display}</span>
          </a>
        </div>
      </div>
    </aside>
  );
}

/** The name line: who he is, and the agency that runs on ClientOS. */
function Who({
  name,
  role,
  site,
  siteHref,
  swap,
}: {
  name: string;
  role: string;
  site: string;
  siteHref: string;
  swap: string;
}) {
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-[15px] font-semibold text-white">{name}</span>
        <span className="text-[13px] text-white/45">{role}</span>
      </p>
      <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <a
          href={siteHref}
          target="_blank"
          rel="noopener"
          className="niche-latin inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] py-0.5 pr-2.5 pl-1 text-[12px] font-medium text-white/80 ring-1 ring-white/10 transition hover:text-white"
        >
          <img
            src="/content-os/brands/dotmirror-mark.svg"
            alt=""
            width={16}
            height={16}
            className="size-4 rounded-[5px]"
          />
          {site}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#74d39c]/10 px-2.5 py-0.5 text-[12px] font-medium text-[#a6e6c1] ring-1 ring-[#74d39c]/25">
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3" fill="none">
            <path
              d="M3 8.5l3 3 7-7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {swap}
        </span>
      </p>
    </>
  );
}

function PhoneGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none">
      <path
        d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
