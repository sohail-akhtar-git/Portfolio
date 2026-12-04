/* ── Asset paths ──
   data.json stores paths like "./src/assets/profile.png". Those only resolve in dev,
   so map them to Vite's hashed build URLs. Remote / public paths pass through untouched. */
const ASSETS = import.meta.glob("/src/assets/**/*.{png,jpg,jpeg,webp,avif,gif,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function resolveAsset(src) {
  if (!src) return null;
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return ASSETS["/" + src.replace(/^\.?\//, "")] || src;
}
