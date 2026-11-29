import type { SupabaseClient } from '@supabase/supabase-js';
import { JOB_CUSTOMER_OPTIONS_LIMIT, type JobCreateData } from '@pmw/validation';

export interface JobConflict {
  jobNumber: string;
  customerName: string;
  item: string;
  /** The booked day, YYYY-MM-DD. */
  date: string;
}

export type CreateJobResult =
  | { outcome: 'created'; job: { id: string; jobNumber: string } }
  | { outcome: 'customer-not-found' }
  | { outcome: 'time-conflict'; conflict: JobConflict };

export interface CustomerOption {
  id: string;
  /** First and last name, as the dropdown shows it. */
  name: string;
  city: string | null;
}

export interface JobCreateBackend {
  createJob(input: JobCreateData): Promise<CreateJobResult>;
  /** The customers an owner can pick from when creating a job. */
  listCustomerOptions(): Promise<CustomerOption[]>;
}

interface CustomerRow {
  id: string;
  first_name: string;
  last_name: string;
  city: string | null;
}

interface CreatedJobRow {
  new_job_id: string;
  new_job_number: string;
}

/** The steps every new job starts with, as on Figma's job page. The last one carries the due date. */
export const DEFAULT_JOB_STEPS = [
  'Confirm the work with the customer',
  'Order materials and do the repair',
  'Final check with the customer',
] as const;

/** Jobs that still take up the calendar. Completed and cancelled jobs do not. */
const ACTIVE_STATUSES = ['scheduled', 'in_progress'];

interface ConflictRow {
  job_number: string;
  item: string;
  scheduled_date: string;
  customers: { first_name: string; last_name: string } | null;
}

/**
 * THE TIME CONFLICT RULE LIVES HERE. Jira does not define it, so for now another active
 * job on the same start date is a conflict. When the team decides (same date, overlapping
 * dates, same city...), change only this function.
 */
async function findConflict(
  client: Pick<SupabaseClient, 'from'>,
  startDate: string,
): Promise<JobConflict | null> {
  const { data, error } = await client
    .from('jobs')
    .select('job_number,item,scheduled_date,customers(first_name,last_name)')
    .eq('scheduled_date', startDate)
    .in('status', ACTIVE_STATUSES)
    .order('created_at', { ascending: true })
    .limit(1);
  if (error || !data) throw new Error('Job conflict check failed');

  const row = (data as unknown as ConflictRow[])[0];
  if (!row) return null;
  return {
    jobNumber: row.job_number,
    customerName: row.customers
      ? `${row.customers.first_name} ${row.customers.last_name}`.trim()
      : '',
    item: row.item,
    date: row.scheduled_date,
  };
}

export function createJobCreateBackend(
  client: Pick<SupabaseClient, 'from' | 'rpc'>,
): JobCreateBackend {
  return {
    async createJob(input) {
      const { data: customer, error: customerError } = await client
        .from('customers')
        .select('id,city')
        .eq('id', input.customer_id)
        // Soft-deleted customers cannot get new jobs.
        .is('deleted_at', null)
        .maybeSingle();
      if (customerError) throw new Error('Customer lookup failed');
      if (!customer) return { outcome: 'customer-not-found' };

      if (input.start_date) {
        const conflict = await findConflict(client, input.start_date);
        if (conflict) return { outcome: 'time-conflict', conflict };
      }

      // One database function saves the job and its steps together: if the steps fail,
      // the job is undone with them. The database assigns the J-number from its sequence.
      const { data, error } = await client.rpc('create_job_with_steps', {
        p_customer_id: input.customer_id,
        p_item: input.item,
        p_step_bodies: [...DEFAULT_JOB_STEPS],
        p_job_type: input.job_type,
        p_status: input.status,
        p_start_date: input.start_date,
        p_notes: input.notes,
        p_lead_source: input.lead_source,
        p_estimated_hours: input.estimated_hours,
        p_city: customer.city ?? null,
        p_due_date: input.due_date,
      });
      if (error) throw new Error('Job could not be created');
      const rows = (Array.isArray(data) ? data : data ? [data] : []) as CreatedJobRow[];
      const job = rows[0];
      if (!job?.new_job_id || !job.new_job_number) throw new Error('Job could not be created');

      return { outcome: 'created', job: { id: job.new_job_id, jobNumber: job.new_job_number } };
    },
    async listCustomerOptions() {
      const { data, error } = await client
        .from('customers')
        .select('id,first_name,last_name,city')
        .is('deleted_at', null)
        .order('last_name', { ascending: true })
        .order('first_name', { ascending: true })
        .limit(JOB_CUSTOMER_OPTIONS_LIMIT);
      if (error || !data) throw new Error('Customer options lookup failed');

      return (data as unknown as CustomerRow[]).map((row) => ({
        id: row.id,
        name: `${row.first_name} ${row.last_name}`.trim(),
        city: row.city,
      }));
    },
  };
}
