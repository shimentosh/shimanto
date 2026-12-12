/* eslint-disable @next/next/no-img-element -- small pre-sized logos */
import { Icon, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';

export interface RentedPortal {
  name: string;
  /** The starting plan's monthly price in taka, billed yearly. */
  monthly: number;
  logo: string;
  logoBg?: string;
}

/** 144936 → "৳1,44,936", grouped the way Bangladesh writes taka. */
export const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`;

/**
 * The maths as one chart: what a year of each rented portal costs, as bars on one scale, and
 * ClientOS's first year at the bottom, the server included so the comparison is fair. The
 * rented prices are the tools' own starting plans (see the source line under it).
 */
export function CostBars({
  rented,
  ours,
  labels,
  cta,
}: {
  rented: ReadonlyArray<RentedPortal>;
  /** ClientOS's first year in taka: the price plus a year of server. */
  ours: number;
  labels: {
    title: string;
    perMonth: string;
    perYear: string;
    oursName: string;
    oursNote: string;
    oursAfter: string;
    team: string;
    teamYear: string;
    teamOurs: string;
  };
  cta: ReactNode;
}) {
  const max = Math.max(...rented.map((r) => r.monthly * 12), ours);
  const width = (n: number) => `${Math.max(2.5, (n / max) * 100)}%`;

  return (
    <div className="overflow-hidden rounded-[28px] bg-white/[0.025] ring-1 ring-white/[0.09]">
      <div className="p-5 md:p-9">
        <p className="flex items-center justify-between gap-3 text-sm text-zinc-400">
          <span className="font-semibold text-white">{labels.title}</span>
          <span>{labels.perYear}</span>
        </p>

        <ul className="mt-6 grid gap-5 md:gap-6">
          {rented.map((row) => {
            const year = row.monthly * 12;
            return (
              <li key={row.name} className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-3.5 gap-y-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    'row-span-2 grid size-10 place-items-center overflow-hidden rounded-[11px] ring-1 ring-white/10',
                    row.logoBg && 'p-1.5',
                  )}
                  style={{ background: row.logoBg }}
                >
                  <img
                    src={row.logo}
                    alt=""
                    width={40}
                    height={40}
                    loading="lazy"
                    className="size-full object-contain"
                  />
                </span>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-white">{row.name}</span>
                    <span className="block text-[13px] text-zinc-500">
                      {labels.perMonth.replace('{price}', taka(row.monthly))}
                    </span>
                  </span>
                  <span className="shrink-0 text-[17px] font-semibold whitespace-nowrap text-[#f87171] md:text-xl">
                    {taka(year)}
                  </span>
                </span>
                <span className="block h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-[#f87171]/60 to-[#ef4444]"
                    style={{ width: width(year) }}
                  />
                </span>
              </li>
            );
          })}

          {/* ClientOS, the first year with the server */}
          <li className="-mx-3 grid grid-cols-[40px_minmax(0,1fr)] gap-x-3.5 gap-y-2 rounded-[18px] bg-[#35f58a]/[0.07] p-3 ring-1 ring-[#35f58a]/30 md:-mx-4 md:p-4">
            <span
              aria-hidden="true"
              className="row-span-2 grid size-10 place-items-center overflow-hidden rounded-[11px] bg-[#0b0b0c] ring-1 ring-white/10"
            >
              <img src="/clientos/mark.svg" alt="" width={40} height={40} className="size-7" />
            </span>
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0">
                <span className="block font-semibold text-white">{labels.oursName}</span>
                <span className="block text-[13px] text-[#9ff7c8]">{labels.oursNote}</span>
              </span>
              <span className="shrink-0 text-[17px] font-semibold whitespace-nowrap text-[#35f58a] md:text-xl">
                {taka(ours)}
              </span>
            </span>
            <span className="block h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-[#35f58a] to-[#2E9BF7]"
                style={{ width: width(ours) }}
              />
            </span>
            <span className="col-start-2 text-[13px] text-zinc-400">{labels.oursAfter}</span>
          </li>
        </ul>
      </div>

      {/* A team of ten, and the way out */}
      <div className="grid border-t border-white/[0.08] md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between md:p-9">
          <span className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#ef4444]/15 text-[#f87171]"
            >
              <Icon name="users" className="size-[18px]" />
            </span>
            <span>
              <span className="block text-[15px] text-zinc-300">{labels.team}</span>
              <span className="block text-[13px] text-[#9ff7c8]">{labels.teamOurs}</span>
            </span>
          </span>
          <s className="text-[28px] leading-none font-semibold whitespace-nowrap text-[#f87171] decoration-[#f87171] decoration-2 md:text-[34px]">
            {labels.teamYear}
          </s>
        </div>
        <div className="flex items-center border-t border-white/[0.08] p-5 md:border-t-0 md:border-l md:p-9">
          {cta}
        </div>
      </div>
    </div>
  );
}
