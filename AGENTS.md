# AGENTS.md

## Project
Sistem Pendaftaran Pengambilan Sertifikat Jiwasraya.

## Source of Truth
Read these before making material changes:

1. `docs/PRD.md`
2. Screenshots in `docs/reference-ui/`
3. This `AGENTS.md`

If code and PRD conflict, follow the PRD.
If visual implementation and screenshots conflict, follow screenshots unless doing so breaks a documented requirement.

## Product Rules
- Public registration MUST NOT require login.
- Admin routes MUST require Supabase Auth.
- Roles: `ADMIN` and `VIEWER`.
- `ADMIN` has write privileges.
- `VIEWER` is read-only.
- Default daily capacity is 25: Morning 15, Afternoon 10.
- Capacity values must be configurable from Admin.
- Registration period and pickup-date period are different concepts.
- All operational configuration must be manageable from Admin unless explicitly marked system-internal.
- Never hard-code business dates, company logo, page title, quotas, service hours, terms, or dynamic form questions into the final UI.
- Preserve registration flow and approved UI.

## Stack
- Next.js App Router
- TypeScript
- React
- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- Vercel
- GitHub
- Timezone: `Asia/Jakarta`

Use current stable compatible package versions and commit the lockfile.

## Architecture
- Prefer Server Components for non-interactive reads.
- Use Client Components only when interaction requires them.
- Use Server Actions or Route Handlers for mutations.
- Public browser must not receive Supabase secret keys.
- Do not use a Supabase secret/service-role key in Client Components.
- Public registration submission must execute server-side.
- Critical booking logic must be atomic in PostgreSQL, preferably a Postgres function invoked through RPC.
- Use transaction-safe row locking to prevent overbooking.
- Database constraints are the final enforcement layer.

## Security
- Enable RLS on application tables exposed through the Supabase Data API.
- Anonymous users must not be able to read registrations, profiles, audit logs, or admin-only settings.
- Server-side authorization must be enforced in addition to UI hiding.
- Store secrets only in environment variables.
- Never commit `.env*` secrets.
- Never log passwords, secret keys, reset tokens, or full authentication tokens.
- Treat all browser input as untrusted.
- Validate all mutations server-side.
- Prefer soft delete or deactivate for historical entities.
- Never hard-delete schedules/questions/users when historical references exist.
- Audit material admin changes.

## Validation
- full name: trimmed, sane length
- employee number: string, preserve leading zeroes
- Indonesian phone: accept common forms then normalize
- registration close > registration open
- pickup end >= pickup start
- quota: positive integer
- morning end > morning start
- afternoon end > afternoon start
- sessions must not overlap
- enforce morning/afternoon/daily capacity consistently

Never rely only on browser validation.

## UI
- No redesign.
- Match reference screenshots closely.
- Formal financial-institution visual.
- Light background, white cards, corporate dark blue.
- No dark mode, glassmorphism, excessive gradients, hero illustration, carousel, or startup-style redesign.
- Public page must be responsive and easy for older users.
- Admin is desktop-first and tablet-usable.
- Use accessible labels, focus states, click targets, and clear errors.

## Database/Migrations
- All schema changes must be represented in `supabase/migrations/`.
- Include reproducible default data in migrations/seed where appropriate.
- Do not depend on manual production table edits as the schema source.
- Add constraints and indexes required by business rules.

## Auth
- Participants: no account.
- Admin: email/password via Supabase Auth.
- No public self-signup page for administrators.
- Admin users are created/invited only by trusted admin flow.
- Implement forgot-password/reset-password.
- Keep role in a protected application profile, not user-editable metadata.

## Storage
- Company logo upload is Admin-only.
- Validate MIME type and file size.
- Use dedicated branding bucket/folder.
- Public read of active company logo is acceptable; write/delete remains Admin-only.

## Git
- Production branch: `main`.
- Suggested prefixes: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.
- Never commit secrets.

## Required Documentation
Maintain:
- `README.md`
- `.env.example`
- `docs/PRD.md`
- `docs/DEPLOYMENT.md`
- `docs/ADMIN_MANUAL.md`
- database migrations

## Verification
Before final handoff run repository commands for install, typecheck, lint, and production build.
Fix failures or report precisely why they cannot be completed.

## Done Means
Do not declare the project finished until:
- all PRD routes exist;
- public registration works without login;
- admin authentication and roles are enforced;
- settings are database-driven;
- dynamic questions render from database;
- morning/afternoon quota works independently;
- concurrency-safe registration logic exists;
- migrations and RLS policies exist;
- logo upload works;
- audit log exists;
- `.env.example` exists;
- production build succeeds;
- deployment documentation is complete.

## Do Not
- Do not rebuild with Google Apps Script.
- Do not use Google Sheets as production database.
- Do not replace Supabase Auth with custom password hashing.
- Do not bypass RLS just to make a feature work.
- Do not expose secret keys to the browser.
- Do not alter business flow without explicit instruction.
- Do not invent production credentials, company names, emails, domains, or secrets.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
