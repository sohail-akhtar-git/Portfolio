import { resolveAsset } from "../utils/assets";

export default function About({ about, meta }) {
  return (
    <section className="animate-in">
      <div className="section-header">
        <span className="section-num">02</span>
        <h2 className="section-title"><span>About</span></h2>
      </div>

      <div className="about-layout">
        {/* Left — text */}
        <div className="about-body">
          {about.bio.map((line, i) => (
            <p key={i} className="about-line" style={{ animationDelay: `${i * 80 + 100}ms` }}>
              {line.includes(about.origin)
                ? line.split(about.origin).map((part, j, arr) => (
                    j < arr.length - 1
                      ? <span key={j}>{part}<em>{about.origin}</em></span>
                      : <span key={j}>{part}</span>
                  ))
                : line}
            </p>
          ))}
          <p className="about-sub" style={{ animationDelay: "240ms" }}>{about.extended}</p>

          {about.quote && (
            <blockquote className="about-quote" style={{ animationDelay: "300ms" }}>
              <p>"{about.quote}"</p>
              <cite>{about.quoteCite}</cite>
            </blockquote>
          )}

          <div className="about-stats" style={{ animationDelay: "360ms" }}>
            {about.stats.map((s, i) => (
              <div key={i} className="stat-box" data-hover>
                <div className="stat-num">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — image */}
        {meta.profilePic && (
          <div className="about-img-wrap" style={{ animationDelay: "200ms" }}>
            <img src={resolveAsset(meta.profilePic)} alt={meta.name} className="about-img" />
            <div className="about-img-label">{meta.name}</div>
          </div>
        )}
      </div>

      <div className="section-label">002 — Background</div>
    </section>
  );
}