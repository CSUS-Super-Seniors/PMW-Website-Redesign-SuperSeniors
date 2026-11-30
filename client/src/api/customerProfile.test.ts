import { afterEach, test } from 'vitest';
import assert from 'node:assert/strict';
import type { CustomerProfile } from '@pmw/validation';
import { fetchCustomerProfile } from './customerProfile';

const originalFetch = globalThis.fetch;
const id = '5eed0001-0000-4000-8000-000000000001';
const query = { jobPage: 1, notesPage: 1 };

function emptyProfile(): CustomerProfile {
  return {
    id,
    firstName: 'Margaret',
    lastName: 'Lewis',
    email: null,
    phone: null,
    address: null,
    city: null,
    preferredContact: null,
    textOk: false,
    updatedAt: '2026-11-27T00:00:00Z',
    nextFollowUpDate: null,
    stats: { completedJobCount: 0, repeatVisits: 0, isRepeat: false, lastVisitDate: null },
    jobs: { items: [], total: 0, page: 1, pageSize: 3 },
    notes: { items: [], total: 0, page: 1, pageSize: 5 },
  };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('profile request sends the bearer token, both page numbers and no-store', async () => {
  globalThis.fetch = async (url, init) => {
    assert.equal(url, `/api/customers/${id}?jobPage=1&notesPage=1`);
    assert.deepEqual(init?.headers, { Authorization: 'Bearer owner-token' });
    assert.equal(init?.cache, 'no-store');
    return Response.json(emptyProfile());
  };
  assert.deepEqual(await fetchCustomerProfile('owner-token', id, query), {
    status: 'ok',
    profile: emptyProfile(),
  });
});

test('access and service errors are classified without exposing the response body', async () => {
  for (const [code, status] of [
    [401, 'unauthenticated'],
    [403, 'no-access'],
    [404, 'not-found'],
    [503, 'error'],
  ] as const) {
    globalThis.fetch = async () => Response.json({ error: 'Private cause' }, { status: code });
    assert.deepEqual(await fetchCustomerProfile('token', id, query), { status });
  }
});

test('uppercase UUID identity accepts lowercase returned UUID but rejects a different UUID', async () => {
  globalThis.fetch = async () => Response.json(emptyProfile());
  assert.equal((await fetchCustomerProfile('token', id.toUpperCase(), query)).status, 'ok');
  assert.equal(
    (await fetchCustomerProfile('token', '5eed0001-0000-4000-8000-000000000007', query)).status,
    'error',
  );
});

test('malformed, inconsistent and wrong-customer profiles fail validation', async () => {
  for (const corrupt of [
    (profile: CustomerProfile) => {
      profile.id = 'someone-else';
    },
    (profile: CustomerProfile) => {
      profile.stats.isRepeat = true;
    },
    (profile: CustomerProfile) => {
      profile.stats.repeatVisits = -1;
    },
    (profile: CustomerProfile) => {
      profile.jobs.items = [{ id: 'incomplete' } as never];
    },
    (profile: CustomerProfile) => {
      profile.jobs.page = 0;
    },
    (profile: CustomerProfile) => {
      profile.notes.items = [{ id: 'incomplete' } as never];
    },
  ]) {
    const profile = emptyProfile();
    corrupt(profile);
    globalThis.fetch = async () => Response.json(profile);
    assert.deepEqual(await fetchCustomerProfile('token', id, query), { status: 'error' });
  }
});

test('network failures and invalid JSON return an error state', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('offline');
  };
  assert.deepEqual(await fetchCustomerProfile('token', id, query), { status: 'error' });
  globalThis.fetch = async () => new Response('not json');
  assert.deepEqual(await fetchCustomerProfile('token', id, query), { status: 'error' });
});
