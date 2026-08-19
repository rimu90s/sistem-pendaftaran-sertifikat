# Admin Manual

## Login

Open `/admin/login`, enter the email and password created through Supabase Auth, then sign in. Use “Lupa Password?” if a reset is needed.

## Roles

- `ADMIN`: can create, update, disable, and manage operational data.
- `VIEWER`: can read dashboard, registrations, details, and schedules without write access.

## Dashboard

The dashboard shows total registrations, today's registrations, available schedules, full schedules, schedule summary, and latest registrations.

## Pendaftaran

Use `/admin/registrations` to search and filter by participant, date, or status. Open “Detail” to view participant data, schedule, dynamic answers, and status.

Status rules:

- `REGISTERED`, `COMPLETED`, and `NO_SHOW` consume quota.
- `CANCELLED` releases active quota.

## Jadwal

Use `/admin/schedules` to create service dates from a date range. Choose start date, end date, active weekdays, morning/afternoon hours, and each session quota, then submit “Buat Jadwal dari Rentang”.

Use “Tambah Satu Tanggal” only for special one-day overrides. Disable schedules that already have historical registrations instead of deleting them.

## Konten

Use `/admin/content` to manage:

- Ketentuan Pengambilan
- Pertanyaan Form

System questions such as `employee_number` and `schedule` are protected because registration depends on them.

## Pengaturan

Use `/admin/settings` for identity, public copy, registration period, pickup period, quotas, service times, registration prefix, closed-page copy, and success-page copy.

Settings are saved explicitly with “Simpan Pengaturan”; they are not saved on each keypress.

Date and time inputs use browser date/time controls. Registration period controls when the public form accepts submissions; pickup period controls which dates can be generated for certificate pickup.

## Pengguna Admin

Use `/admin/users` to invite users and assign `ADMIN` or `VIEWER`. Passwords are managed by Supabase Auth and are never stored in application tables.

## Log Aktivitas

Use `/admin/audit-log` to review important administrative changes. Audit log records are read-only.

## Logo

The app uses Supabase Storage bucket `branding`. Public read is allowed for the active logo; upload, replace, and delete are admin-only through storage policy.
