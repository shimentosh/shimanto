import { cn } from '@shimanto/ui';

/** The hero's backdrop still glows and a faint dot grid. */
export function HeroGlow({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute -z-10', className)}>
      <div className="absolute inset-0 bg-[radial-gradient(45%_38%_at_50%_70%,rgba(53,245,138,0.16),transparent_70%),radial-gradient(38%_32%_at_85%_18%,rgba(46,155,247,0.16),transparent_70%),radial-gradient(34%_30%_at_12%_25%,rgba(139,92,246,0.13),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [mask-image:radial-gradient(60%_50%_at_50%_40%,black,transparent)] [background-size:22px_22px]" />
    </div>
  );
}
