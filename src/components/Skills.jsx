export default function Skills({ skills }) {
  return (
    <section className="animate-in">
      <div className="section-header">
        <span className="section-num">04</span>
        <h2 className="section-title"><span>Skills</span></h2>
      </div>

      <div className="skills-grid">
        {skills.map((group, i) => (
          <div key={group.category} className="skill-group" style={{ animationDelay: `${i * 80 + 100}ms` }} data-hover>
            <div className="skill-group-label">{group.category}</div>
            <div className="skill-items">
              {group.items.map((item) => (
                <div key={item} className="skill-item">
                  <span className="skill-dot" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="section-label">004 — Stack</div>
    </section>
  );
}
