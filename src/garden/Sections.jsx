import { useState } from "react";
import { Inline } from "./inline";
import { STAGE_LABEL } from "./schema";

// A page lives in a small card (same spot as the home intro card) and never scrolls:
// the card lists short entries; anything with more to say opens in the same card,
// with a back arrow. Long lists are split into pages of PER rows.
const PER = 6;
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
  const [p, setP] = useState(0);
  const pages = Math.ceil(rows.length / PER);
  const shown = rows.slice(p * PER, p * PER + PER);
  return (
    <>
      <ul className="pc-rows" key={p}>
        {shown.map((r, i) => {
          if (r.kind === "section") {
            const count = r.s.type === "text" ? "" : `${r.s.items.length}`;
            return (
              <li key={i}>
                <button className="pc-row pc-row--open" onClick={() => onOpen(r)}>
                  <span className="pc-row-main"><strong>{r.s.title}</strong></span>
                  {count && <span className="pc-count">{count}</span>}
                  <span className="pc-chev" aria-hidden>›</span>
                </button>
              </li>
            );
          }
          const { it, s, n } = r;
          const more = hasMore(it, s.type);
          const m = meta(it, s.type);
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
                    {m && <em>{m}</em>}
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
  // A stack of views: the page itself, then whatever was opened inside it
  const [stack, setStack] = useState([]);
  const view = stack[stack.length - 1];
  const open = (v) => setStack((st) => [...st, v]);
  const back = () => setStack((st) => st.slice(0, -1));

  let title = page.title;
  let content;
  if (!view) {
    const { notes, rows } = entriesOf(page);
    content = (
      <>
        {stageBadge}
        {notes.filter((n) => n.style !== "hand").map((n, i) => <Note key={`n${i}`} s={n} onOpen={open} />)}
        <Rows rows={rows} onOpen={open} />
        {notes.filter((n) => n.style === "hand").map((n, i) => <Note key={`h${i}`} s={n} onOpen={open} />)}
      </>
    );
  } else if (view.kind === "section") {
    title = view.s.title;
    content = view.s.type === "text" ? (
      <TextDetail s={view.s} />
    ) : (
      <Rows rows={view.s.items.map((it, n) => ({ kind: "item", it, s: view.s, n }))} onOpen={open} />
    );
  } else if (view.kind === "text") {
    content = <TextDetail s={view.s} />;
  } else {
    title = view.it.title || view.s.title || page.title;
    content = <ItemDetail it={view.it} type={view.s.type} />;
  }

  return (
    <section className="page-card" aria-label={page.title}>
      <header className="pc-head">
        {view && <button className="pc-back" onClick={back} aria-label="Back">←</button>}
        <div className="pc-head-text">
          {!view && page.kicker && <p className="pc-kicker">{page.kicker}</p>}
          <h2 className={`pc-title${view ? " pc-title--sub" : ""}`}>{title}</h2>
        </div>
      </header>
      <div className="pc-body" key={stack.length}>{content}</div>
    </section>
  );
}
