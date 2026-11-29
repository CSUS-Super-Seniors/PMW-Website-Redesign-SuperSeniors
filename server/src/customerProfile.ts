import type { SupabaseClient } from '@supabase/supabase-js';
import {
  CUSTOMER_JOB_PAGE_SIZE,
  CUSTOMER_NOTE_PAGE_SIZE,
  CUSTOMER_PROFILE_MAX_PAGE,
  REPEAT_COUNTED_JOB_STATUS,
  type CustomerProfile,
  type CustomerProfileJob,
  type CustomerProfileQuery,
} from '@pmw/validation';

export interface CustomerProfileBackend {
  getProfile(id: string, query: CustomerProfileQuery): Promise<CustomerProfile | null>;
}

type ProfileStage = 'customer' | 'notes' | 'jobs' | 'repeat' | 'last-visit' | 'visibility';

class ProfileReadError extends Error {
  constructor(
    readonly stage: ProfileStage,
    readonly code: string,
  ) {
    super('Customer profile read failed');
  }
}

function fail(stage: ProfileStage, error: { code?: string } | null): never {
  const code = error?.code;
  throw new ProfileReadError(
    stage,
    code && /^(?:[0-9A-Z]{5}|PGRST\d{3})$/.test(code) ? code : 'UNKNOWN',
  );
}

/** Never pass raw errors, customer identifiers, query text or credentials to logs. */
export function logCustomerProfileFailure(error: unknown): void {
  console.error('Customer profile read failed', {
    stage: error instanceof ProfileReadError ? error.stage : 'request',
    code: error instanceof ProfileReadError ? error.code : 'UNKNOWN',
  });
}

export function parseCustomerProfileQuery(
  query: Record<string, unknown>,
): CustomerProfileQuery | null {
  function page(value: unknown): number | null {
    if (value === undefined) return 1;
    if (typeof value !== 'string' || !/^[1-9]\d{0,5}$/.test(value)) return null;
    const parsed = Number(value);
    return parsed <= CUSTOMER_PROFILE_MAX_PAGE ? parsed : null;
  }
  const jobPage = page(query.jobPage);
  const notesPage = page(query.notesPage);
  return jobPage === null || notesPage === null ? null : { jobPage, notesPage };
}

interface CustomerRow {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  preferred_contact: CustomerProfile['preferredContact'];
  text_ok: boolean;
  updated_at: string;
  next_follow_up_date: string | null;
}

interface NoteRow {
  id: string;
  body: string;
  created_at: string;
}

interface JobRow {
  id: string;
  job_number: string;
  item: string;
  job_type: string | null;
  status: CustomerProfileJob['status'];
  scheduled_date: string | null;
  completed_date: string | null;
  created_at: string;
}

const CUSTOMER_COLUMNS =
  'id,first_name,last_name,email,phone,address,city,preferred_contact,text_ok,updated_at,next_follow_up_date';
const JOB_COLUMNS = 'id,job_number,item,job_type,status,scheduled_date,completed_date,created_at';

export function createCustomerProfileBackend(
  client: Pick<SupabaseClient, 'from'>,
): CustomerProfileBackend {
  // Counted, stable pages keep the whole history reachable beyond PostgREST's row
  // limit. Clamp an old bookmark to the last page when rows have been removed.
  async function readPage<T>(
    table: string,
    columns: string,
    customerId: string,
    requestedPage: number,
    pageSize: number,
  ) {
    const stage = table === 'customer_notes' ? 'notes' : 'jobs';
    const run = (page: number) =>
      client
        .from(table)
        .select(columns, { count: 'exact' })
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range((page - 1) * pageSize, page * pageSize - 1);
    let result = await run(requestedPage);
    if (result.error?.code === 'PGRST103') result = await run(1);
    if (result.error || !result.data || result.count === null) fail(stage, result.error);
    const page = Math.min(requestedPage, Math.max(1, Math.ceil(result.count / pageSize)));
    if (page !== requestedPage) {
      result = await run(page);
      if (result.error || !result.data || result.count === null) fail(stage, result.error);
    }
    return { items: result.data as unknown as T[], total: result.count!, page, pageSize };
  }

  return {
    async getProfile(id, { jobPage, notesPage }) {
      id = id.toLowerCase();
      const customerResult = await client
        .from('customers')
        .select(CUSTOMER_COLUMNS)
        .eq('id', id)
        .is('deleted_at', null)
        .maybeSingle();
      if (customerResult.error) fail('customer', customerResult.error);
      if (!customerResult.data) return null;
      const customer = customerResult.data as CustomerRow;

      const [repeatResult, lastVisitResult, notes, jobs] = await Promise.all([
        client
          .from('customer_repeat_status')
          .select('completed_job_count,is_repeat')
          .eq('customer_id', id)
          .maybeSingle(),
        client
          .from('jobs')
          .select('completed_date')
          .eq('customer_id', id)
          .eq('status', REPEAT_COUNTED_JOB_STATUS)
          .not('completed_date', 'is', null)
          .order('completed_date', { ascending: false })
          .limit(1)
          .maybeSingle(),
        readPage<NoteRow>(
          'customer_notes',
          'id,body,created_at',
          id,
          notesPage,
          CUSTOMER_NOTE_PAGE_SIZE,
        ),
        readPage<JobRow>('jobs', JOB_COLUMNS, id, jobPage, CUSTOMER_JOB_PAGE_SIZE),
      ]);
      if (repeatResult.error) fail('repeat', repeatResult.error);
      if (lastVisitResult.error) fail('last-visit', lastVisitResult.error);
      // A concurrent soft deletion also disappears from K8's view. Never return
      // the contact fields from the earlier read in that case.
      if (!repeatResult.data) return null;
      const repeat = repeatResult.data as { completed_job_count: number; is_repeat: boolean };

      // Recheck after the dependent reads: service-role queries bypass RLS, so
      // visibility must be enforced here as well as by the owner-only route.
      const visible = await client
        .from('customers')
        .select('id')
        .eq('id', id)
        .is('deleted_at', null)
        .maybeSingle();
      if (visible.error) fail('visibility', visible.error);
      if (!visible.data) return null;

      return {
        id: customer.id,
        firstName: customer.first_name,
        lastName: customer.last_name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        preferredContact: customer.preferred_contact,
        textOk: customer.text_ok,
        updatedAt: customer.updated_at,
        nextFollowUpDate: customer.next_follow_up_date,
        stats: {
          completedJobCount: repeat.completed_job_count,
          repeatVisits: Math.max(0, repeat.completed_job_count - 1),
          isRepeat: repeat.is_repeat,
          lastVisitDate: lastVisitResult.data?.completed_date ?? null,
        },
        notes: {
          ...notes,
          items: notes.items.map((note) => ({
            id: note.id,
            body: note.body,
            createdAt: note.created_at,
          })),
        },
        jobs: {
          ...jobs,
          items: jobs.items.map((job) => ({
            id: job.id,
            jobNumber: job.job_number,
            item: job.item,
            jobType: job.job_type,
            status: job.status,
            scheduledDate: job.scheduled_date,
            completedDate: job.completed_date,
            createdAt: job.created_at,
          })),
        },
      };
    },
  };
}
