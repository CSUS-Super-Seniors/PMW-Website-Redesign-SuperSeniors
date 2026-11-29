-- create_job_with_steps (SSPMW-320): the job and its steps are saved together or not at all.
-- Rolled back at the end.
begin;

create extension if not exists pgtap with schema extensions;

select plan(7);

insert into public.customers (id, first_name, last_name) values
  ('00000000-0000-0000-0000-000000320c01', 'Job', 'Tester');

set local role service_role;

select is(
  (select count(*)::integer from public.create_job_with_steps(
    p_customer_id => '00000000-0000-0000-0000-000000320c01',
    p_item => 'Dining chairs',
    p_step_bodies => array['One', 'Two', 'Three'],
    p_start_date => '2026-12-01',
    p_due_date => '2026-12-10')),
  1,
  'It creates a job and returns its id and number'
);

select is(
  (select count(*)::integer from public.jobs where item = 'Dining chairs'),
  1,
  'The job is saved'
);

select results_eq(
  $$select s.position, s.due_date from public.job_steps s
    join public.jobs j on j.id = s.job_id
    where j.item = 'Dining chairs' order by s.position$$,
  $$values (0, null::date), (1, null::date), (2, '2026-12-10'::date)$$,
  'Three steps are saved in order, with the due date on the last one'
);

select throws_ok(
  $$select * from public.create_job_with_steps(
    p_customer_id => '00000000-0000-0000-0000-000000320c01',
    p_item => 'Broken job',
    p_step_bodies => array['One', null, 'Three'])$$,
  '23502',
  null,
  'A step that cannot be saved makes the whole call fail'
);

select is(
  (select count(*)::integer from public.jobs where item = 'Broken job'),
  0,
  'A failed step insert leaves no job behind'
);

reset role;
select ok(
  not has_function_privilege('authenticated',
    'public.create_job_with_steps(uuid, text, text[], text, text, date, text, text, numeric, text, date)',
    'execute'),
  'Signed-in users cannot call it directly'
);

select ok(
  not has_function_privilege('anon',
    'public.create_job_with_steps(uuid, text, text[], text, text, date, text, text, numeric, text, date)',
    'execute'),
  'Anonymous visitors cannot call it'
);

select * from finish();
rollback;