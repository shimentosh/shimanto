/* eslint-disable @next/next/no-img-element -- a small brand SVG */
import { Icon, cn } from '@shimanto/ui';
import { nicheShared as s } from '@/content/clientos-bd-niches';
import { Head, card } from './niche-parts';

/**
 * "I could build this myself": yes, said plainly, then what it takes, side by side with
 * ClientOS. First the one number that matters, time to the first order, as two bars; then the
 * same four things, the hard way and the ready way.
 */
export function DiySection({ id }: { id: string }) {
  const d = s.diy;
  return (
    <>
      <Head id={id} eyebrow={d.eyebrow} title={d.title} rest={d.rest} />

      <div className={cn('mx-auto mt-10 max-w-[1000px] overflow-hidden md:mt-14', card)}>
        {/* Time to the first order: a long grey road, a short green one */}
        <div className="border-b border-white/[0.07] p-5 md:p-7">
          <p className="niche-latin text-[12px] font-semibold tracking-[0.12em] text-white/40 uppercase">
            {d.speed}
          </p>
          <div className="mt-4 grid gap-3">
            <div className="grid grid-cols-[7.5rem_1fr] items-center gap-3 md:grid-cols-[10rem_1fr]">
              <span className="text-[14px] text-white/55">{d.them}</span>
              <span className="flex items-center gap-3">
                <span className="h-3 flex-1 rounded-full bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.16)_0_14px,rgba(255,255,255,0.06)_14px_20px)]" />
                <span className="text-[14px] font-semibold whitespace-nowrap text-white/70">
                  {d.themTime}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-[7.5rem_1fr] items-center gap-3 md:grid-cols-[10rem_1fr]">
              <span className="flex items-center gap-1.5 text-[14px] font-semibold text-white">
                <img src="/clientos/mark.svg" alt="" width={14} height={14} className="size-3.5" />
                {d.us}
              </span>
              <span className="flex items-center gap-3">
                <span className="h-3 w-[16%] rounded-full bg-[#74d39c] shadow-[0_0_16px_rgba(116,211,156,0.6)]" />
                <span className="text-[14px] font-semibold text-[#a6e6c1]">{d.usTime}</span>
              </span>
            </div>
          </div>
        </div>

        {/* The same four things, the hard way and the ready way */}
        <div className="grid md:grid-cols-2">
          <div className="p-5 md:p-7">
            <p className="text-[15px] font-semibold text-white/60">{d.them}</p>
            <ul className="mt-4 grid gap-3">
              {d.rows.map((row) => (
                <li key={row.them} className="flex items-start gap-3 text-[15px] text-white/50">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#f87171]/10 text-[#f87171]">
                    <Icon name="x" className="size-3" strokeWidth={3} />
                  </span>
                  {row.them}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-white/[0.07] bg-[#74d39c]/[0.04] p-5 md:border-t-0 md:border-l md:p-7">
            <p className="flex items-center gap-1.5 text-[15px] font-semibold text-white">
              <img src="/clientos/mark.svg" alt="" width={16} height={16} className="size-4" />
              {d.us}
            </p>
            <ul className="mt-4 grid gap-3">
              {d.rows.map((row) => (
                <li key={row.us} className="flex items-start gap-3 text-[15px] text-white/85">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0d]">
                    <Icon name="check" className="size-3" strokeWidth={3} />
                  </span>
                  {row.us}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-5 text-center text-[14px] text-balance text-white/45">{d.note}</p>
    </>
  );
}
