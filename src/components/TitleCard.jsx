import { useEffect, useState } from "react";

// Plays once on first load. Calls onDone() after sequence completes.
export default function TitleCard({ name, title, onDone }) {
  const [phase, setPhase] = useState("name"); // name → subtitle → exit

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("subtitle"), 900);   // name shown → subtitle fades in
    const t2 = setTimeout(() => setPhase("exit"),    2400);   // subtitle shown → hard cut
    const t3 = setTimeout(() => onDone(),            3100);   // unmount after the curtain lifts
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  return (
    <div className={`title-card ${phase === "exit" ? "title-card--exit" : ""}`}>
      <div className="tc-inner">
        <h1 className={`tc-name ${phase !== "name" ? "tc-name--visible" : ""}`}>
          <span>{name}</span>
        </h1>
        <p className={`tc-subtitle ${phase === "subtitle" || phase === "exit" ? "tc-subtitle--visible" : ""}`}>
          {title}
        </p>
      </div>
    </div>
  );
}
