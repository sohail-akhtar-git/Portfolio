import { useState } from "react";
import data from "../data/data.json";
import { resolveAsset } from "../utils/assets";

export default function Contact({ contact, meta }) {
  const [showRefuses, setShowRefuses] = useState(false);
  const email = contact.find((c) => c.url.startsWith("mailto:"));

  return (
    <section className="section-contact animate-in">
      <div className="contact-top">
        {meta.profilePic && (
          <span className="contact-avatar">
            <img src={resolveAsset(meta.profilePic)} alt="" />
          </span>
        )}
        <h2 className="contact-headline">
          <span className="line"><span>Let’s build</span></span><span className="line"><span>something.</span></span>
        </h2>
      </div>

      <div className="contact-rule">
        {email && (
          <a href={email.url} className="contact-cta" data-magnetic>
            <span>Get in touch</span>
          </a>
        )}
      </div>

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
        Things I won't do
      </button>

      {showRefuses && (
        <div className="help-overlay" onClick={() => setShowRefuses(false)}>
          <div className="help-box" onClick={e => e.stopPropagation()}>
            <button className="paywall-close" onClick={() => setShowRefuses(false)}>✕</button>
            <p className="refuses-eyebrow">Hard limits</p>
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