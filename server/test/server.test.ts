import { test } from 'vitest';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import type { AuthBackend } from '../src/supabase.js';
import type { StaffBackend, StaffListItem } from '../src/staff.js';

const env = {
  CLIENT_ORIGINS: 'http://localhost:5173',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'test-secret',
};
const config = loadConfig(env);
function backend(role = 'employee', status = 'active'): AuthBackend {
  return {
    verifyToken: async (token) => (token === 'valid' ? { id: 'user-1' } : null),
    loadProfile: async () => ({ role, status }),
  };
}
test('health responds with Helmet headers and no secrets', async () => {
  const response = await request(createApp(config, backend())).get('/api/health').expect(200);
  assert.deepEqual(response.body, { status: 'ok' });
  assert.equal(response.headers['x-content-type-options'], 'nosniff');
  assert.equal(response.headers['x-powered-by'], undefined);
  assert.ok(!response.text.includes('test-secret'));
});
test('CORS allows listed origin and preflight', async () => {
  const app = createApp(config, backend());
  const response = await request(app)
    .get('/api/health')
    .set('Origin', env.CLIENT_ORIGINS)
    .expect(200);
  assert.equal(response.headers['access-control-allow-origin'], env.CLIENT_ORIGINS);
  await request(app)
    .options('/api/me')
    .set('Origin', env.CLIENT_ORIGINS)
    .set('Access-Control-Request-Method', 'GET')
    .expect(204);
});
test('CORS rejects unlisted origins before route handlers', async () => {
  const response = await request(createApp(config, backend()))
    .get('/api/health')
    .set('Origin', 'https://evil.example')
    .expect(403);
  assert.equal(response.headers['access-control-allow-origin'], undefined);
});
test('missing, malformed and invalid tokens get 401', async () => {
  const app = createApp(config, backend());
  await request(app).get('/api/me').expect(401);
  for (const header of ['Basic valid', 'Bearer invalid', 'Bearer valid extra'])
    await request(app).get('/api/me').set('Authorization', header).expect(401);
});
test('employee cannot access owner route', async () => {
  await request(createApp(config, backend()))
    .get('/api/owner/check')
    .set('Authorization', 'Bearer valid')
    .expect(403);
});
test('employee is refused on every owner-only area', async () => {
  const app = createApp(config, backend('employee'));
  for (const path of [
    '/api/customers',
    '/api/reports',
    '/api/staff',
    '/api/inquiries',
    '/api/testimonials',
  ]) {
    await request(app).get(path).set('Authorization', 'Bearer valid').expect(403);
  }
});
test('employee can reach schedule, job detail and photo upload', async () => {
  const app = createApp(config, backend('employee'));
  await request(app).get('/api/schedule').set('Authorization', 'Bearer valid').expect(501);
  await request(app).get('/api/jobs/J-1001').set('Authorization', 'Bearer valid').expect(501);
  await request(app)
    .post('/api/jobs/J-1001/media')
    .set('Authorization', 'Bearer valid')
    .expect(501);
});
test('removed staff are refused on every route', async () => {
  const app = createApp(config, backend('employee', 'inactive'));
  for (const path of [
    '/api/me',
    '/api/schedule',
    '/api/jobs/J-1001',
    '/api/customers',
    '/api/owner/check',
  ]) {
    await request(app).get(path).set('Authorization', 'Bearer valid').expect(403);
  }
  await request(app)
    .post('/api/jobs/J-1001/media')
    .set('Authorization', 'Bearer valid')
    .expect(403);
});
test('owner can reach employee routes and owner-only areas', async () => {
  const app = createApp(config, backend('owner'));
  await request(app).get('/api/schedule').set('Authorization', 'Bearer valid').expect(501);
  await request(app).get('/api/jobs/J-1001').set('Authorization', 'Bearer valid').expect(501);
  await request(app)
    .post('/api/jobs/J-1001/media')
    .set('Authorization', 'Bearer valid')
    .expect(501);
  // The customer list exists (SSPMW-338); with no backend configured it is unavailable.
  await request(app).get('/api/customers').set('Authorization', 'Bearer valid').expect(503);
  for (const path of ['/api/reports', '/api/testimonials']) {
    await request(app).get(path).set('Authorization', 'Bearer valid').expect(404);
  }
});
test('owner can access owner route and staff context is attached', async () => {
  const app = createApp(config, backend('owner'));
  await request(app).get('/api/owner/check').set('Authorization', 'Bearer valid').expect(200);
  const response = await request(app)
    .get('/api/me')
    .set('Authorization', 'Bearer valid')
    .expect(200);
  assert.deepEqual(response.body, { userId: 'user-1', role: 'owner', status: 'active' });
});
test('inactive, unknown role and missing profiles are denied', async () => {
  for (const b of [
    backend('employee', 'inactive'),
    backend('admin'),
    { ...backend(), loadProfile: async () => null },
  ]) {
    await request(createApp(config, b))
      .get('/api/me')
      .set('Authorization', 'Bearer valid')
      .expect(403);
  }
});
test('backend failures return sanitized 503', async () => {
  const b = {
    ...backend(),
    loadProfile: async () => {
      throw new Error('private detail');
    },
  };
  const response = await request(createApp(config, b))
    .get('/api/me')
    .set('Authorization', 'Bearer valid')
    .expect(503);
  assert.ok(!response.text.includes('private detail'));
});
test('configuration fails clearly for missing or invalid values', () => {
  assert.throws(() => loadConfig({}), /Missing required environment variables/);
  assert.throws(() => loadConfig({ ...env, PORT: '0' }), /PORT/);
  assert.throws(() => loadConfig({ ...env, CLIENT_ORIGINS: '*' }), /CLIENT_ORIGINS/);
  assert.throws(() => loadConfig({ ...env, SUPABASE_URL: 'bad' }), /SUPABASE_URL/);
});
test('malformed JSON is sanitized and routes stay under api', async () => {
  const app = createApp(config, backend());
  await request(app).post('/api/me').set('Content-Type', 'application/json').send('{').expect(400);
  await request(app).get('/health').expect(404);
});

const staffRows: StaffListItem[] = [
  {
    id: 'user-1',
    fullName: 'Todd Peterson',
    email: 'todd@example.com',
    role: 'owner',
    lastLoginAt: '2026-11-06T18:30:00.000Z',
    status: 'active',
  },
  {
    id: 'user-2',
    fullName: 'Sam Carter',
    email: null,
    role: 'employee',
    lastLoginAt: null,
    status: 'inactive',
  },
];

function staffBackend(fail = false) {
  const calls = { count: 0 };
  const staff: StaffBackend = {
    listStaff: async () => {
      calls.count += 1;
      if (fail) throw new Error('database exploded: secret-detail');
      return staffRows;
    },
    changeRole: async (_actorId, _staffId, role) => ({ outcome: 'updated', role }),
    removeStaff: async () => ({ outcome: 'removed', revokedSessions: 0 }),
  };
  return { staff, calls };
}

test('owner gets the staff list with all five fields', async () => {
  const { staff } = staffBackend();
  const response = await request(createApp(config, backend('owner'), undefined, { staff }))
    .get('/api/staff')
    .set('Authorization', 'Bearer valid')
    .expect(200);
  assert.deepEqual(response.body, { staff: staffRows });
  assert.equal(response.headers['cache-control'], 'no-store');
});

test('employee is refused the staff list and the data is never read', async () => {
  const { staff, calls } = staffBackend();
  const response = await request(createApp(config, backend('employee'), undefined, { staff }))
    .get('/api/staff')
    .set('Authorization', 'Bearer valid')
    .expect(403);
  assert.equal(calls.count, 0);
  assert.ok(!response.text.includes('todd@example.com'));
});

test('staff list requires a valid token', async () => {
  const { staff } = staffBackend();
  await request(createApp(config, backend('owner'), undefined, { staff }))
    .get('/api/staff')
    .expect(401);
});

test('staff list failure returns 503 without leaking details', async () => {
  const { staff } = staffBackend(true);
  const response = await request(createApp(config, backend('owner'), undefined, { staff }))
    .get('/api/staff')
    .set('Authorization', 'Bearer valid')
    .expect(503);
  assert.ok(!response.text.includes('secret-detail'));
});

const OWNER_ID = '00000000-0000-4000-8000-000000000001';
const EMPLOYEE_ID = '00000000-0000-4000-8000-000000000002';

function mutableStaffHarness(
  mutationOutcome: 'updated' | 'removed' | 'last_owner' | 'self_lockout' = 'updated',
) {
  const profiles = new Map([
    [OWNER_ID, { role: 'owner', status: 'active' }],
    [EMPLOYEE_ID, { role: 'employee', status: 'active' }],
  ]);
  const calls: Array<{ operation: string; actorId: string; staffId: string; role?: string }> = [];
  const authBackend: AuthBackend = {
    verifyToken: async (token) =>
      token === 'owner-token'
        ? { id: OWNER_ID }
        : token === 'employee-token'
          ? { id: EMPLOYEE_ID }
          : null,
    loadProfile: async (userId) => profiles.get(userId) ?? null,
  };
  const staff: StaffBackend = {
    listStaff: async () => [],
    changeRole: async (actorId, staffId, role) => {
      calls.push({ operation: 'role', actorId, staffId, role });
      if (mutationOutcome !== 'updated') return { outcome: mutationOutcome };
      const profile = profiles.get(staffId);
      if (!profile) return { outcome: 'not_found' };
      profile.role = role;
      return { outcome: 'updated', role };
    },
    removeStaff: async (actorId, staffId) => {
      calls.push({ operation: 'remove', actorId, staffId });
      if (mutationOutcome !== 'removed') return { outcome: mutationOutcome };
      const profile = profiles.get(staffId);
      if (!profile) return { outcome: 'not_found' };
      profile.status = 'inactive';
      return { outcome: 'removed', revokedSessions: 2 };
    },
  };
  return { app: createApp(config, authBackend, undefined, { staff }), profiles, calls };
}

test('owner can change roles and the new role is enforced on the next request', async () => {
  const { app, calls } = mutableStaffHarness();
  await request(app)
    .patch(`/api/staff/${EMPLOYEE_ID}`)
    .set('Authorization', 'Bearer owner-token')
    .send({ role: 'owner' })
    .expect(200, { staff: { id: EMPLOYEE_ID, role: 'owner' } });

  const ownerRequest = await request(app)
    .get('/api/me')
    .set('Authorization', 'Bearer employee-token')
    .expect(200);
  assert.equal(ownerRequest.body.role, 'owner');

  await request(app)
    .patch(`/api/staff/${EMPLOYEE_ID}`)
    .set('Authorization', 'Bearer owner-token')
    .send({ role: 'employee' })
    .expect(200, { staff: { id: EMPLOYEE_ID, role: 'employee' } });
  const employeeRequest = await request(app)
    .get('/api/me')
    .set('Authorization', 'Bearer employee-token')
    .expect(200);
  assert.equal(employeeRequest.body.role, 'employee');
  assert.deepEqual(
    calls.map(({ role }) => role),
    ['owner', 'employee'],
  );
});

test('employees cannot change or remove staff accounts', async () => {
  const { app, calls } = mutableStaffHarness();
  await request(app)
    .patch(`/api/staff/${OWNER_ID}`)
    .set('Authorization', 'Bearer employee-token')
    .send({ role: 'employee' })
    .expect(403);
  await request(app)
    .delete(`/api/staff/${OWNER_ID}`)
    .set('Authorization', 'Bearer employee-token')
    .expect(403);
  assert.deepEqual(calls, []);
});

test('staff mutation endpoints validate IDs and exact role payloads', async () => {
  const { app, calls } = mutableStaffHarness();
  for (const body of [{ role: 'admin' }, { role: 'employee', status: 'inactive' }, {}]) {
    await request(app)
      .patch(`/api/staff/${EMPLOYEE_ID}`)
      .set('Authorization', 'Bearer owner-token')
      .send(body)
      .expect(400);
  }
  await request(app)
    .patch('/api/staff/not-a-uuid')
    .set('Authorization', 'Bearer owner-token')
    .send({ role: 'employee' })
    .expect(400);
  await request(app)
    .delete('/api/staff/not-a-uuid')
    .set('Authorization', 'Bearer owner-token')
    .expect(400);
  assert.deepEqual(calls, []);
});

test('removal reports revoked sessions and blocks the existing token on its next API request', async () => {
  const { app, calls } = mutableStaffHarness('removed');
  await request(app)
    .delete(`/api/staff/${EMPLOYEE_ID}`)
    .set('Authorization', 'Bearer owner-token')
    .expect(200, { removed: true, revokedSessions: 2 });
  await request(app)
    .get('/api/me')
    .set('Authorization', 'Bearer employee-token')
    .expect(403, { error: 'Active staff access required' });
  assert.deepEqual(calls, [{ operation: 'remove', actorId: OWNER_ID, staffId: EMPLOYEE_ID }]);
});

test('self-lockout and last-owner protections return conflict', async () => {
  const selfDemotion = mutableStaffHarness('self_lockout');
  await request(selfDemotion.app)
    .patch(`/api/staff/${OWNER_ID}`)
    .set('Authorization', 'Bearer owner-token')
    .send({ role: 'employee' })
    .expect(409);
  await request(selfDemotion.app)
    .delete(`/api/staff/${OWNER_ID}`)
    .set('Authorization', 'Bearer owner-token')
    .expect(409);

  const lastOwner = mutableStaffHarness('last_owner');
  await request(lastOwner.app)
    .patch(`/api/staff/${EMPLOYEE_ID}`)
    .set('Authorization', 'Bearer owner-token')
    .send({ role: 'employee' })
    .expect(409);
  await request(lastOwner.app)
    .delete(`/api/staff/${EMPLOYEE_ID}`)
    .set('Authorization', 'Bearer owner-token')
    .expect(409);
});
