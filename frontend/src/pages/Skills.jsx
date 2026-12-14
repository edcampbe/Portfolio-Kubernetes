import { useSkills } from "../services/usePortfolioData";


export default function Skills() {
  const skills = useSkills();

  const rated = skills.filter(skill => Number.isFinite(skill.level));
  const categories = [...new Set(rated.map(skill => skill.category))];
  const groups = skills.reduce((result, skill) => {
    if (!Number.isFinite(skill.level)) (result[skill.category] ??= []).push(skill);
    return result;
  }, {});

  return (
    <section>
      <p className="section-label">// skills</p>
      <h2 className="section-title">Skills</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
        {categories.map(cat => (
          <div key={cat}>
            <p style={{ fontSize: "0.72rem", color: "var(--green)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "1rem" }}>{cat}</p>
            <div className="grid-2">
              {rated.filter(s => s.category === cat).map(s => (
                <div key={s.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem" }}>
                    <span style={{ fontSize: "0.82rem" }}>{s.name}</span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>{s.level}%</span>
                  </div>
                  <div className="skill-bar-track">
                    <div className="skill-bar-fill" style={{ width: `${s.level}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <h3 className="section-title" style={{ margin: "3rem 0 1.5rem", fontSize: "1.65rem" }}>Tools &amp; practices</h3>
      <div className="grid-2">
        {Object.entries(groups).map(([category, items]) => (
          <article className="card" key={category}>
            <h4 style={{ marginBottom: "0.85rem" }}>{category}</h4>
            {items.map(item => <span className="tag" key={item.id}>{item.name}</span>)}
          </article>
        ))}
      </div>
    </section>
  );
}
