-- The project was created after Supabase's May 30, 2026 default change, so
-- tables in public do not get Data API grants automatically. Without these,
-- PostgREST returns 403 "permission denied for table ..." before RLS runs.
-- RLS policies still decide which rows each role can see.
-- Tests: supabase/tests/data_api_grants.test.sql

-- Logged-in staff
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Server code using the service role key (estimate form, staff accounts)
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Keep this after the blanket grants above. "All tables" includes views, so
-- those grants also gave write access to this read-only view (20261125000000);
-- this revoke takes it back. Moving it above them would leave the view writable.
revoke insert, update, delete on public.customer_repeat_status from authenticated, service_role;

-- Same rule: keep this after the blanket grants. The server only saves and
-- reads contact messages (20261029000000, 20261030000000), so it gets no
-- update or delete there.
revoke update, delete on public.contact_messages from service_role;

-- Visitors never write through the Data API (the estimate and contact forms go
-- through the server). A local database starts with full default grants for
-- anon, so remove writes explicitly.
revoke insert, update, delete, truncate on all tables in schema public from anon;

-- Public site: active service cities. testimonials and job_media keep their
-- column-level anon grants from 20261026004928, so no table-level grant here.
grant select on public.service_cities to anon;
