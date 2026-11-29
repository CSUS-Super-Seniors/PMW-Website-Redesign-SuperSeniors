-- The project was created after Supabase's May 30, 2026 default change, so
-- tables in public do not get Data API grants automatically. Without these,
-- PostgREST returns 403 "permission denied for table ..." before RLS runs.
-- RLS policies still decide which rows each role can see.

-- Logged-in staff
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Server code using the service role key (estimate form, staff accounts)
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- customer_repeat_status is a read-only view (20261125000000)
revoke insert, update, delete on public.customer_repeat_status from authenticated, service_role;

-- Public site: active service cities. testimonials and job_media keep their
-- column-level anon grants from 20261026004928, so no table-level grant here.
grant select on public.service_cities to anon;
