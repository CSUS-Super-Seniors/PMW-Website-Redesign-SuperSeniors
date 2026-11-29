import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { RECENT_GALLERY_PATH, HOME_RECENT_WORK_LIMIT, type RecentGallery } from '@pmw/validation';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { createPublicHomeBackend, type PublicHomeBackend } from '../src/publicHome.js';

const config = loadConfig({
  CLIENT_ORIGINS: 'http://localhost:5173',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'test-secret',
});
const auth = {
  verifyToken: vi.fn(() => Promise.reject(new Error('Public reads must not authenticate'))),
  loadProfile: vi.fn(() => Promise.reject(new Error('Public reads must not load profiles'))),
};
const id = '00000000-0000-0000-0000-0000000000f1';
const path = `media/${id}.jpg`;
const imageUrl = `https://example.supabase.co/storage/v1/object/public/gallery/${path}`;

function publicApp(publicHome?: PublicHomeBackend) {
  return createApp(config, auth, undefined, { publicHome });
}

describe('public Home reads', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('projects only public URLs and media IDs, and reads again after removal', async () => {
    let rows: object[] = [
      {
        id,
        before_path: path,
        after_path: null,
        caption: 'Oak dining table, refinished',
        job_id: 'private-job-id',
        job_number: 'J-1001',
        customer_name: 'Private Customer',
        storage_path: 'private/123-Main-St.jpg',
      },
    ];
    const rpc = vi.fn(async () => ({ data: rows, error: null }));
    const bucket = vi.fn(() => ({ getPublicUrl: () => ({ data: { publicUrl: imageUrl } }) }));
    const backend = createPublicHomeBackend({ rpc, storage: { from: bucket } } as never);
    const app = publicApp(backend);
    const first = await request(app).get(RECENT_GALLERY_PATH).expect(200);
    expect(first.body).toEqual({
      items: [{ id, beforeUrl: imageUrl, afterUrl: null, caption: 'Oak dining table, refinished' }],
    });
    expect(first.headers['cache-control']).toBe('no-store');
    expect(rpc).toHaveBeenCalledWith('recent_gallery_work', { p_limit: HOME_RECENT_WORK_LIMIT });
    expect(bucket).toHaveBeenCalledWith('gallery');
    expect(first.text).not.toMatch(/Private Customer|J-1001|123-Main-St|private-job-id/);
    rows = [];
    expect((await request(app).get(RECENT_GALLERY_PATH)).body).toEqual({ items: [] });
    expect(auth.verifyToken).not.toHaveBeenCalled();
  });

  it.each(['jobs/customer-name/photo.jpg', '../private.jpg', 'https://private.example/photo.jpg'])(
    'refuses a gallery path that could reveal private file information: %s',
    async (before_path) => {
      const backend = createPublicHomeBackend({
        rpc: async () => ({ data: [{ id, before_path, after_path: null }], error: null }),
      } as never);
      const response = await request(publicApp(backend)).get(RECENT_GALLERY_PATH).expect(503);
      expect(response.text).not.toContain(before_path);
    },
  );

  it('strips unexpected backend fields at the HTTP boundary', async () => {
    const response = await request(
      publicApp({
        recentWork: async () =>
          [
            { id, beforeUrl: imageUrl, afterUrl: null, caption: null, customer: 'Hidden' },
          ] as RecentGallery['items'],
      }),
    )
      .get(RECENT_GALLERY_PATH)
      .expect(200);
    expect(response.body).toEqual({
      items: [{ id, beforeUrl: imageUrl, afterUrl: null, caption: null }],
    });
  });

  it('limits gallery reads without querying the backend after the limit', async () => {
    const recentWork = vi.fn(async () => []);
    const listActiveCities = vi.fn(async () => [{ name: 'Carmichael' }]);
    const app = createApp(config, auth, undefined, {
      publicHome: { recentWork },
      serviceArea: { listActiveCities, isInServiceArea: async () => true },
    });
    for (let i = 0; i < 60; i++) await request(app).get(RECENT_GALLERY_PATH).expect(200);
    const blocked = await request(app).get(RECENT_GALLERY_PATH).expect(429);
    expect(blocked.headers['cache-control']).toBe('no-store');
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
    expect(recentWork).toHaveBeenCalledTimes(60);
    await request(app).get('/api/service-cities').expect(200);
    expect(listActiveCities).toHaveBeenCalledOnce();
  });

  it('distinguishes an unavailable gallery backend from empty content', async () => {
    await request(publicApp()).get(RECENT_GALLERY_PATH).expect(503);
    const backend: PublicHomeBackend = {
      recentWork: async () => {
        throw new Error('secret database details');
      },
    };
    const response = await request(publicApp(backend)).get(RECENT_GALLERY_PATH).expect(503);
    expect(response.text).not.toContain('secret');
    expect(response.headers['cache-control']).toBe('no-store');
    expect(console.error).toHaveBeenLastCalledWith('Recent gallery work could not be loaded');
  });

  it('handles database failures without exposing their details', async () => {
    const backend = createPublicHomeBackend({
      rpc: async () => ({
        data: [{ id, before_path: path, after_path: null }],
        error: 'secret',
      }),
    } as never);
    const response = await request(publicApp(backend)).get(RECENT_GALLERY_PATH).expect(503);
    expect(response.text).not.toContain('secret');
    expect(console.error).toHaveBeenCalledExactlyOnceWith(
      'Recent gallery work could not be loaded',
    );
  });

  it.each(['\t', '\n', '\u00a0', ' \t\r\n\u00a0 '])(
    'uses a fallback for a whitespace-only caption without losing other items: %j',
    async (caption) => {
      const otherId = '00000000-0000-0000-0000-0000000000f2';
      const backend = createPublicHomeBackend({
        rpc: async () => ({
          data: [
            { id, before_path: path, after_path: null, caption },
            { id: otherId, before_path: null, after_path: path, caption: 'Oak table' },
          ],
          error: null,
        }),
        storage: { from: () => ({ getPublicUrl: () => ({ data: { publicUrl: imageUrl } }) }) },
      } as never);
      const response = await request(publicApp(backend)).get(RECENT_GALLERY_PATH).expect(200);
      expect(response.body.items).toEqual([
        { id, beforeUrl: imageUrl, afterUrl: null, caption: null },
        { id: otherId, beforeUrl: null, afterUrl: imageUrl, caption: 'Oak table' },
      ]);
    },
  );

  it('rejects malformed media identifiers', async () => {
    await request(
      publicApp({
        recentWork: async () => [
          { id: 'not-a-guid', beforeUrl: imageUrl, afterUrl: null, caption: null },
        ],
      }),
    )
      .get(RECENT_GALLERY_PATH)
      .expect(503);
  });
});
