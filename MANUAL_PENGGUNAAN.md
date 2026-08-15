# Manual Penggunaan — Sistem Pendaftaran Pengambilan Sertifikat

## A. Peserta

### 1. Membuka halaman
Peserta membuka:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN
```

Peserta **tidak perlu login**.

### 2. Membaca informasi
Halaman menampilkan:
- logo perusahaan;
- judul/subjudul;
- informasi kuota;
- jam pelayanan;
- ketentuan;
- dokumen yang wajib dibawa.

### 3. Mengisi form
Default:
1. Nama Lengkap
2. Nomor Pegawai
3. Nomor Handphone
4. Jadwal Pengambilan

Pertanyaan dapat berubah sesuai konfigurasi Admin.

### 4. Memilih tanggal
Kalender menunjukkan:
- tersedia: dapat dipilih;
- hampir penuh: dapat dipilih dengan indikator;
- penuh: tidak dapat dipilih;
- disabled: tanggal lewat, non-layanan, di luar periode, atau dinonaktifkan.

### 5. Memilih sesi
Setelah memilih tanggal:

**Pagi**
- default 09.00–12.00 WIB
- default kuota 15

**Siang**
- default 13.00–15.00 WIB
- default kuota 10

Peserta wajib memilih satu sesi yang masih tersedia.

### 6. Submit
Peserta menyetujui pernyataan lalu menekan tombol submit. Server memvalidasi ulang data dan kuota.

### 7. Berhasil
Peserta memperoleh nomor pendaftaran, contoh:

```text
JIW-260826-0021
```

Peserta disarankan menyimpan nomor/halaman hasil pendaftaran.

---

# B. Admin

## 1. Login
Buka:

```text
https://pendaftaran.DOMAIN-PERUSAHAAN/admin/login
```

Masukkan email dan password admin.

Jika lupa password:
1. pilih **Lupa Password**;
2. masukkan email;
3. buka email reset;
4. ikuti link reset ke domain aplikasi.

Tidak ada public sign-up admin.

## 2. Dashboard
Menampilkan minimal:
- Total Pendaftar
- Pendaftar Hari Ini
- Jadwal Tersedia
- Jadwal Penuh
- Ringkasan Jadwal

## 3. Pendaftaran
Menu:

```text
Admin → Pendaftaran
```

Fungsi:
- search;
- filter tanggal;
- filter sesi;
- filter status;
- buka detail.

Status:
- Terdaftar
- Selesai
- Dibatalkan
- Tidak Hadir

Aturan kuota:
- Terdaftar: memakai slot.
- Selesai: tetap histori penggunaan.
- Tidak Hadir: tetap histori penggunaan.
- Dibatalkan: slot aktif dapat tersedia kembali sesuai business rule.

ADMIN dapat update sesuai permission. VIEWER read-only.

## 4. Jadwal Pengambilan
Menu:

```text
Admin → Jadwal Pengambilan
```

Admin dapat:
- tambah tanggal;
- edit;
- aktif/nonaktif;
- override kuota per tanggal;
- mengatur catatan;
- hapus hanya bila aman.

Default:

```text
Pagi: 15
Siang: 10
Total: 25
```

Contoh override:

```text
Jumat tertentu
Pagi: 10
Siang: 5
```

Jadwal dengan histori pendaftaran tidak boleh hard-delete jika merusak referensi.

## 5. Konten — Ketentuan
Menu:

```text
Admin → Konten → Ketentuan
```

Admin dapat:
- tambah;
- edit;
- hapus jika aman;
- aktif/nonaktif;
- atur urutan.

Ketentuan aktif otomatis tampil di public page.

## 6. Konten — Pertanyaan Form
Menu:

```text
Admin → Konten → Pertanyaan Form
```

Admin dapat mengatur:
- Label
- Field Key
- Tipe
- Placeholder
- Help Text
- Required
- Min/Max
- Validation preset
- Regex custom
- Error message
- Urutan
- Aktif/Nonaktif

Field system-critical tidak boleh dihapus sampai merusak alur pendaftaran.

## 7. Pengaturan — Identitas
Admin dapat mengubah:
- Logo
- Nama Perusahaan
- Nama Sistem
- Bagian/Unit
- Judul Public
- Subjudul
- Footer

Logo:
1. pilih upload;
2. pilih gambar;
3. preview;
4. simpan;
5. public page menggunakan logo baru.

## 8. Pengaturan — Periode Pendaftaran
Ini menentukan **kapan form menerima pendaftaran**.

Contoh:

```text
Buka: 13-08-2026 08:00
Tutup: 20-08-2026 15:00
```

Setelah tutup, public page menampilkan status pendaftaran tidak tersedia.

Ini berbeda dengan periode tanggal pengambilan.

## 9. Pengaturan — Periode Pengambilan
Menentukan range tanggal yang dapat menjadi jadwal pengambilan.

Contoh:

```text
17-08-2026 s.d. 28-08-2026
```

## 10. Pengaturan — Pelayanan
Admin mengatur:
- hari aktif Senin–Minggu;
- kuota total;
- kuota pagi;
- kuota siang;
- jam pagi;
- jam siang;
- near-full threshold.

Default:

```text
Senin–Jumat
Pagi   09:00–12:00 / 15
Siang  13:00–15:00 / 10
Total  25
```

Sistem harus menolak:
- jam akhir <= jam mulai;
- sesi overlap;
- kuota tidak valid;
- periode terbalik.

## 11. Pengaturan — Halaman Publik
Admin dapat mengubah:
- judul form;
- pengantar;
- teks persetujuan;
- tombol submit;
- halaman tutup;
- halaman berhasil.

Tidak perlu edit source code.

## 12. Pengguna Admin
ADMIN dapat:
- invite/tambah user;
- menentukan ADMIN/VIEWER;
- deactivate;
- ubah role;
- menjalankan alur reset password sesuai implementasi.

VIEWER tidak boleh mengelola user.

## 13. Audit Log
Menu:

```text
Admin → Log Aktivitas
```

Mencatat perubahan penting seperti:
- create/update/delete;
- status change;
- settings update;
- role change;
- user management.

Audit log tidak boleh diedit dari UI.

---

# C. Operasional Harian

Sebelum pelayanan:
1. login admin;
2. cek dashboard;
3. cek jadwal hari ini;
4. cek jumlah peserta sesi pagi;
5. cek jumlah peserta sesi siang;
6. buka detail peserta bila dibutuhkan.

Setelah peserta dilayani:
- ubah status menjadi `Selesai`.

Jika tidak datang:
- `Tidak Hadir`.

Jika dibatalkan:
- `Dibatalkan`.

---

# D. Yang Tidak Perlu Dilakukan Admin Operasional

Admin sehari-hari tidak perlu:
- membuka Supabase;
- mengedit database manual;
- membuka Vercel;
- mengubah source code;
- mengubah DNS Hostinger.

Supabase, Vercel, GitHub, dan DNS merupakan area maintenance teknis.
