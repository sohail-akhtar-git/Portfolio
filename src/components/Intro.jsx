import { useState } from "react";
import { DevAdvicePopup } from "./EasterEggs";
import data from "../data/data.json";

export default function Intro({ meta }) {
  const [showAdvice, setShowAdvice] = useState(false);

  return (
    <section className="section-intro animate-in">
      <div className="intro-eyebrow">{meta.title} · {meta.location}</div>

      <h1 className="intro-name">
        <span>{meta.name.split(" ")[0]}</span>
        <br />
        <span className="name-accent">{meta.name.split(" ")[1]}</span>
      </h1>

      <p className="intro-tagline">{meta.tagline}</p>

      <div className="intro-meta">
        <div className="meta-pill">Android · Kotlin · Java</div>
        {meta.available && (
          <div className="meta-pill meta-pill--available">● Available for Work</div>
        )}
        <div className="meta-pill">{meta.location}</div>
      </div>

      {/* Availability + Coffee row */}
      <div className="intro-status-row">
        {meta.availabilitySlot && (
          <div className="availability-line">
            <span className="avail-dot" />
            Taking on new projects — next slot opens <em>{meta.availabilitySlot}</em>
          </div>
        )}
        {meta.coffeeCount && (
          <div className="coffee-counter">
            built on ☕ × {meta.coffeeCount.toLocaleString()}
          </div>
        )}
      </div>
      
      <div className="intro-status-row">
        {meta.resume && (
          <a href={meta.resume} className="resume-link" target="_blank" rel="noreferrer" data-hover>
            Download Resume <span>↗</span>
          </a>
        )}

        {/* Dev Advice — subtle, below resume */}
        <button className="resume-link" onClick={() => setShowAdvice(true)} data-hover>
        // need advice?
        </button>
      </div>


      {showAdvice && <DevAdvicePopup advice={data.advice} onClose={() => setShowAdvice(false)} />}

      <div className="section-label">001 — Opening</div>
    </section>
  );
}