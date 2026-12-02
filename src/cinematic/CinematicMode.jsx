import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { CineContext, gsap, pad, resolveAsset, ScrollTrigger } from "./core";
import { createAudio } from "./audio";
import Boot from "./Boot";
import Particles from "./Particles";
import Identity from "./scenes/Identity";
import Beats from "./scenes/Beats";
import Interlude from "./scenes/Interlude";
import Origin from "./scenes/Origin";
import Stack from "./scenes/Stack";
import Core from "./scenes/Core";
import Cases from "./scenes/Cases";
import Career from "./scenes/Career";
import OffDuty from "./scenes/OffDuty";
import Finale from "./scenes/Finale";
import Credits from "./scenes/Credits";
import "@fontsource/bebas-neue";
import "./cinematic.css";

const SOUND_KEY = "cine-sound";

const readSoundPref = () => {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
};

const timecode = (t) => {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const f = Math.floor((t % 1) * 24);
  return `00:${pad(m)}:${pad(s)}:${pad(f)}`;
};

const spacerOf = (el) => (el.parentElement.classList.contains("pin-spacer") ? el.parentElement : el);

/* The film's cut list: every scene's scroll span plus its runtime (data-dur, in seconds).
   Playback moves the scroll position through each span at that span's own pace. */
function buildPlan(scroller) {
  const max = scroller.scrollHeight - scroller.clientHeight;
  const base = scroller.getBoundingClientRect().top - scroller.scrollTop;
  const scenes = [...scroller.querySelectorAll(".cine-scene")];
  const tops = scenes.map((el) => Math.min(spacerOf(el).getBoundingClientRect().top - base, max));
  let at = 0;
  return scenes.map((el, i) => {
    const seg = { top: tops[i], end: i < scenes.length - 1 ? tops[i + 1] : max, dur: Number(el.dataset.dur) || 6, at };
    at += seg.dur;
    return seg;
  });
}

// Film time (seconds) at a scroll position.
function timeAt(plan, y) {
  for (const seg of plan) {
    if (y < seg.end || seg === plan[plan.length - 1]) {
      const span = seg.end - seg.top;
      return seg.at + (span > 0 ? Math.min(1, Math.max(0, (y - seg.top) / span)) : 1) * seg.dur;
    }
  }
  return 0;
}

export default function CinematicMode({ data, onClose }) {
  const c = data.cinematic;
  const ui = c.ui;
  const photo = resolveAsset(data.meta.profilePic);

  const rootRef = useRef(null);
  const scrollerRef = useRef(null);
  const contentRef = useRef(null);
  const lightRef = useRef(null);
  const tcRef = useRef(null);
  const progRef = useRef(null);
  const cutRef = useRef(null);
  const cutTlRef = useRef(null);
  const planRef = useRef(null);
  const lenisRef = useRef(null);
  const exitingRef = useRef(false);

  const speed = c.playback?.speed || 1;
  const [booted, setBooted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [nav, setNav] = useState(0);
  const [sound, setSound] = useState(readSoundPref);

  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const audio = useMemo(() => createAudio(), []);
  useEffect(() => () => audio.destroy(), [audio]);

  const cine = useMemo(
    () => ({ scrollerRef, lenisRef, reduced, audio }),
    [reduced, audio]
  );

  /* ── Smooth scroll + global HUD triggers ──
     Runs after every scene has created its pins (child layout effects run first). */
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const lenis = new Lenis({
      wrapper: scroller,
      content: contentRef.current,
      lerp: reduced ? 1 : 0.085,
      smoothWheel: !reduced,
      autoRaf: false,
    });
    lenisRef.current = lenis;
    lenis.stop();
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        scroller,
        trigger: contentRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const plan = planRef.current;
          if (tcRef.current && plan) {
            const total = plan[plan.length - 1].at + plan[plan.length - 1].dur;
            const tt = Math.round(total / speed);
            tcRef.current.textContent = `${timecode(timeAt(plan, self.scroll()) / speed)} / ${pad(Math.floor(tt / 60))}:${pad(tt % 60)}`;
          }
          if (progRef.current) progRef.current.style.transform = `scaleX(${self.progress})`;
        },
      });

      scroller.querySelectorAll("[data-nav]").forEach((el) => {
        const idx = Number(el.dataset.nav);
        const spacer = el.parentElement.classList.contains("pin-spacer") ? el.parentElement : el;
        ScrollTrigger.create({
          scroller,
          trigger: spacer,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => self.isActive && setNav(idx),
        });
      });
    }, rootRef);

    // Pin lengths change on every refresh (resize, fonts), so the cut list is rebuilt with them.
    const onRefresh = () => {
      planRef.current = buildPlan(scroller);
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    onRefresh();

    // Layout settles once fonts and the portrait have loaded.
    let alive = true;
    const imgs = [...scroller.querySelectorAll("img")].map((img) =>
      img.complete ? null : new Promise((r) => img.addEventListener("load", r, { once: true }))
    );
    Promise.all([document.fonts?.ready, ...imgs]).then(() => alive && ScrollTrigger.refresh());

    return () => {
      alive = false;
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      ctx.revert();
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced, speed]);

  /* ── Once the cold open finishes: unlock scroll, hold a beat, roll film ── */
  useEffect(() => {
    if (!booted) return;
    lenisRef.current?.start();
    scrollerRef.current?.focus({ preventScroll: true });
    ScrollTrigger.refresh();
    if (c.playback?.autoplay === false) return;
    const roll = gsap.delayedCall(reduced ? 0.3 : 1.4, () => setPlaying(true));
    return () => roll.kill();
  }, [booted, c, reduced]);

  /* ── Playhead: advances the scroll position at the current scene's pace ── */
  useEffect(() => {
    if (!playing) return;
    const tick = (_time, dt) => {
      const plan = planRef.current;
      const lenis = lenisRef.current;
      if (!plan || !lenis) return;
      const y = lenis.animatedScroll;
      const seg = plan.find((s) => y < s.end - 0.5);
      if (!seg) {
        setPlaying(false);
        setEnded(true);
        return;
      }
      const pxPerSec = (seg.end - seg.top) / seg.dur;
      const next = Math.min(seg.end, y + (pxPerSec * speed * Math.min(dt, 100)) / 1000);
      lenis.scrollTo(next, { immediate: true, force: true });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [playing, speed]);

  /* ── Manual scrolling takes over from the playhead (like scrubbing a video) ── */
  useEffect(() => {
    const sc = scrollerRef.current;
    const pause = () => setPlaying(false);
    sc.addEventListener("wheel", pause, { passive: true });
    sc.addEventListener("touchstart", pause, { passive: true });
    return () => {
      sc.removeEventListener("wheel", pause);
      sc.removeEventListener("touchstart", pause);
    };
  }, []);

  useEffect(() => () => cutTlRef.current?.kill(), []);

  /* Jump cut: fade to black, move the playhead, fade back in once the scene has caught up. */
  const cutTo = useCallback((y, thenPlay) => {
    const lenis = lenisRef.current;
    if (!lenis || !cutRef.current) return;
    cutTlRef.current?.kill();
    cutTlRef.current = gsap
      .timeline()
      .to(cutRef.current, { opacity: 1, duration: reduced ? 0.01 : 0.25, ease: "power2.in" })
      .call(() => {
        lenis.scrollTo(y, { immediate: true, force: true });
        setEnded(false);
        if (thenPlay !== undefined) setPlaying(thenPlay);
      })
      .to(cutRef.current, { opacity: 0, duration: 0.5, ease: "power2.out" }, "+=0.55");
  }, [reduced]);

  const replay = useCallback(() => cutTo(0, true), [cutTo]);

  const togglePlay = useCallback(() => {
    if (ended) replay();
    else setPlaying((p) => !p);
  }, [ended, replay]);

  /* ── Sound ── */
  useEffect(() => {
    audio.setEnabled(sound);
    try {
      localStorage.setItem(SOUND_KEY, sound ? "on" : "off");
    } catch {
      // Storage can be blocked; the toggle still works for this visit.
    }
  }, [sound, audio]);

  const exit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    audio.setEnabled(false);
    gsap.to(rootRef.current, { opacity: 0, duration: 0.6, ease: "power2.inOut", onComplete: onClose });
  }, [audio, onClose]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") exit();
      else if (e.key === " " && !e.target.closest?.("button, a")) {
        e.preventDefault();
        togglePlay();
      } else if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)) {
        setPlaying(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exit, togglePlay]);

  /* ── Pointer: cursor light, magnetic buttons, custom cursor hover state ── */
  useEffect(() => {
    const root = rootRef.current;
    const light = lightRef.current;
    const cursor = document.querySelector(".cursor");
    let frame = 0;

    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        light.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      });
    };
    const onOver = (e) => {
      cursor?.classList.toggle("expand", !!e.target.closest("a, button, [data-hover], [data-magnetic]"));
    };

    const magnets = reduced ? [] : [...root.querySelectorAll("[data-magnetic]")];
    const handlers = magnets.map((el) => {
      const move = (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.3,
          y: (e.clientY - r.top - r.height / 2) * 0.4,
          duration: 0.4,
          ease: "power3.out",
        });
      };
      const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
      el.addEventListener("mousemove", move);
      el.addEventListener("mouseleave", leave);
      return () => {
        el.removeEventListener("mousemove", move);
        el.removeEventListener("mouseleave", leave);
      };
    });

    if (!reduced) window.addEventListener("mousemove", onMove);
    root.addEventListener("mouseover", onOver);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      root.removeEventListener("mouseover", onOver);
      handlers.forEach((off) => off());
      cursor?.classList.remove("expand");
    };
  }, [reduced]);

  const goTo = (i) => {
    const sc = scrollerRef.current;
    const el = sc?.querySelector(`[data-nav="${i}"]`);
    if (!el) return;
    cutTo(spacerOf(el).getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop);
  };

  const seek = (e) => {
    const sc = scrollerRef.current;
    const r = e.currentTarget.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    cutTo(f * (sc.scrollHeight - sc.clientHeight));
  };

  const interludes = c.interludes || [];
  const il = (n) => (interludes[n] ? <Interlude text={interludes[n]} index={n + 1} /> : null);

  return (
    <CineContext.Provider value={cine}>
      <div
        className={`cine${reduced ? " cine--reduced" : ""}`}
        ref={rootRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${data.meta.name} — cinematic mode`}
      >
        <Particles reduced={reduced} />
        <div className="cine-light" ref={lightRef} aria-hidden="true" />

        <div className="cine-scroller" ref={scrollerRef} tabIndex={-1}>
          <div className="cine-content" ref={contentRef}>
            <Identity c={c} photo={photo} />
            <Beats beats={c.characterBeats} photo={photo} />
            {il(0)}
            <Origin origin={c.origin} />
            {il(1)}
            <Stack stack={c.stack} />
            <Core core={c.capabilityCore} projects={data.projects} />
            <Cases files={c.projects} projects={data.projects} />
            {il(2)}
            <Career experience={c.experience} />
            <OffDuty offDuty={c.offDuty} />
            {il(3)}
            <Finale finale={c.finale} meta={data.meta} contacts={data.contact} />
            <Credits
              credits={c.endCredits}
              name={data.meta.name}
              exitLabel={ui.exitLabel}
              onReplay={replay}
              onExit={exit}
            />
          </div>
        </div>

        <div className="cine-grain" aria-hidden="true" />
        <div className="cine-vignette" aria-hidden="true" />

        <div className="cine-hud">
          <div className="hud-frame" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="hud-tl">
            <span className="hud-rec"><i /> REC</span>
            <span className="hud-tc" ref={tcRef}>00:00:00:00</span>
            <span className="hud-scene">SC {pad(nav + 1)} — {ui.navLabels[nav]}</span>
          </div>
          <div className="hud-tr">
            <button className="hud-btn hud-btn--play" onClick={togglePlay} disabled={!booted} data-magnetic>
              {ended ? `↺ ${ui.replayLabel}` : playing ? `❚❚ ${ui.pauseLabel}` : `▶ ${ui.playLabel}`}
            </button>
            <button
              className="hud-btn"
              onClick={() => setSound((s) => !s)}
              aria-pressed={sound}
              data-magnetic
            >
              SOUND {sound ? "ON" : "OFF"}
            </button>
            <button className="hud-btn hud-btn--exit" onClick={exit} data-magnetic>
              {ui.exitLabel} ✕
            </button>
          </div>
          <nav className="hud-nav" aria-label="Scenes">
            {ui.navLabels.map((label, i) => (
              <button
                key={label}
                className={i === nav ? "is-active" : ""}
                onClick={() => goTo(i)}
                aria-current={i === nav ? "step" : undefined}
              >
                <span>{pad(i + 1)}</span><em>{label}</em>
              </button>
            ))}
          </nav>
          <button className="hud-progress" onClick={seek} aria-label="Seek">
            <i ref={progRef} />
          </button>
          {booted && !playing && !ended && <div className="hud-hint">{ui.pausedHint}</div>}
          {reduced && <p className="hud-reduced">{ui.reducedMotionNote}</p>}
        </div>

        <div className="cine-letterbox cine-letterbox--top" aria-hidden="true" />
        <div className="cine-letterbox cine-letterbox--bottom" aria-hidden="true" />
        <div className="cine-flash" aria-hidden="true" />
        <div className="cine-cut" ref={cutRef} aria-hidden="true" />

        {!booted && (
          <Boot
            lines={c.opening.bootSequence}
            status={c.opening.statusWord}
            skipLabel={ui.skipIntroLabel}
            onDone={() => setBooted(true)}
          />
        )}
      </div>
    </CineContext.Provider>
  );
}
