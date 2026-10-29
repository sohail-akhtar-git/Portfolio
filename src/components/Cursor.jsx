import { useEffect, useRef } from "react";

export default function Cursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const move = (e) => {
      cursor.style.left = e.clientX + "px";
      cursor.style.top  = e.clientY + "px";
    };

    const expand = () => cursor.classList.add("expand");
    const shrink = () => cursor.classList.remove("expand");

    window.addEventListener("mousemove", move);

    const targets = document.querySelectorAll("a, button, [data-hover]");
    targets.forEach((t) => {
      t.addEventListener("mouseenter", expand);
      t.addEventListener("mouseleave", shrink);
    });

    return () => {
      window.removeEventListener("mousemove", move);
      targets.forEach((t) => {
        t.removeEventListener("mouseenter", expand);
        t.removeEventListener("mouseleave", shrink);
      });
    };
  }, []);

  return <div className="cursor" ref={cursorRef} />;
}
