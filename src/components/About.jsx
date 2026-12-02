function withOrigin(line, origin) {
  if (!line.includes(origin)) return line;
  return line.split(origin).map((part, j, arr) =>
    j < arr.length - 1
      ? <span key={j}>{part}<em>{origin}</em></span>
      : <span key={j}>{part}</span>
  );
}

export default function About({ about }) {
  const [lead, ...body] = about.bio;

  return (
    <section className="section-about animate-in">
      <div className="section-header">
        <span className="section-num">02</span>
        <h2 className="section-title"><span>About</span></h2>
      </div>

      <div className="about-layout">
        <p className="about-lead about-line">{withOrigin(lead, about.origin)}</p>

        <div className="about-body">
          {body.map((line, i) => (
            <p key={i} className="about-line" style={{ animationDelay: `${i * 80 + 200}ms` }}>
              {withOrigin(line, about.origin)}
            </p>
          ))}
          <p className="about-sub" style={{ animationDelay: "360ms" }}>{about.extended}</p>
        </div>
      </div>

      <div className="about-foot">
        <div className="about-stats" style={{ animationDelay: "440ms" }}>
          {about.stats.map((s, i) => (
            <div key={i} className="stat-box" data-hover>
              <div className="stat-num">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {about.quote && (
          <blockquote className="about-quote" style={{ animationDelay: "520ms" }}>
            <p>“{about.quote}”</p>
            <cite>{about.quoteCite}</cite>
          </blockquote>
        )}
      </div>

      <div className="section-label">002 — Background</div>
    </section>
  );
}
