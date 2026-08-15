# Setup Supabase — Production

Dokumen ini digunakan setelah Codex menghasilkan repository dan folder `supabase/migrations/`.

> Jangan masukkan secret key ke GitHub.

## 1. Buat project Supabase

1. Login ke Supabase.
2. Buat project baru.
3. Pilih organization.
4. Isi nama project, misalnya `sistem-pendaftaran-sertifikat`.
5. Buat password database yang kuat dan simpan di password manager.
6. Pilih region yang sesuai kebutuhan organisasi.
7. Tunggu project selesai dibuat.

Catat:
- Project URL
- Publishable key
- Secret key hanya untuk server-side bila dibutuhkan

## 2. Ambil API keys

Di Supabase Dashboard, buka area Project/API settings atau Connect sesuai UI saat itu.

Isi `.env.local` lokal:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
SUPABASE_SECRET_KEY=sb_secret_xxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
APP_TIMEZONE=Asia/Jakarta
```

Aturan:
- Publishable key boleh berada di browser karena akses final dibatasi RLS.
- `SUPABASE_SECRET_KEY` tidak boleh diberi prefix `NEXT_PUBLIC_`.
- Jangan commit `.env.local`.

## 3. Install Supabase CLI

Dari root project:

```bash
npm install supabase --save-dev
npx supabase --help
```

Supabase CLI via npm memerlukan Node.js 20 atau lebih baru.

## 4. Login dan link project

```bash
npx supabase login
npx supabase link
```

Ikuti prompt untuk project reference/database credentials bila diminta.

## 5. Review migration

Pastikan ada file di:

```text
supabase/migrations/
```

Migration harus mencakup:
- tables
- constraints
- foreign keys
- indexes
- RLS enablement + policies
- SQL function/RPC atomic registration
- trigger/profile logic bila digunakan

Jangan mengandalkan perubahan manual di Table Editor sebagai satu-satunya source of truth.

## 6. Push migration ke production

```bash
npx supabase db push
```

Periksa hasilnya pada Supabase Dashboard.

## 7. Seed/default configuration

Jika project memiliki `supabase/seed.sql`, ikuti README/Codex documentation untuk menjalankannya.

Untuk production seed hanya konfigurasi aman, seperti:
- ketentuan default
- pertanyaan default
- quota/jam default
- app settings

Jangan seed data peserta contoh ke production.

## 8. Storage logo

Buat bucket sesuai implementasi, misalnya:

```text
branding
```

Rekomendasi:
- logo aktif boleh public-read bila desain memakai public bucket;
- upload/update/delete Admin-only;
- MIME type dibatasi;
- ukuran file dibatasi.

Pastikan policy Storage/RLS sesuai migration/project code.

## 9. Auth URL saat local

Supabase:

```text
Authentication
→ URL Configuration
```

Untuk lokal:

```text
Site URL:
http://localhost:3000
```

Redirect URL:

```text
http://localhost:3000/**
```

## 10. Buat Admin pertama

Cara bootstrap paling mudah:

1. `Authentication → Users`.
2. Tambahkan/invite user admin.
3. Pastikan user memiliki UUID.
4. Buka table `profiles`.
5. Pastikan UUID tersebut mempunyai:
   - `role = ADMIN`
   - `is_active = true`

Jika migration membuat profile otomatis melalui trigger, cukup ubah role profile hasil trigger.

Jangan menggunakan `user_metadata` yang bisa diedit pengguna sebagai authorization role.

## 11. Password reset

Pastikan aplikasi mempunyai:
- `/admin/forgot-password`
- `/admin/reset-password` atau route yang ditentukan implementasi

Ketika custom domain sudah aktif, redirect URL reset harus dimasukkan ke Supabase URL Configuration.

## 12. Review RLS

Anonymous tidak boleh dapat langsung:

```text
SELECT registrations
SELECT registration_answers
SELECT profiles
SELECT audit_logs
UPDATE/DELETE admin data
```

VIEWER harus read-only.
ADMIN mendapatkan akses sesuai requirement.

## 13. Review atomic registration

Pastikan database function/RPC melakukan setidaknya:
- validasi periode pendaftaran;
- validasi schedule + service slot;
- row lock/transaction-safe quota check;
- duplicate employee check;
- insert registration;
- insert dynamic answers;
- return registration code.

## 14. Production Auth URL setelah domain aktif

Ubah Site URL menjadi:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN
```

Tambahkan exact redirect URL aplikasi, misalnya:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN/admin/reset-password
```

Tambahkan Preview URLs Vercel hanya jika memang Auth perlu bekerja di preview deployment.

## 15. Nilai yang masuk ke Vercel

Salin ke Vercel:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY
NEXT_PUBLIC_SITE_URL
APP_TIMEZONE
```

Jangan screenshot/share secret key.

## Referensi resmi

- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- https://supabase.com/docs/guides/local-development/cli/getting-started
- https://supabase.com/docs/guides/local-development/database-migrations
- https://supabase.com/docs/guides/local-development/cli-workflows
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/auth/users
- https://supabase.com/docs/guides/storage/security/access-control
