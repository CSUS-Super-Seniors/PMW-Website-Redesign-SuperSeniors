-- Create a job and its checklist steps in one step (SSPMW-320).
--
-- Saving the job and then its steps as two separate requests can leave a job with no steps
-- when the second request fails, and the server's cleanup delete can fail too. A function
-- runs as one transaction: if any statement inside it fails, everything it did is undone.
--
-- The J-number comes from the jobs table's sequence, as before. The due date goes on the
-- last step. Only the server (service role) may call it.
create function public.create_job_with_steps(
  p_customer_id uuid,
  p_item text,
  p_step_bodies text[],
  p_job_type text default null,
  p_status text default 'scheduled',
  p_start_date date default null,
  p_notes text default null,
  p_lead_source text default null,
  p_estimated_hours numeric default null,
  p_city text default null,
  p_due_date date default null
)
returns table (new_job_id uuid, new_job_number text)
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_number text;
begin
  insert into public.jobs (
    customer_id, item, job_type, status, scheduled_date, notes, lead_source,
    estimated_hours, city
  )
  values (
    p_customer_id, p_item, p_job_type, p_status, p_start_date, p_notes, p_lead_source,
    p_estimated_hours, p_city
  )
  returning id, job_number into v_id, v_number;

  insert into public.job_steps (job_id, body, position, due_date)
  select v_id, s.body, (s.ord - 1)::integer,
    case when s.ord = cardinality(p_step_bodies) then p_due_date end
  from unnest(p_step_bodies) with ordinality as s(body, ord);

  return query select v_id, v_number;
end;
$$;

revoke execute on function public.create_job_with_steps(
  uuid, text, text[], text, text, date, text, text, numeric, text, date
) from public, anon, authenticated;
grant execute on function public.create_job_with_steps(
  uuid, text, text[], text, text, date, text, text, numeric, text, date
) to service_role;