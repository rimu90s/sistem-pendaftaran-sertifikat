export default function AdminLoading() {
  return (
    <div className="admin-loading-shell">
      <div className="admin-loading-sidebar">
        <span className="skeleton-line medium" />
        <span className="skeleton-line" />
        <span className="skeleton-line" />
        <span className="skeleton-line short" />
      </div>
      <main className="admin-loading-main">
        <span className="skeleton-line medium" />
        <div className="stats-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
        <section className="admin-card table-card">
          <span className="skeleton-line medium" />
          <span className="skeleton-line" />
          <span className="skeleton-line" />
          <span className="skeleton-line short" />
        </section>
      </main>
    </div>
  );
}
