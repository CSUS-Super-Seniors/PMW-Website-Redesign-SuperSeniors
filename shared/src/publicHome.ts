import { z } from 'zod';

export const RECENT_GALLERY_PATH = '/api/public/gallery/recent';
export const HOME_RECENT_WORK_LIMIT = 3;

const publicImageUrl = z.url({ protocol: /^https?$/ });

export const recentGallerySchema = z.object({
  items: z
    .array(
      z.object({
        id: z.guid(),
        beforeUrl: publicImageUrl.nullable(),
        afterUrl: publicImageUrl.nullable(),
        caption: z.string().trim().min(1).max(200).nullable().default(null),
      }),
    )
    .max(HOME_RECENT_WORK_LIMIT),
});

export type RecentGallery = z.infer<typeof recentGallerySchema>;
export type RecentGalleryItem = RecentGallery['items'][number];
