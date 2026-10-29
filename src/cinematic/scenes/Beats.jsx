import { useRef } from "react";
import { pad, pinnedTimeline, useScene } from "../core";

// Where the portrait drifts for each beat — a slow camera pan between shots.
const SHOTS = [
  { x: "22vw", scale: 1.15 },
  { x: "-24vw", scale: 1.35 },
  { x: "18vw", scale: 1.6 },
  { x: "-6vw", scale: 1.25 },
];

export default function Beats({ beats, photo }) {
  const ref = useRef(null);

  useScene(ref, ({ scroller, q, m, el }) => {
    const num = el.querySelector(".beats-num");
    const tl = pinnedTimeline(scroller, el, 100 * beats.length, {
      onUpdate: (self) => {
        num.textContent = pad(Math.min(beats.length, Math.floor(self.progress * beats.length) + 1));
      },
    });
    const all = q(".beat");
    const bars = q(".beats-bars b");

    tl.fromTo(q(".beats-photo"), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0);

    all.forEach((beat, i) => {
      const at = i * 2;
      const sel = (s) => beat.querySelectorAll(s);
      const shot = SHOTS[i % SHOTS.length];

      tl.to(q(".beats-photo img"), { x: m(shot.x), scale: m(shot.scale - 1) + 1, duration: 2, ease: "power1.inOut" }, at)
        .fromTo(sel(".beat-idx"), { opacity: 0, scale: m(0.25) + 1 }, { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }, at)
        .fromTo(sel(".beat-kicker"), { opacity: 0, x: m(-30) }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, at + 0.1)
        .fromTo(sel(".beat-line > span"), { yPercent: m(110), opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "power4.out" }, at + 0.2)
        .fromTo(sel(".beat-sub"), { opacity: 0, y: m(12) }, { opacity: 1, y: 0, duration: 0.5 }, at + 0.5)
        .fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: 2 }, at);

      if (i < all.length - 1) {
        tl.to(sel(".beat-line > span"), { yPercent: m(-110), opacity: 0, duration: 0.5, ease: "power3.in" }, at + 1.5)
          .to(sel(".beat-kicker, .beat-sub, .beat-idx"), { opacity: 0, duration: 0.4 }, at + 1.5);
      }
    });

    tl.to({}, { duration: 0.4 }).to(el.firstElementChild, { opacity: 0, duration: 0.6 });
  });

  return (
    <section className="cine-scene beats" ref={ref} data-nav="1" data-dur={4.5 * beats.length} aria-label="Identity">
      <div className="beats-inner">
        <div className="beats-photo">
          <img src={photo} alt="" />
        </div>

        <div className="beats-meta">
          <span>
            BEAT <b className="beats-num">01</b> / {pad(beats.length)}
          </span>
          <div className="beats-bars">
            {beats.map((_, i) => (
              <i key={i}><b /></i>
            ))}
          </div>
        </div>

        {beats.map((b, i) => (
          <div className="beat" key={b.kicker}>
            <span className="beat-idx" aria-hidden="true">{pad(i + 1)}</span>
            <p className="beat-kicker">{b.kicker}</p>
            <h2 className="beat-line"><span>{b.line}</span></h2>
            <p className="beat-sub">{b.subline}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
