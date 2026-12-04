import { safeUrl } from "./schema";

// The little Markdown the garden supports inside text: **bold**, *italic*, `code`
// and [label](url). Builds React elements, so nothing is ever parsed as HTML, and
// link targets go through the same safe-URL check as everything else.
const TOKEN = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function Inline({ text }) {
  if (!text) return null;
  const out = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = m.index;
    if (m[1]) out.push(<strong key={k}>{m[1]}</strong>);
    else if (m[2]) out.push(<em key={k}>{m[2]}</em>);
    else if (m[3]) out.push(<code key={k}>{m[3]}</code>);
    else {
      const href = safeUrl(m[5]);
      out.push(href ? <a key={k} href={href} target={/^https?:/.test(href) ? "_blank" : undefined} rel="noreferrer">{m[4]}</a> : m[4]);
    }
    last = k + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
