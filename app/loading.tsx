export default function PublicLoading() {
  return (
    <main className="public-main">
      <div className="container-public">
        <div className="public-title skeleton-title">
          <span className="skeleton-line wide" />
          <span className="skeleton-line medium" />
        </div>
        <div className="info-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
        <section className="card section-card">
          <span className="skeleton-line medium" />
          <span className="skeleton-line" />
          <span className="skeleton-line short" />
        </section>
      </div>
    </main>
  );
}
