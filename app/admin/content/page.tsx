import { Plus } from "lucide-react";
import { saveContentItemAction, saveQuestionAction } from "@/app/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getQuestions, getTerms } from "@/lib/data";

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
              <div className="admin-form-grid">
                <div className="field">
                  <label>Induk Ketentuan</label>
                  <select className="select" name="parent_id">
                    <option value="">Ketentuan Utama</option>
                    {terms.filter((term) => !term.parent_id).map((term) => (
                      <option key={term.id} value={term.id}>{term.content.slice(0, 60)}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Urutan</label>
                  <input className="input" type="number" name="sort_order" defaultValue={terms.length + 1} />
                </div>
              </div>
              <label><input type="checkbox" name="is_active" defaultChecked /> Aktif</label>
              <button className="btn btn-primary" type="submit">Simpan Ketentuan</button>
            </form>
          </section>
          <TermsTable terms={terms} />
        </>
      ) : (
        <>
          <section className="admin-card modal-like">
            <h2><Plus size={18} /> Tambah Pertanyaan</h2>
            <form action={saveQuestionAction} className="form-grid">
              <div className="admin-form-grid">
                <div className="field"><label>Label</label><input className="input" name="label" required /></div>
                <div className="field"><label>Field Key</label><input className="input" name="field_key" required /></div>
                <div className="field">
                  <label>Tipe</label>
                  <select className="select" name="field_type">
                    {["text","textarea","tel","email","number","select","radio","checkbox","date"].map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Validation Preset</label>
                  <select className="select" name="validation_type">
                    {["none","person_name","employee_number","phone_id","email","numeric","alphanumeric","custom_regex"].map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div className="field"><label>Placeholder</label><input className="input" name="placeholder" /></div>
                <div className="field"><label>Help Text</label><input className="input" name="help_text" /></div>
                <div className="field"><label>Min Length</label><input className="input" type="number" name="min_length" /></div>
                <div className="field"><label>Max Length</label><input className="input" type="number" name="max_length" /></div>
                <div className="field"><label>Custom Regex</label><input className="input" name="validation_pattern" /></div>
                <div className="field"><label>Validation Message</label><input className="input" name="validation_message" /></div>
                <div className="field"><label>Urutan</label><input className="input" type="number" name="sort_order" defaultValue={questions.length + 1} /></div>
              </div>
              <label><input type="checkbox" name="required" /> Wajib</label>
              <label><input type="checkbox" name="is_active" defaultChecked /> Aktif</label>
              <button className="btn btn-primary" type="submit">Simpan Pertanyaan</button>
            </form>
          </section>
          <QuestionsTable questions={questions} />
        </>
      )}
    </AdminPage>
  );
}

function TermsTable({ terms }: { terms: Awaited<ReturnType<typeof getTerms>> }) {
  return (
    <section className="admin-card table-card">
      <div className="table-header"><h2>Ketentuan Pengambilan</h2><button className="btn btn-primary" type="button"><Plus size={18} /> Tambah Ketentuan</button></div>
      <table className="data-table">
        <thead><tr><th>No.</th><th>Isi Ketentuan</th><th>Status</th><th>Urutan</th><th>Aksi</th></tr></thead>
        <tbody>
          {terms.map((term, index) => (
            <tr key={term.id}>
              <td>{index + 1}</td>
              <td style={{ paddingLeft: term.parent_id ? 42 : undefined }}>{term.parent_id ? "• " : ""}{term.content}</td>
              <td><StatusBadge status={term.is_active ? "Aktif" : "Tidak Aktif"} tone={term.is_active ? undefined : "INACTIVE"} /></td>
              <td>{term.sort_order}</td>
              <td><button className="btn btn-link" type="button">Edit</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function QuestionsTable({ questions }: { questions: Awaited<ReturnType<typeof getQuestions>> }) {
  return (
    <section className="admin-card table-card">
      <div className="alert">Pertanyaan dengan label “System” merupakan field utama aplikasi dan tidak dapat dihapus.</div>
      <table className="data-table">
        <thead><tr><th>No.</th><th>Pertanyaan</th><th>Tipe</th><th>Wajib</th><th>Status</th><th>Jenis</th><th>Urutan</th><th>Aksi</th></tr></thead>
        <tbody>
          {questions.map((question, index) => (
            <tr key={question.id}>
              <td>{index + 1}</td>
              <td>{question.label}</td>
              <td>{question.field_type}</td>
              <td>{question.required ? "Ya" : "Tidak"}</td>
              <td><StatusBadge status={question.is_active ? "Aktif" : "Tidak Aktif"} tone={question.is_active ? undefined : "INACTIVE"} /></td>
              <td><StatusBadge status={question.is_system ? "System" : "Custom"} tone={question.is_system ? "REGISTERED" : "INACTIVE"} /></td>
              <td>{question.sort_order}</td>
              <td><button className="btn btn-link" type="button">Edit</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
