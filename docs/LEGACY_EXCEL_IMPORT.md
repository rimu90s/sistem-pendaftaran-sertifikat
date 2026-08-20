# Import Database Lama dari Excel

Panduan ini dipakai untuk migrasi satu kali dari workbook Google Apps Script lama ke Supabase PostgreSQL.

## File Yang Didukung

Script membaca workbook dengan sheet:

- `SETTINGS`
- `SCHEDULES`
- `REGISTRATIONS`
- `CONTENT`
- `QUESTIONS`
- `AUDIT_LOG`
- `ADMINS`

Sheet `ADMINS` hanya dibaca untuk summary dan tidak diimpor, karena aplikasi baru wajib memakai Supabase Auth. Admin lama harus dibuat ulang melalui Supabase Dashboard atau menu Pengguna Admin.

## Dry Run

Jalankan dry-run terlebih dahulu:

```bash
npm run import:legacy-excel -- "C:\Users\rimu9\Downloads\DB - Sistem Pendaftaran Sertifikat.xlsx"
```

Dry-run tidak mengubah Supabase. Output akan menampilkan jumlah baris, contoh mapping setting, jadwal, registrasi, serta nomor pegawai duplikat yang akan dilewati.

## Apply ke Supabase

Pastikan `.env.local` sudah berisi:

```env
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SECRET_KEY=
```

Lalu jalankan:

```bash
npm run import:legacy-excel -- "C:\Users\rimu9\Downloads\DB - Sistem Pendaftaran Sertifikat.xlsx" --apply
```

Opsional, untuk ikut mengimpor log lama:

```bash
npm run import:legacy-excel -- "C:\Users\rimu9\Downloads\DB - Sistem Pendaftaran Sertifikat.xlsx" --apply --audit-log
```

## Mapping Penting

- `fullName` menjadi `full_name`
- `employeeNo` menjadi `employee_number`
- `scheduleId` menjadi `schedule`
- `morning` menjadi slot `MORNING`
- `afternoon` menjadi slot `AFTERNOON`
- Status `Terdaftar` menjadi `REGISTERED`

Nomor pegawai tetap diperlakukan sebagai teks agar angka nol di depan tidak hilang.
Nomor pegawai wajib berisi 1 sampai 6 digit angka sesuai aturan aplikasi baru.

## Catatan Duplikat

Schema baru menolak nomor pegawai ganda sesuai PRD. Jika Excel berisi nomor pegawai yang sama lebih dari satu kali, importer hanya mengambil kemunculan pertama dan mencetak daftar baris yang dilewati.

Importer juga melewati nomor pegawai yang tidak sesuai format 1 sampai 6 digit. Jika data duplikat atau tidak valid tersebut perlu dipilih manual, koreksi workbook terlebih dahulu atau hapus baris yang tidak digunakan sebelum menjalankan `--apply`.

## Setelah Import

1. Cek `/admin/settings`, terutama periode pendaftaran, periode pengambilan, kuota, dan prefix nomor pendaftaran.
2. Cek `/admin/schedules` untuk memastikan slot Pagi dan Siang terbentuk.
3. Cek `/admin/registrations` untuk memastikan data peserta tampil.
4. Buat ulang admin melalui Supabase Auth atau menu Pengguna Admin.
