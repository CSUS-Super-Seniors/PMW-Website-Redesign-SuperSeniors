<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/logo-dark.svg">
    <img src="docs/readme/logo-light.svg" alt="Peterson Mobile Woodworking" width="460">
  </picture>
</p>

<h3 align="center">A new website and owner CRM for a family-run mobile furniture repair business</h3>

<p align="center">
  <b>Team Super Seniors</b> · CSC 190/191 Senior Project · Sacramento State · Fall 2026 to Spring 2027
</p>

<p align="center">
  <a href="https://pmw-website-redesign-superseniors.vercel.app/"><b>Live site</b></a> ·
  <a href="https://csus-super-seniors.atlassian.net">Jira board</a> ·
  <a href="#-timeline-csc-191">Timeline</a> ·
  <a href="#-team">Team</a>
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Express 5" src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres_+_Auth-3FCF8E?logo=supabase&logoColor=white">
  <img alt="Vercel" src="https://img.shields.io/badge/Hosted_on-Vercel-000000?logo=vercel&logoColor=white">
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-5FA04E?logo=nodedotjs&logoColor=white">
</p>

---

## 📑 Contents

- [Synopsis](#-synopsis)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [How it works](#-how-it-works)
- [Data model (ERD)](#-data-model-erd)
- [Timeline (CSC 191)](#-timeline-csc-191)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Developer instructions](#-developer-instructions)
- [Team](#-team)
- [Acknowledgments](#-acknowledgments)
- [Developer reference](#-developer-reference) (setup, scripts, environment variables, and feature notes)

---

## 📖 Synopsis

**Peterson Mobile Woodworking** is a husband-and-wife furniture repair, refinishing, and restoration business run by **Girlie and Todd Peterson**. They bring the workshop to their customers, serving Sacramento and the cities within about 25 miles.

The business ran on a Wix site, phone calls, and email. There was no single place to collect estimate requests with photos, track customers and repeat visits, or see how jobs and leads were adding up.

We are building two things that share one database:

1. **A public website** where customers learn about the services, check whether their city is in the service area, read testimonials, and send a **step-by-step estimate request with photos**.
2. **A private staff portal** where the owners review those requests, turn an accepted request into a **job and a customer record without retyping anything**, keep a **customer CRM** (including automatic repeat-customer flags), schedule work, and, by the end of CSC 191, take card payments through a **payment link sent by email or text** and see **reports** on where their business comes from.

The goal is a site the Petersons can run on their own for a low, honest monthly cost.

> **Where we are:** after Fall 2026 (Sprints 1 to 4), **57 of 118 user stories are done (174 story points)**. The public site, the estimate request flow, inquiries, staff accounts, jobs, and the core CRM are live on our staging deployment. The remaining **61 stories (about 183 estimated points)** are planned for CSC 191 in Spring 2027.

---

## ✨ Features

| Area                     | What it does                                                                                                                                                                                        | Status              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Public site              | Home, Services, Service Area (city list and map), Contact, Testimonials, 404                                                                                                                        | ✅ Fall 2026        |
| Estimate request         | 4-step form: contact and problem, photos (shrunk in the browser, iPhone HEIC supported), review, confirmation. Service-area check, spam protection, and a warning before leaving an unfinished form | ✅ Fall 2026        |
| Intake emails            | Customer receipt, owner notice of a new request, and a polite decline email                                                                                                                         | ✅ Fall 2026        |
| Inquiries                | Owner list and detail view; accept a request to create a job and customer, or decline it                                                                                                            | ✅ Fall 2026        |
| Staff accounts           | Email login, password reset, invite an employee, change roles, inactivity logout, owner-only areas                                                                                                  | ✅ Fall 2026        |
| Customer CRM             | Customer list with search and filters, profiles with job history, add customers by hand, automatic repeat-customer flag, no duplicate customers                                                     | ✅ Fall 2026        |
| Jobs                     | Jobs list and search, create a job by hand, automatic job numbers (J-1001, J-1002, ...)                                                                                                             | ✅ Fall 2026        |
| Dashboard and schedule   | Summary cards, today's schedule, job detail with edit history, step checklists, list/city/calendar views                                                                                            | 🛠 CSC 191, Sprint 5 |
| Job completion and media | Before/after photos and videos from a phone, public gallery with customer consent, printable job summary emailed as a PDF, testimonial approval                                                     | 🛠 CSC 191, Sprint 6 |
| Payments and reports     | Stripe payment links by email or text, job marked Paid automatically, written estimates, lead source and date-range reports                                                                         | 🛠 CSC 191, Sprint 7 |
| Launch                   | Report exports (PDF, Excel/CSV), accessibility review, end-to-end tests, client testing, training, and go-live                                                                                      | 🛠 CSC 191, Sprint 8 |

**Minimum viable product:** the public site, the estimate request, inquiries that become jobs, and the customer CRM. Everything after that builds on it.

---

## 🖼 Screenshots

### Built and live (Fall 2026)

<table>
  <tr>
    <td width="50%"><img src="docs/readme/live-home.jpg" alt="Home page"><br><sub><b>Home page</b>: services and the path to an estimate</sub></td>
    <td width="50%"><img src="docs/readme/live-estimate.jpg" alt="Estimate request, step 1"><br><sub><b>Estimate request</b>: step 1 of the 4-step form</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/live-service-area.jpg" alt="Service area page"><br><sub><b>Service area</b>: every city they serve, with a map</sub></td>
    <td width="50%" valign="middle" align="center"><sub>Try it yourself:<br><a href="https://pmw-website-redesign-superseniors.vercel.app/"><b>pmw-website-redesign-superseniors.vercel.app</b></a><br><br>Staff pages need a login, so they are shown below from our design prototype.</sub></td>
  </tr>
</table>

### Coming in CSC 191 (Figma prototype)

These screens come from the team's Figma prototype, which we walked through with the Petersons. Names and numbers are sample data.

<table>
  <tr>
    <td width="50%"><img src="docs/readme/prototype-dashboard.jpg" alt="Owner dashboard prototype"><br><sub><b>Owner dashboard</b> (Sprint 5)</sub></td>
    <td width="50%"><img src="docs/readme/prototype-calendar.jpg" alt="Schedule calendar prototype"><br><sub><b>Schedule calendar</b> (Sprint 5)</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/prototype-payment.jpg" alt="Payment link prototype"><br><sub><b>Card payment by link</b> (Sprint 7)</sub></td>
    <td width="50%"><img src="docs/readme/prototype-reports.jpg" alt="Lead source report prototype"><br><sub><b>Lead source report</b> (Sprint 7)</sub></td>
  </tr>
</table>

---

## ⚙ How it works

```mermaid
flowchart LR
    C["Customer<br/>(phone or desktop)"] --> SITE
    S["Owners and employees"] --> SITE

    subgraph V["Vercel"]
        SITE["React + Vite client<br/>public site and staff portal"]
        API["Express API<br/>/api (serverless function)"]
    end

    SITE -- "fetch /api" --> API
    SITE -- "staff login" --> AUTH["Supabase Auth"]
    API --> DB[("Supabase Postgres<br/>row level security")]
    API --> ST[("Supabase Storage<br/>private photo buckets")]
    API --> MAIL["Resend<br/>transactional email"]
    API -. "Spring 2027" .-> PAY["Stripe<br/>payment links"]
```

| Layer                      | Tools                                                                                              |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| Client (`client/`)         | React 19, Vite, TypeScript, React Router, Tailwind CSS                                             |
| Server (`server/`, `api/`) | Node.js 22, Express 5, Helmet, Zod validation (shared with the client through `shared/`)           |
| Data                       | Supabase (Postgres with row level security, Auth, Storage), schema changes only through migrations |
| Email and payments         | Resend for email; Stripe payment links planned for Sprint 7                                        |
| Quality                    | Vitest, Playwright, pgTAP database tests, ESLint, Prettier, GitHub Actions on every pull request   |
| Hosting                    | Vercel (preview deployments for every branch, staging on `main`)                                   |

---

## 🗂 Data model (ERD)

Built from the migrations in [`supabase/migrations`](supabase/migrations). Staff log in through Supabase Auth, and each login has one `staff_profiles` row with the same id. Customer photos and job media live in private Storage buckets; the tables below hold their paths.

```mermaid
erDiagram
    AUTH_USERS ||--|| STAFF_PROFILES : "is"
    STAFF_PROFILES |o--o{ CUSTOMER_NOTES : "writes"
    STAFF_PROFILES |o--o{ JOB_HISTORY : "changes"
    CUSTOMERS ||--o{ CUSTOMER_NOTES : "has"
    CUSTOMERS |o--o{ INQUIRIES : "sends"
    INQUIRIES ||--o{ INQUIRY_PHOTOS : "has"
    CUSTOMERS ||--o{ JOBS : "books"
    INQUIRIES |o--o| JOBS : "becomes"
    JOBS ||--o{ JOB_STEPS : "has"
    JOBS ||--o{ JOB_MEDIA : "has"
    JOBS ||--o{ JOB_HISTORY : "logs"
    JOBS ||--o{ PAYMENTS : "is paid by"

    STAFF_PROFILES {
        uuid id PK "same id as auth.users"
        text full_name
        text role "owner or employee"
        text status "active or inactive"
    }
    CUSTOMERS {
        uuid id PK
        text first_name
        text last_name
        text email
        text phone
        text city
        text preferred_contact
        text lead_source
        timestamptz deleted_at "soft delete"
    }
    CUSTOMER_NOTES {
        uuid id PK
        uuid customer_id FK
        uuid author_id FK
        text body
    }
    INQUIRIES {
        uuid id PK
        text inquiry_number "INQ-1001"
        uuid customer_id FK
        text item
        text issue_type
        text city
        boolean in_service_area
        text status "new, contacted, converted, closed"
    }
    INQUIRY_PHOTOS {
        uuid id PK
        uuid inquiry_id FK
        text storage_path
    }
    JOBS {
        uuid id PK
        text job_number "J-1001"
        uuid customer_id FK
        uuid inquiry_id FK "one job per inquiry"
        text status "scheduled, in_progress, completed, cancelled"
        date scheduled_date
        numeric amount
        numeric estimated_hours
        numeric actual_hours
        boolean gallery_consent
    }
    JOB_STEPS {
        uuid id PK
        uuid job_id FK
        text body
        int position
        boolean is_done
    }
    JOB_MEDIA {
        uuid id PK
        uuid job_id FK
        text kind "photo or video"
        text stage "before or after"
        text storage_path
        boolean in_gallery
    }
    JOB_HISTORY {
        uuid id PK
        uuid job_id FK
        uuid changed_by FK
        text field
        text old_value
        text new_value
    }
    PAYMENTS {
        uuid id PK
        uuid job_id FK
        text stripe_session_id
        numeric amount
        text status "pending or paid"
    }
    SERVICE_CITIES {
        bigint id PK
        text name
        boolean is_active
        int display_order
    }
    TESTIMONIALS {
        uuid id PK
        text name
        text city
        text service
        smallint rating
        text status "pending, approved, rejected"
    }
    CONTACT_MESSAGES {
        uuid id PK
        text name
        text email
        text phone
        text message
    }
```

`service_cities`, `testimonials`, and `contact_messages` stand on their own. A `customer_repeat_status` view flags repeat customers. Every table has row level security, and the policies have their own tests in [`supabase/tests`](supabase/tests).

---

## 📅 Timeline (CSC 191)

Pulled from our Jira backlog. Story points are the team's average estimate in hours. Following our advisor's process, we plan one sprint at a time: at the start of each sprint every teammate estimates its stories again, the average becomes the points, and the work is split evenly. The Spring numbers below are our planning estimates for every key feature still in the backlog.

**Fall 2026 (CSC 190), Sprints 1 to 4: done.** 57 stories, 174 points. Foundation, public site, estimate request, inquiries, staff accounts, jobs, and the core CRM.

```mermaid
gantt
    title CSC 191 plan, Spring 2027
    dateFormat YYYY-MM-DD
    axisFormat %b %d
    section Sprint 5 (53 pts)
    Jobs, schedule, dashboard, CRM finish      :s5, 2027-02-01, 14d
    MVP complete                                :milestone, m1, 2027-02-14, 0d
    section Sprint 6 (46 pts)
    Job completion, media, gallery, testimonials :s6, 2027-02-15, 14d
    section Sprint 7 (47 pts)
    Payments, written estimates, reports       :s7, 2027-03-01, 14d
    Client accounts and Stripe set up          :milestone, m3, 2027-03-14, 0d
    section Sprint 8 (37 pts)
    Exports, accessibility, testing, launch    :s8, 2027-03-15, 14d
    Client testing, training, go-live          :milestone, m4, 2027-03-28, 0d
```

| Sprint | Dates            | Goal                                         | Key user stories                                                                                                                                                                                                          | Stories | Est. points |
| ------ | ---------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-----: | :---------: |
| **5**  | Feb 1 to Feb 14  | Job detail, schedule, dashboard, CRM finish  | Job page with edit history (SSPMW-88, 99), step checklists (119), schedule list/city/calendar (131), dashboard cards and panels (37, 55), customer notes, edit, delete (176, 373, 186), phone layouts (66, 108, 168, 188) |   17    |     53      |
| **6**  | Feb 15 to Feb 28 | Job completion, media, gallery, testimonials | Mark job completed (226), phone photo and video upload (233, 251), public gallery with consent (204, 264, 307, 376), job summary print and PDF email (285, 295, 359), testimonial approval (316)                          |   16    |     46      |
| **7**  | Mar 1 to Mar 14  | Payments, written estimates, reports         | Stripe payment link by email or text (84, 91, 105), auto-mark Paid (115), written estimate (57), reports page, lead sources, date filter (134, 145, 157), branded emails (173), server validation audit (187)             |   15    |     47      |
| **8**  | Mar 15 to Mar 28 | Exports, quality, launch                     | Report exports to PDF and Excel/CSV (277, 293), jobs and customer reports (249, 255, 267), accessibility fixes (224), end-to-end tests (375), Privacy and Terms (29)                                                      |   13    |     37      |
|        |                  |                                              | **Total for CSC 191**                                                                                                                                                                                                     | **61**  |   **183**   |

### Key milestones

| Date         | Milestone                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Dec 11, 2026 | Senior Showcase (CSC 190)                                                                                                            |
| Feb 14, 2027 | **MVP complete**: public site, estimate request, inquiries to jobs, and the full customer CRM, plus the owner dashboard and schedule |
| Feb 28, 2027 | Job completion with photos and videos, public before/after gallery, emailed job summaries                                            |
| Mar 14, 2027 | **Card payments built** with Stripe payment links, reports, and the Petersons' own production accounts set up                        |
| Mar 28, 2027 | **Launch**: user acceptance testing with Girlie and Todd, owner guide and training, production go-live, Wix cancelled                |

---

## 🧪 Testing

> 🚧 **Placeholder, to be completed in CSC 191.** This section will become the full test plan and results.

**In place today:** more than 140 Vitest test files across the client, server, and shared code, Playwright browser tests for the main public flows, and pgTAP tests for row level security and database functions. GitHub Actions runs lint, format, type checks, and all of these on every pull request to `main`. Details are in [Testing and CI](#testing-and-ci-sspmw-232) below.

**To do in CSC 191:**

- [ ] End-to-end tests of the main flows, from estimate request to paid job (SSPMW-375)
- [ ] Accessibility review and fixes: keyboard and screen reader (SSPMW-224)
- [ ] Security review: all customer data behind login (SSPMW-302)
- [ ] Backup and restore test (SSPMW-321)
- [ ] User acceptance testing with the Petersons (SSPMW-344)
- [ ] Test plan, coverage summary, and how to run every suite

---

## 🚀 Deployment

> 🚧 **Placeholder, to be completed in CSC 191.** This section will become the production deployment and handoff guide.

**Today:** every pull request gets a Vercel preview deployment, and `main` deploys to our [staging site](https://pmw-website-redesign-superseniors.vercel.app/), which uses the staging Supabase project. Setup details are in [Deploying (Vercel)](#deploying-vercel) below.

**To do in CSC 191:**

- [ ] The Petersons open their own Supabase, Resend, Stripe, and hosting accounts and invite the team (SSPMW-207)
- [ ] Production environment variables and Stripe keys stored securely (SSPMW-68)
- [ ] Move or register the domain and set up DNS (SSPMW-329)
- [ ] Move content and photos from the Wix site (SSPMW-214)
- [ ] Production launch and Wix cancellation (SSPMW-365)
- [ ] Handoff notes: who owns which account and what each one costs per month

---

## 🧰 Developer instructions

> 🚧 **Placeholder, to be completed in CSC 191.** This section will become the onboarding guide for whoever maintains the site after us.

**Quick start** (Node.js 22, Git, and Docker Desktop for the local database):

```bash
git clone https://github.com/CSUS-Super-Seniors/PMW-Website-Redesign-SuperSeniors.git
cd PMW-Website-Redesign-SuperSeniors
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run db:start      # local Supabase
npm run dev:server    # API on http://localhost:3001
npm run dev:client    # site on http://localhost:5173
```

**How we work:** each Jira story gets one owner and a branch named with its key (`SSPMW-123-short-name`). Pull requests go to `main`, need a passing CI run and an approving review from a teammate, and include desktop and phone screenshots for UI work. Shared AI rules live in [`.clinerules`](.clinerules).

**To do in CSC 191:**

- [ ] Architecture walkthrough: folders, request flow, and where business rules live
- [ ] How to add a page, an API route, and a migration, start to finish
- [ ] Maintenance guide for the Petersons: renewals, backups, and who to call

The full setup, scripts, and environment variables are in the [Developer reference](#-developer-reference) below.

---

## 👥 Team

The professor asked us to skip fixed roles, so everyone works across the whole stack: database, API, UI, and tests.

|     | Name                             | GitHub                                           |
| --- | -------------------------------- | ------------------------------------------------ |
| 🧭  | **Dimitry Visochin** (team lead) | [@XplosiveCow](https://github.com/XplosiveCow)   |
| 🛠   | **Christine Pacia**              | [@pap3rbird](https://github.com/pap3rbird)       |
| 🛠   | **Daniel Kirby**                 | [@danielgkirby](https://github.com/danielgkirby) |
| 🛠   | **Devin Yohey**                  | [@DownDiggity](https://github.com/DownDiggity)   |
| 🛠   | **Evan Zheng**                   | [@evanzheng44](https://github.com/evanzheng44)   |
| 🛠   | **Nghia Nguyen**                 | [@nghhnguyen17](https://github.com/nghhnguyen17) |

**Faculty advisor:** Kenneth Elliott

---

## 🙏 Acknowledgments

Thank you to **Girlie and Todd Peterson** of **Peterson Mobile Woodworking** for trusting us with their business, joining our biweekly calls, and giving honest feedback on every prototype.

---

<br>

# 🔧 Developer reference

The sections below are the team's working documentation. Each feature section is named with its Jira keys. Keep them up to date when you add a script, an environment variable, a setup step, or a feature others need to know about.

## Getting started

Prerequisites: Node.js 22 and Git. Docker Desktop is also needed to run the local Supabase database (`npm run db:start`).

```bash
git clone https://github.com/CSUS-Super-Seniors/PMW-Website-Redesign-SuperSeniors.git
cd PMW-Website-Redesign-SuperSeniors
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Run each in its own terminal:

```bash
npm run dev:server   # API on http://localhost:3001 (check /api/health)
npm run dev:client   # site on http://localhost:5173 (proxies /api to the server)
```

### Playwright in CI

The Playwright smoke-test job uses the official
`mcr.microsoft.com/playwright:v1.64.1-noble` container, which includes the browsers
and Linux browser dependencies. This avoids installing Ubuntu packages during
each run. The job still runs `npm ci` and the full `npm run test:e2e` suite, and
uploads failure reports. When updating Playwright, update the image tag in
`.github/workflows/ci.yml` to match the locked Playwright version. The other CI
jobs and local development commands are unchanged.

## Scripts (run from the repo root)

| Script                           | What it does                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `npm run dev:client`             | Start the Vite dev server                                                                              |
| `npm run dev:server`             | Start the API with auto reload                                                                         |
| `npm run lint`                   | ESLint across client and server                                                                        |
| `npm run format`                 | Format everything with Prettier                                                                        |
| `npm run format:check`           | Check formatting (what CI runs)                                                                        |
| `npm run typecheck`              | TypeScript check for both workspaces                                                                   |
| `npm test`                       | Vitest for both workspaces                                                                             |
| `npm run build`                  | Production build of client and server                                                                  |
| `npm run db:start`               | Start the local Supabase stack (needs Docker)                                                          |
| `npm run db:stop`                | Stop the local Supabase stack                                                                          |
| `npm run db:migration -- <name>` | Create a new empty migration file in `supabase/migrations` (does not apply it)                         |
| `npm run db:migrate`             | Apply new migrations to the local database                                                             |
| `npm run db:reset`               | Rebuild the local database from all migrations and `supabase/seed.sql`. Deletes existing local data    |
| `npm run db:seed`                | Load the Figma sample data into `SEED_DATABASE_URL` (local, dev or staging). Refuses production        |
| `npm run test:seed`              | Rerun `supabase/seed.sql` against `SEED_TEST_DATABASE_URL` and check the result (CI runs it)           |
| `npm run test:job-number-db`     | Test job-number assignment, uniqueness, immutability, cancellation and deletion against local Supabase |
| `npm run verify:storage`         | Verify bucket settings, access controls, signed URLs, and expiration against local Supabase            |
| `npm run test:invite-flow`       | Test a staff invite through set-password and sign-in against a local Supabase stack (CI runs it)       |

## Environment variables

Copy `server/.env.example` to `server/.env`. Never commit `.env` files or keys.

| Variable                       | Purpose                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------- |
| `PORT`                         | API port (default 3001)                                                                     |
| `NODE_ENV`                     | `development` locally                                                                       |
| `CLIENT_ORIGINS`               | Comma-separated origins allowed by CORS (the client, `http://localhost:5173` locally)       |
| `SUPABASE_URL`                 | Supabase API URL. For local development, use the URL from `npx supabase status`             |
| `SUPABASE_PUBLISHABLE_KEY`     | Supabase publishable (anon) key                                                             |
| `SUPABASE_SERVICE_ROLE_KEY`    | Supabase service role key. Server only: never use it in `client/` or send it to the browser |
| `SEED_DATABASE_URL`            | Database `npm run db:seed` writes to. Holds a password, so keep it only in `server/.env`    |
| `SEED_ALLOWED_PROJECT_REFS`    | Dev and staging Supabase project refs the seed may run against (comma-separated)            |
| `SEED_BLOCKED_PROJECT_REFS`    | Production project refs. The seed always refuses these, even if they are also allowed       |
| `SEED_TEST_DATABASE_URL`       | Local database for `npm run test:seed`. Its changes are rolled back. Leave blank to skip it |
| `JOB_NUMBER_TEST_DATABASE_URL` | Local PostgreSQL database for `npm run test:job-number-db`                                  |

Test-only settings for `npm run test:invite-flow` (leave them blank and plain `npm test` skips that test). Point them at a local Supabase stack, never a hosted project. Because the test creates and deletes accounts, it only accepts `http://` addresses on this machine (`localhost`, `127.0.0.1`, `[::1]`), plus private network addresses you list in `INVITE_FLOW_ALLOWED_HOSTS`.

| Variable                       | Purpose                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| `INVITE_FLOW_SUPABASE_URL`     | Local Supabase API URL from `npx supabase status`                                                |
| `INVITE_FLOW_PUBLISHABLE_KEY`  | That stack's publishable (anon) key                                                              |
| `INVITE_FLOW_SERVICE_ROLE_KEY` | That stack's service role key                                                                    |
| `INVITE_FLOW_MAIL_URL`         | Optional. The stack's mail viewer. Defaults to port 54324 on the `INVITE_FLOW_SUPABASE_URL` host |
| `INVITE_FLOW_ALLOWED_HOSTS`    | Optional. Private addresses (such as `192.168.0.20`) of a local stack on another computer        |

### Client (`client/.env`)

Copy `client/.env.example` to `client/.env`. Only variables that start with `VITE_` reach the browser, so never put the service role key here. Restart `npm run dev:client` after changing it.

| Variable                        | Purpose                                                                   |
| ------------------------------- | ------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Supabase API URL. Locally, use the URL from `npx supabase status`         |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key. Locally, use the one from `npx supabase status` |

## Home page (SSPMW-225)

Home shares service content with Services and loads cities and published recent work
through `/api/service-cities` and `/api/public/gallery/recent`.

Requires `supabase/migrations/20261129030314_public_home_gallery.sql`.

Gallery publishing must copy approved photos to `gallery` at `media/<job_media UUID>.<extension>`,
then set `gallery_storage_path` and `in_gallery`. Keep the original `storage_path` private.
Use `gallery_caption` for an approved public description (200 characters max), without
customer names, addresses or job numbers.

## Estimate request Step 1 validation (SSPMW-297)

`@pmw/validation` provides the shared Step 1 schema, issue options, TypeScript types, and error
mapping for the client and server. Its source is `shared/src/estimateStep1.ts`.

- Public `POST /api/estimates/validate-step-1` accepts JSON without login and validates without
  saving an inquiry. Valid input returns HTTP 200 with `{ "valid": true }`; invalid schema input
  returns HTTP 400 with `valid: false`, `fieldErrors`, and `formErrors`.
- Client and server `dev`, `build`, `typecheck`, and `test` commands compile the shared package
  automatically.
- After editing shared code while a dev server is running, run
  `npm run build -w @pmw/validation` and restart that dev server.

### Step 1 handoff (SSPMW-296), Concerning SSPMW-24 and SSPMW-31

Step 1 validation, the responsive layout and the service-area check (SSPMW-24) are implemented.
Valid input in an active service city advances to optional photos. Back preserves the details,
City, honeypot value, and selected photos.

The current entry point is `client/src/pages/EstimateRequestPage.tsx`.
`client/src/App.test.tsx` and the photo e2e tests cover advancement, retries, and Back navigation.

### Service area check (SSPMW-24)

Step 1 has a required City field. After the details pass validation, the form asks the server
whether that city is in the `service_cities` table (active rows only). Capitalization, extra spaces
and a trailing state, ZIP code or country do not matter. A city outside the area shows an "Outside our service area"
error with a tap-to-call link, and the customer cannot continue. If the check can't run, the
customer also can't continue and is asked to try again.

- Public `POST /api/estimates/service-area` takes `{ "city": "Carmichael" }` and returns
  `{ "inServiceArea": true | false }`. It answers yes or no rather than sending the list (the
  active cities aren't secret; the Service Area page shows them). Bad input returns 400, an
  unreadable city list returns 503, and too many checks return 429 (see spam protection below).
- The submit route runs `requireServiceArea` (see spam protection below). It checks only the
  city: a missing or invalid city gets 400 with `fieldErrors.city`, and an outside-area city gets
  422 (`code: "outside_service_area"`) even when the browser check was skipped. The SSPMW-70
  handler reads `res.locals.inServiceArea` (typed as `ServiceAreaLocals`) for the inquiry's
  `in_service_area` column, and still validates the rest of the body.
- The city list is data, not code: add, rename or turn off a city in `service_cities` (Supabase
  Table Editor or SQL) and the next check uses it. `supabase/seed.sql` adds placeholder cities
  for local, dev and staging. Production cities come from the client's Q7 answer.

## Public Service Area (SSPMW-234/240/243)

`GET /api/service-cities` is public and returns `{ "cities": [{ "name": "…" }] }`.
Only active `service_cities` rows are included, ordered by `display_order ASC NULLS LAST`,
then name. Unranked active rows are not dropped. Empty data returns 200 with an empty
array; unavailable data returns a safe 503 error, never fallback cities.
Accepted display names are trimmed and deduplicated with the same city normalization
used for eligibility, after database-priority sorting, so the highest-priority row wins.
The public list allows 60 requests per minute per visitor using the existing trusted-IP
limiter with bounded visitor storage; excess requests return 429 with `Retry-After`
before reading the database. Responses, including 429 errors, remain `no-store`.
As with the existing limiter, counts are per running server instance; under storage
pressure new visitors share bounded overflow buckets rather than growing memory.
Responses use `Cache-Control: no-store`. Each page mount/retry reads fresh data;
changes appear on refresh/remount without a rebuild. A page already showing a successful
list does not subscribe to live database updates.
Keyboard retry keeps focus in the cities region while loading, then focuses the list,
empty message, or error result only if the visitor has not moved focus elsewhere.

The estimate endpoint `POST /api/estimates/service-area` **still returns only**
`{ "inServiceArea": boolean }`, never city names. Its normalization, rate limits,
request validation and submit-time blocking remain unchanged. Invalid stored names
are now skipped consistently by the shared active-row reader, with one sanitized,
count-only warning per read that rejects rows. Both endpoints use that reader;
the public list is not a separate eligibility configuration.
Both routes use the single `ServiceAreaBackend` dependency.

Estimate checks and the submit guard select only `name` and work before the ordering
migration. Only the public list selects `display_order` and applies presentation
ordering; until that column exists, the list returns a safe 503 without fallback data.
Genuine names-only query failures still block estimate approval and submission.
After integrating main, apply `supabase/migrations/20261126000000_service_city_display_order.sql`
through the normal reviewed migration process, after main's migrations. Do not use
`--include-all` to bypass migration ordering. It changes no existing city names,
active flags or ordering values. **Final Q7 production cities are still unconfirmed. Preserve production rows.**
The development seed provisionally orders Carmichael, Fair Oaks, Citrus Heights,
Orangevale, Sacramento and Rancho Cordova. Rancho Cordova is provisional and becomes
estimate-eligible wherever that development seed is applied. The seed preserves unrelated
city rows. Never seed production. Carmichael is confirmed inside; Davis outside.

The page uses a self-contained static draft Census regional SVG, not a runtime map
provider. See `docs/service-area-map/README.md` for source, reuse terms, transformation,
manual `node scripts/generate-service-area-map.mjs` reproduction, and required artwork
review. No paid API, runtime map keys, external map scripts or new environment variables.
The map is orientation only, not a boundary/radius or authoritative coverage list.
Regression checks inspect rendered page content and the committed SVG for street-address
content and require Carmichael as its only visible text label. These checks do not
replace pending manual geographic/artwork approval.

Browser coverage lives in `e2e/service-area.spec.ts` and captures desktop/phone screenshots
in Playwright's test output. Run with `npm run test:e2e -- e2e/service-area.spec.ts` after
the usual dependency/browser setup. Database seed tests require local Supabase with all
migrations applied; no live database is needed for page/API unit tests.

## Estimate form spam protection (SSPMW-95)

The estimate form is public and accepts photos, so the submit route is protected before its
handler (SSPMW-70) runs. `createApp(config, auth, contact, { serviceArea, estimateSubmit })`
mounts `POST /api/estimates` (`ESTIMATE_SUBMIT_PATH`) in this order: rate limit, JSON body,
honeypot, service-area check (`requireServiceArea`, SSPMW-24), then the handler. The handler is
typed as `EstimateSubmitHandler`, so `res.locals.inServiceArea` is known to be `true` there.
Both Express and Vercel now install the SSPMW-70 handler. A test app that omits it still answers 501.

- **Rate limit:** each visitor gets `ESTIMATE_RATE_LIMIT_MAX` submissions per
  `ESTIMATE_RATE_LIMIT_WINDOW_MINUTES` (default 5 per hour). A visitor is one IPv4 address, or
  one IPv6 /64 network so a bot can't rotate through its addresses. Over the limit, the reply is
  429 with a friendly message and a `Retry-After` header. The count lives in each server
  instance's memory, so it costs nothing but is per instance on Vercel.
  - Up to 50,000 visitors are tracked one by one. During a flood beyond that, new visitors are
    counted in 4,096 overflow buckets, chosen by network (an IPv4 /24 or IPv6 /48) so one network
    always lands in the same bucket, 10 requests per bucket per window. Nobody's limit is reset, one
    network can't use up the overflow for everyone, and new visitors are only slowed down if a flood
    from thousands of separate networks fills every bucket.
  - This limits each visitor, not the total. A total cap (for example, refusing new inquiries past
    a daily count) belongs in the SSPMW-70 handler, which can count saved inquiries.
  - `POST /api/estimates/service-area` has its own limit of 30 checks per 10 minutes. Over it,
    Step 1 asks the customer to wait a few minutes or call.
- **Honeypot:** Step 1 has a hidden `pmw_extra` field that people never see. The form hands
  its value to the page (`onContinue(details, spamCheck)`), which keeps it for the submit step.
  The submit request should send it. A filled honeypot gets a normal-looking 201 reply, but
  nothing is saved and no email is sent. An empty one is removed from the body before the handler
  sees it. Leaving the field out is treated as clean, so this catches bots that fill in every
  input, not scripts that post straight to the API (the rate limit covers those).
- **Photo checks:** `checkEstimatePhoto(bytes, contentType, maxBytes)` in
  `server/src/lib/photoChecks.ts` reads the file's first bytes, so a renamed non-image is refused
  (415) even when the browser checks are bypassed. Files over 10 MB are refused (413). The SSPMW-31
  photo backend calls it before storage with a 1 MiB limit for compressed files. It
  checks the file signature, not every byte, so photos must stay private and only be served back
  as images. Only JPG and PNG pass, matching the SSPMW-31 and SSPMW-95 stories.

### Estimate flow and photos (SSPMW-31 / SSPMW-39 / SSPMW-41)

Step 1 validates the details and checks the active service cities before opening optional photos.
Both server entry points provide service-area and photo backends through `createApp`'s fourth-argument options.
JPG/PNG originals up to 10 MiB (shown as 10 MB) compress to at most 1 MiB using the existing helper and upload to private `inquiry photos` storage on Next.
Zero photos needs no file upload, but an existing session may need renewal. Back preserves state; refresh loses it.
Failed uploads are retryable, successful uploads are reused, and removed photos are excluded.
Step 3 shows the review/edit screen and opens the integrated submission confirmation.
After confirmation, the page posts the retained details, honeypot, photo session and uploaded
photos to `POST /api/estimates`. The SSPMW-70 backend verifies uploads and saves the inquiry plus
its retained photo links in one transaction. A photo conflict rolls the inquiry back; removed
photos never appear in the saved set.

`useEstimatePhotos().uploadPhotos()` returns `{ photoSession: { token, expiresAt } | null, photos: [{ id, storagePath, receipt }] }`.
Final submission uses `prepareSubmission` to verify live capabilities and stored bytes,
then `submit_estimate_request` calls `reconcile_estimate_photos` within the inquiry transaction.
The older `attachPhotos` API remains available for draft reconciliation; the final route does
not create a draft inquiry first.

Keep tokens/receipts private, including the session when removing all photos. Finalized sets
cannot change. After a lost submit response, retry the same `submission_id` and exact original
payload before renewing/reuploading. The stored payload hash authorizes only that exact retry,
which returns the original INQ number without creating rows or sending emails again. Initial
submissions always require live photo capabilities; expiration never authorizes a new write.
Sessions last 24 hours; renewal preserves identity for seven days after expiry and reuploads retained files. After that, start a new request.
Photo requests time out after 30 seconds. Owner-only `GET /api/inquiry-photos/:photoId/view-url` returns five-minute signed views; SSPMW-95 protects the submit route, and its file checks are connected to the photo backend.
The page retains `{ details, spamCheck, photoSession, photos }` through review and submission.
It sends `spamCheck.pmw_extra` with the final request; the server honeypot middleware consumes
that field before applying the shared submission schema. Both server entry points provide
`estimateSubmit`; the database saves server-approved service-area membership.

- Preview: `/dev/estimate-photos` on Vite (development-only; Next uploads to the configured API/storage, but submits no inquiry).
- Browser checks: `npx playwright test e2e/estimate-photos.spec.ts --project=chromium` (desktop/phone, real compression, mocked uploads).
- Cleanup: `.github/workflows/cleanup-estimate-photos.yml` runs daily at 10:23 UTC with `--apply`, deleting only unattached uploads expired for over 24 hours. The command `npm run cleanup:estimate-photos -w server` remains a dry run by default.
- Before completion: `npm run verify:storage -w server` against local Supabase, normal migration deployment, and PR review/merge remain required.

#### Photo rate limiting behind Vercel

The Vercel entry point (`api/index.ts`) defaults `TRUST_PROXY_HOPS` to one so the
photo limiter uses each visitor's IP. Vercel overwrites `X-Forwarded-For` with the
connecting client's address ([Vercel request headers](https://vercel.com/docs/headers/request-headers));
Express reads the nearest forwarded address with this setting
([Express proxy configuration](https://expressjs.com/en/guide/behind-proxies/)).
The direct local server defaults `TRUST_PROXY_HOPS` to zero. Revisit this setting if the
hosting topology changes. Upload and submit limits remain instance-local; distributed limits are outside the current implementation.

#### Daily photo cleanup setup

Create a GitHub Actions environment named `estimate-photo-cleanup` for the Supabase
project whose uploads should be cleaned. Set its secrets `SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY`, and its variable `CLIENT_ORIGINS` to that deployment's
allowed website origin(s). The existing script validates these server settings;
it does not send HTTP requests to the website. Keep staging and production credentials separate.

The schedule starts only after the workflow reaches the repository's default branch
and these settings exist. Local changes alone do not activate it. From the Actions
tab, manually run **Clean up abandoned estimate photos** with `apply` unchecked to
inspect the eligible count; check `apply` to delete eligible objects. Scheduled runs
always apply cleanup. The job has read-only repository permissions, prevents
overlapping cleanup runs, and reports failures through its Actions run status.
The cleanup checks `inquiry_photos` before selecting expired objects for deletion;
attached and still-claimable uploads are retained. No live cleanup is needed to test this change.

### Estimate review, submission and Thanks (SSPMW-44 / SSPMW-50 / SSPMW-53 / SSPMW-60)

After optional photos finish uploading, Step 3 shows contact details (including text
permission), service address/city, item, the readable problem option, description,
lead source and local photo thumbnails. Zero photos shows "No photos selected."
Private storage URLs are not exposed; local preview URLs are revoked on unmount.

Edit buttons open the existing details/photo step and focus the selected section.
**Return to review** revalidates details and service-area membership. Other values,
text permission, the hidden spam check and selected photos remain intact. Unchanged
photos are not uploaded again; removing/replacing photos refreshes the photo handoff.

**Submit request** opens the shared confirmation dialog. Cancel, Escape, Close and
backdrop click dismiss it without sending; all entered details and selected photos remain.
After confirmation, the button shows **Sending…** and duplicate requests and dismissal
are prevented. HTTP and network errors appear in the dialog; the customer can retry the
same payload, which reuses its submission ID. The page shows success only after a valid
server response confirms `POST /api/estimates`.

Scope and dependencies:

- The merged lead-source code (SSPMW-87/92) supplies a required Step 1
  dropdown and shared labels. Options are Google, Referral, Social media, Yelp and
  Other. Step 3 displays the selected label and supports editing it while retaining
  other fields/photos. Shared client/server validation rejects unsupported values.
- On confirmed submission, Step 4 displays a personalized **Thanks, {first name}!**
  message (or **Thanks!** when no first name is available). **Start another request**
  clears form fields, honeypot, local photo selections/previews, photo session and
  submission state. Previously uploaded but unattached photos follow the cleanup policy.
  **Return home** navigates normally without the unfinished-request leave guard.
- SSPMW-64 leave protection remains active through review, editing, confirmation and
  failed submissions. The page calls `markSubmitted()` only after the server confirms
  success, which disables the leave warning before the customer navigates.

Relevant tests:

```bash
npm run test --workspace=client -- src/pages/EstimateRequestPage.test.tsx src/components/estimate/EstimateSubmission.test.tsx
npx playwright test e2e/estimate-review-confirmation.spec.ts --project=chromium
npx playwright test e2e/estimate-leave-guard.spec.ts --project=chromium
```

The unit and browser tests cover cancellation, pending dismissal, errors/retry, duplicate
prevention, reset, and navigation after success. The Playwright specs exercise desktop and
phone widths and save screenshots in `test-results/`.

### Lead source collection and handoff (SSPMW-92 / SSPMW-87)

Step 1 collects a required "How did you hear about us?" selection. It starts empty;
the customer must choose a source rather than inheriting a default. Requiring the
field is an implementation assumption consistent with the current form; the Jira
description does not explicitly state whether it is required.

`shared/src/leadSource.ts` exports `leadSourceOptions`, `leadSourceSchema`, and
`LeadSource` from `@pmw/validation`. Use this configuration for manual jobs
(SSPMW-311) and lead source reports (SSPMW-145) too.

| Stored value   | Display label |
| -------------- | ------------- |
| `google`       | Google        |
| `referral`     | Referral      |
| `social_media` | Social media  |
| `yelp`         | Yelp          |
| `other`        | Other         |

The shared Step 1 schema requires `lead_source`. The existing public validation
endpoint returns HTTP 400 with `fieldErrors.lead_source` for missing values,
unknown values, display labels, and incorrect JSON types. On acceptance, the
form's `onContinue(details, spamCheck)` includes the selected value unchanged in
`details`. The page retains it through the service-area check, photos, and Back
navigation. The endpoint only validates; it does not save an inquiry.

**Integration status:** Step 3 displays the source label and preserves edits.
The estimate page carries `details.lead_source` into Step 3 and the final submission,
displays the shared `leadSourceOptions` label, and tests retention when editing and
navigating between steps. SSPMW-70 revalidates the source and inserts it into
`public.inquiries.lead_source`. Backend tests cover rejection of
tampered/missing sources; the database tests cover all five stored source values.
SSPMW-92 remains pending review, integrated UI verification, or an approved scope change.

For UI verification, check `/estimate` at desktop and phone widths: empty
selection, missing-selection error, correction, checking/disabled state, server
field error, network failure and retry, and successful validation with the source
retained after going to photos and back. Check that an edited source survives
another trip through photos and Back navigation. Continuing with zero photos opens
review with "No photos selected." Submit, retry and confirm a successful request.
Capture desktop and phone screenshots for the PR.

### Leaving an unfinished estimate (SSPMW-64 / SSPMW-69)

The estimate page uses the existing shared `ConfirmationDialog` when a customer
tries to leave through site links, Cancel, or browser Back/Forward with entered
details or selected photos. Incomplete and invalid entries count as data; the
hidden honeypot does not. Clearing all entered values and removing photos turns
the guard off. Moving between estimate steps or same-page anchors does not prompt.

**Cancel**, Escape, and closing the dialog keep the current step and all data.
**Discard** resumes the intended navigation. Leaving unmounts the request page,
clearing its in-memory details, photos, upload session, and handoff. Uploaded,
unattached files remain subject to the existing abandoned-upload cleanup.

Refresh, tab closing, and full document navigation use the browser's native
`beforeunload` warning while data exists. Its wording and availability are
browser-controlled, especially on mobile. No draft is persisted across a confirmed reload.

`client/src/main.tsx` uses `createBrowserRouter` / `RouterProvider` so the existing
App route tree supports `useBlocker`. Tests mounting the estimate page must likewise
use a data router, such as `createMemoryRouter`.

`useEstimateLeaveGuard(hasData)` returns `{ blocker, markSubmitted, startNewRequest }`.
The estimate page calls `markSubmitted()` only after confirmed server submission,
before navigating away from the personalized Thanks page. This permits immediate
navigation and disables both warnings. Starting another request clears the old
draft/photos and calls `startNewRequest()` on the mounted page. The photo handoff,
review and failed submissions remain protected.

Browser coverage: `npx playwright test e2e/estimate-leave-guard.spec.ts --project=chromium`
and `npx playwright test e2e/estimate-review-confirmation.spec.ts --project=chromium`.
The spec captures desktop and phone versions of the dialog in `test-results/`.

## Final estimate submission (SSPMW-70 / SSPMW-75 / SSPMW-77 / SSPMW-80)

Apply `20261111000000_submit_estimate_request.sql` after the existing photo migrations.
It adds nullable submission ID/hash columns (legacy/sample rows need no changes) and a
service-role-only transaction function. Existing RLS and owner-only signed photo viewing
remain in force. No customer record is created.

`POST /api/estimates` accepts a flat JSON body:

```ts
const payload = {
  ...handoff.details,
  ...handoff.spamCheck,
  submission_id: crypto.randomUUID(),
  photoSession: handoff.photoSession,
  photos: handoff.photos,
};
```

The caller must retain this exact payload and ID through network failures and retries.
Create a new ID only for a new request or edited details, never automatically on timeout.
Do not log the payload, session token or receipts. `photoSession` defaults to `null` and
`photos` to `[]`; keep any existing session even if every photo was removed.

A final request accepts at most **10 photos**, using shared `MAX_ESTIMATE_PHOTOS`.
`estimateSubmissionSchema` refuses an oversized array with HTTP 400 before inquiry
lookup, photo verification, saving, or emails. `prepareSubmission` also checks the
count before session verification or any storage call; the older `attachPhotos`
entry point enforces the same bound. For accepted 1 MiB uploads, normal verification reads
at most 10 MiB for a submission. The future review UI should use the shared constant
for immediate selection feedback; the server remains authoritative.

The server runs the IP limiter, honeypot, current service-area check, shared final schema,
and signed photo/byte checks. It stores all validated customer strings as submitted,
`lead_source`, `in_service_area = true`, and `status = 'new'` (displayed as New).
The existing database sequence and unique constraint assign INQ numbers; gaps are normal.
Inquiry creation and photo finalization commit together. Duplicate submission IDs are
serialized in Postgres across server instances, not held in an in-memory map.

| HTTP      | Result                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| 201       | `{ success: true, inquiry_number: "INQ-1049" }`; same response for exact saved retries                             |
| 400       | Shared validation errors, including `fieldErrors` for Step 1 fields and `formErrors` for submission/photo metadata |
| 401 / 403 | Invalid/expired photo capability or another session's receipt                                                      |
| 409       | Same submission ID with a different payload, a missing/changed uploaded object, or conflicting photo links         |
| 422       | Outside service area, with `code: "outside_service_area"`                                                          |
| 429       | Existing IP limit; respect `Retry-After`                                                                           |
| 503       | Area lookup, storage or database unavailable; retry the exact payload                                              |

A filled honeypot retains SSPMW-95's fake `{ success: true }` response, with no save/email.
No browser-provided status, customer ID, INQ number or service-area flag is accepted.

After a newly committed inquiry, Resend receives separate messages:
**Estimate request received** to the customer and **New estimate request: INQ-…** to
`CONTACT_OWNER_EMAILS`. Both reuse `RESEND_API_KEY` and `RESEND_FROM_EMAIL` from the
existing contact setup. Keep all three valid settings together, or leave all three blank.
With all three blank, estimates still save and each unsent notification is logged;
the contact endpoint retains its existing 503 behavior.

Each email has an inquiry-specific idempotency key and a ten-second timeout. Both sends
are awaited together so serverless execution can finish them; "non-blocking" means an
email error cannot fail or undo the save. Failure logs include inquiry ID/number,
notification kind, a fixed `reason`, and a numeric `httpStatus` when available.
Reasons are `http_error`, `not_configured`, `invalid_response`, `timeout`,
`request_error`, or `unknown_error`. Request errors can include network failures;
provider bodies, exception messages/stacks, arbitrary error names, customer fields,
credentials, and tokens are never logged. Exact submission retries never resend mail, including after
the provider's idempotency window. Delivery is best effort: a crash after commit or an
email failure has no automatic retry worker in this story. Resend acknowledgement is
not proof of inbox delivery. SSPMW-197 supplies the filtered customer receipt below;
SSPMW-206 supplies the owner summary and its inquiry detail link.

The customer receipt includes only the filtered first name and item, saved INQ number,
fixed confirmation/next-step wording, and business contact information. It omits other
submitted fields and photo credentials. Keep the photo cap and bounded failure-log
context when integrating dependencies; the shared Resend sender preserves HTTP status
in `EmailDeliveryError`.

PRs #56, #65, #66, and #68 have merged into main, and PR #69 now targets main.
This integration retains the inquiry and decline-email options, estimate submission
wiring, shared exports, customer receipt, and owner notice. Complete local checks,
Actions CI on the integration head, and reviewer re-approval before merging this PR.

Run the ordinary checks plus database tests against local Supabase with all migrations:

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npm run db:migrate
npm run db:test
```

The concurrency tests use real, separate Postgres connections. Set
`SUBMISSION_TEST_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres`
in the shell, then run `npm run test:submission-db`. They refuse hosted databases, remove
only their own test rows, and leave normal number-sequence gaps. A missing URL fails the
explicit command; ordinary `npm test` skips this suite when no URL is provided. CI runs
it after the existing RLS and seed checks.

Staff-account database tests use isolated local Supabase Auth users to verify role changes,
removal, session revocation and concurrent owner protections. Set
`STAFF_MANAGEMENT_TEST_DATABASE_URL` to the local database URL, then run
`npm run test:staff-management-db`:

```sh
STAFF_MANAGEMENT_TEST_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres npm run test:staff-management-db
```

Replace `54322` with the PostgreSQL port configured for your local Supabase instance if it
differs. The test refuses hosted databases and cleans up only its own test accounts.

Manual backend acceptance still requires a test request on dev/staging: confirm one New inquiry,
its source and photos through an owner signed view; verify both emails arrive. Repeat
with Resend forced to fail and confirm 201 plus the saved inquiry and sanitized logs.
Retry the original request and confirm the same INQ number with no duplicate inquiry or
emails. The `/estimate` page now submits through the API and presents confirmation,
error/retry and success states; verify these in the browser as part of UI acceptance.

### Customer receipt (SSPMW-197 / SSPMW-201)

`server/src/estimateReceiptEmail.ts` builds the receipt sent to the trimmed email
address on the submitted form. It confirms the first name, saved INQ number and
item, explains that the request will be reviewed, and includes the shared business
phone number. The HTML version uses 18px body text, a fluid single-column layout
and a tappable phone link. A complete plain-text fallback is included. The footer
shows Carmichael, CA, with no business street address.

The receipt reuses `server/src/lib/resendEmail.ts` and the same server-only Resend
settings as contact messages. Replies go to `CONTACT_OWNER_EMAILS`. Customer text
is HTML-escaped, and link-like names/items use neutral fallback wording through
the same filter as decline emails. The receipt omits service addresses, contact
details, descriptions, internal notes and photo credentials. N9 (SSPMW-173) will
supply the shared branded layout once available; the receipt layout is provisional.

No new environment settings or database migrations are required. The existing
submission handler sends only after a newly committed inquiry, isolates receipt
failure from the owner notice, and returns the saved INQ number with HTTP 201 even
when sending fails. Exact submission retries never send a second receipt.

Focused checks: `npm run test -w server -- test/estimateReceiptEmail.test.ts test/estimateSubmission.test.ts test/declineEmail.test.ts test/contactBackend.test.ts`.
Run the repository lint, format, typecheck and unit-test checks as well.

For staging acceptance, submit a new estimate through `POST /api/estimates`
(SSPMW-44 still owns the review-screen connection). Verify one saved inquiry and
the customer's receipt, including the actual name, INQ number, item and business
phone. Inspect the email at phone and desktop widths and retain screenshots for
review. Force the receipt send to fail in an isolated test environment: confirm
HTTP 201, the saved inquiry, the independent owner notice attempt and a sanitized
receipt-failure log. Retry the exact submission and confirm no duplicate inquiry
or emails. Tests cover these paths with a mocked provider; they do not establish
staging delivery.

### Owner estimate notice (SSPMW-206 / SSPMW-211)

`server/src/ownerNoticeEmail.ts` builds the plain-text summary sent to
`CONTACT_OWNER_EMAILS` after a new estimate is committed. It includes the saved INQ
number, customer name, item, city, a readable label for what happened, and a direct
link to `/portal/inquiries/<saved inquiry UUID>`. The summary omits contact fields,
service addresses, free-form descriptions, internal notes and photo credentials.
Photos are never attached. Full details and private photo viewing stay in the
owner-only portal. N9 (SSPMW-173) will provide the shared branded layout once available.

Set `OWNER_PORTAL_ORIGIN` in `server/.env` and in the intended Vercel environment.
Use the exact HTTPS origin that hosts the SSPMW-144 detail page, with no path,
trailing slash, query, fragment or credentials. For local testing, use
`http://localhost:5173`; HTTP is restricted to `localhost`, `127.0.0.1` and `[::1]`.
Each preview, staging, or production environment must use the origin that hosts
its integrated inquiry detail route. Restart the server after changing this setting.

The origin comes only from server configuration, never a request header or submitted
field. The portal and sender share `shared/src/inquiryLinks.ts` so both use the same
encoded inquiry path. The link contains the inquiry ID, with no login token or signed
photo URL. A signed-out owner goes through staff login and returns to that inquiry;
an employee remains blocked by the owner-role check.

The notice uses the shared Resend sender, the existing verified From address, and a
per-inquiry `estimate/<UUID>/owner` idempotency key. Missing or invalid portal settings
produce a fixed warning at startup in both the local and Vercel entry points, without
echoing the configured value. They fail only the owner send after saving, with reason
`not_configured`; they do not stop startup, undo the inquiry, block the independent
customer receipt, or change the successful HTTP 201 response.
The server logs inquiry identifiers, the failed notification kind, a fixed reason and
an HTTP status when available, without provider response bodies or customer fields.
The existing exact-payload retry path never sends either email again, including after a send failure.

Focused server checks:
`npm run test -w server -- test/ownerNoticeEmail.test.ts test/estimateSubmission.test.ts test/vercelEntry.test.ts test/inquiries.test.ts test/inquiryDetailBackend.test.ts`.
The client check is `npm run test -w client -- src/pages/InquiryEmailLink.test.tsx`.
Also run the ordinary repository checks and Playwright smoke tests. The inherited
leave-guard test selects SSPMW-92's required lead source before advancing to photos.

For manual acceptance, submit to the integrated API using test recipients, confirm
one New inquiry and the owner summary, and open its link both signed in and signed out.
Verify the exact INQ number and item after login, and verify an employee cannot view
it. Opening a New inquiry can mark it Reviewed (`contacted`) through SSPMW-144's
existing behavior; check initial `new` status before visiting the detail page.
Repeat the exact payload and confirm the original INQ number and no extra emails.
With only the portal setting absent in an isolated development run, submit a new ID
and confirm HTTP 201, the saved inquiry, an owner-failure log, and the independent
customer receipt. Restore the setting and restart afterward. Staging delivery and
link navigation require the deployed inquiry detail route and intended Resend
configuration; local tests do not establish staging acceptance.

## Contact messages (SSPMW-268 / SSPMW-364)

Public `POST /api/contact-messages` accepts `name`, `message` (up to 500 characters),
and at least one of `phone` or `email`. The Contact page and API share the email,
phone, and message-length rules. Valid US phones are stored as `+1` followed by
10 digits; empty optional contact fields become SQL `null`.

Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (a verified bare sender address), and
`CONTACT_OWNER_EMAILS` (comma-separated owner addresses) in `server/.env` and the
deployed API environment. Set all three together and restart the API. Empty
recipient entries are ignored; at least one valid address is required. If all
three settings are blank, the contact route is unavailable and other routes run.

HTTP 201 means the message was saved with its creation time. The server then
attempts the plain-text N6 owner notification; failed notifications are logged
with the saved message ID and still return 201, so the page shows receipt instead
of prompting duplicate submissions. Validation failures return 400 with inline
field errors; configuration or save failures return 503. Notification acceptance
does not prove inbox delivery. N9 branding will be adopted when available.

## Decline email (SSPMW-215)

`server/src/declineEmail.ts` builds and sends the email a customer gets when an owner declines their
estimate request: a short plain-text message with their first name, inquiry number, item and the
business phone number. Internal notes are never included. The decline action (SSPMW-172, below)
sends it.

Because the form doesn't verify email addresses, a name or item that looks like a link, an email
address, a domain or a phone number (or runs long) is replaced with a plain word, so spam text isn't
resent from the business's domain. Words joined by a dot only count as a domain when the ending is a
real top-level domain, so names like "Mr.Smith" are kept. The check also catches phone numbers written with other dashes,
`~` or non-ASCII digits, and links hidden with invisible characters, which are dropped from the text
that is sent. The decline dialog lets the owner decline spam without emailing. The email uses the same
Resend settings as contact messages (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`), and replies go to
`CONTACT_OWNER_EMAILS`. Both emails send through `server/src/lib/resendEmail.ts`. The wording is a
draft until Girlie and Todd approve it.

Each send uses a Resend idempotency key made from the inquiry and the address, so within 24 hours a
retried decline doesn't email the customer twice (`sent` or `already_sent`), while a decline sent
again after the address was corrected reaches the new address. If another send for the same decline
is still running, the result is `failed`, and retrying is safe.

## Declining an estimate request (SSPMW-172)

On an estimate request's detail page, an owner can decline a New or Reviewed request. The dialog
asks for confirmation and has an "Email the customer" box, ticked by default, so spam can be declined
without emailing. Cancel, the close button and Escape change nothing.

`POST /api/inquiries/:inquiryId/decline` (owners only) takes `{ "notifyCustomer": true | false }`
and nothing else. It saves the status as `closed` (shown as Declined) first, then calls
`notifyCustomerOfDecline`, so a failed email never undoes the decline. The answer is
`{ "status": "closed", "email": ... }`, where `email` is `sent`, `already_sent`, `no_email`,
`unavailable`, `failed`, or `skipped` (the owner unticked the box). The page shows the owner whether
the customer was emailed, and offers "Try sending the email again" for `failed` and `unavailable`.
Declining an already declined request saves nothing new and only resends, which the idempotency key
keeps to one email. An accepted request answers 409 and is never declined.

Declined requests no longer appear in the estimate requests list (`GET /api/inquiries`) or its
total. There is no view of declined requests yet; a declined request can still be opened by its
link.

## Customer list (SSPMW-338)

`/portal/customers` lists customers for owners, by last name. The search box matches part of a name
(either order, any case) or, when the search is only phone characters, part of the phone number's
digits, so `555-01` finds `(916) 555-0142`. Filters are the last job date range and the status (New or
Repeat). The search, filters and page live in the URL, so a filtered list can be refreshed or shared.

`GET /api/customers` (owners only) takes `page`, `pageSize` (10, 25 or 50), `search` (up to 100
characters), `status` (`new` or `repeat`), and `from` / `to` (`YYYY-MM-DD`, last job date,
inclusive). It answers `{ customers, total, page, pageSize }`, and 400 for anything else.

The rules live in the database function `public.list_customers`
(`supabase/migrations/20261129040000_list_customers.sql`):

- Soft-deleted customers (`deleted_at` set) never appear.
- **Jobs** counts jobs that are not cancelled. **Repeat** is two or more of them (K8, SSPMW-379);
  anything less is **New**. Change it there and in `REPEAT_CUSTOMER_MIN_JOBS`
  (`shared/src/customerList.ts`) together.
- **Last job** is a job's completed date, else its scheduled date, else the day it was created, latest
  across jobs that are not cancelled.
- The function runs with the caller's rights, so Row Level Security applies: an employee or inactive
  user calling it with their own token gets no rows. `supabase/tests/list_customers.test.sql` covers
  this along with search, filters and paging.

The sample data gives each customer one job, so every sample customer shows as New until more jobs
are added.

## Adding a customer (SSPMW-363)

`/portal/customers/new` (owners only) adds a customer who called, texted or came from Yelp, Google
or a referral. First and last name are required, plus a phone number or an email. The form and the
server both check the details with `newCustomerSchema` in `shared/src/newCustomer.ts`, so a request
that skips the browser check is refused the same way. There is no Social Security number field, and
unknown fields are refused.

`POST /api/customers` answers:

- `201 { "customer": { "id", "firstName", "lastName" } }` when saved. The page goes back to the
  customer list and shows a "was added" toast.
- `400 { "error", "fieldErrors", "formErrors" }` for missing or invalid details.
- `409 { "error", "field": "email" | "phone" }` when an active customer already has that email
  or phone number. The page shows an "already exists" banner and marks the field.
- `503` when the save fails. What the owner typed is kept so they can retry.

The duplicate check is the same find-or-create Accept uses (`matchOrCreateCustomer`, SSPMW-385,
see "Finding or creating a customer"): email ignoring case, then phone by its digits
(`(916) 555-0142` matches `+1 916-555-0142`), skipping soft-deleted customers. The check and the
save happen in one locked database call, so two saves of the same new person at the same moment
leave one customer and the other gets the 409.

The customer list (`/portal/customers`, SSPMW-338) has an "Add customer" button that opens the form.

## Database

The schema lives in `supabase/migrations` and is only changed through migration files in a pull request, never by hand in the Supabase dashboard. The `db:migrate` and `db:reset` scripts only touch the local database (`--local`).

### Local Supabase values for `server/.env`

After `npm run db:start`, run `npx supabase status`. It prints the local API URL (`http://127.0.0.1:54321`) and both keys. Copy them into `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Local Auth redirects go to `http://localhost:5173`, the client dev server, and password reset links open `/staff/reset-password`.

### Supabase Auth settings

Local Auth settings come from `supabase/config.toml`. After changing that file, run `npm run db:stop` and `npm run db:start` so local Supabase picks it up. Set the same values in each hosted Supabase project (dev, staging, production) under **Authentication** in the dashboard:

- **URL Configuration:** the Site URL is that environment's website address, and **Redirect URLs** includes `<site address>/staff/reset-password` and `<site address>/staff/set-password`, so the password reset email opens Reset password and the staff invite email opens Set password.
- **Sign In / Providers > Email:** minimum password length of 8, to match the Reset password page, and email OTP expiration of 3600 seconds, because the pages say reset links work for 1 hour.
- **Emails > SMTP Settings:** send through Resend (SSPMW-354). The built-in sender only allows 2 emails per hour. When the hourly email limit is used up, Forgot password still shows "Check your email" (so it never reveals who has an account), but no email goes out.
- **Emails > Templates > Reset Password** and **Invite user** (N4, SSPMW-354): keep the link as `{{ .ConfirmationURL }}`. The Reset password and Set password pages read the sign-in from that link.

Locally, Auth emails such as password resets never leave your computer. Open http://127.0.0.1:54324 to read them. `npm run verify:password-reset` checks the whole reset flow against local Supabase: the email arrives, its link opens `/staff/reset-password`, the new password signs in, the old one stops working, and a used link shows as expired. It uses the `server/.env` values.

### Adding staff by invite (SSPMW-271 / SSPMW-276 / SSPMW-279 / SSPMW-281)

On **Staff accounts**, an owner chooses **Add employee** and enters a full name, email and role (Employee or Owner). Missing fields and an invalid email show errors in the dialog, and nothing is sent. The person gets an invite email with a set-password link, so no one has to share a password.

- Owner-only `POST /api/staff/invite` takes `{ "fullName", "email", "role" }`. The server checks the body again with the shared `staffInviteSchema` (`shared/src/staffInvite.ts`), even though the dialog already checked it. Employees get 403 before the body is read.
- The server invites through the Supabase Admin API (`auth.admin.inviteUserByEmail`) with the service role key, which never leaves the server. Supabase Auth sends the email through its SMTP settings (Resend, SSPMW-354). Then the server adds the `staff_profiles` row with the chosen role and status `active`, and the person shows on the list with Last login "Never". If the row cannot be added, the new account is deleted so its link stops working.
- The link opens `/staff/set-password`. The address comes from `OWNER_PORTAL_ORIGIN`, never from request headers, so set it in each environment. Without it, or if a hosted project's Redirect URLs leave Set password out, Supabase sends the link to the Site URL. A working link is still forwarded to Set password, but an expired or used one lands on the home page with no message, because Supabase's error does not say which email it came from.
- Set password is the Reset password screen with its own wording. It checks that the link's session belongs to the invited account, saves the password, signs the link session out and sends the person to Staff login.
- Invite links work for 1 hour (the email OTP expiration). Inviting the same email again before they set a password sends them a new link. Their account, name and role stay as they were, and the dialog says the invite was sent again. The expired-invite screen tells the person to ask the owner who invited them for a new invite. It has no **Send a new link** button, because Forgot password is for people who already set a password.
- An email that already belongs to a signed-up account gets 409 on the email field. A used-up Auth email limit gets 429.

| HTTP | Result                                                                                   |
| ---- | ---------------------------------------------------------------------------------------- |
| 201  | `{ staff, resent }`. `staff` is the Staff accounts row. `resent` is true for a re-invite |
| 400  | `fieldErrors` for `fullName`, `email` or `role`, or `formErrors` for extra fields        |
| 403  | Not an active owner                                                                      |
| 409  | The email already has an account                                                         |
| 429  | Supabase Auth's hourly email limit is used up                                            |
| 503  | Supabase could not send the invite or save the profile                                   |

Apply `20261129050000_grant_service_role_staff_profiles_insert.sql`. It grants the service role INSERT on `staff_profiles`, and `supabase/tests/staff_profiles_service_role.test.sql` checks that employees still cannot add staff. `npm run test:invite-flow` runs the whole flow against a local Supabase stack: the owner invites, the email arrives, its link opens Set password, the person saves a password, signs in and gets the chosen role. It also checks that employees and bad input are refused and send nothing. CI's **Staff invite flow test** job starts Supabase and runs it.

### Finding or creating a customer (SSPMW-385)

Code that needs "this person's customer record, or a new one" calls `matchOrCreateCustomer` (`server/src/matchOrCreateCustomer.ts`), which runs the database function `public.find_or_create_customer`. It matches an active customer by email (ignoring case and spaces), then by phone digits (`(916) 555-0142` matches `+1 916-555-0142`), and inserts a new customer only when neither matches. The lookup and the insert happen in one transaction that locks on the email and phone, so two requests for the same new person at the same moment leave one customer. Accept and create job and Add customer both use it. Only the server's service role can call the function; its tests are in `supabase/tests/find_or_create_customer.test.sql`.

### Making schema changes

1. `npm run db:start` to start the local database (Docker Desktop must be running).
2. `npm run db:migration -- add_example_table` to create a migration file.
3. Write the SQL in the new file in `supabase/migrations`.
4. `npm run db:migrate` to apply it to your local database. Your local data is kept.
5. Commit the migration file and open a pull request.
6. Optional: `npm run db:reset` to check the schema rebuilds cleanly from every migration. This deletes your local data.

Give new migrations a timestamp later than the newest on `main`; never rename one
already applied to a shared database. The Supabase GitHub integration deploys migrations
automatically on merge to `main`.

If a migration changes a table that `supabase/seed.sql` fills (customers, customer_notes, inquiries, jobs, job_steps), update the seed in the same pull request. `db:reset` runs it after the migrations.

Every migration that creates a table, view, sequence or function must also grant access to it. The hosted Supabase projects don't grant new objects to the API roles automatically, but local Supabase does, so a missing grant works locally and then returns 403 `permission denied for table ...` on the hosted project.

- Tables: enable row level security and add policies, then grant `authenticated` and `service_role` only the operations they use. `anon` never inserts, updates or deletes, and only reads tables that have an anon read policy (use column grants when some columns are private).
- Views: select only.
- Sequences: `usage, select` for each role that inserts into the table.
- Functions: `revoke all ... from public`, then `grant execute` only to the roles that call it.
- Add checks for the new grants to `supabase/tests` (see `data_api_grants.test.sql`). Test what a role can't do, because local Supabase lets every role do everything by default.

### Repeat customers (SSPMW-379)

A customer is **Repeat** once they have two or more jobs with status `completed`. Scheduled, in-progress and cancelled jobs do not count, and nobody sets Repeat by hand.

The rule is defined once, in the `public.customer_repeat_status` view: one row per active customer with `completed_job_count` and `is_repeat`. The customer list, customer profile, dashboard summary and customer report read it (join on `customer_id`) instead of counting jobs themselves, so they always agree. It uses the Row Level Security of `customers` and `jobs`, so only owners and the server can read it.

In the portal, show the status with `CustomerStatusBadge` (`client/src/components/customers`), which takes `completedJobCount` from the view. The same threshold is `REPEAT_CUSTOMER_MIN_COMPLETED_JOBS` in `shared/src/customerRepeat.ts`; change it together with the view. `server/test/customerRepeatRule.test.ts` fails if the view's threshold or counted status stops matching the shared constants.

## Environments and sample data

Each environment has its own Supabase project, so no two environments share a database. A project's ref is the part of its URL before `.supabase.co`.

| Environment | Database                                                             | App                                           | Variables come from                     |
| ----------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------- |
| Dev         | Local Supabase (`npm run db:start`) or the team's shared dev project | `npm run dev:server` and `npm run dev:client` | `server/.env` and `client/.env`         |
| Staging     | Its own Supabase project for client demos (SSPMW-227)                | Vercel preview deploy                         | Vercel Preview environment variables    |
| Production  | Its own Supabase project with real customer data (SSPMW-365)         | Vercel production deploy                      | Vercel Production environment variables |

Every environment sets the same variables with its own values:

- `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server) and `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (client build) point at that environment's own Supabase project. Never copy one environment's keys into another.
- `CLIENT_ORIGINS` is that environment's site address (`http://localhost:5173` in dev).
- `NODE_ENV` is `development` in dev and `production` in staging and production builds.
- The `SEED_*` variables only go in a developer's `server/.env`. Never add them to Vercel.

### Staging setup and verification (SSPMW-227)

The existing hosted PMW Website Redesign Supabase project is used for
staging. Developers use local Supabase through Docker. Production will
use a separate Supabase project under the client's account.

#### Git branches and deployment environments

| Git source                         | Deployment target                                 |
| ---------------------------------- | ------------------------------------------------- |
| Local development                  | Local React, Express, and Supabase through Docker |
| Feature branches and pull requests | Vercel Preview with staging Supabase              |
| `main`                             | Vercel Production once production is configured   |

Vercel Preview requires these environment variables:

- `SUPABASE_URL` (server)
- `SUPABASE_SERVICE_ROLE_KEY` (server-side secret)
- `CLIENT_ORIGINS` (allowed website origins)
- `VITE_SUPABASE_URL` (client)
- `VITE_SUPABASE_PUBLISHABLE_KEY` (client)

Never expose the service role key through a `VITE_` variable.
Configure Preview and Production environment variables separately.

#### Staging verification

The initial staging deployment was verified for:

- Homepage and static assets
- `/api/health` endpoint
- Supabase authentication
- Staff login and logout
- All 10 approved database migrations, confirmed with
  `supabase migration list`

Only apply database migrations to staging after their pull requests
have been approved and merged into `main`. Do not apply unmerged
database changes or destructive operations to staging.

Protected staff API authorization requires separate verification
after the staff profile permission fix is merged.

#### DigitalOcean retirement

DigitalOcean is the legacy hosting platform. Its resources must be
confirmed shut down before the hosting migration is marked complete.
The Vercel migration is tracked separately under SSPMW-387.

### Sample data

`supabase/seed.sql` holds the sample data shown in the Figma mockups: customers such as Margaret Lewis, inquiries such as INQ-1048, and jobs J-1001 to J-1005. Running it again puts those rows back to their sample values instead of adding copies. Rows created in the app, such as extra jobs, notes or steps, are left alone.

- **Local:** `npm run db:reset` loads it automatically. To load it without wiping your data, run `npm run db:seed` (if your `server/.env` is older than this script, copy the `SEED_` lines from `server/.env.example` first).
- **Dev or staging:** get the project's connection string from the Supabase dashboard (**Connect**, Session pooler). Apply the migrations first with `npx supabase db push --db-url "<connection string>"`. Then run the seed with that string and the project's ref, either by setting `SEED_DATABASE_URL` and `SEED_ALLOWED_PROJECT_REFS` in `server/.env` or for one run only:

  ```bash
  SEED_DATABASE_URL="<connection string>" SEED_ALLOWED_PROJECT_REFS=<ref> npm run db:seed
  ```

  It prints how many sample customers, inquiries and jobs are in the database (7, 5 and 5).

- **Production:** never seeded. `npm run db:seed` refuses any Supabase project that is not in `SEED_ALLOWED_PROJECT_REFS`, refuses anything in `SEED_BLOCKED_PROJECT_REFS`, and refuses to run when `NODE_ENV` is `production`. The connection string may only add `?sslmode=`, so it can't point the seed somewhere other than what was checked. Don't run `seed.sql` by hand there, and don't use `supabase db push --include-seed`, `supabase db reset --linked` or `supabase db reset --db-url`, which also run it. Leave `PGOPTIONS` unset; the seed refuses to run with it.

Seed a new dev or staging database before creating jobs or inquiries in the app, so J-1001 to J-1005 and INQ-1044 to INQ-1048 are still free. If they are taken, the seed stops without changing anything and says so. After seeding, new jobs and inquiries continue from the next number (J-1006, INQ-1049).

`npm run test:seed` checks the rerun behavior above automatically. It runs the seed twice against `SEED_TEST_DATABASE_URL` (for local Supabase, `postgresql://postgres:postgres@127.0.0.1:54322/postgres`) and confirms there are no copies, edited sample rows go back to their sample values, rows made in the app are left alone, and new numbers start after the samples. It only runs against local Supabase (the same check as `npm run db:seed`), and everything it does (including restarting the number sequences) happens in one transaction that is rolled back, so the database is left as it was. CI runs it in the RLS job. If a migration changes a seeded table, update `seed.sql` and run this test.

## Design tokens

Colors, fonts, text styles, spacing, radius and shadows come from the Figma design system page and live in `client/src/styles/theme.css`. Run the client and open http://localhost:5173/design-tokens to see them all (development only).

- Colors: `bg-dark-brown`, `text-neutral-600`, `bg-amber`, `border-neutral-300`, and so on. Tailwind's default palette is turned off, so only brand colors exist.
- Text styles: one class per Figma text style, for example `type-h1`, `type-body-lg`, `type-button`, `type-overline`. Use `type-body-lg` for paragraphs on public pages.
- Spacing: Tailwind's normal scale (4px steps) matches Figma, so `p-3` is 12px and `px-20` is 80px.
- Never hard-code hex values or arbitrary colors like `bg-[#123456]`. A test fails the build if you do.

## Contact form preview

In `client/.env`, set `VITE_CONTACT_FORM_STUB=success` or
`VITE_CONTACT_FORM_STUB=failure` and restart `npm run dev:client`.
These development-only previews simulate the sending and result states without
saving or emailing messages. Leave the value empty to use the API.
Production builds always use the API, even if a stub is configured.

## Testimonials preview

For local screenshots, set `VITE_TESTIMONIALS_STUB=success` in
`client/.env.development.local`, restart `npm run dev:client`, and open
`/testimonials`. Three sample cards show five stars, four stars, and five outlined
stars labeled "Not rated". Submitting the form simulates sending and success without calling the
API or saving a database row. Use `failure` to preview a failed submission.

Remove the value and restart Vite to use the real API again. Production builds
always use the API and exclude these sample cards.
Before running browser tests, stop any preview-enabled Vite server so Playwright
can start its own server with the preview disabled.

### Public testimonial protections

- `GET /api/public/testimonials` returns at most the newest 50 approved records
  with publish permission, ordered by submission time and ID. Older records are
  retained in the database but are not returned by this endpoint. Pagination is
  not implemented.
- List reads allow 60 requests per visitor per minute; submissions retain their
  separate limit of five per visitor per minute. Over-limit requests receive
  HTTP 429, a friendly message, `Retry-After`, and `Cache-Control: no-store`,
  without calling the testimonial database backend.
- The form sends the off-screen `pmw_extra` honeypot. It is excluded from keyboard
  and screen-reader navigation and marked `autocomplete="off"`. A filled trap gets the
  normal-looking success reply, but nothing is saved. Empty or omitted traps
  proceed to validation; the field is removed before validation and never saved.
  Logs record only a generic dropped-submission message, without customer data.

These protections reuse the estimate form's rate limiter and honeypot middleware.
IPv4 addresses count individually; IPv6 visitors count by /64 network. Counters
live in each server instance's memory, reset on restart, and are separate across
instances. The existing `TRUST_PROXY_HOPS` setting must match the hosting proxy
so requests are counted against the visitor's address. The honeypot catches bots
that fill hidden fields; scripts that omit it still face the submission limit.

## Workflow

1. Pull the latest `main`, then create a branch named after the Jira key: `SSPMW-123-short-description`.
2. Commit with the Jira key in the message, e.g. `SSPMW-123 add estimate form`.
3. Push the branch and open a pull request into `main`. Fill in the PR template.
4. CI must pass and one teammate must approve before merging. Direct pushes to `main` are blocked.

## Deploying (Vercel)

The application is hosted on Vercel using one project:

- `client/`: React and Vite frontend, built into `client/dist`.
- `api/index.ts`: Vercel serverless entry point for Express.
- `server/`: Existing Express application and API routes.
- `shared/`: Shared validation package.
- `vercel.json`: Build configuration, API rewrites, and SPA routing.

### Requirements

- Node.js 22.x
- Vercel account and CLI
- Hosted Supabase project with authorized credentials

### Environment variables

Configure the following in the Vercel project settings:

| Variable                        | Purpose                         |
| ------------------------------- | ------------------------------- |
| `SUPABASE_URL`                  | Hosted Supabase project URL     |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server-only secret for Supabase |
| `CLIENT_ORIGINS`                | Allowed frontend origins        |
| `VITE_SUPABASE_URL`             | Public Supabase URL for React   |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public Supabase publishable key |

For contact submissions, also configure `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `CONTACT_OWNER_EMAILS` in the intended Vercel environment, as described in the contact setup above. The serverless entry initializes the contact backend when these settings are present. Without them, the contact endpoint returns 503 while other routes remain available.

Never expose `SUPABASE_SERVICE_ROLE_KEY` through a `VITE_` variable or commit it to Git.

The serverless API automatically adds exact HTTPS origins for `VERCEL_URL` (unique deployment), `VERCEL_BRANCH_URL` (stable branch alias), and `VERCEL_PROJECT_PRODUCTION_URL` (production address) when set. These system variables contain hostnames without a scheme. Enable Vercel system environment variables for this behavior. Other origins remain blocked.

For additional custom domains, configure their exact origins in `CLIENT_ORIGINS`.

Preview and Production environment variables must be configured separately. Configure the hosted project as described in [Supabase Auth settings](#supabase-auth-settings).

### Branches and environments

After connecting Git integration, set the Vercel Production Branch to `main`:

- Merges to `main` deploy to **Production** using Production environment variables.
- Non-production branches and pull requests deploy to **Preview** using Preview environment variables. This includes `SSPMW-387-vercel-deployment` and `SSPMW-227-staging-setup` while they remain active.
- Use a selected branch's stable Preview URL for staging verification, with Preview variables pointing to staging Supabase. This does not create a separate custom Staging environment. Configure Production credentials independently before cutover.

Verify the Git integration and Production Branch setting in Vercel; repository configuration alone does not establish them. See [Vercel environments](https://vercel.com/docs/deployments/environments).

### Hosting plan before launch

[Vercel Hobby](https://vercel.com/docs/plans/hobby) is limited to personal, non-commercial use. Before launching the client's business website, discuss this restriction with the professor and client and agree on a suitable commercial hosting plan. Do not assume the class project makes a commercial launch eligible for Hobby.

### Initial setup

From the repository root:

```bash
npx vercel login
npx vercel link
```

Select the repository root (`./`) as the code directory.

Git integration may require approval from the GitHub organization administrator.

### Local verification

```bash
npm ci
npm run build -w client
npm run build -w server
npm run lint
npm run typecheck
npm test
```

The root `npm run typecheck` command checks both server source and `api/index.ts` through `server/tsconfig.typecheck.json`. The server build still uses its original configuration and emits `server/dist/index.js` for local startup.

### Preview deployment

Run:

```bash
npx vercel deploy
```

Note: Vercel may assign a new project's first deployment to Production. Later deployments without `--prod` use Preview.

After deployment, verify these URLs using the generated Preview deployment address:

- `/` — React homepage
- `/staff/login` — React Router fallback
- `/api/health` — Express health endpoint

For deployments protected by Vercel Authentication:

```bash
npx vercel curl /api/health --deployment <deployment-url> -i
npx vercel curl /staff/login --deployment <deployment-url> -i
```

Expected API health response:

```json
{ "status": "ok" }
```

Confirm the website's JavaScript and CSS assets load successfully. Test authentication and password reset; the reset email should open `/staff/reset-password`. Test a contact submission as well: `/api/health` does not verify contact backend wiring or email delivery.

### Production deployment

Production deployment requires the correct Production environment variables, authorized deployment access, and successful testing.

When approved:

```bash
npx vercel deploy --prod
```

Do not remove or shut down the existing DigitalOcean application until the team approves the migration and verifies the replacement deployment.
To verify the API locally, configure the required environment variables, start the backend with `PORT=8080`, and request `http://localhost:8080/api/health`.

## Testing and CI (SSPMW-232)

The client uses Vitest with jsdom and React Testing Library. The server uses Vitest
with Supertest. Playwright runs a real Chromium browser against the local Vite
web server, which Playwright starts automatically. The public homepage smoke test
does not require a running Supabase database or Express API.

From the repository root:

```bash
npm ci
npm test                    # Both workspaces' Vitest suites
npx playwright install chromium
npm run test:e2e           # Playwright starts and stops Vite automatically
```

For debugging locally, run `npm run test:e2e -- --headed`.
GitHub Actions runs the existing **Lint, format, and test** check and the new
**Playwright smoke test** check on each PR to `main`.

A repository admin must mark both job checks as required under the `main`
branch protection rule (or repository ruleset) before a failing test can
prevent merging. Use the exact check names above after an initial PR run.

### Customer profile (SSPMW-350 / SSPMW-357 / SSPMW-358)

Owners can open `/portal/customers/<customer UUID>` directly or follow a customer
name in the list. The list uses `customerProfilePath(customer.id)` from
`client/src/components/customers/customerRoutes.ts`. The existing owner-only
`CustomersSection` and its Add customer route remain in place.

`GET /api/customers/:customerId?jobPage=1&notesPage=1` returns contact information,
notes (five per page), job history (three per page), and profile statistics. Page
numbers must be integers from 1 to 100000. Old page numbers past the end are
clamped to the last page. Notes and jobs are newest-created first with ID as a
stable tie-breaker; every history page remains reachable beyond the database's
normal response-row limit. History includes every job status. Missing, malformed,
or soft-deleted customer IDs return 404; employees receive 403; missing sessions
receive 401. Lookup failures return a generic 503, rather than a misleading empty
profile. Successful profile responses use `Cache-Control: no-store`.

The profile service-role grants and pgTAP coverage landed separately in PR #86
and the migration is already deployed to staging. Do not redeploy it for review fixes.
This profile change adds no migration and does not change grants or RLS.
Notes, last updated, and creation-date fallbacks parse timestamps as instants and
display the viewer's local date. Job completed/scheduled dates and follow-up dates
remain calendar-stable date-only values.

The visit count and Total visits both use K8's `customer_repeat_status` view:
`completed_job_count` counts only completed jobs and `is_repeat` is the shared
repeat flag. Repeat visits means completed visits after the first, bounded at
zero. Last visit is the maximum non-null `completed_date` of completed jobs,
independent of the visible history page. Completed jobs with no recorded date
still count; if every completed date is missing the screen says Date not recorded.
No completed jobs displays No completed visits. Next follow-up is the stored
customer follow-up date. A history row shows completed date, otherwise scheduled
date, otherwise creation date. It links to `/portal/jobs/<job UUID>`, matching the
existing Jobs list.

Design and integration notes:

- The desktop customer-profile frame is the reference. There is no supplied phone
  profile frame; the phone layout stacks the cards and uses the existing portal
  navigation. Capture both desktop and phone screenshots for review.
- Edit profile and Add note are visibly unavailable until K4 / K5 supply them.
  This story reads notes and contact information; it does not implement those
  follow-on editing workflows.
- The customer schema does not have a separate State field. The profile displays
  the available address and city plus the story's text-message permission.
- The provided No customers found frame is a list-filter state. The profile has a
  separate Customer not found state and retryable load-error state.
- The team's approved H4 exception allows the job-detail destination to remain
  unimplemented for now. Tests verify the correct history URLs and navigation,
  not completion of SSPMW-88. Confirm real destinations after H4 merges.
- The repository's default seed for Margaret (`5eed0001-0000-4000-8000-000000000001`) has one
  in-progress job and three notes. Her statistics are therefore zero visits / New,
  despite the sample note describing three completed jobs. Stored jobs, rather
  than note text or mockup example counts, determine the statistics.

User-reported manual staging verification before the phone/date and review fixes covered a populated
profile with two completed visits, one repeat visit, Repeat status, Nov 27 last
visit, Dec 5 follow-up, two notes, and four jobs over two pages. Statistics stayed
stable during pagination; empty and missing profiles were also verified, with no
horizontal scrolling observed. Existing screenshots are retained. New manual
verification still required: delayed paging/retry scroll and focus behavior and
shorter-page layout at desktop/phone widths, followed by updated paging-state
screenshots. Automated tests do not replace that browser verification. No phone
mockup was supplied. The default seed description above is not a claim about the
current staging fixture.

History paging retains the last successful profile only for the same authenticated
user and customer. Token refresh for that user does not refetch. Paging controls
remain mounted while pending and hide for single/empty pages when idle; busy sections
announce loading, duplicate paging is blocked, temporary minimum heights clear on
settlement, and recoverable paging errors offer retry without removing the profile. A 401 clears
the rejected session through the existing sign-out flow before login, preserving
the original profile URL and query parameters for return; 403 and 404
replace retained data with their distinct states. Clamped page parameters are
replaced only after a fresh success, without resetting scroll. Profile failure
logs include only a fixed stage and sanitized database error code, never raw errors
or customer fields. Rows and their exact counts are read together.

Validation: format only changed files, then run `npm run lint`, `npm run format:check`,
`npm run typecheck`, and `npm test`. Profile backend and route tests use the
seeded customer / job / notes fixture, then exercise mixed job statuses, dates,
owner-only access, deleted records and independent history pagination. The UI
checks loading, error/retry, missing data, empty sections, history links and
keyboard navigation. In the running app, inspect the seeded profile at desktop
and phone widths, including long contact fields and note bodies; there should be
no horizontal page scrolling. Confirm the missing-customer state with an unused
UUID. Exercise a fixture with completed jobs to check counts, last visit and the
Repeat badge; the unchanged default seed deliberately has no completed visits.

## Job number sequence (SSPMW-330)

Jobs receive `J-` numbers from the existing `job_number_seq`; a check constraint
enforces the `J-` followed by digits format, the unique constraint rejects duplicates,
and a trigger prevents changing a number after assignment. Valid explicit numbers remain
available for seed data. Database integration tests cover automatic and concurrent
assignment on separate Postgres connections, format validation, duplicate rejection,
cancellation, immutability and no reuse after deletion. Tests clean up their jobs and
customers; sequence gaps are expected.

Run against local Supabase after applying migrations. Set
`JOB_NUMBER_TEST_DATABASE_URL` in your shell to
`postgresql://postgres:postgres@127.0.0.1:54322/postgres`, then run:

```bash
npm run test:job-number-db
```

The test refuses hosted Supabase and non-local hosts or ports. CI runs it in the local
Supabase RLS job.
