import { useRef } from "react";
import { pinnedTimeline, useScene } from "../core";

/* A beat of stillness between scenes: one deadpan line, lit word by word. */
export default function Interlude({ text, index }) {
  const ref = useRef(null);

  useScene(ref, ({ scroller, q, m, el, reduced }) => {
    pinnedTimeline(scroller, el, 110)
      .fromTo(q(".il-tag"), { opacity: 0 }, { opacity: 1, duration: 0.3 })
      .fromTo(q(".il-text .w"), { opacity: 0.08, filter: reduced ? "none" : "blur(6px)" }, { opacity: 1, filter: "blur(0px)", stagger: 0.12, duration: 0.4 }, 0.1)
      .to({}, { duration: 0.6 })
      .to(q(".il-inner"), { opacity: 0, scale: m(-0.04) + 1, duration: 0.5, ease: "power2.in" });
  });

  return (
    <section className="cine-scene interlude" ref={ref} data-dur={2.5 + 0.25 * text.split(" ").length} aria-label="Interlude">
      <div className="il-inner">
        <p className="il-tag">— INTERLUDE {String(index).padStart(2, "0")} —</p>
        <blockquote className="il-text">
          {text.split(" ").map((w, i) => (
            <span key={i} className="w">{w} </span>
          ))}
        </blockquote>
      </div>
    </section>
  );
}
