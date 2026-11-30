import { test } from 'vitest';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { createCustomerProfileBackend } from '../src/customerProfile.js';
import type { AuthBackend } from '../src/supabase.js';
import { CUSTOMER_ID, profileClient } from './support/profileClient.js';

const config = loadConfig({
  CLIENT_ORIGINS: 'http://localhost:5173',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'test-secret',
});

function auth(role = 'owner', status = 'active'): AuthBackend {
  return {
    verifyToken: async (token) => (token === 'valid' ? { id: 'owner-1' } : null),
    loadProfile: async () => ({ role, status }),
  };
}

test('owner route returns the seeded profile with server-computed statistics', async () => {
  const db = profileClient();
  const app = createApp(config, auth(), undefined, {
    customerProfile: createCustomerProfileBackend(db.client),
  });
  const response = await request(app)
    .get(`/api/customers/${CUSTOMER_ID}`)
    .set('Authorization', 'Bearer valid')
    .expect(200);
  assert.equal(response.headers['cache-control'], 'no-store');
  assert.equal(response.body.firstName, 'Margaret');
  assert.equal(response.body.stats.completedJobCount, 0);
  assert.equal(response.body.stats.lastVisitDate, null);
  assert.equal(response.body.stats.isRepeat, false);
  assert.equal(response.body.jobs.total, 1);
  assert.equal(response.body.notes.total, 3);
});

test('route normalizes UUIDs and forwards both independent history pages', async () => {
  const calls: unknown[] = [];
  const app = createApp(config, auth(), undefined, {
    customerProfile: {
      getProfile: async (id, query) => {
        calls.push([id, query]);
        return null;
      },
    },
  });
  await request(app)
    .get(`/api/customers/${CUSTOMER_ID.toUpperCase()}?jobPage=2&notesPage=2`)
    .set('Authorization', 'Bearer valid')
    .expect(404);
  assert.deepEqual(calls, [[CUSTOMER_ID, { jobPage: 2, notesPage: 2 }]]);
});

test('employees, inactive owners and unauthenticated requests cannot read customer data', async () => {
  for (const [role, status, token, expected] of [
    ['employee', 'active', 'valid', 403],
    ['owner', 'inactive', 'valid', 403],
    ['owner', 'active', 'invalid', 401],
    ['owner', 'active', '', 401],
  ] as const) {
    const db = profileClient();
    const app = createApp(config, auth(role, status), undefined, {
      customerProfile: createCustomerProfileBackend(db.client),
    });
    const pending = request(app).get(`/api/customers/${CUSTOMER_ID}`);
    if (token) pending.set('Authorization', `Bearer ${token}`);
    await pending.expect(expected);
    assert.equal(db.calls.length, 0);
  }
});

test('missing, malformed and deleted customer ids return the same not-found answer', async () => {
  const db = profileClient();
  db.rows.customers[0].deleted_at = '2026-11-27T00:00:00Z';
  const app = createApp(config, auth(), undefined, {
    customerProfile: createCustomerProfileBackend(db.client),
  });
  for (const id of ['invalid', '00000000-0000-4000-8000-000000000000', CUSTOMER_ID]) {
    const response = await request(app)
      .get(`/api/customers/${id}`)
      .set('Authorization', 'Bearer valid')
      .expect(404);
    assert.deepEqual(response.body, { error: 'Customer not found.' });
  }
});

test('invalid paging is refused before reading customer data', async () => {
  const db = profileClient();
  const app = createApp(config, auth(), undefined, {
    customerProfile: createCustomerProfileBackend(db.client),
  });
  for (const query of ['jobPage=0', 'notesPage=100001', 'jobPage=1&jobPage=2']) {
    await request(app)
      .get(`/api/customers/${CUSTOMER_ID}?${query}`)
      .set('Authorization', 'Bearer valid')
      .expect(400);
  }
  assert.equal(db.calls.length, 0);
});

test('a customer deleted during the request returns 404 without earlier contact data', async () => {
  const db = profileClient();
  let reads = 0;
  db.beforeRead((table) => {
    if (table === 'customers' && ++reads === 2)
      db.rows.customers[0].deleted_at = '2026-11-28T00:00:00Z';
  });
  const app = createApp(config, auth(), undefined, {
    customerProfile: createCustomerProfileBackend(db.client),
  });
  const response = await request(app)
    .get(`/api/customers/${CUSTOMER_ID}`)
    .set('Authorization', 'Bearer valid')
    .expect(404);
  assert.deepEqual(response.body, { error: 'Customer not found.' });
  assert.equal(reads, 2);
});

test('missing configuration and database failures return a generic service error', async () => {
  const db = profileClient();
  db.failedTables.add('customer_notes');
  for (const options of [{}, { customerProfile: createCustomerProfileBackend(db.client) }]) {
    const response = await request(createApp(config, auth(), undefined, options))
      .get(`/api/customers/${CUSTOMER_ID}`)
      .set('Authorization', 'Bearer valid')
      .expect(503);
    assert.deepEqual(response.body, { error: 'Customer profiles are temporarily unavailable.' });
    assert.doesNotMatch(JSON.stringify(response.body), /database|password|Private/);
  }
});
