import { useLayoutEffect, useRef } from "react";
import { gsap, scramble, useCine } from "./core";

/* Timed cold open over black: terminal boot lines → status flash → fade to the scene. */
export default function Boot({ lines, status, skipLabel, onDone }) {
  const ref = useRef(null);
  const tlRef = useRef(null);
  const { reduced, audio } = useCine();

  useLayoutEffect(() => {
    const el = ref.current;
    const q = gsap.utils.selector(el);
    const cancels = [];

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: onDone });
      tlRef.current = tl;

      if (reduced) {
        tl.to(q(".boot-status"), { opacity: 1, duration: 0.3 })
          .to(el, { opacity: 0, duration: 0.4 }, "+=0.7");
        return;
      }

      const step = 0.42;
      tl.fromTo(q(".boot-bar i"), { scaleX: 0 }, { scaleX: 1, duration: lines.length * step + 0.3, ease: "power1.inOut" }, 0);
      q(".boot-line").forEach((line, i) => {
        tl.call(() => {
          line.style.opacity = 1;
          cancels.push(scramble(line, lines[i], 0.4));
          audio.tick();
        }, null, 0.25 + i * step);
      });

      const t = 0.25 + lines.length * step + 0.25;
      tl.to(q(".boot-lines, .boot-bar"), { opacity: 0, duration: 0.25 }, t)
        .call(() => audio.hit(), null, t + 0.3)
        .fromTo(
          q(".boot-status"),
          { opacity: 0, scale: 1.3, letterSpacing: "0.6em" },
          { opacity: 1, scale: 1, letterSpacing: "0.14em", duration: 0.55, ease: "expo.out" },
          t + 0.3
        )
        .to(q(".boot-status"), { opacity: 0.15, duration: 0.05, repeat: 3, yoyo: true }, t + 1.05)
        .to(el, { opacity: 0, duration: 0.9, ease: "power2.inOut" }, t + 1.6);
    }, el);

    return () => {
      cancels.forEach((c) => c());
      ctx.revert();
    };
    // Plays once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skip = () => {
    tlRef.current?.kill();
    onDone();
  };

  return (
    <div className="boot" ref={ref}>
      <div className="boot-lines">
        {lines.map((l, i) => (
          <p key={i} className="boot-line">{l}</p>
        ))}
      </div>
      <div className="boot-bar"><i /></div>
      <p className="boot-status">{status}</p>
      <button className="boot-skip" onClick={skip} data-hover>
        {skipLabel} →
      </button>
    </div>
  );
}
