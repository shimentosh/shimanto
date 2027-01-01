import { FeedChips, FeedPicture, FeedRow, LogoTile } from '@/components/feed/feed';
import { shortDate } from '@/components/timeline/meta';
import { type Tool, priceLabel } from '@/content/tools';

/** One tool in a list, laid out like a post: logo, name, kind, date, what it does, a screenshot. */
export function ToolRow({ tool, headingLevel }: { tool: Tool; headingLevel?: 'h2' | 'h3' }) {
  const shot = tool.screenshots[0];
  const price = priceLabel(tool);
  return (
    <FeedRow
      href={`/tools/${tool.slug}`}
      headingLevel={headingLevel}
      lead={<LogoTile src={tool.logo.src} />}
      title={tool.name}
      meta={[tool.kind, tool.os, tool.publishedAt && shortDate(tool.publishedAt)]
        .filter(Boolean)
        .join(' · ')}
      aside={
        <span className={price === 'Free' ? 'text-build text-[13px] font-bold' : 'text-[13px]'}>
          {price}
        </span>
      }
      text={tool.tagline}
    >
      {shot && <FeedPicture src={shot.src} alt={shot.alt} />}
      {tool.tags.length > 0 && <FeedChips items={tool.tags.slice(0, 4)} />}
    </FeedRow>
  );
}
