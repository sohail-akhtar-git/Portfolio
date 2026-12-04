import { useEffect, useState } from "react";
import bundled from "../data/garden.json";
import { normalize } from "./schema";

// Where the live data comes from. Set VITE_GARDEN_DATA_URL at build time (for example
// in Vercel's environment variables) to the JSON your dashboard publishes.
// Without it, or if it can't be reached or is invalid, the bundled copy is used.
const REMOTE = import.meta.env.VITE_GARDEN_DATA_URL;

const fallback = normalize(bundled);

// Shows the bundled copy immediately (no loading state, no blank page),
// then swaps in the published data as soon as it arrives.
export function useGardenData() {
  const [data, setData] = useState(fallback);
  const [source, setSource] = useState("bundled");

  useEffect(() => {
    if (!REMOTE) return;
    const ctrl = new AbortController();
    fetch(REMOTE, { signal: ctrl.signal, cache: "no-cache" })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => {
        setData(normalize(json));
        setSource("remote");
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.warn("Garden data: using the bundled copy.", err.message);
      });
    return () => ctrl.abort();
  }, []);

  return { data, source };
}
