alter table public.registrations
  drop constraint if exists registrations_employee_number_check;

alter table public.registrations
  add constraint registrations_employee_number_check
  check (employee_number ~ '^[0-9]{6}$') not valid;

update public.form_questions
set
  min_length = 6,
  max_length = 6,
  validation_type = 'employee_number',
  validation_message = 'Nomor pegawai wajib diisi tepat 6 digit angka.',
  updated_at = now()
where field_key = 'employee_number';

drop function if exists public.submit_public_registration(uuid, uuid, text, text, text, jsonb, inet);

create or replace function public.submit_public_registration(
  p_schedule_id uuid,
  p_service_slot_id uuid,
  p_full_name text,
  p_employee_number text,
  p_phone text,
  p_answers jsonb,
  p_request_ip inet default null,
  p_change_existing boolean default false
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_schedule public.schedules%rowtype;
  v_slot public.service_slots%rowtype;
  v_existing public.registrations%rowtype;
  v_slot_count integer;
  v_daily_count integer;
  v_daily_quota integer;
  v_prefix text;
  v_next_number integer;
  v_code text;
  v_registration_id uuid;
  v_answer record;
  v_recent_ip_count integer;
  v_recent_employee_count integer;
  v_mode text;
  v_open_at timestamptz;
  v_close_at timestamptz;
  v_today date;
begin
  p_full_name := trim(coalesce(p_full_name, ''));
  p_employee_number := trim(coalesce(p_employee_number, ''));
  p_phone := trim(coalesce(p_phone, ''));
  v_today := (now() at time zone 'Asia/Jakarta')::date;

  if length(p_full_name) < 3 or length(p_full_name) > 100 then
    raise exception 'invalid_full_name';
  end if;
  if p_employee_number !~ '^[0-9]{6}$' then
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
    and deleted_at is null
  for update;
  if not found or v_schedule.status <> 'ACTIVE' or v_schedule.schedule_date < v_today then
    raise exception 'invalid_schedule';
  end if;

  select * into v_slot
  from public.service_slots
  where id = p_service_slot_id
    and schedule_id = p_schedule_id
  for update;
  if not found or not v_slot.is_active then
    raise exception 'invalid_slot';
  end if;

  select * into v_existing
  from public.registrations
  where employee_number = p_employee_number
    and deleted_at is null
  for update;

  if found then
    if not p_change_existing then
      raise exception 'already_registered_change_available';
    end if;
    if v_existing.status <> 'REGISTERED' then
      raise exception 'already_registered_not_changeable';
    end if;
    v_registration_id := v_existing.id;
    v_code := v_existing.registration_code;
  end if;

  select count(*) into v_slot_count
  from public.registrations
  where service_slot_id = p_service_slot_id
    and status in ('REGISTERED', 'COMPLETED', 'NO_SHOW')
    and deleted_at is null
    and (v_registration_id is null or id <> v_registration_id);
  if v_slot_count >= v_slot.quota then
    raise exception 'slot_full';
  end if;

  select count(*) into v_daily_count
  from public.registrations
  where schedule_id = p_schedule_id
    and status in ('REGISTERED', 'COMPLETED', 'NO_SHOW')
    and deleted_at is null
    and (v_registration_id is null or id <> v_registration_id);
  v_daily_quota := coalesce((public.setting_value('daily_quota') #>> '{}')::integer, 25);
  if v_daily_count >= v_daily_quota then
    raise exception 'daily_full';
  end if;

  if v_registration_id is null then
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
  else
    update public.registrations
    set
      full_name = p_full_name,
      phone = p_phone,
      schedule_id = p_schedule_id,
      service_slot_id = p_service_slot_id,
      status = 'REGISTERED'
    where id = v_registration_id;
  end if;

  delete from public.registration_answers
  where registration_id = v_registration_id;

  for v_answer in
    select q.id, q.field_key
    from public.form_questions q
    where q.is_active = true
      and q.field_type <> 'schedule'
      and q.deleted_at is null
    order by q.sort_order
  loop
    insert into public.registration_answers (registration_id, question_id, field_key, answer_value)
    values (v_registration_id, v_answer.id, v_answer.field_key, to_jsonb(p_answers ->> v_answer.field_key));
  end loop;

  return v_code;
exception
  when unique_violation then
    if p_change_existing then
      raise exception 'already_registered_not_changeable';
    end if;
    raise exception 'already_registered_change_available';
end;
$$;

grant execute on function public.submit_public_registration(uuid, uuid, text, text, text, jsonb, inet, boolean) to anon, authenticated;
