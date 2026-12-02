const CHAPTERS = [
  { id: 0, label: "Intro" },
  { id: 1, label: "About" },
  { id: 2, label: "Work" },
  { id: 3, label: "Skills" },
  { id: 4, label: "Career" },
  { id: 5, label: "More" },
  { id: 6, label: "Contact" },
];

export default function ChapterRail({ current, total, onNavigate, onSecretClick, chaosMode, onChaosChange }) {
  return (
    <nav className="chapter-rail" aria-label="Chapters">
      {CHAPTERS.map(({ id, label }) => (
        <button
          key={id}
          className={`chapter-item${current === id ? " active" : ""}`}
          onClick={() => onNavigate(id)}
          aria-label={`Go to ${label}`}
          aria-current={current === id ? "true" : undefined}
        >
          <span className="chapter-num">{String(id + 1).padStart(2, "0")}</span>
          <span className="chapter-label">{label}</span>
        </button>
      ))}

      {/* Progress counter */}
      <div className="chapter-progress">
        <span className="progress-current">{String(current + 1).padStart(2, "0")}</span>
        <span className="progress-sep">/</span>
        <span className="progress-total">{String(total).padStart(2, "0")}</span>
      </div>
    </nav>
  );
}
