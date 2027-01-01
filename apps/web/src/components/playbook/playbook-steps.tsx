import { type Accent, accentBg, cn } from '@shimanto/ui';
import type { PlaybookStep } from '@/content/playbooks';

/**
 * Numbered steps on a thin vertical rail: number, title, duration, body, sub-points and an
 * optional tip. An ordered list, so the sequence is announced to assistive tech.
 */
export function PlaybookSteps({ steps, tone }: { steps: PlaybookStep[]; tone: Accent }) {
  return (
    <ol className="relative">
      <span aria-hidden="true" className="bg-ink/10 absolute top-4 bottom-4 left-[15.5px] w-px" />
      {steps.map((step, i) => (
        <li key={step.title} className="relative grid grid-cols-[32px_1fr] gap-3 pb-6 last:pb-0">
          <span
            aria-hidden="true"
            className={cn(
              'text-on-world relative z-10 grid size-8 place-items-center rounded-full text-[13px] font-bold',
              accentBg[tone],
            )}
          >
            {i + 1}
          </span>
          <div className="pt-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h3 className="text-[15px] leading-snug font-bold">
                <span className="sr-only">Step {i + 1}: </span>
                {step.title}
              </h3>
              {step.duration && <span className="text-ink-soft text-[13px]">{step.duration}</span>}
            </div>
            <p className="mt-1 text-[15px] leading-[1.5]">{step.body}</p>
            {step.items && step.items.length > 0 && (
              <ul className="text-ink-soft mt-2 list-disc space-y-1 pl-5 text-[15px] leading-[1.45]">
                {step.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {step.tip && (
              <p className="bg-ink/[0.04] mt-3 rounded-2xl px-3.5 py-2.5 text-[14px] leading-[1.45]">
                <span className="font-medium">Tip: </span>
                <span className="text-ink-soft">{step.tip}</span>
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
