import { type Accent, Icon, type IconName, accentBg, cn } from '@shimanto/ui';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { FeedHeading, IconTile } from '@/components/feed/feed';
import type { Tool, ToolboxGroup, ToolboxItem } from '@/content/tools';

/*
 * The parts of a tool's page in the feed layout: everything stacks in the 640px column as rows,
 * like posts, instead of the wide grids and showcases of the landing pages.
 */

/** A row that doesn't link anywhere: an icon, a bold line, the text and anything under it. */
export function InfoRow({
  icon,
  tone,
  title,
  meta,
  headingLevel: H = 'h3',
  children,
}: {
  icon: IconName;
  tone: Accent;
  title: ReactNode;
  meta?: ReactNode;
  headingLevel?: 'h3' | 'h4';
  children?: ReactNode;
}) {
  return (
    <div className="border-ink/10 flex gap-3 border-b px-4 py-3">
      <IconTile icon={icon} tone={tone} />
      <div className="min-w-0 flex-1">
        <H className="text-[15px] leading-snug font-bold">{title}</H>
        {meta && <p className="text-ink-soft text-[14px]">{meta}</p>}
        {children}
      </div>
    </div>
  );
}

/** A small checklist, for a row's specifics. */
export function Checklist({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('space-y-1 text-[15px] leading-[1.45]', className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <Icon name="check" className="text-ink-soft mt-[3px] size-4 shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** What a simple tool does, one row per thing. */
export function CapabilityRows({ tool }: { tool: Tool }) {
  return (
    <section aria-labelledby="does-title">
      <FeedHeading id="does-title">What it does</FeedHeading>
      {tool.capabilities.map((item) => (
        <InfoRow key={item.title} icon={item.icon} tone={tool.tone} title={item.title}>
          <p className="text-ink-soft mt-0.5 text-[15px] leading-[1.45]">{item.body}</p>
        </InfoRow>
      ))}
    </section>
  );
}

function ToolboxRow({ item, tone }: { item: ToolboxItem; tone: Accent }) {
  return (
    <InfoRow icon={item.icon} tone={tone} title={item.name} headingLevel="h4">
      <p className="mt-0.5 text-[15px] leading-[1.45]">{item.body}</p>
      {item.points && <Checklist items={item.points} className="text-ink-soft mt-2" />}
      {item.shot && (
        <div className="border-ink/10 bg-ink/5 mt-3 overflow-hidden rounded-2xl border">
          <Image
            src={item.shot.src}
            alt={item.shot.alt}
            width={item.shot.width}
            height={item.shot.height}
            sizes="(min-width: 640px) 560px, 100vw"
            className="h-auto w-full"
          />
        </div>
      )}
    </InfoRow>
  );
}

/** Every tool inside an app, grouped, with a row of jump links to the groups. */
export function ToolboxFeed({ tool, groups }: { tool: Tool; groups: ToolboxGroup[] }) {
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <section aria-labelledby="toolbox-title">
      <FeedHeading id="toolbox-title">What’s inside: {total} tools</FeedHeading>
      <div className="border-ink/10 border-b px-4 py-3">
        <p className="text-ink-soft text-[15px]">
          Everything {tool.name} does, grouped the way it is in the app.
        </p>
        <nav aria-label="Tool groups" className="mt-2.5">
          <ul className="flex flex-wrap gap-1.5">
            {groups.map((group) => (
              <li key={group.id}>
                <a
                  href={`#toolbox-${group.id}`}
                  className="border-ink/15 hover:bg-ink/5 rounded-pill inline-flex items-center gap-1.5 border py-0.5 pr-2.5 pl-1 text-[13px] font-medium transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'text-on-world grid size-5 place-items-center rounded-full',
                      accentBg[group.tone],
                    )}
                  >
                    <Icon name={group.icon} className="size-3" />
                  </span>
                  {group.title}
                  <span className="text-ink-soft">{group.items.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {groups.map((group) => (
        <section
          key={group.id}
          id={`toolbox-${group.id}`}
          aria-labelledby={`toolbox-${group.id}-title`}
          className="scroll-mt-32 lg:scroll-mt-16"
        >
          <div className="border-ink/10 bg-ink/[0.02] border-b px-4 pt-4 pb-3">
            <div className="flex items-baseline gap-2">
              <h3
                id={`toolbox-${group.id}-title`}
                className="text-[17px] leading-snug font-extrabold"
              >
                {group.title}
              </h3>
              <span className="text-ink-soft text-[13px]">
                {group.items.length} {group.items.length === 1 ? 'tool' : 'tools'}
              </span>
            </div>
            <p className="text-ink-soft mt-0.5 text-[14px] leading-snug">{group.blurb}</p>
          </div>
          {group.items.map((item) => (
            <ToolboxRow key={item.name} item={item} tone={group.tone} />
          ))}
        </section>
      ))}
    </section>
  );
}

/** The AI models an app runs on the user's own machine, one row each. */
export function EnginesFeed({
  engines,
  tone,
}: {
  engines: NonNullable<Tool['engines']>;
  tone: Accent;
}) {
  return (
    <section aria-labelledby="engines-title">
      <FeedHeading id="engines-title">The AI runs on your hardware</FeedHeading>
      <p className="text-ink-soft border-ink/10 border-b px-4 py-3 text-[15px] leading-[1.5]">
        Models download once from their official sources, then work offline. No API keys, no
        credits, no uploads.
      </p>
      {engines.map((engine) => (
        <InfoRow
          key={engine.name}
          icon={engine.icon}
          tone={tone}
          title={engine.name}
          meta={`${engine.job} · ${engine.size}`}
        >
          <p className="mt-0.5 text-[15px] leading-[1.45]">{engine.note}</p>
        </InfoRow>
      ))}
    </section>
  );
}
