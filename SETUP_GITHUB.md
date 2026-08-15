# Setup GitHub

## 1. Buat repository

Nama yang disarankan:

```text
sistem-pendaftaran-sertifikat
```

Untuk aplikasi perusahaan, gunakan **Private** kecuali kebijakan organisasi menentukan lain.

Jika project lokal sudah ada, saat membuat repository kosong di GitHub sebaiknya jangan tambahkan README/license/gitignore awal agar first push tidak menimbulkan history conflict.

## 2. Local Git

Dari root project:

```bash
git init
git branch -M main
git status
```

Pastikan `.gitignore` memuat minimal:

```text
node_modules
.next
.env
.env.local
.env.*.local
.vercel
```

## 3. First commit

```bash
git add .
git commit -m "chore: bootstrap sistem pendaftaran sertifikat"
```

## 4. Hubungkan remote

Copy URL repository GitHub:

```bash
git remote add origin https://github.com/OWNER/sistem-pendaftaran-sertifikat.git
git remote -v
git push -u origin main
```

Jika `origin` sudah ada:

```bash
git remote -v
```

Jika URL salah:

```bash
git remote set-url origin https://github.com/OWNER/sistem-pendaftaran-sertifikat.git
```

## 5. Commit berikutnya

Contoh:

```bash
git add .
git commit -m "feat: add supabase schema and rls"
git push
```

```bash
git add .
git commit -m "feat: implement public registration"
git push
```

```bash
git add .
git commit -m "feat: add admin dashboard"
git push
```

## 6. Secret check sebelum push

```bash
git status
```

Pastikan tidak ada:

```text
.env.local
.env.production
```

`.env.example` boleh di-commit tetapi hanya placeholder.

## Referensi resmi

- https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
- https://docs.github.com/en/get-started/git-basics/managing-remote-repositories
