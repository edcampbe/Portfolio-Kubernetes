import { useProjects } from "../services/usePortfolioData";


const statusColor = { "Planned": "var(--purple)", "Live": "var(--green)", "Local demo": "var(--green)", "In Progress": "var(--blue)", "Archived": "var(--text-dim)" };

export default function Projects() {
  const projects = useProjects();

  return (
    <section>
      <p className="section-label">// projects</p>
      <h2 className="section-title">Projects</h2>

      <div className="grid-2">
        {projects.map(p => (
          <div className="card" key={p.id} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <p style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: "1rem" }}>{p.name}</p>
              <span style={{ fontSize: "0.68rem", color: statusColor[p.status], border: `1px solid ${statusColor[p.status]}`, padding: "0.15rem 0.45rem", borderRadius: "3px", whiteSpace: "nowrap", marginLeft: "0.5rem" }}>{p.status}</span>
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-dim)", lineHeight: 1.6 }}>{p.description}</p>
            <div style={{ marginTop: "auto" }}>{p.stack.map(t => <span className="tag" key={t}>{t}</span>)}</div>
            {(p.github || p.swagger) && (
              <div style={{ display: "flex", gap: "0.75rem 1.25rem", flexWrap: "wrap", fontSize: "0.8rem" }}>
                {p.github && <a className="green" href={p.github} target="_blank" rel="noreferrer" aria-label={p.name + " repository"}>View repository ↗</a>}
                {p.swagger && <a className="green" href={p.swagger} target="_blank" rel="noreferrer">Open Swagger UI ↗</a>}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
