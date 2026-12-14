import { useState } from "react";
import { useSkills } from "../services/usePortfolioData";

export default function Skills() {
  const skills = useSkills();

  const [grouped, setGrouped] = useState(false);
  const rated = skills.filter(skill => Number.isFinite(skill.level))
    .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name));
  const sections = new Map();
  const groups = new Map();
  for (const skill of rated) {
    const category = grouped ? skill.ratingCategory ?? skill.category : "All skills";
    if (!sections.has(category)) sections.set(category, []);
    sections.get(category).push(skill);
  }
  for (const skill of skills) {
    const category = skill.toolCategory ?? skill.category;
    if (Number.isFinite(skill.level) && !skill.ratingCategory && !skill.toolCategory) continue;
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(skill);
  }

  return (
    <section>
      <p className="section-label">// skills</p>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
        <h2 className="section-title" style={{ margin: 0 }}>Skills</h2>
        <div role="group" aria-label="Skills view">
          {["Highest first", "By category"].map((label, index) => (
            <button key={label} type="button" aria-pressed={grouped === Boolean(index)}
              className={grouped === Boolean(index) ? "nav-btn active" : "nav-btn"}
              onClick={() => setGrouped(Boolean(index))}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
        {[...sections].map(([cat, items]) => (
          <div key={cat}>
            {grouped && <p style={{ fontSize: "0.72rem", color: "var(--green)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "1rem" }}>{cat}</p>}
            <div className="grid-2">
              {items.map(s => (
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
        {[...groups].map(([category, items]) => (
          <article className="card" key={category}>
            <h4 style={{ marginBottom: "0.85rem" }}>{category}</h4>
            {items.map(item => <span className="tag" key={item.id}>{item.name}</span>)}
          </article>
        ))}
      </div>
    </section>
  );
}
