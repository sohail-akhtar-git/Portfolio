import { useState } from "react";

function ProjectDetail({ project, onBack }) {
  const d = project.detail;
  return (
    <div className="proj-detail animate-in">
      <button className="proj-back" onClick={onBack} data-hover>
        ← Projects
      </button>

      <div className="proj-detail-header">
        <div className="proj-detail-meta">
          <span className="proj-detail-type">{d.type}</span>
          <span className="proj-detail-divider">·</span>
          <span className="proj-detail-year">{project.year}</span>
          <span className="proj-detail-divider">·</span>
          <span className="proj-detail-year">{d.duration}</span>
        </div>
        <h2 className="proj-detail-title">{project.title}</h2>
        <p className="proj-detail-role">
          <span className="proj-detail-label">Role</span> {d.role}
        </p>
        <p className="proj-detail-role">
          <span className="proj-detail-label">Team</span> {d.team}
        </p>
        <div className="proj-tags" style={{ marginTop: "16px" }}>
          {project.tags.map(t => <span key={t} className="tag">{t}</span>)}
        </div>
      </div>

      <div className="proj-detail-body">
        {/* Why */}
        <div className="proj-detail-block">
          <h3 className="proj-detail-block-title">Why I built this</h3>
          <p className="proj-detail-text">{d.why}</p>
        </div>

        {/* What I built */}
        <div className="proj-detail-block">
          <h3 className="proj-detail-block-title">What I built</h3>
          <ul className="proj-detail-list">
            {d.built.map((item, i) => (
              <li key={i} className="proj-detail-list-item">
                <span className="proj-detail-bullet">→</span> {item}
              </li>
            ))}
          </ul>
        </div>

        {/* What I improved */}
        <div className="proj-detail-block">
          <h3 className="proj-detail-block-title">What I fixed &amp; improved</h3>
          <ul className="proj-detail-list">
            {d.improved.map((item, i) => (
              <li key={i} className="proj-detail-list-item">
                <span className="proj-detail-bullet">→</span> {item}
              </li>
            ))}
          </ul>
        </div>

        {/* What I learned */}
        <div className="proj-detail-block">
          <h3 className="proj-detail-block-title">What I learned</h3>
          <ul className="proj-detail-list">
            {d.learned.map((item, i) => (
              <li key={i} className="proj-detail-list-item">
                <span className="proj-detail-bullet">→</span> {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {project.link && (
        <a href={project.link} className="proj-detail-link" target="_blank" rel="noreferrer" data-hover>
          View Project ↗
        </a>
      )}
    </div>
  );
}

export default function Projects({ projects }) {
  const [selected, setSelected] = useState(null);
  const [transition, setTransition] = useState("idle");

  const openProject = (project) => {
    setTransition("out");
    setTimeout(() => {
      setSelected(project);
      setTransition("in");
      setTimeout(() => setTransition("idle"), 400);
    }, 280);
  };

  const closeProject = () => {
    setTransition("out");
    setTimeout(() => {
      setSelected(null);
      setTransition("in");
      setTimeout(() => setTransition("idle"), 400);
    }, 280);
  };

  const sorted = [...projects].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  return (
    <section className="animate-in">
      <div
        className={`proj-view-wrap${transition === "out" ? " proj-view--out" : ""}${transition === "in" ? " proj-view--in" : ""}`}
      >
        {selected ? (
          <ProjectDetail project={selected} onBack={closeProject} />
        ) : (
          <>
            <div className="section-header">
              <span className="section-num">03</span>
              <h2 className="section-title"><span>Projects</span></h2>
            </div>

            <div className="project-list">
              {sorted.map((p, i) => (
                <div
                  key={p.id}
                  className="project-row"
                  style={{ animationDelay: `${i * 80 + 100}ms` }}
                  onClick={() => openProject(p)}
                  data-hover
                >
                  <span className="proj-num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="proj-main">
                    <div className="proj-title-row">
                      <span className="proj-title">{p.title}</span>
                      {p.featured && <span className="featured-badge">Featured</span>}
                    </div>
                    <p className="proj-desc">{p.description}</p>
                    <div className="proj-tags">
                      {p.tags.map(t => <span key={t} className="tag">{t}</span>)}
                    </div>
                  </div>
                  <div className="proj-aside">
                    <div className="proj-year">{p.year}</div>
                    <span className="proj-arrow">↗</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="section-label">003 — Work</div>
    </section>
  );
}