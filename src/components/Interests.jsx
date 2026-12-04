export default function Interests({ interests }) {
  return (
    <section className="animate-in">
      <div className="section-header">
        <span className="section-num">06</span>
        <h2 className="section-title"><span>Beyond Code</span></h2>
      </div>

      <div className="interests-wrap">
        {interests.map((block, i) => (
          <div key={block.category} className="interest-block" style={{ animationDelay: `${i * 100 + 100}ms` }}>
            <div className="interest-cat">{block.category}</div>
            <div className="interest-items">
              {block.items.map((item) => (
                <span key={item} className="interest-tag" data-hover>{item}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="section-label">006 — Human</div>
    </section>
  );
}
