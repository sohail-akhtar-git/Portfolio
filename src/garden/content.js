// The garden's content. Garden-only things (books, laptop, poster, radio, travels)
// live in src/data/garden.json; anything shared with the portfolio (name, places,
// projects, interests, build log) is read from src/data/data.json so it stays in sync.
// Both are bundled into the garden page only; the portfolio never loads garden.json.
//
// garden.json fields:
//   fuel       one line on the home card
//   travels    [{ place, when, note }], newest first
//   learning   [{ title, stage, note }], one per book spine (first 4 show on the desk);
//              stage: "seedling" (just started) | "growing" | "rooted" (comfortable)
//   building   [{ title, note, tags, link }], shown from the laptop
//   poster     { text, by }
//   playlist   { playlistId, tracks: [{ title, artist, youtubeId }] }
//              youtubeId is the part after "v=" in a YouTube / YT Music link;
//              or set playlistId (the part after "list=") and leave tracks empty.
import data from "../data/data.json";
import garden from "../data/garden.json";

export const intro = {
  name: data.meta.name.split(" ")[0],
  role: data.meta.title,
  from: data.about.origin,
  livesIn: data.meta.location,
  fuel: garden.fuel,
};

export const { travels, learning, building, poster, playlist } = garden;
