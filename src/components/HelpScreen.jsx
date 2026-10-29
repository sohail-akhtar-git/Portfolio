const SHORTCUTS = [
  { key: "↑ / ↓",     desc: "navigate sections" },
  { key: "← / →",     desc: "navigate sections" },
  { key: "H",          desc: "jump to contact" },
  { key: "P",          desc: "jump to projects" },
  { key: "W",          desc: "jump to experience" },
  { key: "↑↑↓↓←→←→BA", desc: "konami code 🎮" },
  { key: "?",          desc: "open this screen" },
];

const FEATURES = [
  { icon: "🔒", label: "Top Secret",     desc: "click the locked button — top right" },
  { icon: "⚠️", label: "Do Not Turn On", desc: "the toggle next to it. seriously." },
  { icon: "//", label: "Dev Advice",     desc: "on the intro screen, below resume" },
  { icon: "🛠", label: "Console Roast",  desc: "open devtools → console" },
  { icon: "🖱", label: "Rage Click",     desc: "click anything 5x fast" },
  { icon: "☕", label: "Coffee Counter", desc: "intro screen. respect the grind." },
];

export default function HelpScreen({ onClose }) {
  return (
    <div className="help-overlay" onClick={onClose}>
      <div className="help-box" onClick={e => e.stopPropagation()}>
        <button className="paywall-close" onClick={onClose}>✕</button>

        <div className="help-header">
          <span className="help-eyebrow">// how this works</span>
          <h2 className="help-title">Navigation &<br />Hidden Features</h2>
        </div>

        <div className="help-grid">
          {/* Keyboard shortcuts */}
          <div className="help-col">
            <p className="help-col-label">keyboard shortcuts</p>
            <div className="help-shortcuts">
              {SHORTCUTS.map((s, i) => (
                <div key={i} className="shortcut-row">
                  <kbd className="shortcut-key">{s.key}</kbd>
                  <span className="shortcut-desc">{s.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Easter eggs */}
          <div className="help-col">
            <p className="help-col-label">easter eggs</p>
            <div className="help-features">
              {FEATURES.map((f, i) => (
                <div key={i} className="feature-row">
                  <span className="feature-icon">{f.icon}</span>
                  <div>
                    <div className="feature-label">{f.label}</div>
                    <div className="feature-desc">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="help-footer">press <kbd className="shortcut-key" style={{fontSize:"9px",padding:"2px 6px"}}>esc</kbd> or click outside to close</p>
      </div>
    </div>
  );
}