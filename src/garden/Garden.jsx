import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Scene from "./Scene";
import { createAmbience } from "./ambience";
import { useYouTube } from "./useYouTube";
import { intro, travels, learning, building, poster, playlist } from "./content";
import data from "../data/data.json";
import dayRoom from "./assets/room.webp";

// The night painting is optional: drop room-night.(webp|png|jpg) into ./assets and
// the day/night toggle appears. Until then the garden stays in its day painting.
const nightFiles = import.meta.glob("./assets/room-night.{webp,png,jpg}", { eager: true, query: "?url", import: "default" });
const nightRoom = Object.values(nightFiles)[0] ?? null;

const STAGES = { seedling: "🌱 Seedling", growing: "🌿 Growing", rooted: "🌳 Rooted" };

const PAGES = [
  { id: "", label: "The room" },
  { id: "built", label: "Built" },
  { id: "me", label: "The real me" },
  { id: "travels", label: "Travels" },
];

function initialMode() {
  if (!nightRoom) return "day";
  const forced = new URLSearchParams(window.location.search).get("mode");
  if (forced === "day" || forced === "night") return forced;
  const h = new Date().getHours();
  return h >= 19 || h < 6 ? "night" : "day";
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

// #/built, #/me, #/travels: shareable, and the back button works
function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, "");
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onHash = () => setRoute(read());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return route;
}

/* ── Desk panels ── */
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

/* ── Home card: who I am, at a glance ── */
function IntroCard({ now }) {
  const songs = playlist.tracks.length;
  return (
    <section className="intro-card" aria-label="About me">
      <p className="ic-greet">{greetingFor(now)} 👋</p>
      <h1 className="ic-name">Hi, I'm {intro.name}.</h1>
      <p className="ic-role">{intro.role} from <strong>{intro.from}</strong>, living in <strong>{intro.livesIn}</strong>.</p>
      <ul className="ic-facts">
        {building[0] && (
          <li><span className="ic-icon" aria-hidden>🛠</span><span><em>Building</em>{building[0].title}</span></li>
        )}
        <li><span className="ic-icon" aria-hidden>📚</span><span><em>Learning</em>{learning.map((l) => l.title).join(" · ")}</span></li>
        <li><span className="ic-icon" aria-hidden>🎧</span><span><em>On repeat</em>{songs ? `${songs} songs on the radio` : "The river, for now"}</span></li>
        <li><span className="ic-icon" aria-hidden>☕</span><span><em>Fuel</em>{intro.fuel}</span></li>
      </ul>
      <p className="ic-hint">Things on the desk are clickable.</p>
    </section>
  );
}

/* ── Pages ── */
function PageShell({ title, kicker, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && (window.location.hash = "");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="page-wrap">
      <article className="page">
        <p className="page-kicker">{kicker}</p>
        <h2 className="page-title">{title}</h2>
        {children}
      </article>
    </div>
  );
}

function BuiltPage() {
  return (
    <PageShell title="Things I've built" kicker="Shipped, stalled heroically, or still breathing">
      <div className="built-grid">
        {data.projects.map((p) => (
          <article key={p.id} className="built-card">
            <div className="built-top">
              <span className="built-year">{p.year}</span>
              {p.featured && <span className="built-star">★ Favourite</span>}
            </div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <div className="note-tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
            {p.link && <a className="note-link" href={p.link} target="_blank" rel="noreferrer">See it ↗</a>}
          </article>
        ))}
      </div>
      <a className="page-out" href="../">The professional write-ups are on the portfolio →</a>
    </PageShell>
  );
}

function MePage() {
  return (
    <PageShell title="The real me" kicker="Off the clock">
      <div className="me-interests">
        {data.interests.map((g) => (
          <section key={g.category} className="me-group">
            <h3>{g.category}</h3>
            <p>{g.items.map((it, i) => <span key={it}>{it}{i < g.items.length - 1 ? ", " : ""}</span>)}</p>
          </section>
        ))}
      </div>

      <h3 className="page-sub">The unfiltered build log</h3>
      <ol className="me-log">
        {data.buildLog.map((line, i) => (
          <li key={i}><span>{String(i + 1).padStart(2, "0")}</span>{line}</li>
        ))}
      </ol>

      <h3 className="page-sub">Things I won't build</h3>
      <ul className="me-wont">
        {data.refusesToBuild.map((line, i) => <li key={i}>{line}</li>)}
      </ul>
    </PageShell>
  );
}

function TravelsPage() {
  return (
    <PageShell title="Where I've been" kicker="Pins on the map">
      <ol className="trail">
        {travels.map((t) => (
          <li key={t.place} className="trail-stop">
            <span className="trail-pin" aria-hidden />
            <div>
              <p className="trail-when">{t.when}</p>
              <h3>{t.place}</h3>
              {t.note && <p className="trail-note">{t.note}</p>}
            </div>
          </li>
        ))}
      </ol>
      <p className="page-soon">More pins coming as the trips get written down.</p>
    </PageShell>
  );
}

export default function Garden() {
  const now = useNow();
  const route = useRoute();
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  const [entered, setEntered] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [mode, setMode] = useState(initialMode);
  const [panel, setPanel] = useState(null);
  const [catAwake, setCatAwake] = useState(false);
  const [use24h, setUse24h] = useState(false);

  const ambience = useRef(null);
  const wrapRef = useRef(null);
  const { hostRef, ...player } = useYouTube(playlist);
  const musicOn = player.status === "playing";
  const onPage = PAGES.some((p) => p.id && p.id === route);

  useEffect(() => {
    ambience.current = createAmbience();
    return () => ambience.current?.dispose();
  }, []);

  useEffect(() => ambience.current?.setNight(mode === "night"), [mode]);
  useEffect(() => ambience.current?.setDucked(musicOn), [musicOn]);

  // On narrow screens the room is wider than the viewport: start centred on the desk.
  useEffect(() => {
    const el = wrapRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.55;
  }, []);

  const enter = async (withSound) => {
    setEntered(true);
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
    <div className={`garden garden--${mode}${entered ? " garden--in" : ""}${onPage ? " garden--page" : ""}`}>
      <div className="scene-wrap" ref={wrapRef}>
        <Scene
          mode={mode}
          image={mode === "night" && nightRoom ? nightRoom : dayRoom}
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
        <nav className="hud-nav" aria-label="Garden">
          {PAGES.map((p) => (
            <a key={p.id || "room"} href={`#/${p.id}`} onClick={() => setPanel(null)} className={route === p.id || (!onPage && !p.id) ? "on" : ""} aria-current={route === p.id ? "page" : undefined}>
              {p.label}
            </a>
          ))}
        </nav>
        <div className="hud-right">
          {nightRoom && (
            <button className="hud-mode" onClick={() => setMode((m) => (m === "day" ? "night" : "day"))} aria-label={mode === "day" ? "Switch to night" : "Switch to day"}>
              <span className={`mode-knob mode-knob--${mode}`} aria-hidden>{mode === "day" ? "☀" : "☾"}</span>
            </button>
          )}
          <button className={`hud-sound${soundOn ? " on" : ""}`} onClick={toggleSound} aria-pressed={soundOn}>
            <span className="eq" aria-hidden><i /><i /><i /></span>
            <span className="hud-sound-label">{soundOn ? "Nature on" : "Nature off"}</span>
          </button>
        </div>
      </header>

      {!onPage && !panel && <IntroCard now={now} />}

      {route === "built" && <BuiltPage />}
      {route === "me" && <MePage />}
      {route === "travels" && <TravelsPage />}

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

      {panel && !onPage && <Panel kind={panel} onClose={() => setPanel(null)} player={player} />}

      {!entered && (
        <div className="gate">
          <div className="gate-card">
            <p className="gate-eyebrow">Sohail Akhtar · off the clock</p>
            <h1>The garden</h1>
            <p className="gate-copy">
              The personal side. What I'm learning, what I'm building after hours, where I've been, and what's on repeat.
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
