import { useRef } from "react";
import Chars from "../Chars";
import { pinnedTimeline, useScene } from "../core";

export default function Finale({ finale, meta, contacts }) {
  const ref = useRef(null);
  const order = finale.contactOrder || [];
  const sorted = [...contacts].sort((a, b) => {
    const ia = order.indexOf(a.label);
    const ib = order.indexOf(b.label);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const email = sorted.find((c) => c.url.startsWith("mailto:"));
  const rest = sorted.filter((c) => c !== email);
  const [first, ...last] = meta.name.split(" ");

  useScene(ref, ({ scroller, q, m, el, audio, reduced, hud }) => {
    pinnedTimeline(scroller, el, 220, { onEnter: () => audio.hit() })
      // The interface dissolves; only the name remains.
      .to(hud.querySelectorAll(":scope > :not(.hud-tr):not(.hud-hint)"), { opacity: 0, duration: 0.6 }, 0)
      .from(q(".fn-name .ch"), { opacity: 0, yPercent: m(100), filter: "blur(8px)", stagger: 0.05, duration: 0.9, ease: "power3.out" }, 0.2)
      .from(q(".fn-role"), { opacity: 0, letterSpacing: reduced ? "0.4em" : "1em", duration: 0.8 }, 0.8)
      .from(q(".fn-close .w"), { opacity: 0, y: m(30), stagger: 0.08, duration: 0.5, ease: "power3.out" }, 1.3)
      .from(q(".fn-sub"), { opacity: 0, duration: 0.4 }, 1.9)
      .from(q(".fn-cta"), { opacity: 0, y: m(20), duration: 0.5 }, 2.1)
      .from(q(".fn-links li"), { opacity: 0, x: m(-20), stagger: 0.08, duration: 0.4 }, 2.2)
      .to({}, { duration: 1 });
  });

  return (
    <section className="cine-scene finale" ref={ref} data-nav="6" data-dur="10" aria-label="Contact">
      <div className="fn-inner">
        <h2 className="fn-name">
          <Chars text={first} />
          {last.length > 0 && <Chars text={last.join(" ")} className="fn-name-accent" />}
        </h2>
        <p className="fn-role">{meta.title}</p>

        <p className="fn-close">
          {finale.closingLine.split(" ").map((w, i) => (
            <span key={i} className="w">{w} </span>
          ))}
        </p>
        {finale.subline && (
          <p className="fn-sub">
            {meta.available && <span className="fn-dot" />}
            {finale.subline}
          </p>
        )}

        <div className="fn-actions">
          {email && (
            <a className="fn-cta" href={email.url} data-magnetic>
              {finale.ctaPrimary || email.label} <span>↗</span>
            </a>
          )}
          <ul className="fn-links">
            {rest.map((c) => (
              <li key={c.label}>
                <a href={c.url} target="_blank" rel="noreferrer" data-magnetic>
                  <span>{c.label}</span>
                  <b>{c.handle}</b>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
