# Supabase database changes

## Migrations

- Change the schema only with a new migration in `supabase/migrations`, created with `npm run db:migration -- <name>`. Never change the schema by hand in the Supabase dashboard, and never edit a migration that's already merged. Write a new one instead.
- Migration versions (the timestamp at the front of the file name) must be unique. Before opening a PR, run `git fetch` and check `main` and the other open PR branches for the same version. Two migrations with the same version break CI (`duplicate key value violates unique constraint "schema_migrations_pkey"`), and the second one never reaches the hosted database. If yours collides, rename it to a later timestamp.
- If a migration changes a table that `supabase/seed.sql` fills (customers, customer_notes, inquiries, jobs, job_steps), update `seed.sql` in the same PR and run `npm run test:seed`.
- Apply migrations to staging only after the PR is merged into `main`. Whoever merges applies them, with `npx supabase db push --db-url "<connection string>" --dry-run` first. Never use `--include-all`, `--include-seed`, `supabase db reset --linked` or `supabase db reset --db-url`. Never touch the production database without the team lead.
- If SQL was ever run by hand on a hosted project (an emergency fix), the same SQL must land in the repo as a migration, and the hosted project is then marked with `npx supabase migration repair --status applied <version>`.

## Grants: required for every new table, view, sequence and function

Our Supabase projects were created after Supabase stopped granting new objects to the API roles automatically (May 30, 2026). A table with no `grant` makes the Data API return 403 `permission denied for table ...` before RLS even runs. In November 2026 this broke the Inquiries, Schedule, Customers and Service Area pages until `20261129000000_grant_data_api_privileges.sql` fixed it.

So the same migration that creates an object must also grant access to it, and only the access that's needed:

- **Tables:** enable RLS, add the policies, then grant per role.
  - `authenticated` (signed-in staff): the operations the feature needs. RLS decides which rows.
  - `service_role` (server code): only the operations the server really performs. For example, `contact_messages` is select and insert only, so contact messages can't be edited or deleted from the server.
  - `anon` (public visitors): never insert, update or delete; the public forms go through the server. Select only when the table has an anon read policy, and use column grants when some columns are private (see `testimonials` and `job_media`).
- **Views:** select only, never writes. A blanket `grant ... on all tables in schema public` includes views, so any blanket grant must be followed by a revoke of writes on the views.
- **Sequences:** `grant usage, select` to each role that inserts into the table.
- **Functions:** `revoke all ... from public`, then `grant execute` only to the roles that call it. A `security definer` function sets `search_path = ''` and uses schema-qualified names, like the existing ones.
- **Order matters:** put each `revoke` after any grant that would add the privilege back.
- Never rely on Supabase's "Default privileges for new entities" setting or on local defaults. Local Supabase grants everything to everyone, so a missing grant only shows up on the hosted projects.

Template for a new table:

```sql
create table public.example (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

alter table public.example enable row level security;

-- Same style as the existing policies: active staff only.
create policy "Owners can manage examples" on public.example
  for all to authenticated
  using ((select private.current_staff_role()) = 'owner')
  with check ((select private.current_staff_role()) = 'owner');

-- Grants: RLS still decides which rows each role sees.
grant select, insert, update, delete on public.example to authenticated;
grant select, insert on public.example to service_role;
-- anon only if there is an anon read policy, and only the public columns:
-- grant select (id, created_at) on public.example to anon;
```

## Database tests

- Every new table gets pgTAP tests in `supabase/tests` for each kind of user in `rls.test.sql`: owner, employee, inactive employee, signed-in user with no staff profile, and anonymous visitor.
- Check grants with `has_table_privilege`, `has_sequence_privilege` and `has_function_privilege`. The "cannot" checks matter most. "Can" checks pass locally even when the grant is missing, because local Supabase grants everything by default.
- Run `npm run db:test` before opening the PR.

## Server code that uses the service role

- The service role skips RLS. A route that uses it must check the staff role itself (owner-only routes return 403 to employees) and filter `deleted_at is null` on soft-deleted tables like `customers` (a deleted customer returns 404).
- Prefer the existing database functions for shared logic, for example `matchOrCreateCustomer` for "find this customer or create one".
