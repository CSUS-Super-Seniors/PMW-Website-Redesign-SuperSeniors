import { test, vi } from 'vitest';
import assert from 'node:assert/strict';
import {
  createCustomerProfileBackend,
  logCustomerProfileFailure,
  parseCustomerProfileQuery,
} from '../src/customerProfile.js';
import { CUSTOMER_ID, OTHER_CUSTOMER_ID, profileClient } from './support/profileClient.js';

const firstPage = { jobPage: 1, notesPage: 1 };

test('uppercase UUIDs identify the same customer', async () => {
  const db = profileClient();
  const profile = await createCustomerProfileBackend(db.client).getProfile(
    CUSTOMER_ID.toUpperCase(),
    firstPage,
  );
  assert.equal(profile?.id, CUSTOMER_ID);
});

test('rows and exact counts share a request; unsatisfiable and empty pages clamp', async () => {
  const db = profileClient();
  db.rangeErrors();
  const backend = createCustomerProfileBackend(db.client);
  const profile = await backend.getProfile(CUSTOMER_ID, { jobPage: 99, notesPage: 99 });
  assert.equal(profile?.jobs.page, 1);
  assert.equal(profile?.jobs.items.length, 1);
  assert.equal(profile?.notes.total, 3);
  const history = db.calls.filter(
    (call) =>
      call.method === 'select' &&
      ['jobs', 'customer_notes'].includes(call.table) &&
      call.args[0] !== 'completed_date',
  );
  assert.ok(history.length > 0);
  for (const call of history) assert.deepEqual(call.args[1], { count: 'exact' });
  const empty = await backend.getProfile(OTHER_CUSTOMER_ID, { jobPage: 99, notesPage: 99 });
  assert.equal(empty?.jobs.page, 1);
  assert.deepEqual(empty?.jobs.items, []);
});

test('deletion after lookup and dependent reads is caught by the final visibility recheck', async () => {
  const db = profileClient();
  let customerReads = 0;
  db.beforeRead((table) => {
    if (table === 'customers' && ++customerReads === 2)
      db.rows.customers[0].deleted_at = '2026-11-28T00:00:00Z';
  });
  assert.equal(
    await createCustomerProfileBackend(db.client).getProfile(CUSTOMER_ID, firstPage),
    null,
  );
  assert.equal(customerReads, 2);
});

test('failure logs contain only a fixed stage and sanitized code, never raw errors', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    for (const code of ['42501', 'PGRST301', 'PRIVATE customer secret\n42501']) {
      const db = profileClient();
      db.failedTables.add('customers');
      db.failureCode(code);
      try {
        await createCustomerProfileBackend(db.client).getProfile(CUSTOMER_ID, firstPage);
      } catch (error) {
        logCustomerProfileFailure(error);
      }
    }
    logCustomerProfileFailure(new Error('PRIVATE raw credentials'));
    assert.deepEqual(log.mock.calls, [
      ['Customer profile read failed', { stage: 'customer', code: '42501' }],
      ['Customer profile read failed', { stage: 'customer', code: 'PGRST301' }],
      ['Customer profile read failed', { stage: 'customer', code: 'UNKNOWN' }],
      ['Customer profile read failed', { stage: 'request', code: 'UNKNOWN' }],
    ]);
  } finally {
    log.mockRestore();
  }
});

test('profile paging defaults and validation', () => {
  assert.deepEqual(parseCustomerProfileQuery({}), firstPage);
  assert.deepEqual(parseCustomerProfileQuery({ jobPage: '2', notesPage: '3' }), {
    jobPage: 2,
    notesPage: 3,
  });
  for (const value of ['0', '-1', '1.5', '100001', '1e2', ['1'], {}]) {
    assert.equal(parseCustomerProfileQuery({ jobPage: value }), null);
    assert.equal(parseCustomerProfileQuery({ notesPage: value }), null);
  }
});

test('seeded Margaret has zero completed visits despite the sample note describing three', async () => {
  const db = profileClient();
  const profile = await createCustomerProfileBackend(db.client).getProfile(CUSTOMER_ID, firstPage);
  assert.ok(profile);
  assert.equal(profile.firstName, 'Margaret');
  assert.equal(profile.textOk, true);
  assert.equal(profile.address, '4821 Fair Oaks Blvd');
  assert.deepEqual(profile.stats, {
    completedJobCount: 0,
    repeatVisits: 0,
    isRepeat: false,
    lastVisitDate: null,
  });
  assert.equal(profile.jobs.total, 1);
  assert.equal(profile.jobs.items[0].status, 'in_progress');
  assert.equal(profile.notes.total, 3);
  assert.match(profile.notes.items[0].body, /three completed jobs/);
});

test('last visit ignores later dates on scheduled, in-progress and cancelled jobs', async () => {
  const db = profileClient();
  const base = db.rows.jobs[0];
  for (const [index, status, completedDate] of [
    [2, 'completed', '2026-09-01'],
    [3, 'completed', '2026-09-24'],
    [4, 'completed', null],
    [5, 'scheduled', '2026-12-01'],
    [6, 'in_progress', '2026-12-02'],
    [7, 'cancelled', '2026-12-03'],
  ]) {
    db.rows.jobs.push({ ...base, id: `job-${index}`, status, completed_date: completedDate });
  }
  // Another customer's completed job never affects Margaret's statistics.
  db.rows.jobs.push({
    ...base,
    id: 'other-job',
    customer_id: OTHER_CUSTOMER_ID,
    status: 'completed',
    completed_date: '2026-12-31',
  });
  const backend = createCustomerProfileBackend(db.client);
  const historyStatuses = new Set<string>();
  for (const jobPage of [1, 2, 3]) {
    const profile = await backend.getProfile(CUSTOMER_ID, { ...firstPage, jobPage });
    assert.ok(profile);
    assert.deepEqual(profile.stats, {
      completedJobCount: 3,
      repeatVisits: 2,
      isRepeat: true,
      lastVisitDate: '2026-09-24',
    });
    assert.equal(profile.jobs.total, 7);
    assert.ok(profile.jobs.items.length <= 3);
    profile.jobs.items.forEach((job) => historyStatuses.add(job.status));
  }
  assert.deepEqual([...historyStatuses].sort(), [
    'cancelled',
    'completed',
    'in_progress',
    'scheduled',
  ]);
});

test('completed jobs with no recorded dates still count as visits', async () => {
  const db = profileClient();
  db.rows.jobs[0].status = 'completed';
  const profile = await createCustomerProfileBackend(db.client).getProfile(CUSTOMER_ID, firstPage);
  assert.ok(profile);
  assert.deepEqual(profile.stats, {
    completedJobCount: 1,
    repeatVisits: 0,
    isRepeat: false,
    lastVisitDate: null,
  });
});

test('counts and repeat status come from K8, not from a page of jobs', async () => {
  const db = profileClient();
  db.overrideRepeat({ customer_id: CUSTOMER_ID, completed_job_count: 8, is_repeat: true });
  const profile = await createCustomerProfileBackend(db.client).getProfile(CUSTOMER_ID, firstPage);
  assert.equal(profile?.stats.completedJobCount, 8);
  assert.equal(profile?.stats.isRepeat, true);
});

test('all jobs and notes are reachable through stable pages beyond the REST row limit', async () => {
  const db = profileClient();
  const base = db.rows.jobs[0];
  db.rows.jobs = Array.from({ length: 1003 }, (_, i) => ({
    ...base,
    id: `job-${String(i).padStart(4, '0')}`,
  }));
  db.rows.customer_notes = Array.from({ length: 12 }, (_, i) => ({
    ...db.rows.customer_notes[0],
    id: `note-${String(i).padStart(2, '0')}`,
  }));
  const backend = createCustomerProfileBackend(db.client);
  const first = await backend.getProfile(CUSTOMER_ID, firstPage);
  const last = await backend.getProfile(CUSTOMER_ID, { jobPage: 100_000, notesPage: 100_000 });
  assert.equal(first?.jobs.items[0].id, 'job-1002');
  assert.equal(last?.jobs.page, 335);
  assert.deepEqual(
    last?.jobs.items.map((job) => job.id),
    ['job-0000'],
  );
  assert.equal(last?.jobs.total, 1003);
  assert.equal(last?.notes.page, 3);
  assert.deepEqual(
    last?.notes.items.map((note) => note.id),
    ['note-01', 'note-00'],
  );
});

test('a customer with no notes or jobs has empty pages and zero stats', async () => {
  const db = profileClient();
  const profile = await createCustomerProfileBackend(db.client).getProfile(
    OTHER_CUSTOMER_ID,
    firstPage,
  );
  assert.ok(profile);
  assert.equal(profile.stats.completedJobCount, 0);
  assert.equal(profile.stats.repeatVisits, 0);
  assert.equal(profile.stats.isRepeat, false);
  assert.equal(profile.stats.lastVisitDate, null);
  assert.deepEqual(profile.jobs.items, []);
  assert.deepEqual(profile.notes.items, []);
});

test('missing and soft-deleted customers do not return contact fields or query history', async () => {
  for (const deleted of [false, true]) {
    const db = profileClient();
    if (deleted) db.rows.customers[0].deleted_at = '2026-11-27T00:00:00Z';
    const result = await createCustomerProfileBackend(db.client).getProfile(
      deleted ? CUSTOMER_ID : 'missing',
      firstPage,
    );
    assert.equal(result, null);
    assert.ok(db.calls.every((call) => call.table === 'customers'));
  }
});

test('failures in contact, notes, jobs or K8 fail the profile instead of inventing zero visits', async () => {
  for (const table of ['customers', 'customer_notes', 'jobs', 'customer_repeat_status']) {
    const db = profileClient();
    db.failedTables.add(table);
    await assert.rejects(() =>
      createCustomerProfileBackend(db.client).getProfile(CUSTOMER_ID, firstPage),
    );
  }
});
