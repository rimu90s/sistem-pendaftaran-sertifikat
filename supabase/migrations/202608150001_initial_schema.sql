create extension if not exists pgcrypto;

create type public.admin_role as enum ('ADMIN', 'VIEWER');
create type public.registration_status as enum ('REGISTERED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
create type public.schedule_status as enum ('ACTIVE', 'INACTIVE');
create type public.field_type as enum ('text', 'textarea', 'tel', 'email', 'number', 'select', 'radio', 'checkbox', 'date', 'schedule');
create type public.validation_preset as enum ('none', 'person_name', 'employee_number', 'phone_id', 'email', 'numeric', 'alphanumeric', 'custom_regex');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.admin_role not null default 'VIEWER',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.app_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null,
  type text not null default 'string',
  group_name text not null default 'general',
  is_system boolean not null default true,
  description text,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('TERM', 'SUCCESS_DOCUMENT')),
  parent_id uuid references public.content_items(id) on delete set null,
  title text,
  content text not null,
  sort_order integer not null default 1,
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.form_questions (
  id uuid primary key default gen_random_uuid(),
  field_key text not null unique,
  label text not null,
  field_type public.field_type not null,
  placeholder text,
  help_text text,
  required boolean not null default false,
  min_length integer check (min_length is null or min_length >= 0),
  max_length integer check (max_length is null or max_length >= 0),
  validation_type public.validation_preset not null default 'none',
  validation_pattern text,
  validation_message text,
  sort_order integer not null default 1,
  is_active boolean not null default true,
  is_system boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint form_questions_length_check check (max_length is null or min_length is null or max_length >= min_length)
);

create table public.form_question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.form_questions(id) on delete cascade,
  label text not null,
  value text not null,
  sort_order integer not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (question_id, value)
);

create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  schedule_date date not null unique,
  status public.schedule_status not null default 'ACTIVE',
  notes text,
  is_manual_override boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.service_slots (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null references public.schedules(id) on delete cascade,
  slot_code text not null,
  label text not null,
  start_time time not null,
  end_time time not null,
  quota integer not null check (quota > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (schedule_id, slot_code),
  constraint service_slots_time_check check (end_time > start_time)
);

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  registration_code text not null unique,
  employee_number text not null unique,
  full_name text not null,
  phone text not null,
  schedule_id uuid not null references public.schedules(id),
  service_slot_id uuid not null references public.service_slots(id),
  status public.registration_status not null default 'REGISTERED',
  registered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint registrations_employee_number_check check (length(trim(employee_number)) between 1 and 30),
  constraint registrations_full_name_check check (length(trim(full_name)) between 3 and 100)
);

create table public.registration_answers (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  question_id uuid references public.form_questions(id) on delete set null,
  field_key text not null,
  answer_value jsonb,
  created_at timestamptz not null default now()
);

create table public.registration_code_counters (
  code_date date primary key,
  last_number integer not null default 0
);

create table public.public_submission_attempts (
  id uuid primary key default gen_random_uuid(),
  request_ip inet,
  employee_number text,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid,
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id text,
  old_value jsonb,
  new_value jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

create index idx_content_items_type_active_order on public.content_items(type, is_active, sort_order);
create index idx_form_questions_active_order on public.form_questions(is_active, sort_order);
create index idx_schedules_date_status on public.schedules(schedule_date, status);
create index idx_service_slots_schedule on public.service_slots(schedule_id);
create index idx_registrations_schedule_status on public.registrations(schedule_id, status);
create index idx_registrations_slot_status on public.registrations(service_slot_id, status);
create index idx_registrations_registered_at on public.registrations(registered_at desc);
create index idx_registration_answers_registration on public.registration_answers(registration_id);
create index idx_audit_logs_created_at on public.audit_logs(created_at desc);
create index idx_public_submission_attempts_ip_time on public.public_submission_attempts(request_ip, created_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger touch_profiles before update on public.profiles for each row execute function public.touch_updated_at();
create trigger touch_content_items before update on public.content_items for each row execute function public.touch_updated_at();
create trigger touch_form_questions before update on public.form_questions for each row execute function public.touch_updated_at();
create trigger touch_form_question_options before update on public.form_question_options for each row execute function public.touch_updated_at();
create trigger touch_schedules before update on public.schedules for each row execute function public.touch_updated_at();
create trigger touch_service_slots before update on public.service_slots for each row execute function public.touch_updated_at();
create trigger touch_registrations before update on public.registrations for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, is_active)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'VIEWER', true)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.current_admin_role()
returns public.admin_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active = true;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_admin_role() = 'ADMIN';
$$;

create or replace function public.is_viewer_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_admin_role() in ('ADMIN', 'VIEWER');
$$;

create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
begin
  select email into v_email from auth.users where id = auth.uid();
  insert into public.audit_logs (
    actor_user_id,
    actor_email,
    action,
    entity_type,
    entity_id,
    old_value,
    new_value
  )
  values (
    auth.uid(),
    v_email,
    tg_op,
    tg_table_name,
    coalesce(new.id::text, old.id::text),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) else null end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) else null end
  );
  return coalesce(new, old);
end;
$$;

create trigger audit_app_settings after update on public.app_settings for each row execute function public.audit_row_change();
create trigger audit_content_items after insert or update or delete on public.content_items for each row execute function public.audit_row_change();
create trigger audit_form_questions after insert or update or delete on public.form_questions for each row execute function public.audit_row_change();
create trigger audit_schedules after insert or update or delete on public.schedules for each row execute function public.audit_row_change();
create trigger audit_service_slots after insert or update or delete on public.service_slots for each row execute function public.audit_row_change();
create trigger audit_registrations after update on public.registrations for each row execute function public.audit_row_change();
create trigger audit_profiles after insert or update on public.profiles for each row execute function public.audit_row_change();

create or replace function public.setting_value(setting_key text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select value from public.app_settings where key = setting_key;
$$;

create or replace function public.submit_public_registration(
  p_schedule_id uuid,
  p_service_slot_id uuid,
  p_full_name text,
  p_employee_number text,
  p_phone text,
  p_answers jsonb,
  p_request_ip inet default null
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_schedule public.schedules%rowtype;
  v_slot public.service_slots%rowtype;
  v_mode text;
  v_open_at timestamptz;
  v_close_at timestamptz;
  v_daily_quota integer;
  v_slot_count integer;
  v_daily_count integer;
  v_prefix text;
  v_next_number integer;
  v_code text;
  v_registration_id uuid;
  v_answer record;
  v_recent_ip_count integer;
  v_recent_employee_count integer;
begin
  p_full_name := trim(coalesce(p_full_name, ''));
  p_employee_number := trim(coalesce(p_employee_number, ''));
  p_phone := trim(coalesce(p_phone, ''));

  if length(p_full_name) < 3 or length(p_full_name) > 100 then
    raise exception 'invalid_full_name';
  end if;
  if length(p_employee_number) < 1 or length(p_employee_number) > 30 then
    raise exception 'invalid_employee_number';
  end if;
  if p_phone !~ '^62[0-9]{8,14}$' then
    raise exception 'invalid_phone';
  end if;

  if p_request_ip is not null then
    select count(*) into v_recent_ip_count
    from public.public_submission_attempts
    where request_ip = p_request_ip
      and created_at > now() - interval '10 minutes';
    if v_recent_ip_count >= 20 then
      raise exception 'rate_limited';
    end if;
  end if;

  select count(*) into v_recent_employee_count
  from public.public_submission_attempts
  where employee_number = p_employee_number
    and created_at > now() - interval '10 minutes';
  if v_recent_employee_count >= 5 then
    raise exception 'rate_limited';
  end if;

  insert into public.public_submission_attempts (request_ip, employee_number)
  values (p_request_ip, p_employee_number);

  v_mode := coalesce(public.setting_value('registration_mode') #>> '{}', 'automatic');
  v_open_at := (public.setting_value('registration_open_at') #>> '{}')::timestamptz;
  v_close_at := (public.setting_value('registration_close_at') #>> '{}')::timestamptz;
  if v_mode = 'force_closed' or (v_mode = 'automatic' and (now() < v_open_at or now() > v_close_at)) then
    raise exception 'registration_closed';
  end if;

  select * into v_schedule
  from public.schedules
  where id = p_schedule_id
    and status = 'ACTIVE'
    and deleted_at is null
  for update;
  if not found then
    raise exception 'invalid_schedule';
  end if;

  select * into v_slot
  from public.service_slots
  where id = p_service_slot_id
    and schedule_id = p_schedule_id
    and is_active = true
  for update;
  if not found then
    raise exception 'invalid_slot';
  end if;

  if exists (select 1 from public.registrations where employee_number = p_employee_number) then
    raise exception 'already_registered';
  end if;

  select count(*) into v_slot_count
  from public.registrations
  where service_slot_id = p_service_slot_id
    and status in ('REGISTERED', 'COMPLETED', 'NO_SHOW')
    and deleted_at is null;
  if v_slot_count >= v_slot.quota then
    raise exception 'slot_full';
  end if;

  select coalesce((public.setting_value('daily_quota') #>> '{}')::integer, 25) into v_daily_quota;
  select count(*) into v_daily_count
  from public.registrations
  where schedule_id = p_schedule_id
    and status in ('REGISTERED', 'COMPLETED', 'NO_SHOW')
    and deleted_at is null;
  if v_daily_count >= v_daily_quota then
    raise exception 'daily_full';
  end if;

  v_prefix := coalesce(public.setting_value('registration_code_prefix') #>> '{}', 'JIW');
  insert into public.registration_code_counters (code_date, last_number)
  values (current_date, 1)
  on conflict (code_date)
  do update set last_number = public.registration_code_counters.last_number + 1
  returning last_number into v_next_number;
  v_code := v_prefix || '-' || to_char(current_date, 'YYMMDD') || '-' || lpad(v_next_number::text, 4, '0');

  insert into public.registrations (
    registration_code,
    employee_number,
    full_name,
    phone,
    schedule_id,
    service_slot_id,
    status
  )
  values (
    v_code,
    p_employee_number,
    p_full_name,
    p_phone,
    p_schedule_id,
    p_service_slot_id,
    'REGISTERED'
  )
  returning id into v_registration_id;

  for v_answer in
    select q.id, q.field_key
    from public.form_questions q
    where q.is_active = true
      and q.field_type <> 'schedule'
      and p_answers ? q.field_key
  loop
    insert into public.registration_answers (registration_id, question_id, field_key, answer_value)
    values (v_registration_id, v_answer.id, v_answer.field_key, to_jsonb(p_answers ->> v_answer.field_key));
  end loop;

  return v_code;
exception
  when unique_violation then
    raise exception 'already_registered';
end;
$$;

alter table public.profiles enable row level security;
alter table public.app_settings enable row level security;
alter table public.content_items enable row level security;
alter table public.form_questions enable row level security;
alter table public.form_question_options enable row level security;
alter table public.schedules enable row level security;
alter table public.service_slots enable row level security;
alter table public.registrations enable row level security;
alter table public.registration_answers enable row level security;
alter table public.registration_code_counters enable row level security;
alter table public.public_submission_attempts enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles read by admin roles" on public.profiles for select using (public.is_viewer_or_admin());
create policy "profiles admin write" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

create policy "settings public read safe groups" on public.app_settings
  for select using (group_name in ('identity', 'public', 'registration', 'service', 'success', 'closed'));
create policy "settings admin read" on public.app_settings for select using (public.is_viewer_or_admin());
create policy "settings admin update" on public.app_settings for update using (public.is_admin()) with check (public.is_admin());

create policy "content public active read" on public.content_items for select using (is_active = true and deleted_at is null);
create policy "content admin read" on public.content_items for select using (public.is_viewer_or_admin());
create policy "content admin write" on public.content_items for all using (public.is_admin()) with check (public.is_admin());

create policy "questions public active read" on public.form_questions for select using (is_active = true and deleted_at is null);
create policy "questions admin read" on public.form_questions for select using (public.is_viewer_or_admin());
create policy "questions admin write" on public.form_questions for all using (public.is_admin()) with check (public.is_admin());

create policy "question options public active read" on public.form_question_options for select using (is_active = true);
create policy "question options admin read" on public.form_question_options for select using (public.is_viewer_or_admin());
create policy "question options admin write" on public.form_question_options for all using (public.is_admin()) with check (public.is_admin());

create policy "schedules public read active" on public.schedules for select using (status = 'ACTIVE' and deleted_at is null);
create policy "schedules admin read" on public.schedules for select using (public.is_viewer_or_admin());
create policy "schedules admin write" on public.schedules for all using (public.is_admin()) with check (public.is_admin());

create policy "slots public read active" on public.service_slots for select using (is_active = true);
create policy "slots admin read" on public.service_slots for select using (public.is_viewer_or_admin());
create policy "slots admin write" on public.service_slots for all using (public.is_admin()) with check (public.is_admin());

create policy "registrations admin read" on public.registrations for select using (public.is_viewer_or_admin());
create policy "registrations admin update" on public.registrations for update using (public.is_admin()) with check (public.is_admin());
create policy "answers admin read" on public.registration_answers for select using (public.is_viewer_or_admin());
create policy "answers admin write" on public.registration_answers for all using (public.is_admin()) with check (public.is_admin());

create policy "counters admin read" on public.registration_code_counters for select using (public.is_admin());
create policy "attempts admin read" on public.public_submission_attempts for select using (public.is_admin());
create policy "audit admin read" on public.audit_logs for select using (public.is_viewer_or_admin());

grant execute on function public.submit_public_registration(uuid, uuid, text, text, text, jsonb, inet) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('branding', 'branding', true, 2097152, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "branding public read" on storage.objects
  for select using (bucket_id = 'branding');
create policy "branding admin insert" on storage.objects
  for insert with check (bucket_id = 'branding' and public.is_admin());
create policy "branding admin update" on storage.objects
  for update using (bucket_id = 'branding' and public.is_admin()) with check (bucket_id = 'branding' and public.is_admin());
create policy "branding admin delete" on storage.objects
  for delete using (bucket_id = 'branding' and public.is_admin());

insert into public.app_settings (key, value, type, group_name, description) values
('company_name', '"Nama Perusahaan"', 'string', 'identity', 'Nama perusahaan'),
('system_name', '"Sistem Pendaftaran Sertifikat"', 'string', 'identity', 'Nama sistem admin'),
('unit_name', '"Bagian Kepesertaan"', 'string', 'identity', 'Unit atau bagian kontak'),
('public_title', '"Pendaftaran Pengambilan Sertifikat Jiwasraya"', 'string', 'public', 'Judul halaman publik'),
('public_subtitle', '"Silakan melakukan pendaftaran sebelum datang ke kantor dan memilih jadwal pengambilan yang masih tersedia."', 'string', 'public', 'Subjudul halaman publik'),
('public_footer', '"Bagian Kepesertaan"', 'string', 'public', 'Footer halaman publik'),
('logo_url', 'null', 'string', 'identity', 'URL logo aktif'),
('registration_mode', '"automatic"', 'string', 'registration', 'Mode status pendaftaran'),
('registration_open_at', to_jsonb((now() - interval '1 day')::text), 'datetime', 'registration', 'Tanggal dan jam buka pendaftaran'),
('registration_close_at', to_jsonb((now() + interval '30 days')::text), 'datetime', 'registration', 'Tanggal dan jam tutup pendaftaran'),
('pickup_start_date', to_jsonb((current_date + interval '2 days')::date::text), 'date', 'registration', 'Tanggal awal pengambilan'),
('pickup_end_date', to_jsonb((current_date + interval '14 days')::date::text), 'date', 'registration', 'Tanggal akhir pengambilan'),
('service_weekdays', '[1,2,3,4,5]', 'json', 'service', 'Hari pelayanan aktif'),
('daily_quota', '25', 'number', 'service', 'Kuota harian'),
('morning_quota', '15', 'number', 'service', 'Kuota pagi'),
('afternoon_quota', '10', 'number', 'service', 'Kuota siang'),
('morning_start_time', '"09:00"', 'time', 'service', 'Jam mulai pagi'),
('morning_end_time', '"12:00"', 'time', 'service', 'Jam selesai pagi'),
('afternoon_start_time', '"13:00"', 'time', 'service', 'Jam mulai siang'),
('afternoon_end_time', '"15:00"', 'time', 'service', 'Jam selesai siang'),
('registration_code_prefix', '"JIW"', 'string', 'registration', 'Prefix nomor pendaftaran'),
('near_full_threshold_percent', '20', 'number', 'service', 'Threshold hampir penuh'),
('form_title', '"Form Pendaftaran"', 'string', 'public', 'Judul form'),
('form_intro', '"Lengkapi data berikut dengan benar."', 'string', 'public', 'Pengantar form'),
('agreement_text', '"Saya menyatakan bahwa data yang saya isi adalah benar dan telah membaca ketentuan pengambilan Sertifikat Jiwasraya."', 'string', 'public', 'Teks persetujuan'),
('submit_button_text', '"Daftar Sekarang"', 'string', 'public', 'Teks tombol submit'),
('show_remaining_quota', 'true', 'boolean', 'public', 'Tampilkan sisa kuota'),
('show_service_hours', 'true', 'boolean', 'public', 'Tampilkan jam pelayanan'),
('show_terms', 'true', 'boolean', 'public', 'Tampilkan ketentuan'),
('success_title', '"Pendaftaran Berhasil"', 'string', 'success', 'Judul halaman berhasil'),
('success_message', '"Pendaftaran pengambilan Sertifikat Jiwasraya telah berhasil disimpan."', 'string', 'success', 'Pesan halaman berhasil'),
('success_instruction', '"Simpan informasi pendaftaran berikut dan datang sesuai jadwal yang telah dipilih."', 'string', 'success', 'Instruksi halaman berhasil'),
('success_button_text', '"Kembali ke Halaman Utama"', 'string', 'success', 'Teks tombol kembali'),
('closed_title', '"Pendaftaran Sudah Tidak Tersedia"', 'string', 'closed', 'Judul halaman tutup'),
('closed_message', '"Pendaftaran pengambilan sertifikat saat ini tidak tersedia."', 'string', 'closed', 'Pesan halaman tutup'),
('closed_contact', '"Harap menghubungi Bagian Kepesertaan untuk informasi lebih lanjut."', 'string', 'closed', 'Kontak halaman tutup'),
('contact_email', '"kepesertaan@perusahaan.co.id"', 'string', 'identity', 'Email kontak'),
('contact_phone', '"021-12345678"', 'string', 'identity', 'Telepon kontak')
on conflict (key) do nothing;

insert into public.content_items (type, content, sort_order, is_active) values
('TERM', 'Peserta wajib melakukan pendaftaran sebelum datang ke kantor.', 1, true),
('TERM', 'Kuota pengambilan dibatasi maksimal sesuai konfigurasi peserta per hari.', 2, true),
('TERM', 'Peserta wajib datang sesuai hari dan waktu yang telah dipilih.', 3, true),
('TERM', 'Mohon membawa dokumen persyaratan yang diperlukan untuk pengambilan sertifikat:', 4, true),
('TERM', 'Apabila seluruh kuota pada suatu tanggal telah terpenuhi, tanggal tersebut tidak dapat dipilih kembali.', 5, true),
('TERM', 'Pengambilan sertifikat hanya dilayani pada hari dan jam yang telah ditentukan.', 6, true);

with parent as (
  select id from public.content_items where content = 'Mohon membawa dokumen persyaratan yang diperlukan untuk pengambilan sertifikat:' limit 1
)
insert into public.content_items (type, parent_id, content, sort_order, is_active)
select 'TERM', parent.id, item.content, item.sort_order, true
from parent
cross join (values
  ('Fotokopi KTP peserta', 1),
  ('Fotokopi Kartu Pensiun peserta', 2),
  ('Fotokopi Akta Kematian dan Surat Keterangan Ahli Waris apabila peserta telah meninggal dunia', 3),
  ('Surat Kuasa apabila dikuasakan', 4)
) as item(content, sort_order);

insert into public.content_items (type, content, sort_order, is_active) values
('SUCCESS_DOCUMENT', 'Fotokopi KTP peserta', 1, true),
('SUCCESS_DOCUMENT', 'Fotokopi Kartu Pensiun peserta', 2, true),
('SUCCESS_DOCUMENT', 'Fotokopi Akta Kematian dan Surat Keterangan Ahli Waris apabila peserta telah meninggal dunia', 3, true),
('SUCCESS_DOCUMENT', 'Surat Kuasa apabila pengambilan dikuasakan', 4, true);

insert into public.form_questions (
  field_key, label, field_type, placeholder, help_text, required, min_length, max_length,
  validation_type, validation_message, sort_order, is_active, is_system
) values
('full_name', 'Nama Lengkap', 'text', 'Masukkan nama lengkap peserta', null, true, 3, 100, 'person_name', 'Nama lengkap wajib diisi dengan benar.', 1, true, true),
('employee_number', 'Nomor Pegawai', 'text', 'Masukkan nomor pegawai', null, true, 1, 30, 'employee_number', 'Nomor pegawai wajib diisi.', 2, true, true),
('phone', 'Nomor Handphone', 'tel', 'Contoh: 081234567890', 'Pastikan nomor handphone yang dimasukkan masih aktif.', true, 9, 20, 'phone_id', 'Nomor handphone tidak valid.', 3, true, true),
('schedule', 'Jadwal Pengambilan Sertifikat', 'schedule', 'Pilih tanggal', null, true, null, null, 'none', 'Pilih tanggal dan sesi pelayanan.', 4, true, true)
on conflict (field_key) do nothing;
