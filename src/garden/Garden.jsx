import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Scene from "./Scene";
import { createAmbience } from "./ambience";
import { useYouTube } from "./useYouTube";
import PageCard from "./Sections";
import Anchored from "./Anchored";
import { STAGE_LABEL } from "./schema";
import { Inline } from "./inline";
import { useGardenData } from "./useGardenData";
import dayRoom from "./assets/room.webp";

// The night painting is optional: drop room-night.(webp|png|jpg) into ./assets and
// the day/night toggle appears. Until then the garden stays in its day painting.
const nightFiles = import.meta.glob("./assets/room-night.{webp,png,jpg}", { eager: true, query: "?url", import: "default" });
const nightRoom = Object.values(nightFiles)[0] ?? null;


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

// #/<page slug>: shareable, and the back button works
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
function Panel({ kind, onClose, player, room }) {
  const { learning, building, playlist } = room;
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
                {b.stage && <span className={`stage stage--${b.stage}`}>{STAGE_LABEL[b.stage]}</span>}
              </div>
              {b.text && <p><Inline text={b.text} /></p>}
            </li>
          ))}
        </ul>
      )}

      {kind === "building" && (
        <ul className="panel-list">
          {building.map((p) => (
            <li key={p.title} className="note">
              <strong>{p.title}</strong>
              {p.text && <p><Inline text={p.text} /></p>}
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
                    <span className="track-meta"><strong>{t.title || player.learned[t.youtubeId] || `Track ${i + 1}`}</strong>{t.artist && <span>{t.artist}</span>}</span>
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
function IntroCard({ now, data }) {
  const { profile: intro, room } = data;
  const { learning, building, playlist } = room;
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

/* ── What I'm working on right now: shown when the garden opens ── */
const TASK_ICON = { done: "✓", doing: "", todo: "" };

// "2027-03-15" → { label: "15 Mar 2027", note: "in 101 days" | "today" | "Launched" };
// any other text is shown as written
function launchInfo(s, now) {
  if (!s) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return { label: s, note: "" };
  const day = new Date(`${s}T00:00:00`);
  if (isNaN(day)) return { label: s, note: "" };
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((day - today) / 86400000);
  const note = days > 1 ? `in ${days} days` : days === 1 ? "tomorrow" : days === 0 ? "today" : "Launched";
  return { label: formatDate(s), note, past: days < 0 };
}

function FocusCard({ focus, open, onToggle, now }) {
  if (!focus.title) return null;
  const withStatus = focus.tasks.filter((t) => t.status);
  const done = focus.tasks.filter((t) => t.status === "done").length;
  // An explicit percentage wins; otherwise work it out from the task statuses
  const progress = focus.progress ?? (withStatus.length ? Math.round((done / focus.tasks.length) * 100) : null);
  const launch = launchInfo(focus.launch, now);
  if (!open) {
    return (
      <button className="focus-pill" onClick={onToggle} aria-expanded="false">
        <span className="fc-dot" aria-hidden /> Working on <strong>{focus.title}</strong>
        {progress !== null && <span className="fc-pill-pct">{progress}%</span>}
      </button>
    );
  }
  return (
    <aside className="focus-card" aria-label={`Currently working on ${focus.title}`}>
      <header className="fc-head">
        <span className="fc-live"><span className="fc-dot" aria-hidden /> Currently working on</span>
        <button className="fc-close" onClick={onToggle} aria-label="Minimise" aria-expanded="true">–</button>
      </header>
      <h2 className="fc-title">{focus.title}</h2>
      {focus.text && <p className="fc-text"><Inline text={focus.text} /></p>}
      {(progress !== null || launch) && (
        <div className="fc-stats">
          {progress !== null && (
            <div className="fc-stat">
              <span className="fc-stat-label">Complete</span>
              <span className="fc-stat-value">{progress}<small>%</small></span>
              <div className="fc-bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Complete">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          {launch && (
            <div className="fc-stat">
              <span className="fc-stat-label">{launch.past ? "Launched" : "Expected launch"}</span>
              <span className="fc-stat-date">{launch.label}</span>
              {launch.note && !launch.past && <span className="fc-stat-note">{launch.note}</span>}
            </div>
          )}
        </div>
      )}
      {focus.tasks.length > 0 && (
        <>
          <div className="fc-sub">
            <span>Tasks</span>
            {withStatus.length > 0 && <span>{done} of {focus.tasks.length} done</span>}
          </div>
          <ul className="fc-tasks">
            {focus.tasks.map((t, i) => (
              <li key={i} className={`fc-task fc-task--${t.status || "open"}`}>
                <span className="fc-check" aria-hidden>{TASK_ICON[t.status] ?? ""}</span>
                <span>{t.title}</span>
                {t.status === "doing" && <em>in progress</em>}
              </li>
            ))}
          </ul>
        </>
      )}
      {focus.link && <a className="pc-link" href={focus.link} target="_blank" rel="noreferrer">Follow along ↗</a>}
    </aside>
  );
}

/* ── Pages ── */
// "2026-12-04" → "4 Dec 2026"; anything else is shown as written
function formatDate(s) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00`) : null;
  return d && !isNaN(d) ? d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : s;
}

function Page({ page }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && (window.location.hash = "");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const badge = (page.stage || page.updated) && (
    <p className="page-meta">
      {page.stage && <span className={`stage stage--${page.stage}`}>{STAGE_LABEL[page.stage]}</span>}
      {page.updated && <span>Tended {formatDate(page.updated)}</span>}
    </p>
  );
  return <PageCard page={page} stageBadge={badge} />;
}

export default function Garden() {
  const now = useNow();
  const route = useRoute();
  const { data } = useGardenData();
  const { room } = data;
  const { learning, poster, playlist } = room;
  const navPages = data.pages.filter((p) => p.nav);
  const page = data.pages.find((p) => p.slug === route) ?? null;
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  const [soundOn, setSoundOn] = useState(false);
  // Nothing opens on load: the focus card starts as its pill, the intro card opens from "The room"
  const [showIntro, setShowIntro] = useState(false);
  const [focusOpen, setFocusOpen] = useState(false);
  const [mode, setMode] = useState(initialMode);
  const [panel, setPanel] = useState(null);
  const [catAwake, setCatAwake] = useState(false);
  const [use24h, setUse24h] = useState(false);

  const ambience = useRef(null);
  const navRef = useRef(null);
  const wrapRef = useRef(null);
  const { hostRef, ...player } = useYouTube(playlist);
  const musicOn = player.status === "playing";
  const onPage = !!page;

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

  const current = playlist.tracks[player.index];
  const trackTitle = player.title || current?.title || (current && player.learned[current.youtubeId]) || (current ? `Track ${player.index + 1}` : "");
  const trackArtist = playlist.tracks[player.index]?.artist ?? "";

  return (
    <div className={`garden garden--in garden--${mode}${onPage ? " garden--page" : ""}${showIntro && !onPage ? " garden--intro" : ""}`}>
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
        <div className="hud-right">
          <button
            className="hud-mode"
            onClick={() => setMode((m) => (m === "day" ? "night" : "day"))}
            disabled={!nightRoom}
            title={nightRoom ? undefined : "The night painting hasn't been added yet"}
            aria-label={mode === "day" ? "Switch to night" : "Switch to day"}
          >
            <span className={`mode-knob mode-knob--${mode}`} aria-hidden>{mode === "day" ? "☀" : "☾"}</span>
          </button>
        </div>
      </header>

      <nav className="side-nav" aria-label="Garden" ref={navRef}>
        <a
          href="#/"
          onClick={() => { setPanel(null); setShowIntro((v) => (onPage ? true : !v)); }}
          className={!onPage ? "on" : ""}
          aria-current={!onPage ? "page" : undefined}
          aria-expanded={!onPage ? showIntro : undefined}
        >
          The room
        </a>
        {navPages.map((p) => (
          <a key={p.slug} href={`#/${p.slug}`} onClick={() => setPanel(null)} className={route === p.slug ? "on" : ""} aria-current={route === p.slug ? "page" : undefined}>
            {p.nav}
          </a>
        ))}
      </nav>

      {!onPage && !panel && showIntro && (
        <Anchored navRef={navRef} anchorKey="room" className="anchored--intro">
          <IntroCard now={now} data={data} />
        </Anchored>
      )}

      {page && (
        <Anchored navRef={navRef} anchorKey={page.slug}>
          <Page key={page.slug} page={page} />
        </Anchored>
      )}

      {!panel && <FocusCard focus={data.focus} open={focusOpen} onToggle={() => setFocusOpen((v) => !v)} now={now} />}

      {/* Mini player */}
      <div className="mini-player">
        <span className={`vinyl${musicOn ? " spin" : ""}`} aria-hidden />
        <button className="mp-meta" onClick={() => setPanel("playlist")}>
          <strong>{player.hasMusic ? (trackTitle || "My playlist") : "Waterfall & birdsong"}</strong>
          <span>{player.hasMusic ? (player.status === "error" ? "YouTube couldn't load" : trackArtist || "YouTube") : "The playlist is on its way"}</span>
        </button>
        <button className={`mp-nature${soundOn ? " on" : ""}`} onClick={toggleSound} aria-pressed={soundOn} title={soundOn ? "Nature sounds on" : "Nature sounds off"} aria-label="Nature sounds">
          {soundOn ? <span className="eq" aria-hidden><i /><i /><i /></span> : <span className="mp-leaf" aria-hidden>🍃</span>}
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

      {panel && !onPage && <Panel kind={panel} onClose={() => setPanel(null)} player={player} room={room} />}

    </div>
  );
}
