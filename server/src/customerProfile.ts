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
    const countResult = await client
      .from(table)
      .select('id', { count: 'exact', head: true })
      .eq('customer_id', customerId);
    if (countResult.error || countResult.count === null) throw new Error('Profile count failed');
    const total = countResult.count;
    const page = Math.min(requestedPage, Math.max(1, Math.ceil(total / pageSize)));
    if (total === 0) return { items: [] as T[], total, page, pageSize };
    const start = (page - 1) * pageSize;
    const result = await client
      .from(table)
      .select(columns)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(start, start + pageSize - 1);
    if (result.error || !result.data) throw new Error('Profile history failed');
    return { items: result.data as unknown as T[], total, page, pageSize };
  }

  return {
    async getProfile(id, { jobPage, notesPage }) {
      const customerResult = await client
        .from('customers')
        .select(CUSTOMER_COLUMNS)
        .eq('id', id)
        .is('deleted_at', null)
        .maybeSingle();
      if (customerResult.error) throw new Error('Customer lookup failed');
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
      if (repeatResult.error || lastVisitResult.error) throw new Error('Profile stats failed');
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
      if (visible.error) throw new Error('Customer visibility check failed');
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
