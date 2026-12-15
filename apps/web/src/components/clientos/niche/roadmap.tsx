import { Icon, type IconName, cn } from '@shimanto/ui';
import { nicheShared as s } from '@/content/clientos-bd-niches';
import { Head, card } from './niche-parts';

/** A phone, with the platform's mark drawn inside: the apps on the way. */
function PhoneGlyph({ os }: { os: 'ios' | 'android' }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="3" stroke="currentColor" strokeWidth="1.7" />
      {os === 'ios' ? (
        <circle cx="12" cy="18.2" r="1" fill="currentColor" />
      ) : (
        <path d="M10 18.3h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      )}
    </svg>
  );
}

function StageIcon({ name }: { name: string }) {
  if (name === 'ios' || name === 'android') return <PhoneGlyph os={name} />;
  return <Icon name={name as IconName} className="size-[18px]" />;
}

/**
 * What is live and what is on the way, as one road: a solid green stretch for what ships today,
 * a dashed one for what comes next. No dates, because none are set.
 */
export function Roadmap({ id }: { id: string }) {
  const r = s.roadmap;
  return (
    <>
      <Head id={id} eyebrow={r.eyebrow} title={r.title} rest={r.rest} />
      <ol className="mx-auto mt-10 grid max-w-[1100px] gap-4 md:mt-14 md:grid-cols-3 md:gap-0">
        {r.stages.map((stage, i) => (
          <li key={stage.label} className="relative md:px-2">
            {/* The road: solid where it is live, dashed ahead */}
            <div aria-hidden="true" className="relative mb-5 hidden h-6 items-center md:flex">
              <span
                className={cn(
                  'absolute inset-x-0 h-[3px] rounded-full',
                  stage.live
                    ? 'bg-[#74d39c] shadow-[0_0_14px_rgba(116,211,156,0.7)]'
                    : 'bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.22)_0_10px,transparent_10px_18px)]',
                  i === 0 && 'left-3',
                )}
              />
              <span
                className={cn(
                  'relative z-[1] ml-1 grid size-6 place-items-center rounded-full ring-4 ring-[#09090b]',
                  stage.live ? 'bg-[#74d39c] text-[#0b0b0d]' : 'bg-[#1b1b1f] ring-white/10',
                )}
              >
                {stage.live ? (
                  <Icon name="check" className="size-3.5" strokeWidth={3} />
                ) : (
                  <span className="size-2 rounded-full bg-white/40" />
                )}
              </span>
            </div>

            <p
              className={cn(
                'niche-latin inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] uppercase',
                stage.live
                  ? 'bg-[#74d39c]/12 text-[#a6e6c1] ring-1 ring-[#74d39c]/30'
                  : 'bg-white/[0.05] text-white/55 ring-1 ring-white/10',
              )}
            >
              {stage.live && (
                <span className="relative flex size-1.5">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#74d39c] motion-reduce:hidden" />
                  <span className="relative size-1.5 rounded-full bg-[#74d39c]" />
                </span>
              )}
              {stage.label}
            </p>
            <ul className="mt-3 grid gap-2.5">
              {stage.items.map((item) => (
                <li
                  key={item.title}
                  className={cn(
                    'flex items-start gap-3 p-4',
                    card,
                    !stage.live && '[border-style:dashed] bg-[#0e0e10]',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-10 shrink-0 place-items-center rounded-[12px] ring-1',
                      stage.live
                        ? 'bg-[#74d39c]/10 text-[#74d39c] ring-[#74d39c]/20'
                        : 'bg-white/[0.04] text-white/70 ring-white/10',
                    )}
                  >
                    <StageIcon name={item.icon} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-white">{item.title}</span>
                    <span className="block text-[13.5px] text-white/55">{item.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-center text-[14px] text-white/45">{r.note}</p>
    </>
  );
}
