import { useRef } from "react";
import Chars from "../Chars";
import { pad, pinnedTimeline, resolveAsset, useScene } from "../core";

function CasesTitle({ count }) {
  const ref = useRef(null);
  useScene(ref, ({ scroller, q, m, el, audio }) => {
    pinnedTimeline(scroller, el, 120, { onEnter: () => audio.whoosh() })
      .from(q(".ct-title .ch"), { opacity: 0, yPercent: m(120), stagger: 0.05, duration: 0.6, ease: "power4.out" })
      .from(q(".ct-meta > *"), { opacity: 0, y: m(12), stagger: 0.12, duration: 0.4 }, 0.3)
      .from(q(".ct-stamp"), { opacity: 0, scale: m(1.8) + 1, rotate: m(-14) - 6, duration: 0.35, ease: "power4.in" }, 0.6)
      .to({}, { duration: 0.6 })
      .to(q(".ct-inner"), { opacity: 0, scale: m(0.15) + 1, duration: 0.5, ease: "power2.in" });
  });

  return (
    <section className="cine-scene cases-title" ref={ref} data-nav="4" data-dur="3.5" aria-label="Case files">
      <div className="ct-inner">
        <p className="cine-kicker">SC 06 // ON RECORD</p>
        <h2 className="ct-title"><Chars text="CASE FILES" /></h2>
        <div className="ct-meta">
          <span>{pad(count)} FILES ON RECORD</span>
          <span>CLEARANCE: PUBLIC</span>
        </div>
        <span className="ct-stamp">DECLASSIFIED</span>
      </div>
    </section>
  );
}

function CaseFile({ file, project, index }) {
  const ref = useRef(null);
  const img = resolveAsset(project?.image);

  useScene(ref, ({ scroller, q, m, el, audio, reduced }) => {
    const dir = index % 2 ? -1 : 1;
    const tl = pinnedTimeline(scroller, el, 230);

    tl.fromTo(q(".case-media"), { clipPath: reduced ? "inset(0% 0 0% 0)" : "inset(50% 0 50% 0)", opacity: reduced ? 0 : 1 }, { clipPath: "inset(0% 0 0% 0)", opacity: 1, duration: 0.9, ease: "expo.inOut" }, 0)
      .fromTo(q(".case-media img"), { scale: m(0.35) + 1.08 }, { scale: 1.08, duration: 2.2, ease: "power2.out" }, 0)
      .from(q(".case-hud > *"), { opacity: 0, stagger: 0.08, duration: 0.3 }, 0.6)
      .from(q(".case-top > *"), { opacity: 0, x: m(-20 * dir), stagger: 0.1, duration: 0.4 }, 0.4)
      .from(q(".case-codename > span"), { yPercent: m(110), opacity: 0, duration: 0.7, ease: "power4.out" }, 0.5)
      .from(q(".case-title"), { opacity: 0, duration: 0.4 }, 0.8)
      .from(q(".case-logline"), { opacity: 0, y: m(14), duration: 0.5 }, 0.9)
      .from(q(".case-stakes"), { opacity: 0, duration: 0.5 }, 1.05)
      .from(q(".case-facts > div"), { opacity: 0, y: m(10), stagger: 0.07, duration: 0.35 }, 1.1)
      .from(q(".case-highlight"), { opacity: 0, x: m(-16), duration: 0.4 }, 1.35)
      .from(q(".case-lesson"), { opacity: 0, duration: 0.5 }, 1.5)
      .from(q(".case-tags li, .case-link"), { opacity: 0, stagger: 0.05, duration: 0.3 }, 1.55)
      .fromTo(q(".case-status"), { opacity: 0, scale: m(2.2) + 1, rotate: m(-18) - 4 }, { opacity: 1, scale: 1, rotate: -4, duration: 0.3, ease: "power4.in" }, 1.7)
      .call(() => audio.hit(), null, 2)
      .to({}, { duration: 1.1 })
      // Exit: punch into the frame while the copy slides off.
      .to(q(".case-media img"), { scale: m(0.5) + 1.08, duration: 0.8, ease: "power2.in" }, ">")
      .to(q(".case-media"), { opacity: 0, duration: 0.8, ease: "power2.in" }, "<")
      .to(q(".case-body"), { opacity: 0, x: m(-60 * dir), duration: 0.6, ease: "power2.in" }, "<");
  });

  const year = project?.year;

  return (
    <section
      className={`cine-scene case${index % 2 ? " case--flip" : ""}`}
      ref={ref}
      data-nav="4"
      data-dur="10"
      aria-label={project?.title || file.codename}
    >
      <div className="case-media">
        {img && <img src={img} alt={project?.title || ""} loading="lazy" />}
        <div className="case-grade" />
        <div className="case-scan" />
        <div className="case-cross" aria-hidden="true" />
        <div className="case-hud" aria-hidden="true">
          <span>{file.caseNumber}</span>
          <span>REF // {file.id.toUpperCase()}</span>
          {year && <span>YR {year}</span>}
        </div>
      </div>

      <div className="case-body">
        <div className="case-top">
          <span className="case-num">{file.caseNumber}</span>
          <span className="case-class">{file.classification}</span>
        </div>
        <h2 className="case-codename"><span>{file.codename}</span></h2>
        {project?.title && <p className="case-title">FILE: {project.title}</p>}
        <p className="case-logline">{file.logline}</p>
        {file.stakes && <p className="case-stakes">{file.stakes}</p>}

        {file.keyFacts?.length > 0 && (
          <dl className="case-facts">
            {file.keyFacts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {file.highlight && (
          <p className="case-highlight">
            <span>KEY OUTPUT</span>
            {file.highlight}
          </p>
        )}
        {file.lessonQuote && <blockquote className="case-lesson">“{file.lessonQuote}”</blockquote>}

        <div className="case-foot">
          {project?.tags?.length > 0 && (
            <ul className="case-tags">
              {project.tags.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
          {project?.link && (
            <a className="case-link" href={project.link} target="_blank" rel="noreferrer" data-magnetic>
              OPEN FILE ↗
            </a>
          )}
        </div>

        <span className={`case-status case-status--${file.status.toLowerCase()}`}>{file.status}</span>
      </div>
    </section>
  );
}

export default function Cases({ files, projects }) {
  return (
    <>
      <CasesTitle count={files.length} />
      {files.map((f, i) => (
        <CaseFile key={f.id} file={f} index={i} project={projects.find((p) => p.id === f.id)} />
      ))}
    </>
  );
}
