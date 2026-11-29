# Security

- Never commit `.env` files, keys, tokens or passwords. Use `.env.example` files with placeholder values, and add new variables to the README tables.
- The Supabase service role key is server-only. It must never appear in `client/`, in a `VITE_` variable, in a response, or in a log.
- Validate all input on the server with the shared Zod schemas in `shared/`, even when the client already validates it.
- Every new table has row level security and tests for its policies (see `02-supabase-database.md`).
- Don't log customer personal information (names, emails, phone numbers, addresses, photos) or full request bodies.
- Public forms keep their spam protection (honeypot and rate limits). Don't remove or weaken it.
- Build file paths and storage paths only from validated IDs, never from raw user input.
