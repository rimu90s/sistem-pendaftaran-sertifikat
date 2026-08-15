# START HERE — Sistem Pendaftaran Pengambilan Sertifikat

Paket ini digunakan untuk membangun ulang aplikasi Google Apps Script menjadi aplikasi production:

- Next.js App Router + TypeScript
- Vercel
- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- GitHub
- Custom subdomain perusahaan melalui DNS Hostinger

## Apakah PRD saja cukup untuk Codex?

PRD adalah source of truth kebutuhan bisnis, tetapi sebaiknya jangan diberikan sendirian.

Codex akan lebih konsisten bila repository mempunyai:

1. `docs/PRD.md` — kebutuhan produk dan acceptance criteria.
2. `AGENTS.md` — aturan permanen repository.
3. `CODEX_MASTER_PROMPT.md` — instruksi tugas pertama untuk Codex.
4. Screenshot UI di `docs/reference-ui/`.
5. `docs/SETUP_SUPABASE.md`.
6. `docs/SETUP_VERCEL_HOSTINGER.md`.
7. `docs/MANUAL_PENGGUNAAN.md`.

## Urutan yang disarankan

1. Buat folder/repository proyek.
2. Simpan PRD final sebagai `docs/PRD.md`.
3. Simpan seluruh screenshot referensi sebagai `docs/reference-ui/`.
4. Copy `AGENTS.md` dari paket ini ke root repository.
5. Berikan `CODEX_MASTER_PROMPT.md` kepada Codex.
6. Biarkan Codex membangun aplikasi dan migration SQL.
7. Buat project Supabase.
8. Hubungkan repository ke Supabase dan jalankan migration.
9. Buat akun admin pertama.
10. Push repository ke GitHub.
11. Import repository ke Vercel.
12. Masukkan environment variables.
13. Deploy.
14. Tambahkan custom domain di Vercel.
15. Tambahkan DNS CNAME yang diberikan Vercel ke Hostinger.
16. Konfigurasi Site URL/Redirect URL Supabase.
17. Lakukan pemeriksaan production.
18. Gunakan aplikasi sesuai `MANUAL_PENGGUNAAN.md`.

## Struktur dokumen

- `CODEX_MASTER_PROMPT.md`: prompt utama untuk Codex.
- `AGENTS.md`: aturan kerja Codex di repository.
- `SETUP_SUPABASE.md`: pembuatan dan konfigurasi Supabase.
- `SETUP_GITHUB.md`: setup Git/GitHub.
- `SETUP_VERCEL_HOSTINGER.md`: deploy dan custom subdomain.
- `MANUAL_PENGGUNAAN.md`: penggunaan peserta dan dashboard admin.
- `GO_LIVE_CHECKLIST.md`: checklist sebelum live.
