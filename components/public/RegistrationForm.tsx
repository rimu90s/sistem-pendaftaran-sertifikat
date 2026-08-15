"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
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
      <h2>{settings.form_title}</h2>
      <p>{settings.form_intro}</p>
      {!state.ok && state.message && <div className="alert error">{state.message}</div>}
      <form action={action} className="form-grid">
        {questions
          .filter((question) => question.field_type !== "schedule")
          .map((question) => (
            <DynamicField key={question.id} question={question} />
          ))}

        <div className="field">
          <label>
            Jadwal Pengambilan Sertifikat <span className="required">*</span>
          </label>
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
        type={question.field_type === "tel" ? "tel" : question.field_type === "email" ? "email" : "text"}
        placeholder={question.placeholder || undefined}
        required={question.required}
        minLength={question.min_length || undefined}
        maxLength={question.max_length || undefined}
      />
      {question.help_text && <span className="help">{question.help_text}</span>}
    </div>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary btn-wide" type="submit" disabled={pending}>
      {pending ? "Menyimpan pendaftaran..." : label}
    </button>
  );
}
