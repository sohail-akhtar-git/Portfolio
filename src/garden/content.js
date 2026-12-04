// Everything the garden shows lives here. Edit freely; nothing else needs to change.
// "Built" and "The real me" read from the portfolio's data.json, so they stay in sync.
import data from "../data/data.json";

// The card on the home screen.
export const intro = {
  name: data.meta.name.split(" ")[0],
  role: data.meta.title,
  from: data.about.origin,
  livesIn: data.meta.location,
  fuel: "Chai & code",
};

// Places: newest first. Add { place, when, note } for every trip worth remembering.
export const travels = [
  { place: "Bangalore", when: "Now", note: "Where I live and ship Android apps." },
  { place: "Raxaul, Bihar", when: "Home", note: "A border town. Nepal is a morning walk away, no passport needed." },
];

// Books on the desk. stage: "seedling" (just started) | "growing" | "rooted" (comfortable).
export const learning = [
  { title: "System Design", stage: "growing", note: "Thinking past a single app: queues, caches, trade-offs." },
  { title: "AI Agents", stage: "growing", note: "Learning by building Friday, my own assistant." },
  { title: "PostgreSQL", stage: "seedling", note: "" },
  { title: "Spring Boot", stage: "seedling", note: "Phase 1 was a /health endpoint. It has been phase 1 for a while." },
];

// The laptop: what I'm building right now.
export const building = [
  {
    title: "Friday — personal AI assistant",
    note: "Local assistant on the OpenClaw runtime. Gemini 2.5 Flash as the daily driver, Claude Sonnet for the hard stuff. Zero upfront cost.",
    tags: ["AI", "Python", "Gemini"],
    link: null,
  },
];

// The poster on the wall.
export const poster = {
  text: "If it works, scales reasonably, and doesn't traumatize the next developer, it's acceptable.",
  by: "me, most days",
};

// The radio. Add songs as { title, artist, youtubeId } — the id is the part after
// "v=" in a YouTube / YouTube Music link. Or set playlistId to a whole YouTube playlist
// (the part after "list=") and leave tracks empty.
export const playlist = {
  playlistId: "",
  tracks: [],
};
