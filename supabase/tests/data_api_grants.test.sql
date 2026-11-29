-- Data API grants from 20261129020100_grant_data_api_privileges.sql.
-- A local database starts with broad default grants, so the "can" checks
-- below only catch a grant that gets removed. The "cannot" checks catch a
-- grant that is too broad, locally and on a project without default grants.
begin;

create extension if not exists pgtap with schema extensions;
select plan(13);

select is(
  array(
    select c.relname::text
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
      and not (
        has_table_privilege('authenticated', c.oid, 'SELECT')
        and has_table_privilege('authenticated', c.oid, 'INSERT')
        and has_table_privilege('authenticated', c.oid, 'UPDATE')
        and has_table_privilege('authenticated', c.oid, 'DELETE')
      )
    order by 1
  ),
  array[]::text[],
  'authenticated can select, insert, update and delete on every public table'
);

-- contact_messages is narrower on purpose; it has its own check below.
select is(
  array(
    select c.relname::text
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
      and c.relname <> 'contact_messages'
      and not (
        has_table_privilege('service_role', c.oid, 'SELECT')
        and has_table_privilege('service_role', c.oid, 'INSERT')
        and has_table_privilege('service_role', c.oid, 'UPDATE')
        and has_table_privilege('service_role', c.oid, 'DELETE')
      )
    order by 1
  ),
  array[]::text[],
  'service_role can select, insert, update and delete on every other public table'
);

-- Also catches the contact_messages revoke being moved above the blanket grants.
select ok(
  has_table_privilege('service_role', 'public.contact_messages', 'SELECT')
  and has_table_privilege('service_role', 'public.contact_messages', 'INSERT')
  and not has_table_privilege('service_role', 'public.contact_messages', 'UPDATE,DELETE'),
  'service_role can only read and insert contact messages'
);

select is(
  array(
    select r.rolname || ': ' || c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    cross join (values ('authenticated'), ('service_role')) as r (rolname)
    where n.nspname = 'public'
      and c.relkind = 'S'
      and not (
        has_sequence_privilege(r.rolname, c.oid, 'USAGE')
        and has_sequence_privilege(r.rolname, c.oid, 'SELECT')
      )
    order by 1
  ),
  array[]::text[],
  'authenticated and service_role can use every public sequence'
);

-- Covers customers, jobs, payments, staff_profiles and every other table.
select is(
  array(
    select c.relname::text
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p', 'v')
      and has_table_privilege('anon', c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE')
    order by 1
  ),
  array[]::text[],
  'anon cannot insert, update, delete or truncate on any public table or view'
);

select ok(
  has_table_privilege('anon', 'public.service_cities', 'SELECT'),
  'anon can read service cities'
);

select ok(
  not has_table_privilege('anon', 'public.testimonials', 'SELECT'),
  'anon has no table-level SELECT on testimonials'
);

select ok(
  not has_column_privilege('anon', 'public.testimonials', 'email', 'SELECT'),
  'anon cannot read testimonial emails'
);

select ok(
  not has_table_privilege('anon', 'public.job_media', 'SELECT'),
  'anon has no table-level SELECT on job_media'
);

select ok(
  has_table_privilege('authenticated', 'public.customer_repeat_status', 'SELECT')
  and has_table_privilege('service_role', 'public.customer_repeat_status', 'SELECT'),
  'authenticated and service_role can read customer_repeat_status'
);

-- These two catch the revoke being moved above the blanket grants.
select ok(
  not has_table_privilege('authenticated', 'public.customer_repeat_status', 'INSERT,UPDATE,DELETE'),
  'authenticated cannot write customer_repeat_status'
);

select ok(
  not has_table_privilege('service_role', 'public.customer_repeat_status', 'INSERT,UPDATE,DELETE'),
  'service_role cannot write customer_repeat_status'
);

-- Local anon starts with SELECT on every table, and contact_messages keeps an
-- anon SELECT grant (20261030000001). That is only safe because RLS is on, so
-- every public table must have it.
select is(
  array(
    select c.relname::text
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
      and not c.relrowsecurity
    order by 1
  ),
  array[]::text[],
  'every public table has row level security enabled'
);

select * from finish();
rollback;
