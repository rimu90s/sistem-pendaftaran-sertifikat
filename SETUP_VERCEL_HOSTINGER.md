# Setup Vercel + Custom Subdomain Hostinger

Target contoh:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN
```

Admin:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN/admin/login
```

## A. Import GitHub ke Vercel

1. Login Vercel.
2. Pilih **New Project**.
3. Hubungkan GitHub bila belum.
4. Import repository `sistem-pendaftaran-sertifikat`.
5. Framework harus terdeteksi Next.js.
6. Root Directory default jika aplikasi berada di root repository.

Vercel akan menghubungkan Git branch dengan deployment; push/merge ke production branch dapat memicu deployment baru.

## B. Environment Variables

Buka:

```text
Project
→ Settings
→ Environment Variables
```

Tambahkan:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY
NEXT_PUBLIC_SITE_URL
APP_TIMEZONE
```

Sebelum custom domain aktif, `NEXT_PUBLIC_SITE_URL` dapat sementara memakai Vercel deployment URL bila implementasi membutuhkan, tetapi sebelum go-live ubah ke domain perusahaan.

Final:

```env
NEXT_PUBLIC_SITE_URL=https://pendaftaran.DOMAIN-PERUSAHAAN
APP_TIMEZONE=Asia/Jakarta
```

`SUPABASE_SECRET_KEY` hanya server-side.

Set environment scope Production; Preview/Development hanya bila dibutuhkan.

Setelah env berubah, redeploy production.

## C. Deploy awal

Deploy dan cek URL sementara:

```text
https://PROJECT.vercel.app
```

Cek minimal:
- public page muncul;
- `/admin/login` muncul;
- koneksi Supabase berhasil.

## D. Tambahkan custom domain

Vercel:

```text
Project
→ Settings
→ Domains
→ Add Domain
```

Masukkan:

```text
pendaftaran.DOMAIN-PERUSAHAAN
```

Vercel akan menampilkan record DNS yang harus dibuat.

Untuk subdomain biasanya berupa CNAME. **Salin Type/Name/Value persis dari Vercel** dan jangan menebak target DNS.

## E. Buat DNS record di Hostinger

Hostinger hPanel:

```text
Domains
→ DNS
→ pilih domain perusahaan
```

atau sesuai UI terbaru:

```text
Domains
→ [domain]
→ DNS / Nameservers
```

Tambahkan record sesuai Vercel.

Pola umum:

```text
Type: CNAME
Name: pendaftaran
Target: <VALUE DARI VERCEL>
TTL: default
```

Penting:
- target CNAME adalah hostname, bukan URL `https://...`;
- hapus/ubah A/AAAA/CNAME yang konflik untuk host `pendaftaran`;
- jangan ubah record MX/email domain utama;
- jangan pindahkan nameserver seluruh domain bila tidak diperlukan.

## F. Verifikasi domain

Kembali ke Vercel Domains dan tunggu status valid.

Jika benar, Vercel akan melayani aplikasi menggunakan custom domain dan HTTPS.

## G. Update Supabase Auth URL

Supabase:

```text
Authentication
→ URL Configuration
```

Set:

```text
Site URL:
https://pendaftaran.DOMAIN-PERUSAHAAN
```

Tambahkan redirect exact yang digunakan app, contoh:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN/admin/reset-password
```

## H. URL final

Peserta:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN
```

Admin:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN/admin/login
```

Tidak ada redirect ke Google Apps Script.

## Troubleshooting

### Vercel: Invalid Configuration
Cek:
1. hostname benar;
2. CNAME sama persis dengan Vercel;
3. tidak ada A/AAAA/CNAME konflik;
4. DNS yang diedit memang authoritative DNS domain tersebut;
5. tunggu propagation.

### Domain masih membuka hosting lama
Record host `pendaftaran` kemungkinan masih menunjuk target lama atau ada conflict.

### Email domain terganggu
Setup subdomain tidak memerlukan penghapusan MX domain utama. Jangan mengubah mail records yang tidak terkait.

## Referensi resmi

- https://vercel.com/docs/git
- https://vercel.com/docs/getting-started-with-vercel
- https://vercel.com/docs/environment-variables
- https://vercel.com/docs/domains/working-with-domains/add-a-domain
- https://vercel.com/docs/domains/troubleshooting
- https://www.hostinger.com/support/1583249-how-to-manage-dns-records-at-hostinger/
- https://www.hostinger.com/support/8907694-how-to-create-a-subdomain-without-a-hosting-plan-at-hostinger/
