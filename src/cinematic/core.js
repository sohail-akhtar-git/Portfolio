import { createContext, useContext, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const CineContext = createContext(null);
export const useCine = () => useContext(CineContext);

/* ── Asset paths ──
   data.json stores paths like "./src/assets/profile.png". Those only resolve in dev,
   so map them to Vite's hashed build URLs. Remote / public paths pass through untouched. */
const ASSETS = import.meta.glob("/src/assets/**/*.{png,jpg,jpeg,webp,avif,gif,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function resolveAsset(src) {
  if (!src) return null;
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return ASSETS["/" + src.replace(/^\.?\//, "")] || src;
}

export const pad = (n) => String(n).padStart(2, "0");

/* ── Scene hook ──
   Builds a scene's GSAP timelines inside a context scoped to the scene root,
   and reverts every tween + ScrollTrigger on unmount.
   Ancestor/sibling refs aren't attached yet when a child's layout effect runs
   (React attaches refs child-first), so shared nodes are looked up in the DOM. */
export function useScene(ref, build) {
  const cine = useCine();
  useLayoutEffect(() => {
    const el = ref.current;
    const root = el.closest(".cine");
    const ctx = gsap.context(() => {
      build({
        ...cine,
        el,
        root,
        scroller: el.closest(".cine-scroller"),
        hud: root.querySelector(".cine-hud"),
        flash: root.querySelector(".cine-flash"),
        q: gsap.utils.selector(el),
        m: (v) => (cine.reduced ? 0 : v),
      });
    }, el);
    return () => ctx.revert();
    // Scenes are built once per mount; data is static for the lifetime of the overlay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/* Pinned, scroll-scrubbed timeline. `length` is extra scroll distance in % of viewport height. */
export function pinnedTimeline(scroller, trigger, length, extra = {}) {
  return gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      scroller,
      trigger,
      start: "top top",
      end: () => "+=" + (window.innerHeight * length) / 100,
      pin: true,
      pinType: "fixed",
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      ...extra,
    },
  });
}

/* ── Text scramble (decrypt effect) ── */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>_[]";

export function scramble(el, text, duration = 0.6) {
  let frame;
  let start;
  const tick = (now) => {
    if (start === undefined) start = now;
    const p = Math.min((now - start) / (duration * 1000), 1);
    const reveal = Math.floor(p * text.length);
    let out = text.slice(0, reveal);
    for (let i = reveal; i < text.length; i++) {
      out += text[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (p < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    el.textContent = text;
  };
}

