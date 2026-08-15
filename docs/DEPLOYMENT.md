# Deployment Guide

## 1. Supabase Project

Create a Supabase project for production. Save the project URL, publishable key, and server secret key in a password manager. Do not commit real secrets.

## 2. Environment Variables

Local and Vercel environments need:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=https://pendaftaran.perusahaan.co.id
APP_TIMEZONE=Asia/Jakarta
```

Use `http://localhost:3000` for `NEXT_PUBLIC_SITE_URL` during local development.

## 3. Database Migration

Install/link Supabase CLI, then run:

```bash
npx supabase login
npx supabase link
npx supabase db push
```

The initial migration creates tables, indexes, constraints, RLS policies, storage bucket policy, default configuration, terms, form questions, and `submit_public_registration`.

## 4. First Admin

1. In Supabase Auth, invite or create the first trusted administrator.
2. Find the user's UUID.
3. In `profiles`, set:
   - `role = ADMIN`
   - `is_active = true`

Roles must stay in `profiles`, not editable user metadata.

## 5. Auth Redirects

In Supabase Authentication URL settings:

- Site URL: production domain
- Redirect URL: `https://pendaftaran.perusahaan.co.id/admin/reset-password`
- Optional local redirect: `http://localhost:3000/admin/reset-password`

## 6. Vercel

Import the Git repository into Vercel. Add the environment variables above for Production and Preview as appropriate.

Build command:

```bash
npm run build
```

## 7. Custom Domain

Add the production subdomain in Vercel, then add the DNS record provided by Vercel in Hostinger. After DNS propagation, update Supabase Site URL and redirect URLs to the final domain.

## 8. Go-Live Checks

Run:

```bash
npm run typecheck
npm run lint
npm run build
```

Then verify:

- Public `/` opens without login.
- Admin routes redirect anonymous users to `/admin/login`.
- First admin can sign in.
- Settings drive public copy and quotas.
- Morning and afternoon quotas are independent.
- Duplicate employee number is rejected.
- Logo upload uses Supabase Storage bucket `branding`.
- Audit log records admin mutations.
