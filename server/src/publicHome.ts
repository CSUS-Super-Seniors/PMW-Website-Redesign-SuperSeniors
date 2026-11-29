import type { SupabaseClient } from '@supabase/supabase-js';
import { HOME_RECENT_WORK_LIMIT, recentGallerySchema, type RecentGallery } from '@pmw/validation';
import { createServiceAreaBackend } from './serviceArea.js';

export interface PublicHomeBackend {
  listServiceCities(): Promise<string[]>;
  recentWork(): Promise<RecentGallery['items']>;
}

const PUBLIC_PHOTO_PATH =
  /^media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|avif)$/;

/** Uses only public-copy metadata. Jobs, customers and private paths are never read. */
export function createPublicHomeBackend(
  client: Pick<SupabaseClient, 'from' | 'rpc' | 'storage'>,
): PublicHomeBackend {
  const serviceArea = createServiceAreaBackend(client);
  function publicUrl(path: unknown): string | null {
    if (path === null) return null;
    if (typeof path !== 'string' || !PUBLIC_PHOTO_PATH.test(path)) {
      throw new Error('Invalid public gallery path.');
    }
    return client.storage.from('gallery').getPublicUrl(path).data.publicUrl;
  }

  return {
    async listServiceCities() {
      return (await serviceArea.listActiveCities()).map(({ name }) => name);
    },
    async recentWork() {
      const { data, error } = await client.rpc('recent_gallery_work', {
        p_limit: HOME_RECENT_WORK_LIMIT,
      });
      if (error || !Array.isArray(data)) throw new Error('Recent work could not be loaded.');
      // The RPC returns one row per job, already ordered and limited. Project fields
      // explicitly so even unexpected database fields cannot reach a public response.
      return recentGallerySchema.parse({
        items: data.map((row) => ({
          id: row.id,
          beforeUrl: publicUrl(row.before_path),
          afterUrl: publicUrl(row.after_path),
          caption: row.caption ?? null,
        })),
      }).items;
    },
  };
}
