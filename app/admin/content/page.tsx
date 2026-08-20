import { Plus, Save } from "lucide-react";
import {
  saveContentItemAction,
  saveQuestionAction,
  setContentItemActiveAction,
  setQuestionActiveAction,
} from "@/app/actions";
import { EditDialog } from "@/components/admin/EditDialog";
import { AdminPage } from "@/components/admin/AdminPage";
import { PendingSubmitButton } from "@/components/ui/PendingSubmitButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getQuestions, getTerms } from "@/lib/data";
import type { ContentItem, FormQuestion } from "@/types/app";

const FIELD_TYPES = ["text", "textarea", "tel", "email", "number", "select", "radio", "checkbox", "date", "schedule"];
const VALIDATION_TYPES = ["none", "person_name", "employee_number", "phone_id", "email", "numeric", "alphanumeric", "custom_regex"];
const CRITICAL_KEYS = ["full_name", "employee_number", "phone", "schedule"];

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const tab = params.tab === "questions" ? "questions" : "terms";
  const [terms, questions] = await Promise.all([
    getTerms({ includeInactive: true }),
    getQuestions({ includeInactive: true }),
  ]);

  return (
    <AdminPage>
      <div className="admin-title">
        <h1>Konten</h1>
        <p>Kelola ketentuan pengambilan dan pertanyaan yang ditampilkan pada formulir pendaftaran.</p>
      </div>

      <div className="tabs">
        <a className={`tab ${tab === "terms" ? "active" : ""}`} href="/admin/content">Ketentuan</a>
        <a className={`tab ${tab === "questions" ? "active" : ""}`} href="/admin/content?tab=questions">Pertanyaan Form</a>
      </div>

      {tab === "terms" ? (
        <>
          <section className="admin-card modal-like">
            <h2><Plus size={18} /> Tambah Ketentuan</h2>
            <form action={saveContentItemAction} className="form-grid">
              <input type="hidden" name="type" value="TERM" />
              <div className="field">
                <label>Isi Ketentuan</label>
                <textarea className="textarea" name="content" required />
              </div>
              <div className="admin-form-grid two">
                <div className="field">
                  <label>Induk Ketentuan</label>
                  <select className="select" name="parent_id">
                    <option value="">Ketentuan Utama</option>
                    {terms.filter((term) => !term.parent_id).map((term) => (
                      <option key={term.id} value={term.id}>{term.content.slice(0, 80)}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Urutan</label>
                  <input className="input" type="number" name="sort_order" defaultValue={terms.length + 1} min={1} />
                </div>
              </div>
              <label><input type="checkbox" name="is_active" defaultChecked /> Aktif</label>
              <PendingSubmitButton pendingText="Menyimpan..." className="btn btn-primary">Simpan Ketentuan</PendingSubmitButton>
            </form>
          </section>
          <TermsTable terms={terms} />
        </>
      ) : (
        <>
          <section className="admin-card modal-like">
            <h2><Plus size={18} /> Tambah Pertanyaan</h2>
            <form action={saveQuestionAction} className="form-grid">
              <div className="admin-form-grid two">
                <div className="field"><label>Label</label><input className="input" name="label" required /></div>
                <div className="field"><label>Field Key</label><input className="input" name="field_key" required placeholder="contoh: alamat_email" /></div>
                <div className="field">
                  <label>Tipe</label>
                  <select className="select" name="field_type">
                    {FIELD_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Validation Preset</label>
                  <select className="select" name="validation_type">
                    {VALIDATION_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div className="field"><label>Placeholder</label><input className="input" name="placeholder" /></div>
                <div className="field"><label>Help Text</label><input className="input" name="help_text" /></div>
                <div className="field"><label>Min Length</label><input className="input" type="number" name="min_length" min={0} /></div>
                <div className="field"><label>Max Length</label><input className="input" type="number" name="max_length" min={0} /></div>
                <div className="field"><label>Custom Regex</label><input className="input" name="validation_pattern" /></div>
                <div className="field"><label>Validation Message</label><input className="input" name="validation_message" /></div>
                <div className="field"><label>Urutan</label><input className="input" type="number" name="sort_order" defaultValue={questions.length + 1} min={1} /></div>
              </div>
              <div className="field">
                <label>Opsi Pilihan</label>
                <textarea className="textarea compact" name="options_text" placeholder="Satu opsi per baris. Gunakan Label|value bila nilai perlu berbeda." />
                <span className="help">Dipakai untuk tipe select, radio, dan checkbox.</span>
              </div>
              <div className="action-row">
                <label><input type="checkbox" name="required" /> Wajib</label>
                <label><input type="checkbox" name="is_active" defaultChecked /> Aktif</label>
              </div>
              <PendingSubmitButton pendingText="Menyimpan..." className="btn btn-primary">Simpan Pertanyaan</PendingSubmitButton>
            </form>
          </section>
          <QuestionsTable questions={questions} />
        </>
      )}
    </AdminPage>
  );
}

function TermsTable({ terms }: { terms: Awaited<ReturnType<typeof getTerms>> }) {
  const parentTerms = terms.filter((term) => !term.parent_id);
  const childTerms = terms.filter((term) => term.parent_id);

  return (
    <section className="admin-card table-card editable-list-card">
      <div className="table-header">
        <div>
          <h2>Ketentuan Pengambilan</h2>
          <p>Semua teks aktif tampil di halaman pendaftaran publik.</p>
        </div>
      </div>
      <div className="term-groups">
        {parentTerms.map((term, index) => (
          <div className="term-group" key={term.id}>
            <TermRow term={term} index={index + 1} parentTerms={parentTerms} />
            <div className="term-children">
              {childTerms.filter((child) => child.parent_id === term.id).map((child, childIndex) => (
                <TermRow
                  term={child}
                  index={`${index + 1}.${childIndex + 1}`}
                  key={child.id}
                  parentTerms={parentTerms}
                  child
                />
              ))}
              {childTerms.filter((child) => child.parent_id === term.id).length === 0 && (
                <div className="term-empty-child">Belum ada sub-ketentuan.</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TermRow({
  term,
  index,
  parentTerms,
  child = false,
}: {
  term: ContentItem;
  index: number | string;
  parentTerms: ContentItem[];
  child?: boolean;
}) {
  return (
    <div className={`editable-item term-row ${child ? "child" : ""}`}>
      <div className="editable-index">{index}</div>
      <div className="editable-main">
        <p>{term.content}</p>
        <div className="editable-meta">
          <StatusBadge status={term.is_active ? "Aktif" : "Tidak Aktif"} tone={term.is_active ? undefined : "INACTIVE"} />
          <span>Urutan {term.sort_order}</span>
          <span>{child ? "Sub-ketentuan" : "Induk ketentuan"}</span>
        </div>
      </div>
      <div className="editable-actions">
        <EditTermDialog term={term} parentTerms={parentTerms} />
        <form action={setContentItemActiveAction}>
          <input type="hidden" name="id" value={term.id} />
          <input type="hidden" name="is_active" value={term.is_active ? "false" : "true"} />
          <button className="btn btn-secondary compact-btn" type="submit">
            {term.is_active ? "Nonaktifkan" : "Aktifkan"}
          </button>
        </form>
      </div>
    </div>
  );
}

function QuestionsTable({ questions }: { questions: Awaited<ReturnType<typeof getQuestions>> }) {
  return (
    <section className="admin-card table-card editable-list-card">
      <div className="alert">Field sistem tetap bisa diedit label, placeholder, dan pesan validasinya, tetapi key, tipe, status aktif, dan wajibnya dikunci agar pendaftaran tidak rusak.</div>
      <div className="editable-list">
        {questions.map((question, index) => {
          const isCritical = question.is_system || CRITICAL_KEYS.includes(question.field_key);
          return (
            <div className="editable-item" key={question.id}>
              <div className="editable-index">{index + 1}</div>
              <div className="editable-main">
                <p><strong>{question.label}</strong></p>
                <div className="editable-meta">
                  <span>{question.field_key}</span>
                  <span>{question.field_type}</span>
                  <span>{question.required ? "Wajib" : "Opsional"}</span>
                  <StatusBadge status={question.is_active ? "Aktif" : "Tidak Aktif"} tone={question.is_active ? undefined : "INACTIVE"} />
                  <StatusBadge status={isCritical ? "System" : "Custom"} tone={isCritical ? "REGISTERED" : "INACTIVE"} />
                  <span>Urutan {question.sort_order}</span>
                </div>
              </div>
              <div className="editable-actions">
                <EditQuestionDialog question={question} isCritical={isCritical} />
                {!isCritical && (
                  <form action={setQuestionActiveAction}>
                    <input type="hidden" name="id" value={question.id} />
                    <input type="hidden" name="is_active" value={question.is_active ? "false" : "true"} />
                    <button className="btn btn-secondary compact-btn" type="submit">
                      {question.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EditTermDialog({
  term,
  parentTerms,
}: {
  term: ContentItem;
  parentTerms: ContentItem[];
}) {
  return (
    <EditDialog label="Edit" title="Edit Ketentuan">
      <form action={saveContentItemAction} className="form-grid">
            <input type="hidden" name="id" value={term.id} />
            <input type="hidden" name="type" value="TERM" />
            <div className="field">
              <label>Isi Ketentuan</label>
              <textarea className="textarea" name="content" required defaultValue={term.content} />
            </div>
            <div className="field">
              <label>Induk Ketentuan</label>
              <select className="select" name="parent_id" defaultValue={term.parent_id || ""}>
                <option value="">Ketentuan Utama</option>
                {parentTerms
                  .filter((parent) => parent.id !== term.id)
                  .map((parent) => (
                    <option key={parent.id} value={parent.id}>{parent.content.slice(0, 80)}</option>
                  ))}
              </select>
            </div>
            <div className="admin-form-grid two">
              <div className="field">
                <label>Urutan</label>
                <input className="input" type="number" name="sort_order" defaultValue={term.sort_order} min={1} />
              </div>
              <label className="check-card setting-toggle">
                <input type="checkbox" name="is_active" defaultChecked={term.is_active} />
                <span>Aktif</span>
              </label>
            </div>
            <PendingSubmitButton pendingText="Menyimpan..." className="btn btn-primary"><Save size={18} /> Simpan Perubahan</PendingSubmitButton>
      </form>
    </EditDialog>
  );
}

function EditQuestionDialog({
  question,
  isCritical,
}: {
  question: FormQuestion;
  isCritical: boolean;
}) {
  const optionText = (question.options || [])
    .filter((option) => option.is_active)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((option) => `${option.label}|${option.value}`)
    .join("\n");

  return (
    <EditDialog label="Edit" title="Edit Pertanyaan" wide>
      <form action={saveQuestionAction} className="form-grid">
            <input type="hidden" name="id" value={question.id} />
            {isCritical && (
              <>
                <input type="hidden" name="field_key" value={question.field_key} />
                <input type="hidden" name="field_type" value={question.field_type} />
                <input type="hidden" name="required" value="on" />
                <input type="hidden" name="is_active" value="on" />
              </>
            )}
            <div className="admin-form-grid two">
              <div className="field"><label>Label</label><input className="input" name="label" required defaultValue={question.label} /></div>
              <div className="field">
                <label>Field Key</label>
                <input className="input" name="field_key" required defaultValue={question.field_key} readOnly={isCritical} disabled={isCritical} />
              </div>
              <div className="field">
                <label>Tipe</label>
                <select className="select" name="field_type" defaultValue={question.field_type} disabled={isCritical}>
                  {FIELD_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Validation Preset</label>
                <select className="select" name="validation_type" defaultValue={question.validation_type}>
                  {VALIDATION_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div className="field"><label>Placeholder</label><input className="input" name="placeholder" defaultValue={question.placeholder || ""} /></div>
              <div className="field"><label>Help Text</label><input className="input" name="help_text" defaultValue={question.help_text || ""} /></div>
              <div className="field"><label>Min Length</label><input className="input" type="number" name="min_length" defaultValue={question.min_length || ""} min={0} /></div>
              <div className="field"><label>Max Length</label><input className="input" type="number" name="max_length" defaultValue={question.max_length || ""} min={0} /></div>
              <div className="field"><label>Custom Regex</label><input className="input" name="validation_pattern" defaultValue={question.validation_pattern || ""} /></div>
              <div className="field"><label>Validation Message</label><input className="input" name="validation_message" defaultValue={question.validation_message || ""} /></div>
              <div className="field"><label>Urutan</label><input className="input" type="number" name="sort_order" defaultValue={question.sort_order} min={1} /></div>
            </div>
            <div className="field">
              <label>Opsi Pilihan</label>
              <textarea className="textarea compact" name="options_text" defaultValue={optionText} placeholder="Satu opsi per baris. Contoh: Ya|yes" />
              <span className="help">Dipakai untuk tipe select, radio, dan checkbox.</span>
            </div>
            <div className="action-row">
              <label><input type="checkbox" name="required" defaultChecked={question.required} disabled={isCritical} /> Wajib</label>
              <label><input type="checkbox" name="is_active" defaultChecked={question.is_active} disabled={isCritical} /> Aktif</label>
            </div>
            <PendingSubmitButton pendingText="Menyimpan..." className="btn btn-primary"><Save size={18} /> Simpan Perubahan</PendingSubmitButton>
      </form>
    </EditDialog>
  );
}
