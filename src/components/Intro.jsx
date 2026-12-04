import { useState } from "react";
import { DevAdvicePopup } from "./EasterEggs";
import data from "../data/data.json";
import { resolveAsset } from "../utils/assets";

export default function Intro({ meta }) {
  const [showAdvice, setShowAdvice] = useState(false);
  const [first, ...rest] = meta.name.split(" ");

  return (
    <section className="section-intro animate-in">
      {meta.profilePic && (
        <img className="intro-portrait" src={resolveAsset(meta.profilePic)} alt={meta.name} />
      )}

      <div className="intro-top">
        <div className="intro-eyebrow">
          {meta.available && <span className="avail-dot" />}
          <span>{meta.title}</span>
          <span className="intro-eyebrow-sep" />
          <span>{meta.location}</span>
        </div>
        <p className="intro-tagline">{meta.tagline}</p>
      </div>

      <h1 className="intro-name">
        <span className="line"><span>{first}</span></span>
        {rest.length > 0 && (
          <span className="line"><span className="name-accent">{rest.join(" ")}</span></span>
        )}
      </h1>

      <div className="intro-bottom">
        <dl className="intro-meta">
          <div className="meta-pill">
            <dt>Focus</dt>
            <dd>Android · Kotlin · Java</dd>
          </div>
          {meta.available && (
            <div className="meta-pill meta-pill--available">
              <dt>Status</dt>
              <dd>{meta.availabilitySlot ? <>Next slot {meta.availabilitySlot}</> : "Available for work"}</dd>
            </div>
          )}
          {meta.coffeeCount && (
            <div className="meta-pill coffee-counter">
              <dt>Fuel</dt>
              <dd>☕ × {meta.coffeeCount.toLocaleString()}</dd>
            </div>
          )}
        </dl>

        <div className="intro-status-row">
          {/* Dev Advice — subtle, next to resume */}
          <button className="resume-link" onClick={() => setShowAdvice(true)} data-hover>
            Need advice?
          </button>
          {meta.resume && (
            <a href={meta.resume} className="pill-btn" target="_blank" rel="noreferrer" data-magnetic>
              <span>Download résumé ↗</span>
            </a>
          )}
        </div>
      </div>

      {showAdvice && <DevAdvicePopup advice={data.advice} onClose={() => setShowAdvice(false)} />}

      <div className="section-label">001 — Opening</div>
    </section>
  );
}
