# Database Summary

Source of truth:

```text
supabase/migrations/202608150001_initial_schema.sql
```

## Tables

- `profiles`: protected admin profile and role.
- `app_settings`: system and operational configuration.
- `content_items`: terms and success-page document items.
- `form_questions`: dynamic form questions and validation configuration.
- `form_question_options`: options for select/radio/checkbox fields.
- `schedules`: pickup dates.
- `service_slots`: per-schedule morning/afternoon slots.
- `registrations`: participant registrations.
- `registration_answers`: dynamic answers.
- `registration_code_counters`: transaction-safe registration code sequence by date.
- `public_submission_attempts`: lightweight rate-limit audit.
- `audit_logs`: immutable admin activity records.

## Atomic Registration

Public submission calls:

```sql
public.submit_public_registration(...)
```

The function validates registration period, schedule, service slot, duplicate employee number, slot occupancy, daily occupancy, and registration code generation inside one database transaction. It locks the relevant schedule and slot rows with `FOR UPDATE`.

## RLS

RLS is enabled on application tables. Anonymous users can read only active public configuration/content/schedule data. Sensitive tables such as `registrations`, `registration_answers`, `profiles`, and `audit_logs` require authenticated admin roles.

## Storage

Bucket:

```text
branding
```

Public read is allowed. Write/update/delete requires `ADMIN`.
