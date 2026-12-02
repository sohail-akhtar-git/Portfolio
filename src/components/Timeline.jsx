export default function Timeline({ experience }) {
  return (
    <section className="animate-in">
      <div className="section-header">
        <span className="section-num">05</span>
        <h2 className="section-title"><span>Career</span></h2>
      </div>

      <div className="exp-list">
        {experience.map((item, i) => (
          <div key={i} className={`exp-row exp-row--${item.type}`} style={{ animationDelay: `${i * 100 + 100}ms` }}>
            <div className="exp-period">{item.period}</div>
            <div className="exp-body">
              <div className="exp-type-badge">{item.type === "work" ? "Work" : "Education"}</div>
              <div className="exp-role">{item.role}</div>
              <div className="exp-company">{item.company}</div>
              {item.description && <p className="exp-desc">{item.description}</p>}
              {item.tags.length > 0 && (
                <div className="proj-tags" style={{ marginTop: "12px" }}>
                  {item.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="section-label">005 — Timeline</div>
    </section>
  );
}
