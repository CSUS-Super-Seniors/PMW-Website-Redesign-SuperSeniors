import { RECENT_GALLERY_PATH, recentGallerySchema } from '@pmw/validation';

async function readPublicContent(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(path, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Public content could not be loaded.');
  return response.json();
}

export async function fetchRecentGallery(signal: AbortSignal) {
  return recentGallerySchema.parse(await readPublicContent(RECENT_GALLERY_PATH, signal));
}
