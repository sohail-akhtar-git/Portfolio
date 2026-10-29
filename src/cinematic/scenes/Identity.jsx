import { useRef } from "react";
import Chars from "../Chars";
import { pinnedTimeline, useScene } from "../core";

export default function Identity({ c, photo }) {
  const ref = useRef(null);
  const { opening, identity } = c;
  const [first, ...rest] = identity.nameLockup.split(" ");

  useScene(ref, ({ scroller, q, m, reduced, audio }) => {
    const tl = pinnedTimeline(scroller, ref.current, 300);

    tl.to(q(".id-cold"), {
      opacity: 0,
      letterSpacing: reduced ? "0.02em" : "0.4em",
      filter: reduced ? "none" : "blur(10px)",
      duration: 1,
      ease: "power2.in",
    })
      .call(() => audio.whoosh(), null, 0.7)
      // A narrow light sweeps across the frame and leaves the face lit behind it.
      .fromTo(q(".id-photo"), { "--sweep": "-40%" }, { "--sweep": "140%", duration: 2.2, ease: "power2.inOut" }, 0.7)
      .fromTo(q(".id-light"), { xPercent: -60 }, { xPercent: 260, duration: 2.2, ease: "power2.inOut" }, 0.7)
      .fromTo(q(".id-photo img"), { scale: reduced ? 1.05 : 1.4 }, { scale: 1.05, duration: 3.4, ease: "power1.out" }, 0.7)
      .fromTo(q(".id-reticle"), { opacity: 0, scale: m(1.5) + 1 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power3.out" }, 2.1)
      .from(q(".id-eyebrow"), { opacity: 0, y: m(20), duration: 0.5 }, 2.3)
      .from(q(".id-name .ch"), { yPercent: m(110), opacity: 0, stagger: 0.05, duration: 0.8, ease: "power4.out" }, 2.4)
      .from(q(".id-rule"), { scaleX: 0, duration: 0.6, ease: "power3.out" }, 3.1)
      .from(q(".id-role"), { opacity: 0, x: m(-24), duration: 0.5 }, 3.2)
      .from(q(".id-desc"), { opacity: 0, y: m(14), duration: 0.6 }, 3.4)
      .from(q(".id-dossier li"), { opacity: 0, x: m(18), stagger: 0.1, duration: 0.4 }, 3.4)
      .to({}, { duration: 1.2 })
      .to(q(".id-inner"), { scale: m(0.08) + 1, opacity: 0, duration: 1, ease: "power2.in" });
  });

  return (
    <section className="cine-scene identity" ref={ref} data-nav="0" data-dur="11" aria-label="Opening">
      <div className="id-inner">
        <p className="id-cold">{opening.coldOpenLine}</p>

        <div className="id-photo">
          <img src={photo} alt={identity.nameLockup} />
          <div className="id-light" />
          <div className="id-reticle">
            <span className="id-reticle-tag">SUBJECT // MATCH CONFIRMED</span>
          </div>
          <ul className="id-dossier">
            {identity.dossier.map((d) => (
              <li key={d.label}>
                <span>{d.label}</span>
                <b>{d.value}</b>
              </li>
            ))}
          </ul>
        </div>

        <div className="id-text">
          <p className="id-eyebrow">{identity.eyebrow}</p>
          <h1 className="id-name">
            <Chars text={first} className="id-name-line" />
            {rest.length > 0 && <Chars text={rest.join(" ")} className="id-name-line id-name-line--outline" />}
          </h1>
          <div className="id-roleRow">
            <span className="id-rule" />
            <p className="id-role">{identity.roleLine}</p>
          </div>
          <p className="id-desc">{identity.descriptor}</p>
        </div>
      </div>
    </section>
  );
}
