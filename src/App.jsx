import { useState, useEffect, useCallback, useRef, lazy, Suspense } from "react";

import data from "./data/data.json";
import CinematicLoader from "./cinematic/CinematicLoader";
import Cursor from "./components/Cursor";
import TitleCard from "./components/TitleCard";
import ChapterRail from "./components/ChapterRail";
import { CHAPTERS } from "./data/chapters";
import EasterEggs, { Toast } from "./components/EasterEggs";
import HelpScreen from "./components/HelpScreen";
import Intro from "./components/Intro";
import About from "./components/About";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Timeline from "./components/Timeline";
import Interests from "./components/Interests";
import Contact from "./components/Contact";

// Stable component references — defined outside App so they never remount
const SECTION_COMPONENTS = [
  () => <Intro meta={data.meta} />,
  () => <About about={data.about} meta={data.meta} />,
  () => <Projects projects={data.projects} />,
  () => <Skills skills={data.skills} />,
  () => <Timeline experience={data.experience} />,
  () => <Interests interests={data.interests} />,
  () => <Contact contact={data.contact} meta={data.meta} />,
];

const TOTAL = SECTION_COMPONENTS.length;

// Cinematic mode is code-split: its code (and GSAP/Lenis) only downloads when launched.
const loadCinematic = () => import("./cinematic/CinematicMode");
const CinematicMode = lazy(loadCinematic);

const GENUINE_MESSAGES = [
  { line1: "save the dollar.", line2: "buy yourself a coffee instead.", line3: "let's talk." },
  { line1: "hey, genuinely.", line2: "your time is worth more than $0.99.", line3: "let's build something real." },
  { line1: "i don't need your money.", line2: "i need an interesting problem.", line3: "got one?" },
];

function hasGoodConnection() {
  if (typeof navigator === "undefined") return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return true;
  if (conn.saveData) return false;
  if (conn.effectiveType && ["slow-2g", "2g", "3g"].includes(conn.effectiveType)) return false;
  if (typeof conn.downlink === "number" && conn.downlink < 1.5) return false;
  return true;
}

export default function App() {
  const [showTitle, setShowTitle] = useState(true);
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState("idle");
  const [chaosMode, setChaosMode] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showRage, setShowRage] = useState(false);
  const [showKonami, setShowKonami] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showIntroVideo, setShowIntroVideo] = useState(false);
  const [showCinematic, setShowCinematic] = useState(false);
  const [cachedVideoSrc, setCachedVideoSrc] = useState(null);
  const [toast, setToast] = useState(null);
  const [showStillHere, setShowStillHere] = useState(false);

  const sectionsVisited = useRef(new Set());
  const stageRef = useRef(null);

  // Each chapter starts at its top, not wherever the previous one was scrolled to.
  useEffect(() => {
    if (stageRef.current) stageRef.current.scrollTop = 0;
  }, [current]);

  // Preload and cache intro video if network speed is good
  useEffect(() => {
    const rawUrl = data.meta?.introVideo || data.introVideo || "/intro.mp4";
    if (!rawUrl) return;

    let objectUrlToRevoke = null;

    const preloadAndCache = async () => {
      if (!hasGoodConnection()) return;

      if ("caches" in window) {
        try {
          const cache = await caches.open("intro-video-cache-v1");
          const matched = await cache.match(rawUrl);
          if (matched) {
            const blob = await matched.blob();
            const objUrl = URL.createObjectURL(blob);
            objectUrlToRevoke = objUrl;
            setCachedVideoSrc(objUrl);
            return;
          }
          const res = await fetch(rawUrl);
          if (res.ok) {
            await cache.put(rawUrl, res.clone());
            const blob = await res.blob();
            const objUrl = URL.createObjectURL(blob);
            objectUrlToRevoke = objUrl;
            setCachedVideoSrc(objUrl);
            return;
          }
        } catch (_) { }
      }

      try {
        const vid = document.createElement("video");
        vid.preload = "auto";
        vid.src = rawUrl;
        vid.load();
      } catch (_) { }
    };

    const schedulePreload = () => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(preloadAndCache, { timeout: 3000 });
      } else {
        setTimeout(preloadAndCache, 1500);
      }
    };

    if (document.readyState === "complete") {
      schedulePreload();
    } else {
      window.addEventListener("load", schedulePreload, { once: true });
    }

    return () => {
      window.removeEventListener("load", schedulePreload);
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
    };
  }, []);

  const showToast = useCallback((t) => setToast(t), []);

  const [curtainLabel, setCurtainLabel] = useState("");

  // A curtain covers the stage, the chapter swaps underneath, then the curtain lifts.
  const navigateTo = useCallback((next) => {
    if (next === current || phase !== "idle") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCurtainLabel(CHAPTERS[next]?.label ?? "");
    setPhase("fadeOut");
    setTimeout(() => {
      setCurrent(next);
      setPhase("fadeIn");
      setTimeout(() => setPhase("idle"), reduced ? 150 : 750);
    }, reduced ? 150 : 600);
  }, [current, phase]);

  // Still here — after 4 unique sections
  useEffect(() => {
    sectionsVisited.current.add(current);
    if (sectionsVisited.current.size % 3 == 0 && !showStillHere) {
      sectionsVisited.current.clear();
      setShowStillHere(true);
    }
  }, [current]);

  // Keyboard shortcuts
  useEffect(() => {
    if (showTitle) return;
    const handler = (e) => {
      if (e.key === "Escape") {
        setShowHelp(false); setShowPaywall(false); setShowKonami(false); setShowIntroVideo(false);
        return;
      }
      if (showHelp || showPaywall || showKonami || showIntroVideo || showCinematic) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") navigateTo(Math.min(current + 1, TOTAL - 1));
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") navigateTo(Math.max(current - 1, 0));
      else if (e.key === "h" || e.key === "H") { navigateTo(6); setToast({ message: "good instinct." }); }
      else if (e.key === "p" || e.key === "P") { navigateTo(2); setToast({ message: "projects →" }); }
      else if (e.key === "w" || e.key === "W") { navigateTo(4); setToast({ message: "experience →" }); }
      else if (e.key === "?") { setShowHelp(true); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showTitle, current, navigateTo, showHelp, showPaywall, showKonami, showIntroVideo, showCinematic]);

  // Chaos mode
  useEffect(() => {
    document.body.classList.toggle("chaos", chaosMode);
  }, [chaosMode]);

  // Rage banner
  useEffect(() => {
    if (!showRage) return;
    const t = setTimeout(() => setShowRage(false), 4000);
    return () => clearTimeout(t);
  }, [showRage]);

  const SectionComponent = SECTION_COMPONENTS[current];

  return (
    <>
      <Cursor />

      {showTitle && (
        <TitleCard
          name={data.meta.name}
          title={data.meta.title}
          onDone={() => setShowTitle(false)}
        />
      )}

      {!showTitle && (
        <>
          <EasterEggs
            githubUrl="https://github.com/sohail-akhtar-git"
            onRage={() => setShowRage(true)}
            onKonami={() => setShowKonami(true)}
            onToast={showToast}
          />

          {showRage && (
            <div className="rage-banner">
              Are you okay? That doesn't do anything. Take a breath. 🫁
            </div>
          )}

          {toast && (
            <Toast
              message={toast.message}
              link={toast.link}
              linkLabel={toast.linkLabel}
              onDone={() => setToast(null)}
            />
          )}

          <ChapterRail
            current={current}
            total={TOTAL}
            onNavigate={navigateTo}
            onSecretClick={() => setShowPaywall(true)}
            chaosMode={chaosMode}
            onChaosChange={() => setChaosMode(v => !v)}
          />

          <div className="corner-controls">
            <button className="corner-btn corner-btn--help" onClick={() => setShowHelp(true)} aria-label="Help and shortcuts" data-hover>?</button>
            <button className="corner-btn corner-btn--intro" onClick={() => setShowIntroVideo(true)} data-hover>▶ Intro</button>
            {data.cinematic && (
              <button
                className="corner-btn corner-btn--cine"
                onClick={() => setShowCinematic(true)}
                onMouseEnter={loadCinematic}
                title={data.cinematic.launch.buttonHint}
                data-hover
              >
                {data.cinematic.launch.buttonLabel}
              </button>
            )}
            <button className="corner-btn" onClick={() => setShowPaywall(true)} data-hover>🔒 Top Secret</button>
            <div className="chaos-wrap">
              <span className="chaos-label">Do Not<br />Turn On</span>
              <label className="chaos-toggle">
                <input type="checkbox" checked={chaosMode} onChange={() => setChaosMode(v => !v)} />
                <span className="chaos-slider" />
              </label>
            </div>
          </div>


          <div className={`curtain${phase === "idle" ? "" : ` curtain--${phase}`}`} aria-hidden>
            <span className="curtain-label">{curtainLabel}</span>
          </div>

          <main ref={stageRef} className={`section-stage${phase === "fadeOut" ? " stage--out" : ""}${phase === "fadeIn" ? " stage--in" : ""}`}>
            <SectionComponent />
            <div className="arrow-nav">
              <button className="arrow-btn" onClick={() => navigateTo(Math.max(current - 1, 0))} disabled={current === 0} aria-label="Previous chapter" data-hover>↑</button>
              <button className="arrow-btn" onClick={() => navigateTo(Math.min(current + 1, TOTAL - 1))} disabled={current === TOTAL - 1} aria-label="Next chapter" data-hover>↓</button>
            </div>
          </main>

          {showStillHere && (
            <div className="still-here">
              <span>you've seen enough.</span>
              <button className="still-here-btn" onClick={() => { navigateTo(6); setShowStillHere(false); }} data-hover>let's talk ↗</button>
              <button className="still-here-close" onClick={() => setShowStillHere(false)}>✕</button>
            </div>
          )}

          <footer>
            <p>© {new Date().getFullYear()} <b>{data.meta.name}</b></p>
            <p>Built with React · Deployed on Vercel</p>
          </footer>

          {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} onNavigate={(i) => { setShowPaywall(false); navigateTo(i); }} />}
          {showKonami && <KonamiModal onClose={() => setShowKonami(false)} onNavigate={(i) => { setShowKonami(false); navigateTo(i); }} />}
          {showHelp && <HelpScreen onClose={() => setShowHelp(false)} />}
          {showIntroVideo && (
            <IntroVideoModal
              onClose={() => setShowIntroVideo(false)}
              onHome={() => {
                setShowIntroVideo(false);
                navigateTo(0);
              }}
              src={cachedVideoSrc || data.meta?.introVideo || data.introVideo || "/intro.mp4"}
            />
          )}
          {showCinematic && (
            <Suspense fallback={<CinematicLoader lines={data.cinematic.launch.loadingLines} />}>
              <CinematicMode data={data} onClose={() => setShowCinematic(false)} />
            </Suspense>
          )}

        </>
      )}
    </>
  );
}

function PaywallModal({ onClose, onNavigate }) {
  const [pPhase, setPPhase] = useState("default");
  const [msgIdx] = useState(() => Math.floor(Math.random() * GENUINE_MESSAGES.length));
  const msg = GENUINE_MESSAGES[msgIdx];

  return (
    <div className="paywall-overlay" onClick={onClose}>
      <div className="paywall-box" onClick={e => e.stopPropagation()}>
        <button className="paywall-close" onClick={onClose}>✕</button>
        {pPhase === "default" ? (
          <>
            <div className="paywall-lock">🔒</div>
            <h2 className="paywall-title">Top Secret Projects</h2>
            <p className="paywall-sub">Controversial tech takes, unsolicited opinions,<br />and code I'm not ready to explain publicly.</p>
            <div className="paywall-price">$0.99</div>
            <p className="paywall-or">— or —</p>
            <div className="paywall-actions">
              <button className="paywall-btn paywall-btn--run" onClick={() => setPPhase("genuine")} data-hover>Pay $0.99</button>
              <button className="paywall-btn paywall-btn--cta" onClick={() => onNavigate(6)} data-hover>Schedule a 15-min Call ↗</button>
            </div>
          </>
        ) : (
          <div className="paywall-genuine">
            <p className="pg-line1">{msg.line1}</p>
            <p className="pg-line2">{msg.line2}</p>
            <p className="pg-line3">{msg.line3}</p>
            <button className="paywall-btn paywall-btn--cta pg-cta" onClick={() => onNavigate(6)} data-hover>Let's Talk ↗</button>
            <button className="pg-back" onClick={() => setPPhase("default")} data-hover>← back</button>
          </div>
        )}
      </div>
    </div>
  );
}

function KonamiModal({ onClose, onNavigate }) {
  return (
    <div className="paywall-overlay" onClick={onClose}>
      <div className="konami-box" onClick={e => e.stopPropagation()}>
        <button className="paywall-close" onClick={onClose}>✕</button>
        <p className="refuses-eyebrow">↑↑↓↓←→←→BA — you found it 🎮</p>
        <h2 className="konami-title">The Unfiltered<br />Build Log</h2>
        <p className="konami-sub">Things that actually happened. Not on the resume.</p>
        <ul className="buildlog-list">
          {data.buildLog.map((item, i) => (
            <li key={i} className="buildlog-item">
              <span className="buildlog-num">{String(i + 1).padStart(2, "0")}</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="refuses-footer-row">
          <span className="refuses-footer">still want to hire me?</span>
          <button className="paywall-btn paywall-btn--cta" onClick={() => onNavigate(6)} data-hover>let's talk ↗</button>
        </div>
      </div>
    </div>
  );
}

function IntroVideoModal({ onClose, onHome, src }) {
  const videoRef = useRef(null);
  const [isEnded, setIsEnded] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    setIsEnded(false);

    // Start from beginning
    try {
      v.currentTime = 0;
    } catch (_) { }

    const play = async () => {
      try {
        await v.play();
      } catch (_) {
        // Autoplay can be blocked by the browser until user interaction.
      }
    };

    play();
  }, []);

  useEffect(() => {
    return () => {
      const v = videoRef.current;
      if (!v) return;
      try {
        v.pause();
        v.currentTime = 0;
      } catch (_) { }
    };
  }, []);

  const handleRepeat = () => {
    setIsEnded(false);
    const v = videoRef.current;
    if (!v) return;
    try {
      v.currentTime = 0;
      v.play();
    } catch (_) { }
  };

  return (
    <div className="intro-video-overlay" onClick={onClose}>
      <div className="intro-video-box" onClick={e => e.stopPropagation()} style={{ position: "relative" }}>
        <div className="intro-video-frame" style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              top: "14px",
              left: "14px",
              display: "flex",
              gap: "8px",
              zIndex: 10,
            }}
          >
            <button
              className="corner-btn"
              onClick={onClose}
              data-hover
              style={{
                background: "rgba(0, 0, 0, 0.4)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                color: "#fff",
              }}
            >
              ← Back
            </button>
            <button
              className="corner-btn"
              onClick={onHome}
              data-hover
              style={{
                background: "rgba(0, 0, 0, 0.4)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                color: "#fff",
              }}
            >
              Home
            </button>
          </div>
          <button
            className="paywall-close"
            onClick={onClose}
            style={{
              position: "absolute",
              top: "14px",
              right: "14px",
              padding: "10px",
              background: "rgba(0, 0, 0, 0.4)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              color: "#fff",
              zIndex: 10,
            }}
          >
            X
          </button>
          <video
            ref={videoRef}
            className="intro-video"
            src={src}
            playsInline
            muted
            autoPlay
            preload="metadata"
            controls={false}
            onEnded={() => setIsEnded(true)}
          />
          {isEnded && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                background: "rgba(0, 0, 0, 0.7)",
                backdropFilter: "blur(4px)",
                zIndex: 20,
              }}
            >
              <button className="corner-btn" onClick={handleRepeat} data-hover>
                ↻ Repeat
              </button>
              <button className="corner-btn" onClick={onHome} data-hover>
                ← Back to Home
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

