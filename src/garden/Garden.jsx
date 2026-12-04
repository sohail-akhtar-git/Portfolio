import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Scene from "./Scene";
import { createAmbience } from "./ambience";
import { useYouTube } from "./useYouTube";
import { learning, building, poster, playlist } from "./content";

const STAGES = { seedling: "🌱 Seedling", growing: "🌿 Growing", rooted: "🌳 Rooted" };

// ?phase=night (or dawn / day / dusk) previews another time of day.
function phaseFor(date) {
  const forced = new URLSearchParams(window.location.search).get("phase");
  if (["dawn", "day", "dusk", "night"].includes(forced)) return forced;
  const h = date.getHours();
  if (h >= 5 && h < 7) return "dawn";
  if (h >= 7 && h < 17) return "day";
  if (h >= 17 && h < 19) return "dusk";
  return "night";
}

function greetingFor(date) {
  const h = date.getHours();
  if (h < 5) return "Up late too?";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function Panel({ kind, onClose, player }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const titles = { learning: "What I'm learning", building: "What I'm building", playlist: "On repeat" };

  return (
    <aside className="panel" role="dialog" aria-label={titles[kind]}>
      <button className="panel-close" onClick={onClose} aria-label="Close">✕</button>
      <h2 className="panel-title">{titles[kind]}</h2>

      {kind === "learning" && (
        <ul className="panel-list">
          {learning.map((b) => (
            <li key={b.title} className="note">
              <div className="note-head">
                <strong>{b.title}</strong>
                <span className={`stage stage--${b.stage}`}>{STAGES[b.stage] ?? b.stage}</span>
              </div>
              {b.note && <p>{b.note}</p>}
            </li>
          ))}
        </ul>
      )}

      {kind === "building" && (
        <ul className="panel-list">
          {building.map((p) => (
            <li key={p.title} className="note">
              <strong>{p.title}</strong>
              <p>{p.note}</p>
              {p.tags?.length > 0 && <div className="note-tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>}
              {p.link && <a className="note-link" href={p.link} target="_blank" rel="noreferrer">Have a look ↗</a>}
            </li>
          ))}
        </ul>
      )}

      {kind === "playlist" && (
        player.hasMusic ? (
          playlist.tracks.length > 0 ? (
            <ol className="tracks">
              {playlist.tracks.map((t, i) => (
                <li key={t.youtubeId}>
                  <button className={`track${player.index === i && player.status !== "idle" ? " track--on" : ""}`} onClick={() => player.playAt(i)}>
                    <span className="track-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="track-meta"><strong>{t.title}</strong><span>{t.artist}</span></span>
                    <span className="track-play" aria-hidden>{player.index === i && player.status === "playing" ? "❚❚" : "▶"}</span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="panel-empty">The whole playlist plays from YouTube. Press play below.</p>
          )
        ) : (
          <p className="panel-empty">The playlist is on its way. Meanwhile, the river is playing.</p>
        )
      )}
    </aside>
  );
}

export default function Garden() {
  const now = useNow();
  const phase = phaseFor(now);
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  const [entered, setEntered] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [panel, setPanel] = useState(null);
  const [catAwake, setCatAwake] = useState(false);
  const [use24h, setUse24h] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const ambience = useRef(null);
  const wrapRef = useRef(null);
  const { hostRef, ...player } = useYouTube(playlist);
  const musicOn = player.status === "playing";

  useEffect(() => {
    ambience.current = createAmbience();
    return () => ambience.current?.dispose();
  }, []);

  useEffect(() => ambience.current?.setNight(phase === "night"), [phase]);
  useEffect(() => ambience.current?.setDucked(musicOn), [musicOn]);

  // On narrow screens the room is wider than the viewport: start centred on the desk.
  useEffect(() => {
    const el = wrapRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.55;
  }, []);

  const enter = async (withSound) => {
    setEntered(true);
    setShowHint(true);
    setTimeout(() => setShowHint(false), 6000);
    if (withSound) {
      await ambience.current.start();
      setSoundOn(true);
    }
  };

  const toggleSound = async () => {
    if (soundOn) {
      setSoundOn(false);
      await ambience.current.stop();
    } else {
      await ambience.current.start();
      setSoundOn(true);
    }
  };

  const petCat = useCallback(() => {
    setCatAwake(true);
    setTimeout(() => setCatAwake(false), 3500);
  }, []);

  const trackTitle = player.title || (playlist.tracks[player.index]?.title ?? "");
  const trackArtist = playlist.tracks[player.index]?.artist ?? "";

  return (
    <div className={`garden garden--${phase}${entered ? " garden--in" : ""}`}>
      <div className="scene-wrap" ref={wrapRef}>
        <Scene
          phase={phase}
          now={now}
          use24h={use24h}
          learning={learning}
          poster={poster}
          catAwake={catAwake}
          musicOn={musicOn}
          reduced={reduced}
          onOpen={setPanel}
          onCat={petCat}
          onClock={() => setUse24h((v) => !v)}
        />
      </div>

      {/* Top bar */}
      <header className="hud-top">
        <a className="hud-back" href="../">← Portfolio</a>
        <div className="hud-title">
          <span className="hud-name">The garden</span>
          <span className="hud-greet">{greetingFor(now)}</span>
        </div>
        <button className={`hud-sound${soundOn ? " on" : ""}`} onClick={toggleSound} aria-pressed={soundOn}>
          <span className="eq" aria-hidden><i /><i /><i /></span>
          {soundOn ? "Nature on" : "Nature off"}
        </button>
      </header>

      {showHint && !panel && <p className="hud-hint">Psst, the things on the desk are clickable.</p>}

      {/* Mini player */}
      <div className="mini-player">
        <span className={`vinyl${musicOn ? " spin" : ""}`} aria-hidden />
        <button className="mp-meta" onClick={() => setPanel("playlist")}>
          <strong>{player.hasMusic ? (trackTitle || "My playlist") : "Waterfall & birdsong"}</strong>
          <span>{player.hasMusic ? (player.status === "error" ? "YouTube couldn't load" : trackArtist || "YouTube") : "The playlist is on its way"}</span>
        </button>
        <div className="mp-controls">
          <button onClick={() => player.step(-1)} disabled={!player.hasMusic} aria-label="Previous">⏮</button>
          <button className="mp-play" onClick={player.hasMusic ? player.toggle : toggleSound} aria-label={musicOn || (!player.hasMusic && soundOn) ? "Pause" : "Play"}>
            {musicOn || (!player.hasMusic && soundOn) ? "❚❚" : "▶"}
          </button>
          <button onClick={() => player.step(1)} disabled={!player.hasMusic} aria-label="Next">⏭</button>
        </div>
      </div>

      {/* YouTube must stay visible while it plays */}
      <div className={`now-playing${player.status === "idle" ? "" : " now-playing--on"}`}>
        <div className="np-video" ref={hostRef} />
        <button className="np-close" onClick={player.stop} aria-label="Stop and close">✕</button>
      </div>

      {panel && <Panel kind={panel} onClose={() => setPanel(null)} player={player} />}

      {!entered && (
        <div className="gate">
          <div className="gate-card">
            <p className="gate-eyebrow">Sohail Akhtar · off the clock</p>
            <h1>The garden</h1>
            <p className="gate-copy">
              The personal side. What I'm learning, what I'm building after hours, and what's on repeat.
            </p>
            <div className="gate-actions">
              <button className="gate-btn gate-btn--main" onClick={() => enter(true)}>Come in, with sound</button>
              <button className="gate-btn" onClick={() => enter(false)}>Come in quietly</button>
            </div>
            <a className="gate-back" href="../">← Back to the portfolio</a>
          </div>
        </div>
      )}
    </div>
  );
}
