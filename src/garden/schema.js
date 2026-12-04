// Garden data arrives from outside (your dashboard / CDN), so treat it as untrusted:
// keep only fields of the right type, drop anything malformed instead of crashing,
// and only allow safe link and image URLs. React escapes all text, and nothing here
// is ever rendered as HTML.

export const TASK_STATUS = ["todo", "doing", "done"];
export const SECTION_TYPES = ["text", "list", "cards", "groups", "trail", "pairs", "gallery"];
export const STAGES = ["seedling", "budding", "evergreen"];
export const STAGE_LABEL = { seedling: "🌱 Seedling", budding: "🌿 Budding", evergreen: "🌳 Evergreen" };
// Older names still work
const STAGE_ALIASES = { growing: "budding", rooted: "evergreen" };
const stage = (v) => (STAGES.includes(v) ? v : STAGE_ALIASES[v] || "");

const str = (v, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const arr = (v, max = 200) => (Array.isArray(v) ? v.slice(0, max) : []);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

// https:, mailto:, or a path on this site. Never javascript:, data:, etc.
export function safeUrl(v, { images = false } = {}) {
  const s = str(v, 2000);
  if (!s) return "";
  if (s.startsWith("/") || s.startsWith("./") || s.startsWith("../")) return s;
  try {
    const u = new URL(s);
    if (u.protocol === "https:") return u.href;
    if (!images && u.protocol === "mailto:") return u.href;
  } catch {
    // not a URL
  }
  return "";
}

function item(raw) {
  const r = obj(raw);
  const out = {
    title: str(r.title, 200),
    text: str(r.text),
    date: str(r.date, 60),
    badge: str(r.badge, 40),
    stage: stage(r.stage),
    tags: arr(r.tags, 20).map((t) => str(t, 40)).filter(Boolean),
    link: safeUrl(r.link),
    linkLabel: str(r.linkLabel, 60),
    image: safeUrl(r.image, { images: true }),
    alt: str(r.alt, 300),
    items: arr(r.items, 50).map((t) => str(t, 80)).filter(Boolean),
  };
  return out.title || out.text || out.image || out.items.length ? out : null;
}

function section(raw) {
  const r = obj(raw);
  if (!SECTION_TYPES.includes(r.type)) return null;
  return {
    type: r.type,
    title: str(r.title, 120),
    text: str(r.text, 6000),
    style: r.style === "hand" ? "hand" : "",
    link: safeUrl(r.link),
    numbered: r.numbered === true,
    items: arr(r.items).map(item).filter(Boolean),
  };
}

function page(raw) {
  const r = obj(raw);
  const slug = str(r.slug, 40).toLowerCase();
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return {
    slug,
    nav: str(r.nav, 30),
    title: str(r.title, 120) || slug,
    kicker: str(r.kicker, 160),
    stage: stage(r.stage),
    updated: str(r.updated, 40),
    sections: arr(r.sections, 30).map(section).filter(Boolean),
  };
}

export function normalize(raw) {
  const r = obj(raw);
  if (r.version !== 1) throw new Error("Unsupported garden data version");
  const p = obj(r.profile);
  const f = obj(r.focus);
  const room = obj(r.room);
  const poster = obj(room.poster);
  const playlist = obj(room.playlist);
  const seen = new Set();
  return {
    updated: str(r.updated, 40),
    profile: {
      name: str(p.name, 60),
      role: str(p.role, 80),
      from: str(p.from, 80),
      livesIn: str(p.livesIn, 80),
      fuel: str(p.fuel, 80),
    },
    focus: {
      title: str(f.title, 80),
      text: str(f.text, 400),
      link: safeUrl(f.link),
      // 0–100, or null to work it out from task statuses
      progress: typeof f.progress === "number" && isFinite(f.progress) ? Math.round(Math.min(100, Math.max(0, f.progress))) : null,
      launch: str(f.launch, 40),
      tasks: arr(f.tasks, 20)
        .map((t) => obj(t))
        .map((t) => ({ title: str(t.title, 120), status: TASK_STATUS.includes(t.status) ? t.status : "" }))
        .filter((t) => t.title),
    },
    room: {
      learning: arr(room.learning, 12).map(item).filter(Boolean),
      building: arr(room.building, 12).map(item).filter(Boolean),
      poster: { text: str(poster.text, 240), by: str(poster.by, 60) },
      playlist: {
        playlistId: /^[\w-]{10,64}$/.test(str(playlist.playlistId)) ? str(playlist.playlistId) : "",
        tracks: arr(playlist.tracks, 100)
          .map((t) => obj(t))
          .filter((t) => /^[\w-]{11}$/.test(str(t.youtubeId)))
          .map((t) => ({ title: str(t.title, 120), artist: str(t.artist, 120), youtubeId: str(t.youtubeId) })),
      },
    },
    // Unique slugs only; the first one wins
    pages: arr(r.pages, 30)
      .map(page)
      .filter((pg) => pg && !seen.has(pg.slug) && seen.add(pg.slug)),
  };
}
