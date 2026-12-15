/* eslint-disable @next/next/no-img-element -- a small brand SVG */
import { Icon, type IconName, cn } from '@shimanto/ui';
import { nicheShared as s } from '@/content/clientos-bd-niches';
import { Eyebrow, card } from './niche-parts';

/**
 * ClientOS is yours to change: the reason, three short points, and a picture of it, a request to
 * Claude turning into a change, and your changes meeting our new version in one portal. Under
 * them, the owner's own agency, which runs on it and left Wayfront for it.
 */
export function OwnSection({ id }: { id: string }) {
  const o = s.own;
  return (
    <div
      className={cn(
        'mx-auto grid max-w-[1120px] gap-10 overflow-hidden p-6 md:grid-cols-[1fr_1.05fr] md:items-center md:gap-12 md:p-12',
        card,
        'bg-[#0f0f11] bg-[image:radial-gradient(60%_80%_at_100%_0%,rgba(116,211,156,0.1),transparent_60%)]',
      )}
    >
      <div>
        <Eyebrow>{o.eyebrow}</Eyebrow>
        <h2
          id={id}
          className="mt-5 text-[30px] leading-[1.15] font-medium tracking-[-0.01em] text-white md:text-[40px]"
        >
          {o.title}
          <span className="block text-white/45">{o.rest}</span>
        </h2>
        <p className="mt-4 max-w-[44ch] text-[16px] text-white/60">{o.body}</p>
        <ul className="mt-7 grid gap-4">
          {o.points.map((point) => (
            <li key={point.title} className="flex gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#74d39c]/10 text-[#74d39c] ring-1 ring-[#74d39c]/20">
                <Icon name={point.icon as IconName} className="size-[18px]" />
              </span>
              <span>
                <span className="block text-[16px] font-semibold text-white">{point.title}</span>
                <span className="block text-[14px] text-white/55">{point.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div aria-hidden="true" className="select-none">
        {/* A request in plain words, and the change it made */}
        <div className="rounded-[18px] bg-[#0a0a0c] p-4 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.95)] ring-1 ring-white/[0.09]">
          <div className="flex items-center gap-2 text-[12px] text-white/45">
            <span className="grid size-6 place-items-center rounded-[7px] bg-[#d97757]/15 text-[#e8946f]">
              <Icon name="spark" className="size-3.5" />
            </span>
            <span className="font-semibold text-white/80">Claude</span>
            <span className="niche-latin ml-auto rounded-[6px] bg-white/[0.05] px-2 py-0.5 text-[11px]">
              your-clientos
            </span>
          </div>
          <p className="mt-4 ml-auto w-fit max-w-[90%] rounded-[14px] rounded-br-[4px] bg-white/[0.07] px-3.5 py-2.5 text-[14px] text-white">
            {o.prompt}
          </p>
          <ul className="mt-3 grid gap-1.5">
            {o.done.map((line) => (
              <li key={line} className="flex items-center gap-2 text-[13px] text-white/70">
                <span className="grid size-4 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0d]">
                  <Icon name="check" className="size-2.5" strokeWidth={3} />
                </span>
                {line}
              </li>
            ))}
          </ul>
          <div className="niche-latin mt-3 overflow-hidden rounded-[10px] bg-white/[0.03] text-[12px] ring-1 ring-white/[0.06]">
            <p className="bg-[#74d39c]/[0.08] px-3 py-1 text-[#a6e6c1]">
              + {'{'} name: &apos;Rush delivery&apos;, price: 2000 {'}'}
            </p>
            <p className="px-3 py-1 text-white/35">
              &nbsp; {'{'} name: &apos;Standard&apos; {'}'}
            </p>
          </div>
        </div>

        {/* Your changes and our new version, meeting in one portal */}
        <div className="mt-4 grid grid-cols-[1fr_44px_1fr] items-center">
          <div className="grid gap-2">
            <span className="flex items-center gap-2 rounded-[12px] bg-white/[0.04] px-3 py-2 text-[13px] text-white/80 ring-1 ring-white/[0.08]">
              <Icon name="pen" className="size-3.5 text-[#ff8a4c]" />
              {o.yours}
            </span>
            <span className="flex items-center gap-2 rounded-[12px] bg-white/[0.04] px-3 py-2 text-[13px] text-white/80 ring-1 ring-white/[0.08]">
              <Icon name="download" className="size-3.5 text-[#74d39c]" />
              {o.ours}
            </span>
          </div>
          <svg viewBox="0 0 44 80" className="h-20 w-full" fill="none">
            <path d="M0 20 C22 20 22 40 44 40" stroke="rgba(255,138,76,0.6)" strokeWidth="1.5" />
            <path d="M0 60 C22 60 22 40 44 40" stroke="rgba(116,211,156,0.6)" strokeWidth="1.5" />
          </svg>
          <span className="flex items-center gap-2 rounded-[12px] bg-[#74d39c]/[0.1] px-3 py-3 text-[13px] font-semibold text-white ring-1 ring-[#74d39c]/30">
            <img src="/clientos/mark.svg" alt="" width={16} height={16} className="size-4" />
            {o.both}
          </span>
        </div>
      </div>

      {/* The owner's own agency, on it */}
      <figure className="flex flex-col gap-3 border-t border-white/[0.07] pt-6 md:col-span-2 md:flex-row md:items-center md:gap-4">
        <img
          src="/content-os/brands/dotmirror-mark.svg"
          alt=""
          width={36}
          height={36}
          className="size-9 rounded-[10px]"
        />
        <blockquote className="text-[16px] font-medium text-white md:text-[17px]">
          “{o.proof}”
        </blockquote>
        <figcaption className="text-[13px] text-white/45 md:ml-auto md:whitespace-nowrap">
          {o.proofName}
        </figcaption>
      </figure>
    </div>
  );
}
