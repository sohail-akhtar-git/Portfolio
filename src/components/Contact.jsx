import { useState } from "react";
import data from "../data/data.json";

export default function Contact({ contact, meta }) {
  const [showRefuses, setShowRefuses] = useState(false);

  return (
    <section className="animate-in">
      <h2 className="contact-headline">
        Let's<br /><span>Build</span><br />Something.
      </h2>

      <div className="contact-links">
        {contact.map((c, i) => (
          <a
            key={c.label}
            href={c.url}
            className="contact-link"
            target={c.url.startsWith("mailto") ? undefined : "_blank"}
            rel="noreferrer"
            data-hover
            style={{ animationDelay: `${i * 60 + 100}ms` }}
          >
            <span className="contact-link-label">{c.label}</span>
            <span className="contact-link-handle">{c.handle} ↗</span>
          </a>
        ))}
      </div>

      <button
        className="resume-link"
        onClick={() => setShowRefuses(true)}
        data-hover
      >
        // things I won't do
      </button>

      {showRefuses && (
        <div className="help-overlay" onClick={() => setShowRefuses(false)}>
          <div className="help-box" onClick={e => e.stopPropagation()}>
            <button className="paywall-close" onClick={() => setShowRefuses(false)}>✕</button>
            <p className="refuses-eyebrow">// hard limits</p>
            <h2 className="paywall-title" style={{ fontSize: "28px", marginBottom: "24px" }}>
              Things I Won't Do
            </h2>
            <ul className="refuses-list">
              {data.refusesToBuild.map((item, i) => (
                <li key={i} className="refuses-item refuses-item--emoji">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="section-label">007 — Contact</div>
    </section>
  );
}