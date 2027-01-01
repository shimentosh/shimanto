import { FeedChips, FeedRow, IconTile } from '@/components/feed/feed';
import { shortDate } from '@/components/timeline/meta';
import type { Playbook } from '@/content/playbooks';
import { playbookWorld } from '@/lib/playbooks';

/** One playbook in a list, laid out like a post: kind, level, time, title, the outcome. */
export function PlaybookRow({ playbook }: { playbook: Playbook }) {
  const templates = playbook.templates.length;
  return (
    <FeedRow
      href={`/playbooks/${playbook.slug}`}
      headingLevel="h2"
      lead={<IconTile icon="book" tone={playbookWorld(playbook)} />}
      title={playbook.title}
      meta={[
        playbook.category,
        playbook.level,
        playbook.time,
        shortDate(playbook.publishedAt),
      ].join(' · ')}
      text={playbook.summary}
    >
      <FeedChips
        items={[
          `${playbook.steps.length} steps`,
          ...(templates > 0 ? [`${templates} template${templates === 1 ? '' : 's'}`] : []),
          ...(playbook.tags ?? []).slice(0, 3),
        ]}
      />
    </FeedRow>
  );
}
