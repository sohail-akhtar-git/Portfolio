import { useRef } from "react";
import { gsap, pinnedTimeline, useScene } from "../core";

const R = 38; // node orbit radius, in % of the stage

export default function Core({ core, projects }) {
  const ref = useRef(null);
  const nodes = core.nodes.map((n, i) => {
    const a = (i / core.nodes.length) * Math.PI * 2 - Math.PI / 2;
    const proof = projects.find((p) => p.id === n.evidence);
    return { ...n, x: Math.cos(a) * R, y: Math.sin(a) * R, proof: proof ? proof.title : null };
  });

  useScene(ref, ({ scroller, q, m, el, audio, reduced, flash }) => {
    const tl = pinnedTimeline(scroller, el, 280);
    const lines = q(".core-link");
    const els = q(".core-node");

    tl.from(q(".core-heart"), { scale: 0, opacity: 0, duration: 0.6, ease: "back.out(1.6)" }, 0)
      .from(q(".core-ring"), { opacity: 0, duration: 0.6 }, 0.1)
      .to(q(".core-ring"), { rotate: m(120), transformOrigin: "50% 50%", duration: 6 }, 0)
      .from(q(".core-cap"), { opacity: 0, y: m(16), duration: 0.5 }, 0.2);

    lines.forEach((line, i) => {
      const at = 0.6 + i * 0.45;
      gsap.set(line, { strokeDasharray: R, strokeDashoffset: R });
      tl.to(line, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, at)
        .fromTo(els[i], { opacity: 0, scale: m(0.6) + 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at + 0.25)
        .call(() => audio.tick(), null, at + 0.25);
    });

    const end = 0.6 + lines.length * 0.45 + 0.6;
    tl.to(q(".core-link"), { opacity: 0.25, duration: 0.2, repeat: 1, yoyo: true }, end)
      // Dive into the core, then a hard white cut.
      .to(q(".core-stage"), { scale: reduced ? 1 : 7, opacity: 0, duration: 1.1, ease: "power3.in" }, end + 0.5)
      .to(q(".core-cap"), { opacity: 0, duration: 0.4 }, end + 0.5)
      .call(() => audio.hit(), null, end + 1.5);
    if (!reduced) {
      tl.fromTo(flash, { opacity: 0 }, { opacity: 0.85, duration: 0.06 }, end + 1.5)
        .to(flash, { opacity: 0, duration: 0.3 }, end + 1.56);
    }
  });

  return (
    <section className="cine-scene core" ref={ref} data-nav="3" data-dur={2.5 + 1.1 * core.nodes.length} aria-label="Engineering core">
      <div className="core-cap">
        <p className="cine-kicker">SC 05 // SYSTEMS, NOT SNIPPETS</p>
        <p className="core-sub">Every node is backed by a case on file.</p>
      </div>

      <div className="core-stage">
        <svg viewBox="-50 -50 100 100" className="core-svg" aria-hidden="true">
          <circle className="core-ring" r="22" />
          <circle className="core-orbit" r={R} />
          {nodes.map((n) => (
            <line key={n.label} className="core-link" x1="0" y1="0" x2={n.x} y2={n.y} />
          ))}
        </svg>

        <div className="core-heart">
          <span>{core.coreLabel}</span>
        </div>

        {nodes.map((n) => (
          <div key={n.label} className="core-node" style={{ left: 50 + n.x + "%", top: 50 + n.y + "%" }}>
            <span className="core-dot" />
            <b>{n.label}</b>
            {n.proof && <em>↳ {n.proof}</em>}
          </div>
        ))}
      </div>
    </section>
  );
}
