import { useEffect, useRef } from "react";

const HOVER_TARGETS = "a, button, [data-hover], label";

export default function Cursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !window.matchMedia("(pointer: fine)").matches) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let raf = 0;
    let magnet = null;

    // [data-magnetic] elements lean toward the pointer; their label leans a little further.
    const release = () => {
      if (!magnet) return;
      magnet.style.transform = "";
      if (magnet.firstElementChild) magnet.firstElementChild.style.transform = "";
      magnet.classList.remove("magnet-active");
      magnet = null;
    };
    const pull = (e) => {
      const el = reduced ? null : e.target.closest?.("[data-magnetic]");
      if (el !== magnet) release();
      if (!el) return;
      magnet = el;
      el.classList.add("magnet-active");
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px)`;
      if (el.firstElementChild) el.firstElementChild.style.transform = `translate(${dx * 0.12}px, ${dy * 0.12}px)`;
    };

    // Eased follow; snaps instantly when reduced motion is requested.
    const tick = () => {
      const k = reduced ? 1 : 0.22;
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      cursor.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    const move = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      cursor.classList.add("visible");
      pull(e);
    };
    const leave = () => { cursor.classList.remove("visible"); release(); };

    // Delegated, so elements mounted after this effect (sections, modals) also expand it.
    const over = (e) => cursor.classList.toggle("expand", !!e.target.closest?.(HOVER_TARGETS));
    const down = () => cursor.classList.add("press");
    const up = () => cursor.classList.remove("press");

    window.addEventListener("mousemove", move);
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseover", over);
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      release();
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseover", over);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
    };
  }, []);

  return <div className="cursor" ref={cursorRef} aria-hidden />;
}
