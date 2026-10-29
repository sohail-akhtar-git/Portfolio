import { useRef } from "react";
import { gsap, pad, ScrollTrigger, useScene } from "../core";

export default function Stack({ stack }) {
  const ref = useRef(null);
  const ghost = stack.layers.flatMap((l) => l.items).join("  ·  ");

  useScene(ref, ({ scroller, q, m, el, audio }) => {
    const track = el.querySelector(".stack-track");
    const dist = () => Math.max(0, track.scrollWidth - el.clientWidth);
    const range = () => "+=" + dist() * 1.15;

    // The camera pan. Every other trigger in this scene rides on it via containerAnimation.
    const pan = gsap.to(track, {
      x: () => -dist(),
      ease: "none",
      scrollTrigger: {
        scroller,
        trigger: el,
        start: "top top",
        end: range,
        pin: true,
        pinType: "fixed",
        scrub: 0.8,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => audio.whoosh(),
      },
    });

    const follow = { scroller, trigger: el, start: "top top", end: range, scrub: 0.8, invalidateOnRefresh: true };
    gsap.to(q(".stack-ghost"), { x: () => m(-dist() * 0.35), ease: "none", scrollTrigger: follow });
    gsap.fromTo(q(".stack-line-fill"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: follow });
    gsap.from(q(".stack-head > *"), {
      opacity: 0,
      y: m(24),
      stagger: 0.1,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { scroller, trigger: el, start: "top 70%", toggleActions: "play none none reverse" },
    });

    q(".module").forEach((mod) => {
      ScrollTrigger.create({
        scroller,
        trigger: mod,
        containerAnimation: pan,
        start: "left 62%",
        end: "right 38%",
        toggleClass: "is-active",
      });
      gsap.from(mod.querySelectorAll("li, .module-note"), {
        opacity: 0.1,
        y: m(14),
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { scroller, trigger: mod, containerAnimation: pan, start: "left 85%", end: "left 45%", scrub: true },
      });
    });
  });

  return (
    <section className="cine-scene stack" ref={ref} data-nav="3" data-dur={2 + 1.7 * stack.layers.length} aria-label="Stack">
      <header className="stack-head">
        <p className="cine-kicker">SC 04 // TECHNICAL CAPABILITY</p>
        <h2>{stack.sceneTitle}</h2>
        <p>{stack.sceneSubtitle}</p>
      </header>

      <div className="stack-ghost" aria-hidden="true">{ghost}</div>

      <div className="stack-track">
        <div className="stack-line" aria-hidden="true"><i className="stack-line-fill" /></div>
        {stack.layers.map((l, i) => (
          <article key={l.id} className={`module${l.id === "exploring" ? " module--exploring" : ""}`}>
            <span className="module-node" aria-hidden="true" />
            <span className="module-idx">L{pad(i + 1)} {i < stack.layers.length - 1 ? "→" : "◌"}</span>
            <h3>{l.label}</h3>
            <p className="module-cap">{l.caption}</p>
            <ul>
              {l.items.map((it) => <li key={it}>{it}</li>)}
            </ul>
            {l.id === "exploring" && stack.exploringLine && <p className="module-note">// {stack.exploringLine}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
