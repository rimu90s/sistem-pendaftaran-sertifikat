# PRODUCT REQUIREMENTS DOCUMENT

## Sistem Pendaftaran Pengambilan Sertifikat Jiwasraya

**Versi:** 1.0
**Status:** Final Draft
**Platform:** Web Application
**Frontend & Backend Application:** Next.js App Router + TypeScript
**Hosting:** Vercel
**Database:** Supabase PostgreSQL
**Authentication:** Supabase Auth
**File Storage:** Supabase Storage
**Production Domain:** Custom subdomain perusahaan
**DNS Provider:** Hostinger
**Tanggal Dokumen:** 15 Agustus 2026

---

# 1. Ringkasan Produk

Sistem Pendaftaran Pengambilan Sertifikat Jiwasraya adalah aplikasi web yang digunakan peserta untuk melakukan pendaftaran sebelum datang ke kantor untuk mengambil sertifikat.

Aplikasi terdiri atas dua area utama:

1. **Public Registration**

   * dapat digunakan tanpa login;
   * menampilkan informasi dan ketentuan;
   * menampilkan jadwal yang masih tersedia;
   * memungkinkan peserta memilih tanggal dan sesi pelayanan;
   * melakukan validasi data;
   * membatasi kuota;
   * menghasilkan nomor pendaftaran.

2. **Admin Dashboard**

   * hanya dapat diakses pengguna berwenang;
   * menampilkan dashboard operasional;
   * mengelola pendaftaran;
   * mengelola jadwal;
   * mengelola kuota;
   * mengelola ketentuan;
   * mengelola pertanyaan form;
   * mengelola konfigurasi tampilan dan operasional;
   * mengelola pengguna admin;
   * mencatat aktivitas administratif.

Versi Next.js harus **mempertahankan alur, fungsi, dan tampilan aplikasi yang telah dirancang sebelumnya**. Screenshot UI yang telah disepakati menjadi **visual source of truth**.

Tidak dilakukan redesign kecuali diperlukan untuk responsive behavior, accessibility, atau kondisi error/empty state yang belum tersedia pada desain.

---

# 2. Tujuan

Tujuan utama sistem adalah:

* mempermudah peserta melakukan pendaftaran pengambilan sertifikat;
* memastikan peserta datang sesuai tanggal dan sesi pelayanan;
* membatasi kapasitas pelayanan;
* mencegah overbooking;
* memberikan informasi persyaratan secara jelas;
* menyediakan dashboard administrasi;
* mengurangi pengelolaan manual;
* memungkinkan konfigurasi operasional tanpa mengubah source code;
* menyediakan database yang lebih terstruktur daripada spreadsheet;
* menyediakan audit trail atas aktivitas admin;
* menyediakan aplikasi production dengan custom domain perusahaan.

---

# 3. Prinsip Utama Produk

Sistem harus memenuhi prinsip berikut:

### 3.1 Public tanpa login

Peserta tidak diwajibkan memiliki akun atau melakukan login.

Akses publik langsung menuju halaman pendaftaran.

### 3.2 Admin terproteksi

Dashboard admin hanya dapat diakses setelah autentikasi.

### 3.3 Configuration-driven

Sebagian besar perubahan operasional harus dilakukan dari dashboard admin tanpa mengedit source code.

Contoh:

* logo;
* nama perusahaan;
* judul halaman;
* subjudul;
* periode pendaftaran;
* periode tanggal pengambilan;
* hari pelayanan;
* jam pelayanan;
* kuota;
* ketentuan;
* pertanyaan;
* validasi pertanyaan;
* pesan halaman ditutup;
* konten halaman berhasil.

### 3.4 Server sebagai source of truth

Validasi browser hanya digunakan untuk UX.

Semua business rule penting harus diperiksa ulang di server/database.

### 3.5 Tidak boleh terjadi overbooking

Dua peserta yang submit secara bersamaan tidak boleh menyebabkan jumlah peserta melebihi kuota.

### 3.6 Auditability

Perubahan data penting oleh admin harus dapat dilacak.

---

# 4. Target Pengguna

## 4.1 Peserta

Karakteristik:

* pengguna umum;
* dewasa;
* termasuk pengguna lanjut usia;
* tidak harus memahami teknologi;
* dapat mengakses melalui desktop maupun smartphone.

Kebutuhan utama:

* form sederhana;
* teks jelas;
* tidak banyak langkah;
* kalender mudah dimengerti;
* informasi slot jelas;
* error message tidak teknis.

## 4.2 ADMIN

Memiliki akses penuh untuk:

* dashboard;
* pendaftaran;
* jadwal;
* konfigurasi;
* konten;
* pertanyaan;
* admin user;
* perubahan status;
* audit log.

## 4.3 VIEWER

Memiliki akses read-only untuk:

* dashboard;
* daftar pendaftaran;
* detail peserta;
* jadwal.

VIEWER tidak boleh:

* membuat;
* mengubah;
* menghapus;
* mengganti konfigurasi.

---

# 5. Technology Architecture

## 5.1 Application

Gunakan:

**Next.js App Router + TypeScript**

Struktur aplikasi:

```text
Browser
   ↓
Next.js Application
   ↓
Server Actions / Route Handlers
   ↓
Supabase
 ├── PostgreSQL
 ├── Auth
 └── Storage
```

Next.js App Router digunakan sebagai basis aplikasi. Mutasi dapat dilakukan melalui Server Functions/Server Actions, sedangkan endpoint khusus dapat dibuat melalui Route Handlers.

---

# 6. Hosting

Production deployment menggunakan:

**Vercel**

Environment:

```text
Production
Preview
Development
```

Branch production:

```text
main
```

Setiap push/merge yang ditujukan ke production mengikuti deployment project Vercel.

---

# 7. Custom Domain

Target public:

```text
https://pendaftaran.perusahaan.co.id
```

Admin:

```text
https://pendaftaran.perusahaan.co.id/admin/login
```

Opsional alias:

```text
https://admin-pendaftaran.perusahaan.co.id
```

dapat diarahkan ke aplikasi/project Vercel yang sama.

Berbeda dengan konfigurasi Google Apps Script sebelumnya, subdomain perusahaan dapat dipasang sebagai **custom domain langsung pada project Vercel**, sementara DNS tetap dikelola dari Hostinger.

Dengan demikian peserta tidak perlu melihat URL:

```text
vercel.app
```

atau:

```text
script.google.com
```

sebagai URL produksi utama.

---

# 8. Visual Requirements

Semua halaman harus mempertahankan desain referensi yang sudah dibuat.

## 8.1 Visual Source of Truth

Referensi utama:

1. Pendaftaran Publik
2. Pendaftaran Berhasil
3. Login Admin
4. Dashboard Admin
5. Daftar Pendaftaran
6. Detail Pendaftaran
7. Jadwal Pengambilan
8. Konten — Ketentuan & Pertanyaan Form

Jika terdapat perbedaan antara interpretasi developer dan screenshot, screenshot harus diprioritaskan selama tidak bertentangan dengan functional requirement.

## 8.2 Visual Style

Gunakan:

* background abu-abu sangat muda;
* white card;
* corporate dark blue;
* subtle green untuk success/available;
* subtle amber untuk warning;
* subtle red untuk unavailable/error;
* border tipis;
* radius sekitar 8–12px;
* typography Segoe UI atau sans-serif equivalent;
* spacing lega;
* visual formal;
* visual institusi keuangan;
* tidak menggunakan visual startup SaaS.

Tidak menggunakan:

* dark mode;
* glassmorphism;
* gradient berlebihan;
* ilustrasi hero;
* carousel;
* horizontal scrolling;
* animasi berlebihan.

## 8.3 Responsive

Public page harus optimal pada:

* smartphone;
* tablet;
* desktop.

Admin dashboard diprioritaskan untuk desktop tetapi tetap usable pada tablet.

---

# 9. Public Routes

Struktur route:

```text
/
└── Pendaftaran Publik

/registration-success/[registrationCode]
└── Pendaftaran Berhasil
```

Closed state tidak harus memiliki route terpisah.

Jika pendaftaran sedang tidak tersedia, `/` langsung menampilkan state:

```text
Pendaftaran Tidak Tersedia
```

---

# 10. Public Registration Page

Halaman `/` mengikuti screenshot **Pendaftaran Publik**.

## 10.1 Header

Menampilkan logo perusahaan.

Logo harus:

* dapat di-upload admin;
* berasal dari Supabase Storage;
* tampil di tengah;
* mempertahankan aspect ratio;
* memiliki batas tinggi;
* tidak stretch.

Supabase Storage mendukung penyimpanan file dan dapat dilindungi melalui access policies/RLS.

---

# 11. Hero / Header Content

Menampilkan:

**Judul**

Default:

```text
Pendaftaran Pengambilan Sertifikat Jiwasraya
```

**Subjudul**

Dikelola melalui admin.

Keduanya tidak boleh hard-coded pada UI production.

---

# 12. Informasi Pelayanan

Halaman menampilkan informasi:

### Kuota

Default:

```text
Maksimal 25 peserta / hari
```

### Jam pelayanan

Default:

```text
Pagi
09.00 – 12.00 WIB

Siang
13.00 – 15.00 WIB
```

Informasi tersebut berasal dari database.

---

# 13. Ketentuan Pengambilan

Default ketentuan:

1. Peserta wajib melakukan pendaftaran sebelum datang ke kantor.
2. Kuota pengambilan dibatasi maksimal sesuai konfigurasi peserta per hari.
3. Peserta wajib datang sesuai hari dan waktu yang telah dipilih.
4. Peserta wajib membawa dokumen persyaratan.
5. Apabila seluruh kuota telah terpenuhi, jadwal tidak dapat dipilih.
6. Pengambilan hanya dilayani pada hari dan jam yang telah ditentukan.

Sub-item dokumen default:

* Fotokopi KTP peserta.
* Fotokopi Kartu Pensiun peserta.
* Fotokopi Akta Kematian dan Surat Keterangan Ahli Waris apabila peserta telah meninggal dunia.
* Surat Kuasa apabila dikuasakan.

Ketentuan harus mendukung:

```text
Create
Read
Update
Delete
Enable/Disable
Sort
```

---

# 14. Dynamic Form

Pertanyaan form tidak boleh hard-coded secara permanen di JSX.

Form dibangun berdasarkan konfigurasi dari database.

Default field:

### Nama Lengkap

```text
Key: full_name
Type: text
Required: yes
```

### Nomor Pegawai

```text
Key: employee_number
Type: text
Required: yes
Unique: yes
```

Nomor pegawai harus disimpan sebagai **text**, bukan integer.

Contoh:

```text
001234
```

harus tetap:

```text
001234
```

### Nomor Handphone

```text
Key: phone
Type: tel
Required: yes
```

### Jadwal Pengambilan

Field khusus yang terdiri atas:

```text
Tanggal
+
Sesi pelayanan
```

---

# 15. Dynamic Field Types

Admin dapat membuat field:

```text
text
textarea
tel
email
number
select
radio
checkbox
date
schedule
```

Setiap field mempunyai konfigurasi:

```text
Label
Field Key
Type
Placeholder
Help Text
Required
Minimum Length
Maximum Length
Validation Type
Regex
Validation Message
Order
Active
```

---

# 16. Validation Preset

Sistem minimal menyediakan:

```text
none
person_name
employee_number
phone_id
email
numeric
alphanumeric
custom_regex
```

---

# 17. Validation Nama

Default:

```text
Required: true
Min Length: 3
Max Length: 100
```

Input harus:

* di-trim;
* tidak hanya berisi spasi;
* tidak menerima payload berbahaya;
* tetap mendukung nama Indonesia yang mempunyai tanda baca yang wajar.

---

# 18. Validation Nomor Pegawai

Default:

```text
Required: true
Min Length: 1
Max Length: 30
```

Nomor pegawai:

* disimpan sebagai string;
* trim whitespace;
* tidak boleh duplikat.

Database harus memiliki unique constraint yang sesuai.

---

# 19. Validation Nomor Handphone

Sistem menerima format seperti:

```text
081234567890
6281234567890
+6281234567890
```

Kemudian melakukan normalisasi sebelum penyimpanan.

Data yang jelas bukan nomor handphone harus ditolak.

---

# 20. Kalender Pengambilan

Kalender menggunakan tampilan bulan sebagaimana desain referensi.

Tidak menggunakan native HTML date picker sebagai UI utama.

Kalender harus menunjukkan:

### Available

Tanggal dapat dipilih.

### Almost Full

Kuota hampir penuh.

### Full

Tidak dapat dipilih.

### Disabled

Digunakan untuk:

* tanggal lewat;
* di luar periode;
* hari non-pelayanan;
* jadwal nonaktif;
* hari libur/manual closure.

---

# 21. Periode Pendaftaran

Periode pendaftaran merupakan waktu ketika halaman dapat menerima submission.

Contoh:

```text
Open:
13 Agustus 2026 00:00 WIB

Close:
29 Agustus 2026 15:00 WIB
```

Periode ini **berbeda** dengan periode tanggal pengambilan.

Admin dapat mengubah:

```text
Registration Open Date
Registration Open Time
Registration Close Date
Registration Close Time
```

Validasi:

```text
close_at > open_at
```

---

# 22. Periode Pengambilan

Admin mengatur:

```text
Pickup Start Date
Pickup End Date
```

Contoh:

```text
17 Agustus 2026
s.d.
28 Agustus 2026
```

Tanggal yang muncul di kalender harus berada dalam range tersebut.

---

# 23. Hari Pelayanan

Admin dapat menentukan hari:

```text
Senin     ON
Selasa    ON
Rabu      ON
Kamis     ON
Jumat     ON
Sabtu     OFF
Minggu    OFF
```

Perubahan dilakukan melalui Dashboard Admin.

---

# 24. Service Slot

Sistem menggunakan konsep slot.

Default:

## Pagi

```text
09:00 – 12:00
Quota: 15
```

## Siang

```text
13:00 – 15:00
Quota: 10
```

Total:

```text
25 peserta / hari
```

---

# 25. Pemilihan Sesi oleh Peserta

Setelah peserta memilih tanggal:

```text
Jumat, 21 Agustus 2026
```

UI menampilkan:

```text
Pilih Sesi Pelayanan

Pagi
09.00 – 12.00 WIB
Sisa 7 dari 15

Siang
13.00 – 15.00 WIB
Sisa 4 dari 10
```

Peserta wajib memilih satu sesi.

Apabila:

```text
Pagi = 15 / 15
```

maka Pagi:

```text
FULL
disabled
```

tetapi Siang tetap tersedia jika masih memiliki kuota.

---

# 26. Quota Configuration

Admin dapat mengubah default:

```text
Maximum Daily Quota
Morning Quota
Afternoon Quota
```

Default:

```text
Daily     25
Morning   15
Afternoon 10
```

Validasi:

```text
morning_quota + afternoon_quota
<= daily_quota
```

Default production dapat menggunakan:

```text
15 + 10 = 25
```

---

# 27. Daily Override

Admin dapat melakukan override per tanggal.

Contoh:

```text
20 Agustus 2026

Pagi:
10

Siang:
5
```

meskipun default global:

```text
15 + 10
```

Override hanya berlaku pada tanggal terkait.

---

# 28. Anti-overbooking

Pengecekan kuota tidak boleh hanya:

```text
SELECT COUNT(...)
```

kemudian:

```text
INSERT
```

secara terpisah tanpa proteksi concurrency.

Submission harus dilakukan secara atomik melalui PostgreSQL transaction/database function.

Implementasi yang direkomendasikan:

```text
Next.js server
   ↓
Supabase RPC
   ↓
Postgres function
   ↓
lock service_slot row
   ↓
cek occupancy
   ↓
insert registration
   ↓
commit
```

PostgreSQL `SELECT ... FOR UPDATE` dapat mengunci row agar transaksi lain tidak mengubah row terkait sampai transaksi selesai. Supabase menyediakan pemanggilan Postgres function melalui RPC.

Contoh kondisi:

```text
Pagi:
14 / 15
```

Peserta A dan B melakukan submit bersamaan.

Expected:

```text
A → berhasil → 15/15
B → gagal → slot telah penuh
```

Tidak boleh:

```text
16/15
```

---

# 29. Anti-Duplicate Registration

Peserta tidak boleh melakukan pendaftaran kedua menggunakan nomor pegawai yang sama.

Server harus mengembalikan pesan ramah:

```text
Nomor pegawai tersebut sudah terdaftar.
Silakan hubungi Bagian Kepesertaan apabila memerlukan perubahan jadwal.
```

Database tetap menjadi enforcement terakhir melalui unique constraint.

---

# 30. Submit Registration

Sebelum penyimpanan, server melakukan:

```text
cek registration period
↓
validate dynamic fields
↓
normalize input
↓
cek employee number
↓
cek schedule
↓
cek slot status
↓
cek quota slot
↓
cek quota harian
↓
lock slot
↓
insert registration
↓
insert answers
↓
generate registration code
↓
commit
```

---

# 31. Registration Code

Sistem menghasilkan nomor unik.

Format default:

```text
JIW-YYMMDD-NNNN
```

Contoh:

```text
JIW-260826-0021
```

Nomor harus:

* unique;
* dibuat server-side;
* tidak bergantung pada nilai yang dikirim browser.

Prefix harus dapat dikonfigurasi admin.

---

# 32. Registration Success Page

Setelah berhasil, peserta diarahkan ke:

```text
/registration-success/JIW-260826-0021
```

Menampilkan:

```text
Pendaftaran Berhasil
```

dan informasi:

* nomor pendaftaran;
* nama;
* nomor pegawai;
* nomor handphone;
* tanggal;
* sesi;
* jam;
* dokumen persyaratan.

Konten halaman berhasil dapat diedit dari admin.

---

# 33. Closed Registration State

Jika:

```text
current time < registration_open_at
```

atau:

```text
current time > registration_close_at
```

halaman form tidak ditampilkan.

Sebagai gantinya:

```text
Pendaftaran Sudah Tidak Tersedia

Pendaftaran pengambilan sertifikat saat ini tidak tersedia.

Harap menghubungi Bagian Kepesertaan untuk informasi lebih lanjut.
```

Judul dan pesan dapat diedit admin.

---

# 34. Admin Routes

Gunakan route sebenarnya, bukan hash routing.

```text
/admin/login
/admin
/admin/registrations
/admin/registrations/[id]
/admin/schedules
/admin/content
/admin/settings
/admin/users
/admin/audit-log
```

Dengan demikian tidak ada lagi:

```text
#admin/login
```

seperti pada implementasi Google Apps Script.

---

# 35. Admin Authentication

Gunakan **Supabase Auth**.

Login:

```text
Email
Password
```

Supabase menyediakan Auth dan dapat diintegrasikan dengan RLS/database authorization.

Untuk Next.js SSR, session menggunakan pendekatan server-side/cookie sesuai integrasi Supabase SSR untuk Next.js.

---

# 36. Admin Roles

Table application profile menyimpan:

```text
ADMIN
VIEWER
```

### ADMIN

Full access.

### VIEWER

Read-only.

Authorization harus dicek server-side dan database-side, bukan hanya menyembunyikan tombol.

RLS wajib diterapkan pada table yang dapat diakses melalui Supabase Data API. Supabase merekomendasikan RLS untuk pembatasan akses data dan mendukung penggabungan RLS dengan Auth.

---

# 37. Admin Login Page

Harus sama secara visual dengan desain Login Admin.

Terdiri atas:

```text
Logo
Nama Sistem
Admin

Email
Password

Masuk
```

Error:

```text
Email atau password tidak sesuai.
```

Jangan membocorkan apakah email admin memang terdaftar.

---

# 38. Dashboard Admin

Dashboard mempertahankan desain referensi.

Sidebar:

```text
Dashboard
Pendaftaran
Jadwal Pengambilan

Konten
 ├ Ketentuan
 └ Pertanyaan Form

Pengaturan
Pengguna Admin
Log Aktivitas
```

---

# 39. Dashboard Summary Cards

Minimal:

### Total Pendaftar

Jumlah seluruh pendaftaran non-deleted.

### Pendaftar Hari Ini

Jumlah pendaftaran yang dibuat pada hari tersebut.

### Jadwal Tersedia

Jumlah tanggal yang masih memiliki minimal satu slot.

### Jadwal Penuh

Jumlah jadwal yang seluruh slotnya penuh.

Angka harus realtime dari database saat halaman dimuat/refetch.

---

# 40. Ringkasan Jadwal

Dashboard menampilkan tabel ringkasan:

```text
Tanggal
Pagi
Siang
Total
Sisa
Status
```

Status:

```text
Tersedia
Hampir Penuh
Penuh
Nonaktif
```

---

# 41. Daftar Pendaftaran

Halaman harus menyediakan:

```text
Search
Filter Tanggal
Filter Sesi
Filter Status
Pagination
```

Kolom minimal:

```text
Kode
Nama
Nomor Pegawai
Nomor HP
Tanggal
Sesi
Status
Tanggal Daftar
Action
```

---

# 42. Registration Status

Status:

```text
REGISTERED
COMPLETED
CANCELLED
NO_SHOW
```

Label UI:

```text
Terdaftar
Selesai
Dibatalkan
Tidak Hadir
```

---

# 43. Quota Behavior per Status

### REGISTERED

Menggunakan kuota.

### COMPLETED

Tetap tercatat sebagai penggunaan slot.

### NO_SHOW

Tetap tercatat sebagai penggunaan historis slot.

### CANCELLED

Tidak dihitung sebagai slot aktif.

Apabila pembatalan dilakukan sebelum pelayanan, slot dapat tersedia kembali.

---

# 44. Detail Pendaftaran

Menampilkan seluruh:

* data utama;
* dynamic answers;
* kode pendaftaran;
* jadwal;
* sesi;
* status;
* tanggal pendaftaran;
* histori update.

ADMIN dapat:

```text
ubah status
edit data peserta
batalkan pendaftaran
```

VIEWER hanya dapat melihat.

---

# 45. Jadwal Pengambilan

Admin dapat:

```text
Create
Read
Update
Delete
Enable
Disable
```

Data:

```text
Tanggal
Status
Catatan
```

dan service slot:

```text
Pagi
Start
End
Quota

Siang
Start
End
Quota
```

---

# 46. Delete Schedule Protection

Jika schedule belum memiliki registration:

```text
DELETE allowed
```

Jika sudah memiliki registration:

```text
DELETE denied
```

Admin harus menggunakan:

```text
Disable
```

untuk menjaga referential integrity dan histori.

---

# 47. Auto-generate Schedule

Saat admin menetapkan:

```text
Pickup Start Date
Pickup End Date
Service Days
```

sistem dapat menghasilkan tanggal pelayanan secara otomatis.

Contoh:

```text
17 Aug – 28 Aug
Mon-Fri
```

menghasilkan seluruh weekday dalam periode.

Admin tetap dapat melakukan override per tanggal.

---

# 48. Content Management — Ketentuan

Admin dapat:

```text
Tambah
Edit
Hapus
Aktifkan
Nonaktifkan
Atur Urutan
```

Support parent-child item untuk:

```text
Mohon membawa dokumen:
    ├ Fotokopi KTP
    ├ Fotokopi Kartu Pensiun
    ├ Akta Kematian...
    └ Surat Kuasa
```

---

# 49. Content Management — Pertanyaan

Admin dapat melakukan:

```text
Create
Read
Update
Delete
Reorder
Enable/Disable
```

Field system-critical seperti:

```text
employee_number
schedule
```

tidak boleh dapat dihapus sembarangan jika akan membuat business rule tidak berfungsi.

Untuk system field, alternatif action:

```text
Edit Label
Edit Help Text
Edit Validation
```

tanpa menghapus business key.

---

# 50. Settings — Identity

Admin dapat mengelola:

```text
Logo
Nama Perusahaan
Nama Sistem
Nama Unit/Bagian
Judul Halaman
Subjudul
Footer
```

---

# 51. Settings — Registration Period

Admin dapat mengubah:

```text
Registration Open Date
Registration Open Time
Registration Close Date
Registration Close Time
```

---

# 52. Settings — Pickup Period

Admin dapat mengubah:

```text
Pickup Start Date
Pickup End Date
```

---

# 53. Settings — Service

Admin dapat mengelola:

```text
Hari Pelayanan
Daily Quota
Morning Quota
Morning Start
Morning End
Afternoon Quota
Afternoon Start
Afternoon End
```

---

# 54. Settings — Public Form

Admin dapat mengubah:

```text
Judul Form
Pengantar Form
Teks Persetujuan
Teks Submit Button
Tampilkan Sisa Kuota
Tampilkan Jam Pelayanan
Tampilkan Ketentuan
```

---

# 55. Settings — Success Page

Admin dapat mengubah:

```text
Judul
Pesan
Instruksi
Teks Tombol Kembali
```

---

# 56. Settings — Closed Page

Admin dapat mengubah:

```text
Judul
Pesan
Kontak
```

---

# 57. Core Settings Protection

Tidak semua configuration harus benar-benar mempunyai tombol Delete.

Contoh:

```text
REGISTRATION_OPEN_AT
REGISTRATION_CLOSE_AT
DAILY_QUOTA
COMPANY_NAME
```

adalah **system settings**.

Admin dapat:

```text
Read
Update
```

tetapi tidak:

```text
Delete
```

Ini untuk mencegah aplikasi kehilangan konfigurasi wajib.

CRUD penuh digunakan untuk:

```text
ketentuan
questions
question options
schedules
users
```

dengan business protection yang diperlukan.

---

# 58. Logo Upload

Admin tidak perlu memasukkan URL manual.

Workflow:

```text
Pengaturan
↓
Upload Logo
↓
Select file
↓
Validation
↓
Supabase Storage
↓
Save file reference
```

Accepted format minimal:

```text
PNG
JPG/JPEG
WEBP
SVG apabila diizinkan
```

Gunakan pembatasan ukuran file.

Hanya ADMIN yang boleh upload/delete branding asset.

Storage access harus dilindungi dengan policy yang sesuai.

---

# 59. Admin User Management

ADMIN dapat:

```text
Tambah Admin
Tambah Viewer
Aktifkan
Nonaktifkan
Ubah Role
Reset Password
```

Tidak boleh menyimpan password plain text di application database.

Credential menggunakan Supabase Auth.

---

# 60. Forgot Password

Admin login menyediakan:

```text
Lupa Password?
```

Password reset menggunakan mekanisme Auth, sehingga tidak perlu lagi menjalankan fungsi manual dari source code.

---

# 61. Database Design

## auth.users

Dikelola Supabase Auth.

---

## profiles

```text
id uuid PK → auth.users.id
full_name text
role enum ADMIN | VIEWER
is_active boolean
created_at timestamptz
updated_at timestamptz
```

---

## app_settings

```text
id uuid PK
key text UNIQUE
value jsonb
type text
group_name text
is_system boolean
description text
updated_by uuid
updated_at timestamptz
```

---

## content_items

```text
id uuid PK
type
parent_id
title
content
sort_order
is_active
created_at
updated_at
```

---

## form_questions

```text
id uuid PK
field_key text UNIQUE
label text
field_type text
placeholder text
help_text text
required boolean
min_length integer
max_length integer
validation_type text
validation_pattern text
validation_message text
sort_order integer
is_active boolean
is_system boolean
created_at
updated_at
```

---

## form_question_options

```text
id uuid PK
question_id uuid FK
label text
value text
sort_order integer
is_active boolean
```

---

## schedules

```text
id uuid PK
schedule_date date UNIQUE
status text
notes text
is_manual_override boolean
created_at
updated_at
```

---

## service_slots

```text
id uuid PK
schedule_id uuid FK
slot_code text
label text
start_time time
end_time time
quota integer
is_active boolean
created_at
updated_at
```

Default:

```text
MORNING
AFTERNOON
```

---

## registrations

```text
id uuid PK
registration_code text UNIQUE
employee_number text UNIQUE
full_name text
phone text
schedule_id uuid FK
service_slot_id uuid FK
status text
registered_at timestamptz
updated_at timestamptz
```

---

## registration_answers

```text
id uuid PK
registration_id uuid FK
question_id uuid FK
field_key text
answer_value jsonb
created_at timestamptz
```

---

## audit_logs

```text
id uuid PK
actor_user_id uuid
actor_email text
action text
entity_type text
entity_id text
old_value jsonb
new_value jsonb
ip_address text
created_at timestamptz
```

---

# 62. Public API / Server Actions

Public browser tidak boleh mempunyai CRUD langsung ke table sensitif.

Contoh server operations:

```text
getPublicConfig()
getAvailableSchedules()
getScheduleSlots(date)
submitRegistration()
getRegistrationSuccess(code)
```

Submission final dilakukan dari server.

---

# 63. Admin Operations

Contoh:

```text
login()
logout()

getDashboard()
getRegistrations()
getRegistration()
updateRegistration()

getSchedules()
createSchedule()
updateSchedule()
deleteSchedule()

getTerms()
createTerm()
updateTerm()
deleteTerm()

getQuestions()
createQuestion()
updateQuestion()
deleteQuestion()

getSettings()
updateSettings()

getAdminUsers()
createAdminUser()
updateAdminUser()

getAuditLogs()
```

---

# 64. Security

## 64.1 RLS

Aktifkan Row Level Security pada table aplikasi yang terekspos melalui Data API.

Supabase secara resmi mendukung RLS sebagai mekanisme pembatasan akses row dan integrasinya dengan Auth.

## 64.2 Public Access

Anonymous client tidak diberikan hak:

```text
SELECT registrations
SELECT profiles
UPDATE registrations
DELETE registrations
SELECT audit_logs
```

Public hanya dapat memperoleh data yang memang dibutuhkan oleh halaman pendaftaran.

## 64.3 Server Secrets

Gunakan API key model Supabase terbaru:

```text
Publishable Key
Secret Key
```

Publishable key dapat digunakan untuk client operation yang dilindungi RLS, sedangkan secret/service-role equivalent hanya boleh digunakan di backend dan tidak boleh diekspos ke browser.

Secret disimpan di:

```text
Vercel Environment Variables
```

dan tidak mempunyai prefix:

```text
NEXT_PUBLIC_
```

---

# 65. Input Security

Semua data harus:

* server-side validated;
* trim;
* normalized;
* menggunakan parameterized DB operation;
* mempunyai length limit;
* menolak unexpected input.

HTML dari dynamic content tidak boleh langsung di-render sebagai arbitrary HTML tanpa sanitization.

---

# 66. Rate Limiting

Public submission perlu rate limiting.

Tujuannya:

* mengurangi spam;
* mengurangi repeated submission;
* mengurangi brute force terhadap identifier.

Contoh:

```text
per IP
+
per employee number
+
time window
```

Business uniqueness tetap ditegakkan database.

---

# 67. Audit Log

Minimal record action:

```text
LOGIN
LOGOUT
CREATE
UPDATE
DELETE
ENABLE
DISABLE
STATUS_CHANGE
PASSWORD_RESET
USER_CREATE
ROLE_CHANGE
SETTINGS_UPDATE
```

Audit log tidak boleh dapat diedit melalui dashboard.

---

# 68. Error Handling

User-facing error tidak menampilkan:

```text
database error
stack trace
SQL statement
environment variable
internal server path
```

Contoh error publik:

```text
Nomor pegawai sudah terdaftar.
```

```text
Sesi yang dipilih sudah penuh.
Silakan memilih sesi lain.
```

```text
Pendaftaran sudah ditutup.
```

```text
Terjadi kendala saat menyimpan pendaftaran.
Silakan coba kembali.
```

---

# 69. Loading State

Semua server action yang memerlukan waktu harus mempunyai loading state.

Contoh:

```text
Menyimpan pendaftaran...
```

Submit button disabled selama request berjalan untuk mencegah double click.

---

# 70. Empty State

Admin harus mempunyai empty state.

Contoh:

```text
Belum ada pendaftaran.
```

```text
Belum ada jadwal.
```

Bukan hanya tabel kosong.

---

# 71. Date and Time

Business timezone:

```text
Asia/Jakarta
```

UI:

```text
WIB
```

Database timestamp:

```text
timestamptz
```

Display dikonversi ke WIB.

---

# 72. Accessibility

Public page harus mempunyai:

* ukuran teks terbaca;
* contrast memadai;
* focus state;
* label form;
* error message dekat dengan field;
* target klik yang cukup besar;
* tidak mengandalkan warna saja untuk status.

Hal ini penting karena target pengguna termasuk peserta dewasa dan lanjut usia.

---

# 73. Performance

Public page harus menghindari loading JavaScript yang tidak diperlukan.

Gunakan Server Components apabila tidak diperlukan interaksi client.

Client Component digunakan hanya untuk area seperti:

* kalender;
* dynamic form interaction;
* slot selection;
* modal;
* interactive admin table.

---

# 74. Supabase Authentication Architecture

Server-side session digunakan untuk admin.

Alur:

```text
Admin Login
↓
Supabase Auth
↓
Session
↓
Server-side route protection
↓
Role validation
↓
Admin Dashboard
```

Supabase menyediakan dukungan server-side authentication dengan cookie untuk SSR framework seperti Next.js.

---

# 75. Route Authorization

Ketika anonymous membuka:

```text
/admin
```

redirect:

```text
/admin/login
```

Ketika VIEWER membuka halaman yang membutuhkan ADMIN:

```text
403 / Access Denied
```

atau redirect aman.

---

# 76. Production Environment Variables

Minimal:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

SUPABASE_SECRET_KEY

NEXT_PUBLIC_APP_URL
APP_TIMEZONE
```

Jika email notification ditambahkan kemudian:

```text
EMAIL_PROVIDER_*
```

---

# 77. Data Source

Supabase PostgreSQL menjadi:

**single source of truth production**.

Google Spreadsheet tidak lagi menjadi database utama.

Google Apps Script tidak lagi diperlukan untuk runtime aplikasi production.

---

# 78. Migration dari Google Apps Script

Implementasi baru dianggap replacement terhadap aplikasi Apps Script.

Jika sudah terdapat data production lama, migration dilakukan satu kali:

```text
Google Spreadsheet
↓
clean/normalize
↓
CSV/import script
↓
Supabase PostgreSQL
```

Nomor pegawai harus di-import sebagai text.

---

# 79. UI Component Structure

Suggested component hierarchy:

```text
components/
├── public/
│   ├── PublicHeader
│   ├── ServiceInfo
│   ├── TermsCard
│   ├── DynamicRegistrationForm
│   ├── ScheduleCalendar
│   ├── ServiceSlotCard
│   └── RegistrationSuccess
│
├── admin/
│   ├── AdminSidebar
│   ├── AdminHeader
│   ├── StatCard
│   ├── RegistrationTable
│   ├── ScheduleTable
│   ├── StatusBadge
│   └── SettingsForm
│
└── ui/
```

Component structure tidak boleh menyebabkan redesign terhadap reference UI.

---

# 80. Application Route Structure

```text
app/

(page public)
├── page.tsx
├── registration-success/
│   └── [code]/
│       └── page.tsx
│
├── admin/
│   ├── login/
│   │   └── page.tsx
│   │
│   ├── layout.tsx
│   ├── page.tsx
│   │
│   ├── registrations/
│   │   ├── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   │
│   ├── schedules/
│   │   └── page.tsx
│   │
│   ├── content/
│   │   └── page.tsx
│   │
│   ├── settings/
│   │   └── page.tsx
│   │
│   ├── users/
│   │   └── page.tsx
│   │
│   └── audit-log/
│       └── page.tsx
│
└── api/
    └── ...
```

---

# 81. Admin Dashboard Navigation

Desktop sidebar harus mempertahankan:

* posisi;
* lebar;
* background;
* typography;
* active state;
* spacing;

sesuai screenshot.

Pada resolusi kecil sidebar dapat berubah menjadi drawer tanpa mengubah desktop design.

---

# 82. CRUD Matrix

| Entity              | Create                | Read         | Update | Delete                        |
| ------------------- | --------------------- | ------------ | ------ | ----------------------------- |
| Registration        | Public submit / Admin | Admin        | Admin  | No hard delete                |
| Registration Status | —                     | Admin/Viewer | Admin  | —                             |
| Schedule            | Admin                 | Admin/Viewer | Admin  | Conditional                   |
| Service Slot        | Admin                 | Admin/Viewer | Admin  | Conditional                   |
| Terms               | Admin                 | Public/Admin | Admin  | Admin                         |
| Questions           | Admin                 | Public/Admin | Admin  | Conditional                   |
| Question Options    | Admin                 | Public/Admin | Admin  | Admin                         |
| System Settings     | System                | Admin        | Admin  | No                            |
| Admin User          | Admin                 | Admin        | Admin  | Deactivate/prefer soft delete |
| Audit Log           | System                | Admin        | No     | No                            |

---

# 83. Soft Delete

Untuk data historis, prioritaskan:

```text
is_active
deleted_at
```

daripada hard delete.

Terutama:

* user;
* registration-related data;
* questions yang pernah memiliki answer;
* schedule yang pernah memiliki registration.

---

# 84. Dashboard Admin — Data Consistency

Semua summary card harus dihitung dari database yang sama.

Tidak boleh terjadi kondisi:

```text
Jadwal Penuh card = 2

tetapi tabel:
Jadwal Penuh = 1
```

Statistik dan tabel harus menggunakan business query yang konsisten.

---

# 85. Near Full Status

Threshold hampir penuh dapat dikonfigurasi.

Default example:

```text
remaining <= 20%
```

Status:

```text
AVAILABLE
NEAR_FULL
FULL
```

---

# 86. Confirmation for Destructive Actions

Delete/nonaktif actions menggunakan confirmation dialog.

Contoh:

```text
Hapus ketentuan ini?

Tindakan ini tidak dapat dibatalkan.
```

---

# 87. Saving Settings

Settings page tidak boleh menyimpan setiap keypress.

Admin:

```text
ubah beberapa field
↓
Simpan Perubahan
↓
server validation
↓
database transaction
↓
audit log
```

---

# 88. Settings Validation

Contoh:

```text
Registration Close
harus > Registration Open
```

```text
Pickup End
harus >= Pickup Start
```

```text
Morning End
harus > Morning Start
```

```text
Afternoon End
harus > Afternoon Start
```

```text
Morning/afternoon session
tidak boleh overlap
```

```text
Quota
harus positive integer
```

---

# 89. Acceptance Criteria — Public

Sistem dianggap memenuhi public requirement apabila:

1. peserta dapat membuka halaman tanpa login;
2. logo perusahaan muncul sesuai konfigurasi;
3. judul/subjudul berasal dari admin setting;
4. ketentuan berasal dari database;
5. dynamic question tampil sesuai configuration;
6. kalender hanya menampilkan tanggal valid;
7. sesi pagi/siang dapat dipilih;
8. sisa kuota benar;
9. full slot tidak dapat dipilih;
10. nomor pegawai duplikat ditolak;
11. server tidak menerima submission ketika periode tutup;
12. overbooking tidak dapat terjadi;
13. registration code dibuat setelah berhasil;
14. halaman berhasil menampilkan data yang benar;
15. layout sama dengan visual reference.

---

# 90. Acceptance Criteria — Admin

Sistem dianggap memenuhi admin requirement apabila:

1. admin dapat login;
2. anonymous tidak dapat membuka dashboard;
3. ADMIN dan VIEWER mempunyai permission berbeda;
4. dashboard metrics konsisten;
5. admin dapat mencari/filter pendaftaran;
6. detail pendaftaran dapat dibuka;
7. status dapat diubah ADMIN;
8. schedule dapat dikelola;
9. kuota pagi dan siang dapat dikelola;
10. daily override dapat digunakan;
11. ketentuan CRUD;
12. dynamic question CRUD;
13. validation field dapat dikonfigurasi;
14. logo dapat di-upload;
15. periode dapat diubah;
16. hari pelayanan dapat diubah;
17. jam pelayanan dapat diubah;
18. konten halaman dapat diubah;
19. admin user dapat dikelola;
20. audit log mencatat perubahan;
21. semua halaman mengikuti screenshot reference.

---

# 91. Acceptance Criteria — Custom Domain

Production harus dapat diakses melalui:

```text
https://pendaftaran.perusahaan.co.id
```

tanpa redirect ke:

```text
script.google.com
```

atau domain aplikasi lain.

DNS tetap dapat dikelola dari provider domain saat ini dan diarahkan sesuai konfigurasi domain yang diberikan Vercel. Vercel mendukung custom domain yang dibeli/dikelola di provider pihak ketiga.

---

# 92. Non-Functional Requirements

### Reliability

Tidak boleh terjadi duplicate registration karena double click atau concurrent request.

### Maintainability

Gunakan:

```text
TypeScript
clear folder structure
database migrations
environment variables
shared validation schema
reusable UI components
```

### Security

Gunakan:

```text
RLS
server authorization
Supabase Auth
input validation
database constraints
audit logging
rate limiting
secret management
```

### Usability

Public interface harus sederhana dan dapat digunakan tanpa training.

---

# 93. Database Migration Management

Database schema tidak dibuat secara manual satu per satu setiap production deployment.

Gunakan migration files yang disimpan di repository.

Supabase mendukung database migrations berbasis SQL sebagai bagian dari deployment workflow.

Repository menjadi source of truth untuk:

```text
schema
migration
RLS policy
database function
constraint
index
```

---

# 94. Repository

Recommended repository:

```text
sistem-pendaftaran-sertifikat
```

Struktur:

```text
app/
components/
lib/
types/
public/
supabase/
  migrations/
  seed.sql
docs/
```

---

# 95. Environment Separation

Production Supabase project tidak boleh menggunakan data development.

Minimal:

```text
Local Development
Production
```

Preview dapat menggunakan environment tersendiri jika diperlukan.

---

# 96. Source Control

Gunakan Git/GitHub.

Branch utama:

```text
main
```

Production Vercel terhubung dengan repository GitHub.

Commit dibuat terstruktur berdasarkan perubahan.

Contoh:

```text
feat: implement public registration form
feat: add service slot quota
feat: add admin dashboard
feat: add dynamic form settings
fix: prevent concurrent slot overbooking
chore: configure production domain
```

---

# 97. Out of Scope — Initial Production

Tidak termasuk pada versi awal kecuali ditambahkan kemudian:

* native mobile application;
* pembayaran;
* WhatsApp integration;
* SMS OTP peserta;
* login peserta;
* QR scanner;
* multi-company tenancy;
* kompleks workflow approval;
* sinkronisasi realtime dua arah dengan Google Sheets;
* investasi/reporting lain di luar proses pengambilan sertifikat.

---

# 98. Optional Future Features

Future enhancement dapat meliputi:

```text
Email confirmation
WhatsApp notification
QR registration code
Check-in QR
Export Excel
Import participant master
Holiday calendar
Multiple locations
Multiple service sessions
Analytics
Automatic reminder
```

Arsitektur data service slot harus dibuat cukup fleksibel sehingga jumlah sesi tidak dikunci secara permanen hanya dua sesi, meskipun requirement production saat ini adalah Pagi dan Siang.

---

# 99. Production Architecture Final

```text
                    INTERNET
                       │
                       ▼
      pendaftaran.perusahaan.co.id
                       │
                  Hostinger DNS
                       │
                       ▼
                    VERCEL
                       │
                       ▼
              NEXT.JS APPLICATION
              ┌────────┴────────┐
              │                 │
         PUBLIC AREA        ADMIN AREA
         tanpa login        Supabase Auth
              │                 │
              └────────┬────────┘
                       ▼
                SERVER LAYER
          Server Actions / Routes
                       │
                       ▼
                    SUPABASE
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   PostgreSQL         Auth          Storage
        │                              │
 Registrations                    Company Logo
 Schedules
 Slots
 Questions
 Settings
 Audit Logs
```

---

# 100. Final Product Definition

Versi Next.js tidak dianggap sebagai redesign atau sistem baru dengan alur yang berbeda.

Target implementasi adalah:

> **Rebuild aplikasi Pendaftaran Pengambilan Sertifikat yang telah disepakati ke dalam arsitektur Next.js + Vercel + Supabase dengan visual parity dan functional parity terhadap desain serta workflow existing, sekaligus memindahkan seluruh konfigurasi operasional ke Dashboard Admin dan mengganti Google Spreadsheet/Apps Script dengan database dan backend production yang lebih terstruktur.**

Dengan demikian:

```text
SEBELUM

Google Apps Script
+ Index.html
+ Google Spreadsheet
+ redirect custom domain
```

menjadi:

```text
PRODUCTION

Next.js
+ Vercel
+ Supabase PostgreSQL
+ Supabase Auth
+ Supabase Storage
+ direct custom domain
```

tanpa mengubah flow utama pengguna:

```text
Peserta
↓
Buka halaman
↓
Baca ketentuan
↓
Isi data
↓
Pilih tanggal
↓
Pilih sesi pagi/siang
↓
Submit
↓
Validasi kuota
↓
Pendaftaran berhasil
↓
Nomor pendaftaran
```

dan:

```text
Admin
↓
Login
↓
Dashboard
↓
Pendaftaran
↓
Detail
↓
Jadwal
↓
Konten
↓
Pengaturan
↓
Pengguna / Audit
```

## Definition of Done

Aplikasi dinyatakan siap menggantikan versi Google Apps Script apabila:

* visual seluruh halaman sesuai reference;
* public registration berjalan tanpa login;
* admin authentication berjalan;
* seluruh konfigurasi operasional dapat dikelola dari admin;
* kuota pagi 15 dan siang 10 bekerja secara independen;
* total kapasitas harian terjaga;
* concurrent registration tidak menyebabkan overbooking;
* nomor pegawai tidak dapat mendaftar ganda;
* seluruh data tersimpan di Supabase;
* RLS dan authorization aktif;
* logo tersimpan dan dapat diganti admin;
* custom domain perusahaan aktif di Vercel;
* participant dan admin tidak lagi bergantung pada URL Google Apps Script;
* audit log berfungsi;
* aplikasi dapat digunakan sebagai production system.
