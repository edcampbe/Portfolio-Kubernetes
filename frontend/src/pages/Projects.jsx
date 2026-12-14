import { useProjects } from "../services/usePortfolioData";


const statusColor = { "Live": "var(--green)", "Local demo": "var(--green)", "In Progress": "var(--blue)", "Archived": "var(--text-dim)" };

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
            {p.github && <a href={p.github} target="_blank" rel="noreferrer" style={{ fontSize: "0.75rem", color: "var(--green)", textDecoration: "none" }}>View repository ↗</a>}
          </div>
        ))}
      </div>
    </section>
  );
}
