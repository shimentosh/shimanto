import type { SetupGuide } from '@shimanto/types';
import { ActionButton } from '@shimanto/ui';
import { Panel } from './panel';

/** Every owned product's setup guide, each page once. */
export function ownedGuides(
  products: Array<{ name: string; setupGuideUrl?: string | null }>,
): SetupGuide[] {
  const seen = new Set<string>();
  const guides: SetupGuide[] = [];
  for (const p of products) {
    if (!p.setupGuideUrl || seen.has(p.setupGuideUrl)) continue;
    seen.add(p.setupGuideUrl);
    guides.push({ product: p.name, url: p.setupGuideUrl });
  }
  return guides;
}

/** One button per guide, opening in a new tab. */
export function GuideLinks({ guides }: { guides: SetupGuide[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {guides.map((g) => (
        <ActionButton
          key={g.url}
          size="sm"
          icon="rocket"
          href={g.url}
          external
          rel="noopener noreferrer"
        >
          {guides.length === 1 ? 'Open the setup guide' : `${g.product}: setup guide`}
        </ActionButton>
      ))}
    </div>
  );
}

/**
 * "Set it up": the step-by-step guide of each product the customer owns, from the download to a
 * first result. Renders nothing when no product has one.
 */
export function GuidePanel({ guides, className }: { guides: SetupGuide[]; className?: string }) {
  if (!guides.length) return null;
  return (
    <Panel
      icon="rocket"
      title="Set it up, step by step"
      description="A short guide with pictures: unzip, open it in your AI, paste one prompt. No coding needed."
      className={className}
    >
      <GuideLinks guides={guides} />
    </Panel>
  );
}
