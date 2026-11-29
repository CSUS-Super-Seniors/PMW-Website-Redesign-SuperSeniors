# PMW Website Redesign: project context

These rules apply to every Cline task in this repo, for every teammate. `CLAUDE.md` loads this same folder for Claude Code and the AI review bot, so everyone's AI follows one set of rules. If a rule here seems to conflict with `CLAUDE.md` or the README, don't pick one. Stop and ask the person you're working with. In an automated review, report the conflict as a finding instead.

## What we're building

- A new website plus an admin side for Peterson Mobile Woodworking, a furniture repair and refinishing business (our real client). CSC 190/191 senior project, Sacramento State.
- Public site: services, service area, gallery, testimonials, estimate request, contact form.
- Admin side (staff only): inquiries that turn into jobs, the schedule, the customer CRM (contact info, notes, visits, repeat customers), reports, and payment links the owners send by email or text.
- Out of scope, so don't build or suggest them: customer accounts or logins, repair status tracking for customers, and insurance claim workflows.

## Stack

- Node 22 with npm workspaces: `client/` (React, Vite, TypeScript, React Router, Tailwind), `server/` (Express, TypeScript, every route under `/api`), `shared/` (`@pmw/validation`, Zod schemas used by both sides).
- Supabase for Postgres, Auth and Storage. Vercel hosts the site; `api/` is the serverless entry.
- Tests: Vitest (React Testing Library on the client, Supertest on the server), Playwright for browser tests, pgTAP for database tests in `supabase/tests`.
- Read the README section for the feature you're touching before changing it. Most features have one, named with their Jira keys.

## Before you say a task is done

Run these from the repo root and fix anything that fails:

1. `npm run lint`
2. `npm run format:check` (run `npm run format` to fix)
3. `npm run typecheck`
4. `npm test`
5. If you touched `supabase/`: `npm run db:test` (needs Docker Desktop and `npm run db:start`)
6. If you touched a user flow that has a Playwright test: `npm run test:e2e`

Report the real results. Never say tests pass without running them.

## Costs

Students can't pay for anything, even during development. Don't add a paid service, paid plan or paid API. If something would cost money, stop and say so; it becomes a decision for the client.
