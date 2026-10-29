import { useEffect, useRef } from "react";

/* Slow-drifting dust caught in the light. Low count, capped DPR, paused when the tab is hidden. */
export default function Particles({ reduced }) {
  const ref = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const canvas = ref.current;
    const g = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let raf = 0;
    let mx = 0;
    let my = 0;
    const count = window.innerWidth < 760 ? 32 : 70;
    const parts = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (p, anywhere) => {
      p.x = Math.random() * w;
      p.y = anywhere ? Math.random() * h : h + 10;
      p.r = Math.random() * 1.4 + 0.3;
      p.vy = Math.random() * 0.25 + 0.05;
      p.vx = (Math.random() - 0.5) * 0.12;
      p.a = Math.random() * 0.5 + 0.1;
      p.t = Math.random() * Math.PI * 2;
      return p;
    };

    resize();
    for (let i = 0; i < count; i++) parts.push(spawn({}, true));

    const loop = () => {
      g.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.vy;
        p.x += p.vx;
        p.t += 0.02;
        if (p.y < -10 || p.x < -10 || p.x > w + 10) spawn(p, false);
        const depth = p.r * 7;
        const alpha = p.a * (0.6 + 0.4 * Math.sin(p.t));
        g.beginPath();
        g.arc(p.x + mx * depth, p.y + my * depth, p.r, 0, Math.PI * 2);
        g.fillStyle = `rgba(242,240,235,${alpha})`;
        g.fill();
      }
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      mx = e.clientX / w - 0.5;
      my = e.clientY / h - 0.5;
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced]);

  return <canvas className="cine-particles" ref={ref} aria-hidden="true" />;
}
