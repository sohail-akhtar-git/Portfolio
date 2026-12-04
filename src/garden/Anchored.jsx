import { useLayoutEffect, useRef } from "react";

// Pins a card next to the selected item of the side nav, with a pointer at the item.
// Kept inside the screen: near the bottom the card moves up and the pointer slides
// along its edge. Positions are written to the DOM directly (no re-render per resize).
// On narrow screens the nav is horizontal and the CSS places the card instead.
const TOP = 80;
const BOTTOM = 104; // clear of the mini player

export default function Anchored({ navRef, anchorKey, className = "", children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const nav = navRef.current;
    if (!el || !nav) return;
    const wide = window.matchMedia("(min-width: 861px)");

    const place = () => {
      if (!wide.matches) {
        el.style.removeProperty("top");
        el.style.removeProperty("left");
        el.style.removeProperty("--pointer");
        return;
      }
      const item = nav.querySelector("a.on") ?? nav.querySelector("a");
      if (!item) return;
      const ir = item.getBoundingClientRect();
      const nr = nav.getBoundingClientRect();
      const top = Math.max(TOP, Math.min(ir.top - 12, window.innerHeight - BOTTOM - el.offsetHeight));
      el.style.top = `${top}px`;
      el.style.left = `${nr.right + 18}px`;
      el.style.setProperty("--pointer", `${ir.top + ir.height / 2 - top}px`);
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    window.addEventListener("resize", place);
    wide.addEventListener("change", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
      wide.removeEventListener("change", place);
    };
  }, [navRef, anchorKey]);

  return <div ref={ref} className={`anchored ${className}`}>{children}</div>;
}
