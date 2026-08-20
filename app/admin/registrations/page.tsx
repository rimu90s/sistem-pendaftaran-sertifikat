import Link from "next/link";
import { Trash2 } from "lucide-react";
import { deleteRegistrationAction } from "@/app/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { PendingSubmitButton } from "@/components/ui/PendingSubmitButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getRegistrations } from "@/lib/data";
import { displayPhone, formatDateShort } from "@/lib/format";

export default async function RegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = Number(params.page || 1);
  const limit = 10;
  const { data, count } = await getRegistrations({
    search: params.search,
    status: params.status,
    date: params.date,
    page,
    limit,
  });
  const totalPages = Math.max(1, Math.ceil(count / limit));
  const startRow = count === 0 ? 0 : (page - 1) * limit + 1;
  const endRow = Math.min(page * limit, count);

  return (
    <AdminPage>
      <div className="admin-title">
        <h1>Pendaftaran</h1>
        <p>Daftar peserta yang telah melakukan pendaftaran pengambilan Sertifikat Jiwasraya.</p>
      </div>
      <form className="admin-card filter-bar">
        <input className="input" name="search" placeholder="Cari nama atau nomor pegawai..." defaultValue={params.search || ""} />
        <input className="input" name="date" type="date" defaultValue={params.date || ""} />
        <select className="select" name="status" defaultValue={params.status || ""}>
          <option value="">Semua Status</option>
          <option value="REGISTERED">Terdaftar</option>
          <option value="COMPLETED">Selesai</option>
          <option value="CANCELLED">Dibatalkan</option>
          <option value="NO_SHOW">Tidak Hadir</option>
        </select>
        <PendingSubmitButton pendingText="Memfilter..." className="btn btn-primary">Terapkan Filter</PendingSubmitButton>
        <Link className="btn btn-link" href="/admin/registrations">Reset</Link>
      </form>
      <div className="table-result-summary">
        Menampilkan {startRow}-{endRow} dari {count} pendaftaran
      </div>
      <section className="admin-card table-card">
        {data.length === 0 ? (
          <div className="empty-state">Belum ada pendaftaran.</div>
        ) : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama</th>
                    <th>Nomor Pegawai</th>
                    <th>Nomor HP</th>
                    <th>Tanggal</th>
                    <th>Sesi</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((registration) => (
                    <tr key={registration.id}>
                      <td>{registration.registration_code}</td>
                      <td>{registration.full_name}</td>
                      <td>{registration.employee_number}</td>
                      <td>{displayPhone(registration.phone)}</td>
                      <td>{registration.schedules?.schedule_date ? formatDateShort(registration.schedules.schedule_date) : "-"}</td>
                      <td>{registration.service_slots?.label || "-"}</td>
                      <td><StatusBadge status={registration.status} /></td>
                      <td>
                        <div className="table-actions">
                          <Link href={`/admin/registrations/${registration.id}`}>Detail</Link>
                          <form action={deleteRegistrationAction}>
                            <input type="hidden" name="id" value={registration.id} />
                            <input type="hidden" name="redirect_to" value={pageHref(params, page)} />
                            <ConfirmSubmitButton message={`Hapus data tes ${registration.registration_code}? Data tidak akan tampil lagi di dashboard dan daftar pendaftaran.`}>
                              <Trash2 size={16} /> Hapus
                            </ConfirmSubmitButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={page} totalPages={totalPages} params={params} />
          </>
        )}
      </section>
    </AdminPage>
  );
}

function Pagination({
  currentPage,
  totalPages,
  params,
}: {
  currentPage: number;
  totalPages: number;
  params: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
    .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1);

  return (
    <nav className="pagination" aria-label="Navigasi halaman pendaftaran">
      <Link
        className={`btn btn-secondary compact-btn ${currentPage <= 1 ? "disabled-link" : ""}`}
        href={pageHref(params, Math.max(1, currentPage - 1))}
        aria-disabled={currentPage <= 1}
      >
        Sebelumnya
      </Link>
      <div className="pagination-pages">
        {pages.map((page, index) => {
          const previous = pages[index - 1];
          return (
            <span key={page} className="pagination-page-wrap">
              {previous && page - previous > 1 && <span className="pagination-ellipsis">...</span>}
              <Link
                className={`pagination-page ${page === currentPage ? "active" : ""}`}
                href={pageHref(params, page)}
                aria-current={page === currentPage ? "page" : undefined}
              >
                {page}
              </Link>
            </span>
          );
        })}
      </div>
      <Link
        className={`btn btn-secondary compact-btn ${currentPage >= totalPages ? "disabled-link" : ""}`}
        href={pageHref(params, Math.min(totalPages, currentPage + 1))}
        aria-disabled={currentPage >= totalPages}
      >
        Berikutnya
      </Link>
    </nav>
  );
}

function pageHref(params: Record<string, string | undefined>, page: number) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "page") query.set(key, value);
  }
  query.set("page", String(page));
  return `/admin/registrations?${query.toString()}`;
}
