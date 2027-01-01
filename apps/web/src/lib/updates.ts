import { type PublicUpdate, PublicUpdateSchema } from '@shimanto/types';
import { getApiJson } from './server-api';

/** The cache tag the API refreshes when an update is posted, edited or deleted. */
export const UPDATES_TAG = 'updates';

/** The timeline's short posts (threads), pinned first. Never throws: no API, no posts. */
export async function getUpdates(): Promise<PublicUpdate[]> {
  const data = await getApiJson('/v1/updates', { tags: [UPDATES_TAG], revalidate: 300 });
  const parsed = PublicUpdateSchema.array().safeParse(data);
  return parsed.success ? parsed.data : [];
}

const ID = /^[a-z0-9]{8,40}$/i;

/** One thread for its own page (a reply's id opens its thread). */
export async function getUpdate(id: string): Promise<PublicUpdate | undefined> {
  if (!ID.test(id)) return undefined;
  const data = await getApiJson(`/v1/updates/${id}`, { tags: [UPDATES_TAG], revalidate: 300 });
  const parsed = PublicUpdateSchema.safeParse(data);
  return parsed.success ? parsed.data : undefined;
}
