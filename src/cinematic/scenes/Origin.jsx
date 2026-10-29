import { useRef } from "react";
import Chars from "../Chars";
import { gsap, pinnedTimeline, useScene } from "../core";

// Equirectangular window over the Indian subcontinent, in 0–100 map units.
const BOUNDS = { latMax: 30, lonMin: 70, span: 22 };
const project = ({ lat, lon }) => ({
  x: ((lon - BOUNDS.lonMin) / BOUNDS.span) * 100,
  y: ((BOUNDS.latMax - lat) / BOUNDS.span) * 100,
});
const fmt = ({ lat, lon }) => `${lat.toFixed(2)}°N ${lon.toFixed(2)}°E`;

export default function Origin({ origin }) {
  const ref = useRef(null);
  const route = origin.route || [];
  const pts = route.map(project);
  const [a, b] = pts;
  const d = a && b
    ? `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2 + 20} ${(a.y + b.y) / 2 - 6} ${b.x} ${b.y}`
    : "";
  const split = Math.ceil(origin.fragments.length / 2);

  useScene(ref, ({ scroller, q, m, el, audio }) => {
    const tl = pinnedTimeline(scroller, el, 300);
    const frags = q(".og-frag");
    const path = el.querySelector(".og-path");
    const marker = el.querySelector(".og-marker");

    const showFrag = (i, at) => {
      tl.fromTo(frags[i], { opacity: 0, y: m(18) }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, at);
      if (i > 0) tl.to(frags[i - 1], { opacity: 0.22, duration: 0.4 }, at);
    };

    tl.from(q(".og-title .ch"), { opacity: 0, yPercent: m(100), stagger: 0.04, duration: 0.6, ease: "power4.out" }, 0)
      .from(q(".og-map"), { opacity: 0, scale: m(0.1) + 1, duration: 0.8, ease: "power2.out" }, 0.1)
      .from(q(".og-pt--0"), { opacity: 0, scale: m(2) + 1, duration: 0.4, ease: "back.out(2)" }, 0.6)
      .call(() => audio.tick(), null, 0.6);

    for (let i = 0; i < split; i++) showFrag(i, 0.8 + i * 0.7);

    if (path) {
      const len = path.getTotalLength();
      const pos = { p: 0 };
      const at = 0.8 + split * 0.7;
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      tl.to(path, { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" }, at)
        .to(pos, {
          p: 1,
          duration: 1.6,
          ease: "power1.inOut",
          onUpdate: () => {
            const pt = path.getPointAtLength(pos.p * len);
            marker.style.left = pt.x + "%";
            marker.style.top = pt.y + "%";
          },
        }, at)
        .fromTo(marker, { opacity: 0 }, { opacity: 1, duration: 0.2 }, at)
        .to(marker, { opacity: 0, duration: 0.2 }, at + 1.5)
        .from(q(".og-pt--1"), { opacity: 0, scale: m(2) + 1, duration: 0.4, ease: "back.out(2)" }, at + 1.5)
        .call(() => audio.tick(), null, at + 1.5);

      for (let i = split; i < frags.length; i++) showFrag(i, at + 1.7 + (i - split) * 0.7);
    }

    tl.to({}, { duration: 0.8 }).to(el.firstElementChild, { opacity: 0, x: m(-60), duration: 0.6, ease: "power2.in" });
  });

  return (
    <section className="cine-scene origin" ref={ref} data-nav="2" data-dur="12" aria-label="Origin">
      <div className="og-inner">
        <div className="og-map" aria-hidden="true">
          <span className="og-axis og-axis--lat">LAT {BOUNDS.latMax - BOUNDS.span}°–{BOUNDS.latMax}°N</span>
          <span className="og-axis og-axis--lon">LON {BOUNDS.lonMin}°–{BOUNDS.lonMin + BOUNDS.span}°E</span>
          <svg viewBox="0 0 100 100" className="og-svg">
            <path className="og-path" d={d} />
          </svg>
          <span className="og-marker" />
          {route.map((r, i) => (
            <div key={r.label} className={`og-pt og-pt--${i}`} style={{ left: pts[i].x + "%", top: pts[i].y + "%" }}>
              <span className="og-dot" />
              <div className="og-label">
                <b>{r.label}</b>
                <span>{fmt(r)}</span>
                <em>{r.note}</em>
              </div>
            </div>
          ))}
        </div>

        <div className="og-copy">
          <p className="cine-kicker">SC 03 // ORIGIN STORY</p>
          <h2 className="og-title"><Chars text={origin.title} /></h2>
          <ol className="og-frags">
            {origin.fragments.map((f, i) => (
              <li key={i} className="og-frag">
                <span>{String(i + 1).padStart(2, "0")}</span>
                {f}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
