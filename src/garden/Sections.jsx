// One renderer per section type. Pages are just a list of these, defined in the data.
import { Inline } from "./inline";
import { STAGE_LABEL } from "./schema";

const isExternal = (href) => /^(https?:|mailto:)/.test(href);

function Link({ href, children, className = "note-link" }) {
  if (!href) return null;
  return (
    <a className={className} href={href} {...(isExternal(href) ? { target: "_blank", rel: "noreferrer" } : {})}>
      {children}
    </a>
  );
}

function Tags({ tags }) {
  if (!tags.length) return null;
  return <div className="note-tags">{tags.map((t) => <span key={t}>{t}</span>)}</div>;
}

function Text({ s }) {
  return (
    <div className={`sec-text${s.style === "hand" ? " sec-text--hand" : ""}`}>
      {s.text.split(/\n{2,}/).map((para, i) => <p key={i}><Inline text={para} /></p>)}
      <Link href={s.link}>Read more →</Link>
    </div>
  );
}

function List({ s }) {
  const Tag = s.numbered ? "ol" : "ul";
  return (
    <Tag className="me-log">
      {s.items.map((it, i) => (
        <li key={i}>
          {s.numbered && <span>{String(i + 1).padStart(2, "0")}</span>}
          <div className="li-body">
            {it.title && <strong>{it.title}</strong>}
            {it.text && <p><Inline text={it.text} /></p>}
            {(it.date || it.stage) && (
              <p className="li-meta">
                {it.date}{it.date && it.stage ? " · " : ""}{it.stage && STAGE_LABEL[it.stage]}
              </p>
            )}
            <Tags tags={it.tags} />
            <Link href={it.link}>{it.linkLabel || "Link ↗"}</Link>
          </div>
        </li>
      ))}
    </Tag>
  );
}

function Cards({ s }) {
  return (
    <div className="built-grid">
      {s.items.map((it, i) => (
        <article key={i} className="built-card">
          {it.image && <img className="card-img" src={it.image} alt={it.alt} loading="lazy" />}
          {(it.date || it.badge || it.stage) && (
            <div className="built-top">
              <span className="built-year">{it.date || (it.stage && STAGE_LABEL[it.stage])}</span>
              {it.badge && <span className="built-star">★ {it.badge}</span>}
            </div>
          )}
          {it.title && <h3>{it.title}</h3>}
          {it.text && <p><Inline text={it.text} /></p>}
          <Tags tags={it.tags} />
          <Link href={it.link}>{it.linkLabel || "See it ↗"}</Link>
        </article>
      ))}
    </div>
  );
}

function Groups({ s }) {
  return (
    <div className="me-interests">
      {s.items.map((g, i) => (
        <section key={i} className="me-group">
          {g.title && <h3>{g.title}</h3>}
          {g.items.length ? (
            <ul>{g.items.map((it) => <li key={it}>{it}</li>)}</ul>
          ) : (
            <p><Inline text={g.text} /></p>
          )}
        </section>
      ))}
    </div>
  );
}

function Trail({ s }) {
  return (
    <ol className="trail">
      {s.items.map((t, i) => (
        <li key={i} className="trail-stop">
          <span className="trail-pin" aria-hidden />
          <div>
            {t.date && <p className="trail-when">{t.date}</p>}
            {t.title && <h3>{t.title}</h3>}
            {t.text && <p className="trail-note"><Inline text={t.text} /></p>}
            {t.image && <img className="trail-img" src={t.image} alt={t.alt} loading="lazy" />}
            <Link href={t.link}>{t.linkLabel || "More ↗"}</Link>
          </div>
        </li>
      ))}
    </ol>
  );
}

// Label → value rows, e.g. /uses: "Editor" → "Android Studio"
function Pairs({ s }) {
  return (
    <dl className="pairs">
      {s.items.map((p, i) => (
        <div key={i} className="pair">
          <dt>{p.title}</dt>
          <dd>
            <Inline text={p.text} />
            {p.link && <> <Link href={p.link}>↗</Link></>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Gallery({ s }) {
  return (
    <div className="gallery">
      {s.items.filter((p) => p.image).map((p, i) => (
        <figure key={i} className="polaroid" style={{ "--tilt": `${((i * 37) % 7) - 3}deg` }}>
          <img src={p.image} alt={p.alt || p.title} loading="lazy" />
          {(p.title || p.text) && <figcaption>{p.title || p.text}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

const RENDERERS = { text: Text, list: List, cards: Cards, groups: Groups, trail: Trail, pairs: Pairs, gallery: Gallery };

export default function Sections({ sections }) {
  return sections.map((s, i) => {
    const Render = RENDERERS[s.type];
    return (
      <section key={i} className={`sec sec--${s.type}`}>
        {s.title && <h3 className="page-sub">{s.title}</h3>}
        <Render s={s} />
      </section>
    );
  });
}
