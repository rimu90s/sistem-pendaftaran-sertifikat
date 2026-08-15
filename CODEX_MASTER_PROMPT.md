# MASTER PROMPT FOR CODEX

You are implementing a production web application named **Sistem Pendaftaran Pengambilan Sertifikat Jiwasraya**.

## Goal
Build the complete application from the approved PRD using Next.js App Router, TypeScript, Supabase PostgreSQL/Auth/Storage, Vercel-compatible deployment, and Git/GitHub. Preserve the functional flow and closely reproduce the supplied UI screenshots.

## Read First
Before creating or changing code, read:
1. `AGENTS.md`
2. `docs/PRD.md`
3. every screenshot under `docs/reference-ui/`

Treat `docs/PRD.md` as the functional source of truth and screenshots as the visual source of truth. Do not redesign the product.

## Work Mode
This is a large implementation. Inspect the repository and write a concise execution plan before coding. Do not ask for routine decisions already resolved by the PRD. Make conservative choices consistent with the stack and document them. Only stop for genuinely blocking missing requirements.

## Required Public Application
- `/`: public registration, no participant login
- configurable logo/title/subtitle/service info/terms/form questions
- month calendar
- available/near-full/full/disabled states
- date selection
- Morning and Afternoon service slot selection
- independent default quotas: Morning 15, Afternoon 10, total 25
- agreement and server-side submission
- registration-success page with unique code
- registration closed/not-yet-open state

## Required Admin Application
- `/admin/login`
- `/admin`
- `/admin/registrations`
- `/admin/registrations/[id]`
- `/admin/schedules`
- `/admin/content`
- `/admin/settings`
- `/admin/users`
- `/admin/audit-log`
- forgot/reset password

Roles: `ADMIN` full write, `VIEWER` read-only.

## Admin-configurable Requirements
Do not hard-code these in final UI:
- company logo/name/system name
- public title/subtitle/unit/footer
- registration start/end date-time
- pickup start/end date
- enabled weekdays
- daily/morning/afternoon quotas
- morning/afternoon start/end times
- form/public/closed/success texts
- registration-code prefix
- near-full threshold
- terms
- form questions + validation
- schedule overrides

## Dynamic Form Builder
Support at least:
- label
- field key
- type
- placeholder
- help text
- required
- min/max length
- validation preset
- optional custom regex
- validation message
- sort order
- active
- system-field protection

Types: text, textarea, tel, email, number, select, radio, checkbox, date, schedule.
Validation presets: none, person_name, employee_number, phone_id, email, numeric, alphanumeric, custom_regex.

System-critical fields such as employee number and schedule must not be deletable in a way that breaks registration.

## Database
Implement migrations for at least:
- profiles
- app_settings
- content_items
- form_questions
- form_question_options
- schedules
- service_slots
- registrations
- registration_answers
- audit_logs

Use `auth.users` for admin Auth. Add PK/FK, unique constraints, indexes, check constraints, timestamps, RLS. Use `timestamptz`, business timezone `Asia/Jakarta`. Employee number is text.

## Critical Booking Concurrency
Do not implement quota with an unsafe `count -> insert` sequence.

Implement an atomic PostgreSQL function/transaction that:
1. validates current registration period;
2. validates schedule;
3. validates service slot;
4. locks relevant schedule/slot row;
5. calculates active occupancy;
6. rejects full slot;
7. rejects daily over-capacity;
8. rejects duplicate employee number according to PRD;
9. generates/assigns unique registration code safely;
10. inserts registration and answers;
11. commits atomically.

Two concurrent requests for the last slot must yield only one success. Call the operation from trusted server-side Next.js code, using Supabase RPC where appropriate.

## Authentication and Authorization
Use Supabase Auth email/password for admin. No custom password hashing. No public admin signup. Implement sign in/out, forgot password, reset/update password, and trusted admin invite/create workflow.

Never expose a Supabase secret key to browser code. Protect admin routes server-side. Derive role from a protected database profile/authorization mechanism, not user-editable metadata.

## RLS
Enable RLS on relevant application tables. Anonymous users must not directly read registrations, answers, profiles, audit logs, or admin-only settings. ADMIN can perform documented operations; VIEWER is read-only. Do not disable RLS to make features work.

## Logo / Storage
Use Supabase Storage for company logo. Admin UI must support upload, preview, replace, and safe removal/fallback. Validate format and size. Public may read active branding asset. Only ADMIN can write/delete.

## UI
Match screenshots closely: light gray background, white cards, corporate dark blue, subtle status colors, thin borders, 8–12px radius, Segoe UI or close system sans-serif, spacious formal layout.

Do not introduce dark mode, glassmorphism, large gradients, hero illustrations, carousels, or redesign of tables/sidebar/header.

Public must be mobile-friendly; admin desktop-first and tablet-usable.

## Implementation Quality
Use clear server/client boundaries, shared TypeScript types, shared validation schema (e.g. Zod if appropriate), reusable components, explicit errors, loading/empty states, destructive confirmations, and historical-reference protection. Avoid over-engineering.

## Repository Output Required
Create/update:
- application source
- `supabase/migrations/*.sql`
- `supabase/seed.sql` or reproducible default-data migration
- `.env.example`
- `README.md`
- `docs/DEPLOYMENT.md`
- `docs/ADMIN_MANUAL.md`
- `docs/DATABASE.md` if useful

`.env.example` placeholders only:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
APP_TIMEZONE=Asia/Jakarta
```

Never commit real secrets.

## Default Seed Configuration
- registration title: Pendaftaran Pengambilan Sertifikat Jiwasraya
- daily quota 25
- morning quota 15
- afternoon quota 10
- morning 09:00–12:00
- afternoon 13:00–15:00
- service weekdays Monday-Friday
- registration prefix JIW
- default terms/questions from PRD

Do NOT hard-code an August 2026 production window. Runtime dates must come from settings.

## Deployment Compatibility
Ensure production works on Vercel with no custom Node server. Document Supabase project setup, migrations, env vars, first admin, Vercel import, custom domain, Supabase Site URL/Redirect URLs, and go-live.

## Git
Initialize Git if needed. Use meaningful commits, e.g.:
- `chore: bootstrap nextjs application`
- `feat: add supabase schema and rls`
- `feat: implement public registration`
- `feat: implement atomic service slot booking`
- `feat: add admin authentication and roles`
- `feat: add admin registration management`
- `feat: add schedule and quota management`
- `feat: add content and form builder`
- `feat: add application settings and logo upload`
- `feat: add audit log and admin user management`
- `docs: add deployment and admin manuals`

Do not push to a remote unless a remote is configured and permission is available.

## Verification Before Finish
1. install dependencies;
2. run typecheck;
3. run lint;
4. run production build;
5. inspect for secrets;
6. inspect RLS/migrations;
7. confirm public does not require login;
8. confirm admin routes are protected;
9. confirm morning/afternoon quotas are independent;
10. confirm settings drive public UI;
11. inspect screenshot parity at desktop size;
12. inspect public responsive behavior.

If live Supabase credentials are unavailable, complete code/migrations and state precisely which deployment steps remain manual.

## Done When
Every acceptance criterion in `docs/PRD.md` is satisfied, build checks pass, migrations are reproducible, env vars are documented, and no material behavior depends on Google Apps Script or Google Sheets.

At final handoff provide:
- summary;
- architecture decisions;
- migration list;
- required env vars;
- commands;
- remaining manual setup;
- known limitations.
