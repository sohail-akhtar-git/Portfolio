import { useRef } from "react";
import { pad, pinnedTimeline, useScene } from "../core";

/* Tempo change: after the long slow pans, a run of hard cuts. */
export default function OffDuty({ offDuty }) {
  const ref = useRef(null);
  const lines = offDuty.lines;

  useScene(ref, ({ scroller, q, m, el }) => {
    const tl = pinnedTimeline(scroller, el, 40 * lines.length + 40);
    const cuts = q(".od-line");
    const num = el.querySelector(".od-num");

    tl.from(q(".od-head"), { opacity: 0, duration: 0.3 }, 0);
    cuts.forEach((line, i) => {
      tl.fromTo(line, { autoAlpha: 0, scale: m(0.14) + 1 }, {
        autoAlpha: 1,
        scale: 1,
        duration: 0.35,
        ease: "expo.out",
        onStart: () => { num.textContent = pad(i + 1); },
        onReverseComplete: () => { num.textContent = pad(Math.max(1, i)); },
      }, 0.2 + i)
        .fromTo(q(".od-flash"), { opacity: 0.0 }, { opacity: 0.12, duration: 0.04, yoyo: true, repeat: 1 }, 0.2 + i);
      if (i < cuts.length - 1) tl.set(line, { autoAlpha: 0 }, 0.2 + i + 0.98);
    });
    tl.to({}, { duration: 0.6 }).to(el.firstElementChild, { opacity: 0, duration: 0.4 });
  });

  return (
    <section className="cine-scene offduty" ref={ref} data-nav="5" data-dur={1 + 1.4 * lines.length} aria-label="Off duty">
      <div className="od-inner">
        <div className="od-head">
          <p className="cine-kicker">SC 08 // {offDuty.title}</p>
          <span className="od-count"><b className="od-num">01</b> / {pad(lines.length)}</span>
        </div>
        <div className="od-flash" aria-hidden="true" />
        {lines.map((l, i) => (
          <p key={i} className="od-line">{l}</p>
        ))}
      </div>
    </section>
  );
}
