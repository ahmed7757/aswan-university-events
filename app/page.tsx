export default function Home() {
  return (
    <main className="page-shell">
      <section className="content-card">
        <p className="eyebrow">Project clean-up</p>
        <h1>Aswan University Events</h1>
        <p className="subtitle">
          The starter template has been removed and this app is ready for your custom
          event platform implementation.
        </p>

        <div className="info-grid">
          <div>
            <span className="label">Status</span>
            <strong>Ready</strong>
          </div>
          <div>
            <span className="label">Stack</span>
            <strong>Next.js</strong>
          </div>
          <div>
            <span className="label">Goal</span>
            <strong>Build features</strong>
          </div>
        </div>
      </section>
    </main>
  );
}
