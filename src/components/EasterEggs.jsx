import { useEffect, useRef, useState, useCallback } from "react";

const DEV_ADVICE = [
  "if it works, don't touch it.",
  "// TODO: fix this later (2019)",
  'git commit -m "final final FINAL v3"',
  "it works on my machine. ship it.",
  "have you tried turning it off and on again?",
  "that's not a bug. that's an undocumented feature.",
  "// i have no idea why this works",
  "just wrap it in a try-catch and call it handled.",
  "stack overflow is just pair programming with strangers.",
  "the best code is the code you delete.",
];

const REFUSES_TO_BUILD = [
  "another todo app.",
  "anything with Comic Sans.",
  "a crypto thing. any crypto thing.",
  "your cousin's wedding website. for free.",
  "an app that's 'just like uber but for X'.",
];

const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];

/* ── Console Roast ── */
function useConsoleRoast(githubUrl) {
  useEffect(() => {
    const s1 = "color:#c0392b;font-size:22px;font-weight:bold;font-family:monospace;";
    const s2 = "color:#f2f0eb;font-size:13px;font-family:monospace;line-height:2;";
    const s3 = "color:#6b6b6b;font-size:11px;font-family:monospace;";
    console.clear();
    console.log("%c🛠️  Caught you.", s1);
    console.log("%cLooking for bugs or trying to steal the CSS?\nRespect. Seriously.\n\nBut instead of copy-pasting,\njust hire me. I build the real thing.", s2);
    console.log(`%c→ ${githubUrl}`, s3);
  }, [githubUrl]);
}

/* ── Rage Click ── */
function useRageClick(onRage) {
  const count = useRef(0);
  const timer = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      const tag = e.target.tagName.toLowerCase();
      if (["a","button","input","label"].includes(tag)) return;
      count.current += 1;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => { count.current = 0; }, 1200);
      if (count.current >= 5) { count.current = 0; onRage(); }
    };
    window.addEventListener("click", handler);
    return () => window.removeEventListener("click", handler);
  }, [onRage]);
}

/* ── Tab Title Change ── */
function useTabTitle() {
  useEffect(() => {
    const original = document.title;
    const handler = () => {
      document.title = document.hidden ? "hey. come back. 👀" : original;
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, []);
}


/* ── Idle Roast (30s) ── */
function useIdleRoast(onIdle) {
  useEffect(() => {
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(onIdle, 30000);
    };
    const events = ["mousemove","keydown","click","scroll","touchstart"];
    events.forEach(e => window.addEventListener(e, reset));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach(e => window.removeEventListener(e, reset));
    };
  }, [onIdle]);
}

/* ── Exit Intent ── */
function useExitIntent(onExit) {
  const fired = useRef(false);
  useEffect(() => {
    const handler = (e) => {
      if (fired.current) return;
      if (e.clientY < 20) {
        fired.current = true;
        onExit();
        setTimeout(() => { fired.current = false; }, 60000);
      }
    };
    document.addEventListener("mousemove", handler);
    return () => document.removeEventListener("mousemove", handler);
  }, [onExit]);
}

/* ── Konami Code ── */
function useKonami(onSuccess) {
  const seq = useRef([]);
  useEffect(() => {
    const handler = (e) => {
      seq.current.push(e.key);
      if (seq.current.length > KONAMI.length) seq.current.shift();
      if (JSON.stringify(seq.current) === JSON.stringify(KONAMI)) {
        seq.current = [];
        onSuccess();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onSuccess]);
}

/* ── Nav Hint (first load only) ── */
function NavHint() {
  const [visible, setVisible] = useState(false);
  const [fading,  setFading]  = useState(false);

  const dismiss = useCallback(() => {
    setFading(true);
    setTimeout(() => {
      setVisible(false);
      localStorage.setItem("nav-hint-seen", "1");
    }, 400);
  }, []);

  useEffect(() => {
    const seen = localStorage.getItem("nav-hint-seen");
    if (seen) return;
    const t1 = setTimeout(() => setVisible(true), 800);
    const t2 = setTimeout(dismiss, 6000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [dismiss]);

  // any key or click dismisses it
  useEffect(() => {
    if (!visible) return;
    const handler = () => dismiss();
    window.addEventListener("keydown", handler, { once: true });
    return () => window.removeEventListener("keydown", handler);
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div className={`nav-hint-overlay${fading ? " nav-hint-overlay--out" : ""}`} onClick={dismiss}>
      <div className="nav-hint-card">
        <p className="nav-hint-eyebrow">// first time here</p>
        <p className="nav-hint-main">use <kbd>↑ ↓</kbd> arrow keys<br />or the side rail to navigate</p>
        <p className="nav-hint-sub">press any key or click to continue</p>
      </div>
    </div>
  );
}

/* ── Social Proof Ticker ── */
const TICKER_ITEMS = [
  { type: "available", text: "available for interesting problems" },
  { type: "bold",      prefix: "", highlight: "3", suffix: " people viewed this portfolio today" },
  { type: "normal",    text: "response time: usually same day" },
  { type: "bold",      prefix: "last project shipped: ", highlight: "on time", suffix: "" },
  { type: "normal",    text: "0 production crashes this quarter" },
  { type: "red",       text: "next slot opens soon — don't wait" },
  { type: "bold",      prefix: "", highlight: "20+", suffix: " repos. mostly alive." },
  { type: "normal",    text: "based in bangalore · open to remote" },
  { type: "red",       text: "let's build something real" },
];

function TickerItem({ item }) {
  if (item.type === "weather") {
    return (
      <span className="ticker-item ticker-item--weather">
        {item.symbol} {item.text}
      </span>
    );
  }
  if (item.type === "available") {
    return (
      <span className="ticker-item ticker-item--available">
        <span className="ticker-green-dot" />
        {item.text}
      </span>
    );
  }
  if (item.type === "red") {
    return <span className="ticker-item ticker-item--red">{item.text}</span>;
  }
  if (item.type === "bold") {
    return (
      <span className="ticker-item">
        {item.prefix}
        <strong className="ticker-bold">{item.highlight}</strong>
        {item.suffix}
      </span>
    );
  }
  return <span className="ticker-item">{item.text}</span>;
}

function SocialTicker() {
  const allItems = [...TICKER_ITEMS];
  const doubled  = [...allItems, ...allItems];

  return (
    <div className="ticker-wrap" aria-hidden>
      <div className="ticker-track">
        {doubled.map((item, i) => (
          <span key={i} className="ticker-entry">
            <TickerItem item={item} />
            <span className="ticker-dot">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Toast Component ── */
export function Toast({ message, link, linkLabel, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 5000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="toast">
      <span>{message}</span>
      {link && (
        <a href={link} className="toast-link" target="_blank" rel="noreferrer">
          {linkLabel} ↗
        </a>
      )}
    </div>
  );
}

/* ── Dev Advice Popup ── */
export function DevAdvicePopup({ advice, onClose }) {
  const [text] = useState(() => advice[Math.floor(Math.random() * advice.length)]);
  useEffect(() => {
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="advice-popup">
      <p className="advice-label">// dev advice</p>
      <p className="advice-text">"{text}"</p>
      <button className="advice-close" onClick={onClose}>got it</button>
    </div>
  );
}

/* ── Main Orchestrator ── */
export default function EasterEggs({ githubUrl, onRage, onKonami, onToast }) {
  useConsoleRoast(githubUrl);
  useRageClick(onRage);
  useTabTitle();

  useIdleRoast(useCallback(() => {
    onToast({ message: "still reading? it's not that long." });
  }, [onToast]));

  useExitIntent(useCallback(() => {
    onToast({ message: "leaving already? takes 15 mins to change both our lives." });
  }, [onToast]));

  useKonami(onKonami);

  return (
    <>
      <NavHint />
      <SocialTicker />
    </>
  );
}