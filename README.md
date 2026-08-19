# Sistem Pendaftaran Pengambilan Sertifikat Jiwasraya

Production web application for public certificate pickup registration and protected admin operations.

## Stack

- Next.js App Router + TypeScript
- Supabase PostgreSQL, Auth, and Storage
- Vercel deployment
- Business timezone: `Asia/Jakarta`

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with Supabase project values:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
APP_TIMEZONE=Asia/Jakarta
```

Without Supabase env vars, the app renders safe demo data for UI inspection. Registration submission redirects to a demo success page only in that no-credential mode.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```

## Supabase

Schema, RLS, default settings, default terms/questions, storage policy, and the atomic public registration RPC are in:

```text
supabase/migrations/202608150001_initial_schema.sql
```

Apply to a linked Supabase project:

```bash
npx supabase db push
```

## Import Data Excel Lama

Gunakan dry-run dulu:

```bash
npm run import:legacy-excel -- "C:\Users\rimu9\Downloads\DB - Sistem Pendaftaran Sertifikat.xlsx"
```

Jika preview sudah benar dan `.env.local` berisi Supabase secret key, jalankan dengan `--apply`.
Detail mapping ada di [docs/LEGACY_EXCEL_IMPORT.md](docs/LEGACY_EXCEL_IMPORT.md).

## Routes

- Public: `/`, `/registration-success/[code]`
- Auth: `/admin/login`, `/admin/forgot-password`, `/admin/reset-password`
- Admin: `/admin`, `/admin/registrations`, `/admin/registrations/[id]`, `/admin/schedules`, `/admin/content`, `/admin/settings`, `/admin/users`, `/admin/audit-log`

## Manual Production Steps

1. Create and link a Supabase project.
2. Run migrations.
3. Create or invite the first admin user in Supabase Auth.
4. Set that user's `profiles.role` to `ADMIN`.
5. Add environment variables in Vercel.
6. Configure Supabase Site URL and redirect URLs.
7. Deploy from Vercel and configure the custom domain.

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/ADMIN_MANUAL.md](docs/ADMIN_MANUAL.md).
