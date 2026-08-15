# Go-Live Checklist

## Repository
- [ ] PRD final ada di `docs/PRD.md`
- [ ] Screenshot reference lengkap di `docs/reference-ui/`
- [ ] `AGENTS.md` ada
- [ ] `.env.example` hanya placeholder
- [ ] `.env.local` tidak ikut Git
- [ ] Production build berhasil
- [ ] Lint/typecheck berhasil
- [ ] Tidak ada secret di repository

## Supabase
- [ ] Project production dibuat
- [ ] Migrations berhasil di-push
- [ ] RLS aktif
- [ ] Anonymous tidak dapat membaca registrations
- [ ] ADMIN write policy benar
- [ ] VIEWER read-only
- [ ] Atomic registration RPC/function ada
- [ ] Storage branding ada
- [ ] Storage write hanya Admin
- [ ] Admin pertama dibuat
- [ ] Role profile admin benar
- [ ] Site URL production benar
- [ ] Password reset redirect benar

## Data Default
- [ ] Kuota Pagi = 15
- [ ] Kuota Siang = 10
- [ ] Total = 25
- [ ] Jam Pagi = 09:00–12:00
- [ ] Jam Siang = 13:00–15:00
- [ ] Hari pelayanan benar
- [ ] Periode pendaftaran benar
- [ ] Periode pengambilan benar
- [ ] Ketentuan benar
- [ ] Pertanyaan benar
- [ ] Logo perusahaan benar
- [ ] Footer/kontak benar

## Vercel
- [ ] GitHub repository terhubung
- [ ] Production branch `main`
- [ ] Environment variables lengkap
- [ ] Secret key server-only
- [ ] Deploy berhasil
- [ ] Tidak ada build error

## Domain
- [ ] `pendaftaran.DOMAIN-PERUSAHAAN` ditambahkan ke Vercel
- [ ] CNAME Hostinger sesuai value dari Vercel
- [ ] Tidak ada DNS conflict
- [ ] Domain terverifikasi Vercel
- [ ] HTTPS aktif
- [ ] Public URL bekerja
- [ ] `/admin/login` bekerja

## Functional Production Check
- [ ] Public tidak meminta login
- [ ] Form muncul
- [ ] Validasi field bekerja
- [ ] Nomor pegawai dengan leading zero tetap benar
- [ ] Kalender sesuai periode
- [ ] Pagi dan siang terpisah
- [ ] Pagi berhenti pada kuota 15
- [ ] Siang berhenti pada kuota 10
- [ ] Full slot disabled
- [ ] Registration code dibuat
- [ ] Duplicate registration ditolak
- [ ] Closed period tidak menerima submit
- [ ] Admin login berhasil
- [ ] Viewer read-only
- [ ] Settings update tercermin ke public
- [ ] Upload logo berhasil
- [ ] Audit log tercatat

## Setelah Live
- [ ] Simpan credential/recovery account owner dengan aman
- [ ] Pertimbangkan minimal satu admin cadangan sesuai kebijakan organisasi
- [ ] Simpan DB password/secret di password manager
- [ ] Dokumentasikan PIC teknis
