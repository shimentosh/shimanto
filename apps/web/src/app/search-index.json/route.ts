import { buildSearchIndex } from '@/lib/search-index';

export const dynamic = 'force-static';
/** Store products come from the API, which the Docker build can't reach: rebuilt hourly. */
export const revalidate = 3600;

/** The site search index as static JSON, fetched by the ⌘K palette on first open. */
export async function GET() {
  return Response.json(await buildSearchIndex());
}
