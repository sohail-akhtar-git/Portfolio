import { useRef } from "react";
import { gsap, useScene } from "../core";

/* Not pinned: the page itself is the credits roll. */
export default function Credits({ credits, name, exitLabel, onReplay, onExit }) {
  const ref = useRef(null);

  useScene(ref, ({ scroller, q, m }) => {
    q(".credit-row, .end-card > *").forEach((row) => {
      gsap.from(row, {
        opacity: 0,
        y: m(24),
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: { scroller, trigger: row, start: "top 92%", toggleActions: "play none none reverse" },
      });
    });
  });

  return (
    <section className="cine-scene credits" ref={ref} data-nav="6" data-dur={4 + 0.9 * credits.length} aria-label="End credits">
      <p className="credits-head">END CREDITS</p>
      <dl className="credits-list">
        {credits.map((c) => (
          <div key={c.role} className="credit-row">
            <dt>{c.role}</dt>
            <dd>{c.name}</dd>
          </div>
        ))}
      </dl>

      <div className="end-card">
        <p className="end-name">{name}</p>
        <p className="end-fin">END OF DOSSIER</p>
        <div className="end-actions">
          <button onClick={onReplay} data-magnetic>↺ REPLAY</button>
          <button onClick={onExit} data-magnetic>{exitLabel} ✕</button>
        </div>
      </div>
    </section>
  );
}
