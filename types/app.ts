export type AdminRole = "ADMIN" | "VIEWER";
export type RegistrationStatus = "REGISTERED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
export type ScheduleStatus = "ACTIVE" | "INACTIVE";
export type FieldType =
  | "text"
  | "textarea"
  | "tel"
  | "email"
  | "number"
  | "select"
  | "radio"
  | "checkbox"
  | "date"
  | "schedule";
export type ValidationPreset =
  | "none"
  | "person_name"
  | "employee_number"
  | "phone_id"
  | "email"
  | "numeric"
  | "alphanumeric"
  | "custom_regex";

export type AppSettings = {
  company_name: string;
  system_name: string;
  unit_name: string;
  public_title: string;
  public_subtitle: string;
  public_footer: string;
  logo_url: string | null;
  registration_mode: "automatic" | "force_open" | "force_closed";
  registration_open_at: string;
  registration_close_at: string;
  pickup_start_date: string;
  pickup_end_date: string;
  service_weekdays: number[];
  daily_quota: number;
  morning_quota: number;
  afternoon_quota: number;
  morning_start_time: string;
  morning_end_time: string;
  afternoon_start_time: string;
  afternoon_end_time: string;
  registration_code_prefix: string;
  near_full_threshold_percent: number;
  form_title: string;
  form_intro: string;
  agreement_text: string;
  submit_button_text: string;
  show_remaining_quota: boolean;
  show_service_hours: boolean;
  show_terms: boolean;
  success_title: string;
  success_message: string;
  success_instruction: string;
  success_button_text: string;
  closed_title: string;
  closed_message: string;
  closed_contact: string;
  contact_email: string;
  contact_phone: string;
};

export type ContentItem = {
  id: string;
  type: "TERM" | "SUCCESS_DOCUMENT";
  parent_id: string | null;
  title: string | null;
  content: string;
  sort_order: number;
  is_active: boolean;
};

export type FormQuestion = {
  id: string;
  field_key: string;
  label: string;
  field_type: FieldType;
  placeholder: string | null;
  help_text: string | null;
  required: boolean;
  min_length: number | null;
  max_length: number | null;
  validation_type: ValidationPreset;
  validation_pattern: string | null;
  validation_message: string | null;
  sort_order: number;
  is_active: boolean;
  is_system: boolean;
  options?: FormQuestionOption[];
};

export type FormQuestionOption = {
  id: string;
  question_id: string;
  label: string;
  value: string;
  sort_order: number;
  is_active: boolean;
};

export type ScheduleWithSlots = {
  id: string;
  schedule_date: string;
  status: ScheduleStatus;
  notes: string | null;
  is_manual_override: boolean;
  registered_count: number;
  quota: number;
  slots: ServiceSlot[];
};

export type ServiceSlot = {
  id: string;
  schedule_id: string;
  slot_code: "MORNING" | "AFTERNOON" | string;
  label: string;
  start_time: string;
  end_time: string;
  quota: number;
  is_active: boolean;
  registered_count: number;
};

export type RegistrationSummary = {
  id: string;
  registration_code: string;
  employee_number: string;
  full_name: string;
  phone: string;
  status: RegistrationStatus;
  registered_at: string;
  schedule_id: string;
  service_slot_id: string;
  schedules?: { schedule_date: string } | null;
  service_slots?: { label: string; start_time: string; end_time: string } | null;
};

export type RegistrationDetail = RegistrationSummary & {
  registration_answers: {
    id: string;
    field_key: string;
    answer_value: unknown;
    form_questions?: { label: string } | null;
  }[];
};

export type DashboardData = {
  totalRegistrations: number;
  todayRegistrations: number;
  availableSchedules: number;
  fullSchedules: number;
  schedules: ScheduleWithSlots[];
  latestRegistrations: RegistrationSummary[];
};
