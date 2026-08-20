alter table public.registrations
  drop constraint if exists registrations_employee_number_key;

create unique index if not exists registrations_employee_number_active_key
  on public.registrations (employee_number)
  where deleted_at is null;

create index if not exists idx_registrations_deleted_at
  on public.registrations (deleted_at);
