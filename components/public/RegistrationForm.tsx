"use client";

import { useActionState } from "react";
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

  return (
    <section className="card section-card">
      <div className="form-panel-header compact">
        <div>
          <h2><ClipboardPenLine size={22} /> {settings.form_title}</h2>
          <p>{settings.form_intro}</p>
        </div>
      </div>
      {!state.ok && state.message && <div className="alert error">{state.message}</div>}
      <form action={action} className="form-grid">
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
          <input type="checkbox" name="agreement" />
          <span>{settings.agreement_text}</span>
        </label>

        <SubmitButton label={settings.submit_button_text} />
      </form>
    </section>
  );
}

function DynamicField({ question }: { question: FormQuestion }) {
  const name = `answers.${question.field_key}`;
  const required = question.required ? <span className="required"> *</span> : null;

  if (question.field_type === "textarea") {
    return (
      <div className="field">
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
        {question.help_text && <span className="help">{question.help_text}</span>}
      </div>
    );
  }

  if (question.field_type === "select") {
    return (
      <div className="field">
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
        {question.help_text && <span className="help">{question.help_text}</span>}
      </div>
    );
  }

  if (question.field_type === "radio") {
    return (
      <fieldset className="field option-field">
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
        {question.help_text && <span className="help">{question.help_text}</span>}
      </fieldset>
    );
  }

  if (question.field_type === "checkbox") {
    return (
      <fieldset className="field option-field">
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
        {question.help_text && <span className="help">{question.help_text}</span>}
      </fieldset>
    );
  }

  return (
    <div className="field">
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
        minLength={question.min_length || undefined}
        maxLength={question.max_length || undefined}
      />
      {question.help_text && <span className="help">{question.help_text}</span>}
    </div>
  );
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
    <button className="btn btn-primary btn-wide" type="submit" disabled={pending}>
      <CheckCircle2 size={24} />
      {pending ? "Menyimpan pendaftaran..." : label}
    </button>
  );
}
