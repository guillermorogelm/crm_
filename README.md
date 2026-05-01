# QuitoWeb CRM

A production-style B2B CRM built with **Next.js 15 (App Router) + TypeScript +
Prisma + Tailwind + Auth.js**. Designed for a B2B sales team to take a prospect
from first contact through conversion and ongoing client management.

## Modules

| Module | Description |
| --- | --- |
| **Dashboard** | KPI cards with sparkline trends, 6-month closed-won + new-deals trend chart, pipeline-by-stage chart, lead-source pie, recent leads, overdue/upcoming tasks, recent activity. |
| **My Work** | Personal home — tasks (overdue / today / this week), my deals, my leads, my recent activity. |
| **Leads** | Capture, list, filter, BANT qualification, status workflow, one-click convert to Company + Contact + Deal. Pagination + CSV export. |
| **Companies** | B2B accounts with status, contacts, deals, activities, notes, tasks. Pagination + CSV export. |
| **Contacts** | People linked to companies; primary-contact flag; full activity timeline. Pagination + CSV export. |
| **Deals** | Stage pipeline with **drag-and-drop kanban** + list views, weighted-forecast math, stage history audit log, lost reasons. CSV export. |
| **Tasks** | Calls, emails, meetings, follow-ups, to-dos. Filters: open / today / overdue / completed. Assignable, priority-tagged, can be linked to any record. |
| **Activities** | Global timeline of calls/emails/meetings/notes/status changes — also embedded on every record's detail page. |
| **Reports** | Win rate, closed-won, 6-month performance trend, pipeline by stage, leads by source, lead funnel, rep leaderboard, lost-reason summary. |
| **Users** (admin) | Create/disable users, assign roles, reset passwords. |
| **Settings** (admin/manager) | Reference data (stages, statuses, sources, roles, priorities). |
| **Lead capture** (public) | `/capture` — unauthenticated form for prospects. Submissions land in the CRM as `NEW` leads, source `WEBSITE`. Embed/share the link. |

## Power features

- **Global ⌘K command palette** — fuzzy search across leads, companies, contacts, and deals + quick-action shortcuts (open in any page).
- **Quick-add menu** — create any record from the topbar.
- **Drag-and-drop pipeline** — move deals between stages by dragging cards; updates persist via server action with optimistic UI.
- **CSV export** — every list view exports to CSV via `/api/export/[entity]`.
- **Pagination** on all list views.
- **Mobile-friendly** — sidebar collapses into a drawer; responsive layouts.
- **Loading skeletons** + error boundary for a polished experience.

## Tech & Architecture

- **Next.js 15 App Router** — server components by default, server actions for
  every mutation (no separate REST/GraphQL layer, no client-side data
  duplication). Client components are used only where interactivity is
  required (e.g. the stage-change dropdown in the kanban).
- **Prisma 6 + SQLite** — easy local dev. Swap the `datasource db` provider to
  `postgresql` for production; the schema works on both.
- **Auth.js (NextAuth v5)** — credentials provider with bcrypt-hashed
  passwords, JWT sessions. Role on the JWT is read by middleware and pages.
- **RBAC** — `ADMIN / MANAGER / SALES_REP / READ_ONLY`. Permissions live in
  `src/lib/rbac.ts` (`PERMISSIONS` map). `requireUser()` and `requireRole()`
  redirect unauthorized requests.
- **Validation** — every server action validates input with Zod before
  touching the database.
- **Tailwind** — utility-first with a small set of hand-rolled component
  classes (`btn`, `input`, `card`, `badge`, …) defined in `globals.css`.
- **Recharts** — used for the dashboard and reports visualizations.

### Data model highlights

- All operational records (Company, Contact, Lead, Deal) have an `ownerId`
  pointing at a `User`, so every record has an accountable rep.
- `Task`, `Activity`, and `Note` are *polymorphic* — each can belong to any
  combination of `Company / Contact / Lead / Deal` via nullable foreign keys.
  This means a "Followed up with Tony at Stark on the IoT deal" call shows up
  on the contact, the company, and the deal timeline.
- `DealStageHistory` records every stage transition with timestamp + actor for
  forecasting and audit.
- `Lead.convertedDealId` is a unique 1:1 link so a converted lead is wired to
  the deal that came from it.
- `Tag` + `TagOnCompany` / `TagOnContact` give light-weight categorization
  (schema is wired; UI for tag management is a deliberate next step).

### Lead → Deal conversion flow

`convertLead` (`src/lib/actions/leads.ts`):

1. Resolve or create the `Company` (by `companyName`).
2. Resolve or create the `Contact` (by `email` if present, else create new).
3. Create a new `Deal` with stage `DISCOVERY` and 10 % probability.
4. Mark the lead `CONVERTED`, store `convertedAt` + `convertedDealId`, and
   stamp an activity row on both the lead and the new deal.

### BANT qualification

Each lead has booleans for budget / authority / need plus a timeline picker.
A weighted score (0–100) is computed on save; ≥ 75 promotes the lead to
`QUALIFIED`, < 25 to `UNQUALIFIED`, otherwise `CONTACTED`.

## Getting started

```bash
# 1. Install
npm install

# 2. Configure env (copy and edit AUTH_SECRET for prod)
cp .env.example .env

# 3. Migrate + seed demo data
npx prisma migrate dev --name init
npm run db:seed

# 4. Start
npm run dev    # http://localhost:3000
```

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@quitoweb.com` | `admin1234` |
| Manager | `manager@quitoweb.com` | `manager1234` |
| Sales Rep | `rep@quitoweb.com` | `rep1234` |
| Sales Rep | `rep2@quitoweb.com` | `rep1234` |
| Read Only | `viewer@quitoweb.com` | `viewer1234` |

## Production hardening (TODO list, intentionally not done)

- Swap SQLite → Postgres (single line in `prisma/schema.prisma`).
- Replace the credentials provider with SSO/Magic Links via Auth.js
  providers; remove demo-account autofill on `/login`.
- Set a strong `AUTH_SECRET`; lock `trustHost` down to your domain.
- Add per-row visibility rules (e.g. reps only see their owned records) — the
  primitives (`ownerId`) are already in place.
- Background jobs for due-task email/Slack reminders.
- Audit log table (extend `Activity` or split into a dedicated `AuditEvent`).
- Tag management UI + saved filters.

## Project structure

```
prisma/
  schema.prisma            # all entities + enums
  seed.ts                  # demo users, companies, leads, deals, tasks
src/
  app/
    (app)/                 # authenticated layout group
      layout.tsx           # sidebar + topbar shell
      dashboard/
      leads/
      companies/
      contacts/
      deals/
      tasks/
      activities/
      reports/
      users/               # admin only
      settings/            # admin/manager
    api/auth/[...nextauth]/route.ts
    login/page.tsx
    forbidden/page.tsx
  components/              # Sidebar, Topbar, PageHeader, Badge, charts, kanban …
  lib/
    auth.ts                # NextAuth config
    rbac.ts                # requireUser / requireRole / can
    prisma.ts              # singleton Prisma client
    constants.ts           # stage / status / source / role enums + UI metadata
    format.ts              # money / date helpers
    actions/               # server actions per module (leads, deals, …)
  middleware.ts            # auth middleware
```
