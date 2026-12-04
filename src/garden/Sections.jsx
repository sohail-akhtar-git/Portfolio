import { useEffect, useRef, useState } from "react";
import { Inline } from "./inline";
import { STAGE_LABEL } from "./schema";

// A page lives in a small card (same spot as the home intro card) and never scrolls:
// the card lists short entries; anything with more to say opens in the same card,
// with a back arrow. Long lists are split into pages: up to MAX_PER rows, fewer
// when the rows are tall or the screen is short (Rows measures and adjusts).
const MAX_PER = 5;
const SHORT = 90; // text up to this long is shown in full on its row

const isExternal = (href) => /^(https?:|mailto:)/.test(href);

function Link({ href, children }) {
  if (!href) return null;
  return (
    <a className="pc-link" href={href} {...(isExternal(href) ? { target: "_blank", rel: "noreferrer" } : {})}>
      {children}
    </a>
  );
}

// Does this item have more to show than fits on its row?
function hasMore(it, type) {
  if (type === "groups") return it.items.length > 0 || it.text.length > SHORT;
  if (it.title && it.text) return type !== "pairs" || it.text.length > SHORT;
  return it.text.length > SHORT || it.tags.length > 0 || !!it.image || (!!it.link && !!it.title);
}

// A taste of what's inside, shown under a row's title
function previewOf(it, type) {
  if (type === "groups") return it.items.join(" · ") || it.text;
  if (type === "pairs") return "";
  return it.title ? it.text : "";
}

function sectionPreview(s) {
  if (s.type === "text") return s.text.split(/\n{2,}/)[0];
  return s.items.map((it) => it.title || it.text).join(" · ");
}

function meta(it, type) {
  if (type === "groups") return it.items.length ? `${it.items.length} things` : "";
  return [it.date, it.stage && STAGE_LABEL[it.stage], it.badge && `★ ${it.badge}`].filter(Boolean).join(" · ");
}

// Turn a page into its top-level entries: titled sections become one row each;
// an untitled section's items become rows directly; untitled text becomes a note.
function entriesOf(page) {
  const notes = [];
  const rows = [];
  for (const s of page.sections) {
    if (s.type === "text" && !s.title) notes.push(s);
    else if (s.title) rows.push({ kind: "section", s });
    else s.items.forEach((it, i) => rows.push({ kind: "item", it, s, n: i }));
  }
  return { notes, rows };
}

function Pager({ page, pages, onPage }) {
  if (pages < 2) return null;
  return (
    <div className="pc-pager">
      <button onClick={() => onPage(page - 1)} disabled={page === 0} aria-label="Previous">‹</button>
      <span>{page + 1} / {pages}</span>
      <button onClick={() => onPage(page + 1)} disabled={page === pages - 1} aria-label="Next">›</button>
    </div>
  );
}

function Rows({ rows, onOpen }) {
  const listRef = useRef(null);
  const [page, setP] = useState(0);
  // Start at the real row count, so every reduction changes the list and re-measures
  const [per, setPer] = useState(() => Math.max(1, Math.min(MAX_PER, rows.length)));
  const pages = Math.ceil(rows.length / per);
  const p = Math.min(page, pages - 1);
  const shown = rows.slice(p * per, p * per + per);

  // If the card would overflow, show one row fewer per page (and add a page)
  useEffect(() => {
    const list = listRef.current;
    const card = list?.closest(".page-card");
    if (!card) return;
    const ro = new ResizeObserver(() => {
      if (card.scrollHeight > card.clientHeight + 1) setPer((n) => Math.max(2, n - 1));
    });
    ro.observe(card);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);
  return (
    <>
      <ul className="pc-rows" key={p} ref={listRef}>
        {shown.map((r, i) => {
          if (r.kind === "section") {
            const count = r.s.type === "text" ? "" : `${r.s.items.length}`;
            return (
              <li key={i}>
                <button className="pc-row pc-row--open" onClick={() => onOpen(r)}>
                  <span className="pc-row-main">
                    <strong>{r.s.title}</strong>
                    <span className="pc-preview pc-clamp"><Inline text={sectionPreview(r.s)} /></span>
                  </span>
                  {count && <span className="pc-count">{count}</span>}
                  <span className="pc-chev" aria-hidden>›</span>
                </button>
              </li>
            );
          }
          const { it, s, n } = r;
          const more = hasMore(it, s.type);
          const m = meta(it, s.type);
          const preview = previewOf(it, s.type);
          const body = (
            <>
              {s.numbered && <span className="pc-num">{String(n + 1).padStart(2, "0")}</span>}
              {it.image && s.type === "gallery" && <img className="pc-thumb" src={it.image} alt="" />}
              <span className="pc-row-main">
                {s.type === "pairs" ? (
                  <>
                    <em>{it.title}</em>
                    <span className="pc-clamp"><Inline text={it.text} /></span>
                  </>
                ) : it.title ? (
                  <>
                    <strong>{it.title}</strong>
                    {preview && <span className="pc-preview pc-clamp"><Inline text={preview} /></span>}
                    {m && s.type !== "groups" && <em>{m}</em>}
                  </>
                ) : (
                  <span className={more ? "pc-clamp" : ""}><Inline text={it.text} /></span>
                )}
              </span>
              {more && <span className="pc-chev" aria-hidden>›</span>}
            </>
          );
          return (
            <li key={i}>
              {more ? (
                <button className="pc-row pc-row--open" onClick={() => onOpen(r)}>{body}</button>
              ) : (
                <div className="pc-row">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      <Pager page={p} pages={pages} onPage={setP} />
    </>
  );
}

function ItemDetail({ it, type }) {
  const m = meta(it, type);
  return (
    <div className="pc-detail">
      {it.image && <img className="pc-img" src={it.image} alt={it.alt || it.title} />}
      {m && <p className="pc-meta">{m}</p>}
      {it.text && <p className="pc-text"><Inline text={it.text} /></p>}
      {type === "groups" && it.items.length > 0 && (
        <ul className="pc-bullets">{it.items.map((x) => <li key={x}>{x}</li>)}</ul>
      )}
      {it.tags.length > 0 && <div className="note-tags">{it.tags.map((t) => <span key={t}>{t}</span>)}</div>}
      <Link href={it.link}>{it.linkLabel || "Open ↗"}</Link>
    </div>
  );
}

function TextDetail({ s }) {
  return (
    <div className="pc-detail">
      {s.text.split(/\n{2,}/).map((para, i) => <p key={i} className="pc-text"><Inline text={para} /></p>)}
      <Link href={s.link}>Read more →</Link>
    </div>
  );
}

function Note({ s, onOpen }) {
  const long = s.text.length > 160;
  return (
    <div className={`pc-note${s.style === "hand" ? " pc-note--hand" : ""}`}>
      <p className={long ? "pc-clamp3" : ""}><Inline text={s.text.split(/\n{2,}/)[0]} /></p>
      {long ? (
        <button className="pc-link" onClick={() => onOpen({ kind: "text", s })}>Read more →</button>
      ) : (
        <Link href={s.link}>Have a look →</Link>
      )}
    </div>
  );
}

export default function PageCard({ page, stageBadge }) {
  // Views opened inside the page, deepest last. Each one is its own card, stacked
  // over the one before it; earlier cards peek out behind and take you back.
  const [stack, setStack] = useState([]);
  const open = (v) => setStack((st) => [...st, v]);
  const backTo = (depth) => setStack((st) => st.slice(0, depth));

  const render = (view) => {
    if (!view) {
      const { notes, rows } = entriesOf(page);
      return {
        title: page.title,
        kicker: page.kicker,
        content: (
          <>
            {stageBadge}
            {notes.filter((n) => n.style !== "hand").map((n, i) => <Note key={`n${i}`} s={n} onOpen={open} />)}
            <Rows rows={rows} onOpen={open} />
            {notes.filter((n) => n.style === "hand").map((n, i) => <Note key={`h${i}`} s={n} onOpen={open} />)}
          </>
        ),
      };
    }
    if (view.kind === "section") {
      return {
        title: view.s.title,
        content: view.s.type === "text" ? (
          <TextDetail s={view.s} />
        ) : (
          <Rows rows={view.s.items.map((it, n) => ({ kind: "item", it, s: view.s, n }))} onOpen={open} />
        ),
      };
    }
    if (view.kind === "text") return { title: page.title, content: <TextDetail s={view.s} /> };
    return { title: view.it.title || view.s.title || page.title, content: <ItemDetail it={view.it} type={view.s.type} /> };
  };

  const layers = [null, ...stack].map(render);
  const topIndex = layers.length - 1;

  return (
    <div className="pc-stack" style={{ "--depth": topIndex }}>
      {layers.map((layer, i) => {
        const isTop = i === topIndex;
        return (
          <section
            key={`${i}-${layer.title}`}
            className={`page-card pc-layer${isTop ? " pc-layer--top" : " pc-layer--under"}`}
            style={{ "--i": i }}
            aria-label={layer.title}
          >
            <header className="pc-head" inert={!isTop || undefined}>
              {isTop && i > 0 && <button className="pc-back" onClick={() => backTo(i - 1)} aria-label="Back">←</button>}
              <div className="pc-head-text">
                {i === 0 && layer.kicker && <p className="pc-kicker">{layer.kicker}</p>}
                <h2 className={`pc-title${i > 0 ? " pc-title--sub" : ""}`}>{layer.title}</h2>
              </div>
            </header>
            <div className="pc-body" inert={!isTop || undefined}>{layer.content}</div>
            {!isTop && <button className="pc-peek" onClick={() => backTo(i)} aria-label={`Back to ${layer.title}`} />}
          </section>
        );
      })}
    </div>
  );
}
