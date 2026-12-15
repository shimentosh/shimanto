/* eslint-disable @next/next/no-img-element -- the tools' own small icons */
import { Icon, cn } from '@shimanto/ui';
import { clientOsBdV2 } from '@/content/clientos-bd-v2';
import { nicheShared as s } from '@/content/clientos-bd-niches';
import { MonoLabel, card } from './niche-parts';

const taka = (n: number) => `৳${new Intl.NumberFormat('en-IN').format(Math.round(n))}`;

/**
 * ClientOS against the rented portals: a bar for each tool's first year (twelve months of its
 * starting plan) with ClientOS's one price at the top in green; then
 * the plain differences, side by side. Every figure comes from the public pricing pages already
 * cited on `/clientos/bd`.
 */
export function Rivals({ ours, price }: { ours: number; price: string }) {
  const r = s.rivals;
  const rented = clientOsBdV2.maths.rented.map((tool) => {
    const monthly = Number(tool.price.replace(/\D/g, ''));
    return { ...tool, monthly, year: monthly * 12 };
  });
  const oursYear = ours;
  const max = Math.max(...rented.map((tool) => tool.year), oursYear);
  const width = (n: number) => `${Math.max(4, (n / max) * 100)}%`;

  return (
    <div className="mt-10 grid gap-3 md:mt-14 md:gap-4 lg:grid-cols-[1.15fr_1fr]">
      {/* The first year, as bars */}
      <div className={cn('p-5 md:p-7', card)}>
        <MonoLabel>{r.chart}</MonoLabel>
        <ul className="mt-5 grid gap-4">
          <li>
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex items-center gap-2.5 text-[15px] font-semibold text-white">
                <span className="grid size-7 place-items-center rounded-[8px] bg-white/[0.06] ring-1 ring-white/10">
                  <img src="/clientos/mark.svg" alt="" width={16} height={16} className="size-4" />
                </span>
                {r.ours}
              </span>
              <span className="niche-latin text-[17px] font-semibold text-[#a6e6c1] tabular-nums">
                {taka(oursYear)}
              </span>
            </div>
            <div className="mt-2 h-2.5 rounded-full bg-white/[0.05]">
              <div
                className="h-full rounded-full bg-[#74d39c] shadow-[0_0_16px_rgba(116,211,156,0.6)]"
                style={{ width: width(oursYear) }}
              />
            </div>
            <p className="mt-1.5 text-[12px] text-white/45">
              {r.oursNote.replace('{price}', price)}
            </p>
          </li>
          {rented.map((tool) => (
            <li key={tool.name}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="flex items-center gap-2.5 text-[15px] text-white/80">
                  <span
                    className="grid size-7 place-items-center overflow-hidden rounded-[8px] ring-1 ring-white/10"
                    style={{
                      background: 'logoBg' in tool ? tool.logoBg : 'rgba(255,255,255,0.06)',
                    }}
                  >
                    <img
                      src={tool.logo}
                      alt=""
                      width={18}
                      height={18}
                      className="size-[18px] object-contain"
                    />
                  </span>
                  {tool.name}
                </span>
                <span className="niche-latin text-[15px] font-medium text-white/85 tabular-nums">
                  {taka(tool.year)}
                </span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-white/[0.05]">
                <div
                  className="h-full rounded-full bg-white/25"
                  style={{ width: width(tool.year) }}
                />
              </div>
              <p className="mt-1.5 text-[12px] text-white/40">
                {taka(tool.monthly)} {r.month}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* The plain differences: each one a label over two even cells */}
      <div className={cn('flex flex-col p-5 md:p-6', card)}>
        <div className="grid grid-cols-2 gap-2 px-1 text-[13px] font-semibold">
          <span className="flex items-center gap-1.5 text-white">
            <img src="/clientos/mark.svg" alt="" width={16} height={16} className="size-4" />
            {r.ours}
          </span>
          <span className="text-white/45">{r.rented}</span>
        </div>
        <dl className="mt-4 grid flex-1 content-between gap-4">
          {r.rows.map((row) => (
            <div key={row.label}>
              <dt className="niche-latin px-1 text-[11px] font-semibold tracking-[0.12em] text-white/40 uppercase">
                {row.label}
              </dt>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <dd className="flex items-start gap-2 rounded-[14px] bg-[#74d39c]/[0.07] px-3 py-2.5 text-[14px] leading-snug font-medium text-white ring-1 ring-[#74d39c]/20">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0d]">
                    <Icon name="check" className="size-2.5" strokeWidth={3} />
                  </span>
                  {row.ours}
                </dd>
                <dd className="flex items-start gap-2 rounded-[14px] bg-white/[0.025] px-3 py-2.5 text-[14px] leading-snug text-white/45 ring-1 ring-white/[0.06]">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-white/[0.07] text-white/40">
                    <Icon name="x" className="size-2.5" strokeWidth={3} />
                  </span>
                  {row.them}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
      <p className="text-[12px] text-white/35 lg:col-span-2">{r.source}</p>
    </div>
  );
}
