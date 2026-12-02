import { useState } from "react";
import { DevAdvicePopup } from "./EasterEggs";
import data from "../data/data.json";

export default function Intro({ meta }) {
  const [showAdvice, setShowAdvice] = useState(false);
  const [first, ...rest] = meta.name.split(" ");

  return (
    <section className="section-intro animate-in">
      <div className="intro-eyebrow">
        <span>{meta.title}</span>
        <span className="intro-eyebrow-sep" />
        <span>{meta.location}</span>
      </div>

      <h1 className="intro-name">
        <span className="line"><span>{first}</span></span>
        {rest.length > 0 && (
          <span className="line"><span className="name-accent">{rest.join(" ")}</span></span>
        )}
      </h1>

      <p className="intro-tagline">{meta.tagline}</p>

      <dl className="intro-meta">
        <div className="meta-pill">
          <dt>Focus</dt>
          <dd>Android · Kotlin · Java</dd>
        </div>
        {meta.available && (
          <div className="meta-pill meta-pill--available">
            <dt>Status</dt>
            <dd>
              <span className="avail-dot" />
              {meta.availabilitySlot ? <>Next slot <em>{meta.availabilitySlot}</em></> : "Available for work"}
            </dd>
          </div>
        )}
        <div className="meta-pill">
          <dt>Based in</dt>
          <dd>{meta.location}</dd>
        </div>
        {meta.coffeeCount && (
          <div className="meta-pill coffee-counter">
            <dt>Fuel</dt>
            <dd>☕ × {meta.coffeeCount.toLocaleString()}</dd>
          </div>
        )}
      </dl>

      <div className="intro-status-row">
        {meta.resume && (
          <a href={meta.resume} className="resume-link resume-link--primary" target="_blank" rel="noreferrer" data-hover>
            Download résumé <span aria-hidden>↗</span>
          </a>
        )}

        {/* Dev Advice — subtle, next to resume */}
        <button className="resume-link" onClick={() => setShowAdvice(true)} data-hover>
          Need advice?
        </button>
      </div>

      {showAdvice && <DevAdvicePopup advice={data.advice} onClose={() => setShowAdvice(false)} />}

      <div className="section-label">001 — Opening</div>
    </section>
  );
}
