import { useRef } from "react";
import { gsap, ScrollTrigger, useScene } from "../core";

export default function Career({ experience }) {
  const ref = useRef(null);
  const chapters = experience.chapters;

  useScene(ref, ({ scroller, q, m, el, audio }) => {
    const track = el.querySelector(".cr-track");
    const dist = () => Math.max(0, track.scrollWidth - el.clientWidth);
    const range = () => "+=" + dist() * 1.2;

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

    gsap.fromTo(q(".cr-rail-fill"), { scaleX: 0 }, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { scroller, trigger: el, start: "top top", end: range, scrub: 0.8, invalidateOnRefresh: true },
    });

    const dots = q(".cr-stop");
    q(".cr-chapter").forEach((ch, i) => {
      ScrollTrigger.create({
        scroller,
        trigger: ch,
        containerAnimation: pan,
        start: "left 55%",
        end: "right 45%",
        onToggle: (self) => {
          ch.classList.toggle("is-active", self.isActive);
          dots[i]?.classList.toggle("is-active", self.isActive || self.progress === 1);
        },
      });
      gsap.from(ch.querySelectorAll(".cr-anim"), {
        opacity: 0,
        y: m(24),
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { scroller, trigger: ch, containerAnimation: pan, start: "left 85%", end: "left 40%", scrub: true },
      });
      gsap.fromTo(ch.querySelector(".cr-year"), { x: m(120) }, {
        x: m(-120),
        ease: "none",
        scrollTrigger: { scroller, trigger: ch, containerAnimation: pan, start: "left right", end: "right left", scrub: true },
      });
    });
  });

  return (
    <section className="cine-scene career" ref={ref} data-nav="5" data-dur={2 + 3.2 * chapters.length} aria-label="Career">
      <header className="cr-head">
        <p className="cine-kicker">SC 07 // THE PROGRESSION</p>
        <h2>{experience.sceneTitle}</h2>
      </header>

      <div className="cr-track">
        {chapters.map((c) => {
          const year = (c.period.match(/\d{4}/) || [""])[0];
          const live = /present/i.test(c.period);
          return (
            <article key={c.company + c.role} className="cr-chapter">
              <span className="cr-year" aria-hidden="true">{year}</span>
              <p className="cr-chapter-title cr-anim">
                {c.chapterTitle}
                {live && <span className="cr-live">● ACTIVE</span>}
              </p>
              <h3 className="cr-role cr-anim">{c.role}</h3>
              <p className="cr-company cr-anim">{c.company} <span>/ {c.period}</span></p>
              <p className="cr-logline cr-anim">{c.logline}</p>
              {c.wryAside && <p className="cr-aside cr-anim">// {c.wryAside}</p>}
            </article>
          );
        })}
      </div>

      <div className="cr-rail" aria-hidden="true">
        <i className="cr-rail-fill" />
        {chapters.map((c, i) => (
          <span key={i} className="cr-stop" style={{ left: `${(i / Math.max(1, chapters.length - 1)) * 100}%` }}>
            <em>{(c.period.match(/\d{4}/) || [""])[0]}</em>
          </span>
        ))}
      </div>
    </section>
  );
}
