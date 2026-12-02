import { useEffect, useState } from "react";

// Shown while the cinematic chunk downloads. Kept tiny: it ships with the main bundle.
const style = {
  position: "fixed",
  inset: 0,
  zIndex: 8000,
  background: "#000",
  display: "grid",
  placeItems: "center",
  fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', monospace",
  fontSize: 11,
  letterSpacing: "0.3em",
  color: "rgba(242,240,235,0.6)",
};

export default function CinematicLoader({ lines = [] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (lines.length < 2) return;
    const t = setInterval(() => setI((n) => Math.min(n + 1, lines.length - 1)), 380);
    return () => clearInterval(t);
  }, [lines.length]);

  return (
    <div style={style} role="status" aria-live="polite">
      <span>
        <span style={{ color: "#c0392b" }}>● </span>
        {lines[i] || "LOADING…"}
      </span>
    </div>
  );
}
