"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, ClipboardPenLine } from "lucide-react";
import { submitRegistrationAction, type ActionState } from "@/app/actions";
import { ScheduleCalendar } from "@/components/public/ScheduleCalendar";
import type { AppSettings, FormQuestion, ScheduleWithSlots } from "@/types/app";

const initialState: ActionState = { ok: false, message: "" };

export function RegistrationForm({
  questions,
  schedules,
  settings,
}: {
  questions: FormQuestion[];
  schedules: ScheduleWithSlots[];
  settings: AppSettings;
}) {
  const [state, action] = useActionState(submitRegistrationAction, initialState);
  const [clientError, setClientError] = useState("");
  const [hideDuplicatePrompt, setHideDuplicatePrompt] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const changeExistingRef = useRef<HTMLInputElement>(null);

  function guardSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const employeeNumber = String(formData.get("answers.employee_number") || "").trim();
    if (!/^\d{6}$/.test(employeeNumber)) {
      event.preventDefault();
      setClientError("Nomor pegawai wajib diisi tepat 6 digit angka.");
      return;
    }
    if (!formData.get("schedule_id") || !formData.get("service_slot_id")) {
      event.preventDefault();
      setClientError("Pilih tanggal dan sesi pelayanan terlebih dahulu.");
      return;
    }
    if (formData.get("agreement") !== "on") {
      event.preventDefault();
      setClientError("Centang pernyataan kebenaran data sebelum mengirim pendaftaran.");
      return;
    }
    setHideDuplicatePrompt(false);
    setClientError("");
  }

  function submitScheduleChange() {
    if (changeExistingRef.current) changeExistingRef.current.value = "true";
    setHideDuplicatePrompt(true);
    setClientError("");
    requestAnimationFrame(() => formRef.current?.requestSubmit());
  }

  function cancelScheduleChange() {
    if (changeExistingRef.current) changeExistingRef.current.value = "false";
    setHideDuplicatePrompt(true);
    setClientError("");
  }

  return (
    <section className="card section-card">
      <div className="form-panel-header compact">
        <div>
          <h2><ClipboardPenLine size={22} /> {settings.form_title}</h2>
          <p>{settings.form_intro}</p>
        </div>
      </div>
      {clientError && <div className="alert error">{clientError}</div>}
      {!state.ok && state.message && !state.duplicateRegistration && <div className="alert error">{state.message}</div>}
      <form action={action} className="form-grid" onSubmit={guardSubmit} ref={formRef}>
        <input ref={changeExistingRef} type="hidden" name="change_existing" defaultValue="false" />
        <div className="public-form-section">
          <div className="section-kicker">Data Peserta</div>
          <div className="public-question-grid">
            {questions
              .filter((question) => question.field_type !== "schedule")
              .map((question) => (
                <DynamicField key={question.id} question={question} />
              ))}
          </div>
        </div>

        <div className="public-form-section">
          <div className="section-kicker">Jadwal Pengambilan</div>
          <p className="help">Tanggal penuh atau tidak aktif tidak dapat dipilih. Setelah memilih tanggal, pilih salah satu sesi pelayanan.</p>
          <ScheduleCalendar schedules={schedules} settings={settings} />
        </div>

        <label className="agreement">
          <input type="checkbox" name="agreement" required />
          <span>{settings.agreement_text}</span>
        </label>

        <SubmitButton label={settings.submit_button_text} />
      </form>
      {state.duplicateRegistration && !hideDuplicatePrompt && (
        <div className="public-modal-backdrop" role="presentation">
          <div className="public-modal" role="dialog" aria-modal="true" aria-label="Nomor pegawai sudah terdaftar">
            <h3>Nomor pegawai sudah terdaftar</h3>
            <p>{state.message}</p>
            <div className="public-modal-actions">
              <button className="btn btn-secondary" type="button" onClick={cancelScheduleChange}>
                Tidak
              </button>
              <button className="btn btn-primary" type="button" onClick={submitScheduleChange}>
                Ya, ubah jadwal
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function DynamicField({ question }: { question: FormQuestion }) {
  const name = `answers.${question.field_key}`;
  const required = question.required ? <span className="required"> *</span> : null;
  const minLength = question.field_key === "employee_number" ? 6 : question.min_length || undefined;
  const maxLength = question.field_key === "employee_number" ? 6 : question.max_length || undefined;
  const fieldClassName = `field public-field public-field-${fieldClass(question.field_key)} public-field-type-${question.field_type}`;

  if (question.field_type === "textarea") {
    return (
      <div className={fieldClassName}>
        <label htmlFor={question.field_key}>
          {question.label}
          {required}
        </label>
        <textarea
          className="textarea"
          id={question.field_key}
          name={name}
          placeholder={question.placeholder || undefined}
          required={question.required}
        />
        <HelpText value={question.help_text} />
      </div>
    );
  }

  if (question.field_type === "select") {
    return (
      <div className={fieldClassName}>
        <label htmlFor={question.field_key}>
          {question.label}
          {required}
        </label>
        <select className="select" id={question.field_key} name={name} required={question.required}>
          <option value="">Pilih</option>
          {question.options?.map((option) => (
            <option key={option.id} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <HelpText value={question.help_text} />
      </div>
    );
  }

  if (question.field_type === "radio") {
    return (
      <fieldset className={`${fieldClassName} option-field`}>
        <legend>
          {question.label}
          {required}
        </legend>
        <div className="option-stack">
          {question.options?.map((option) => (
            <label className="check-card" key={option.id}>
              <input type="radio" name={name} value={option.value} required={question.required} />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        <HelpText value={question.help_text} />
      </fieldset>
    );
  }

  if (question.field_type === "checkbox") {
    return (
      <fieldset className={`${fieldClassName} option-field`}>
        <legend>
          {question.label}
          {required}
        </legend>
        <div className="option-stack">
          {(question.options && question.options.length > 0 ? question.options : [{ id: question.id, label: question.label, value: "true" }]).map((option) => (
            <label className="check-card" key={option.id}>
              <input type="checkbox" name={name} value={option.value} />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        <HelpText value={question.help_text} />
      </fieldset>
    );
  }

  return (
    <div className={fieldClassName}>
      <label htmlFor={question.field_key}>
        {question.label}
        {required}
      </label>
      <input
        className="input"
        id={question.field_key}
        name={name}
        type={inputType(question.field_type)}
        placeholder={question.placeholder || undefined}
        required={question.required}
        minLength={minLength}
        maxLength={maxLength}
        inputMode={inputMode(question)}
        pattern={inputPattern(question)}
        title={inputTitle(question)}
      />
      <HelpText value={question.help_text} />
    </div>
  );
}

function HelpText({ value }: { value: string | null }) {
  if (!value) return <span className="help public-help-placeholder" aria-hidden="true">&nbsp;</span>;
  return <span className="help">{value}</span>;
}

function fieldClass(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
}

function inputMode(question: FormQuestion) {
  if (question.field_key === "employee_number" || question.validation_type === "numeric") return "numeric";
  if (question.field_type === "tel") return "tel";
  if (question.field_type === "email") return "email";
  return undefined;
}

function inputPattern(question: FormQuestion) {
  if (question.field_key === "employee_number") return "\\d{6}";
  if (question.validation_type === "numeric") return "\\d*";
  return undefined;
}

function inputTitle(question: FormQuestion) {
  if (question.field_key === "employee_number") return "Nomor pegawai wajib diisi tepat 6 digit angka.";
  return question.validation_message || undefined;
}

function inputType(fieldType: FormQuestion["field_type"]) {
  if (fieldType === "tel") return "tel";
  if (fieldType === "email") return "email";
  if (fieldType === "number") return "number";
  if (fieldType === "date") return "date";
  return "text";
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary btn-wide" type="submit" disabled={pending} aria-busy={pending}>
      <CheckCircle2 size={24} />
      {pending ? "Menyimpan pendaftaran..." : label}
    </button>
  );
}
