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
    };
    const leave = () => cursor.classList.remove("visible");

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
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseover", over);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
    };
  }, []);

  return <div className="cursor" ref={cursorRef} aria-hidden />;
}
