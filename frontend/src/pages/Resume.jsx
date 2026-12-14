import { useResume } from "../services/usePortfolioData";

const statusColor = { "Completed": "var(--green)", "In Progress": "var(--blue)", "Planned": "var(--text-dim)" };

export default function Resume() {
  const data = useResume();

  return (
    <section>
      <p className="section-label">// resume</p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "2.5rem" }}>
        <h2 className="section-title" style={{ marginBottom: 0 }}>Experience</h2>
        <a className="btn" href="https://www.linkedin.com/in/edcampbe/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
      </div>

      <p style={{ marginBottom: "1.5rem", lineHeight: 1.7 }}>{data.summary}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginBottom: "3rem" }}>
        {data.experience.map(exp => (
          <div className="card" key={exp.id}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <div>
                <p style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: "1.1rem" }}>{exp.role}</p>
                <p style={{ color: "var(--green)", fontSize: "0.85rem", marginTop: "0.1rem" }}>{exp.company}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "0.78rem", color: "var(--text-dim)" }}>{exp.period}</p>
                <p style={{ fontSize: "0.78rem", color: "var(--text-dim)" }}>{exp.location}</p>
              </div>
            </div>
            <ul style={{ paddingLeft: "1rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {(exp.bullets ?? []).map((b, i) => (
                <li key={i} style={{ fontSize: "0.85rem", color: "var(--text-dim)", lineHeight: 1.6 }}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="section-title" style={{ fontSize: "1.75rem" }}>Selected projects</h2>
      <div className="grid-2" style={{ marginBottom: "3rem" }}>
        {data.projects?.map(project => (
          <article className="card" key={project.name}>
            <h3 style={{ fontSize: "1rem" }}>{project.name}</h3>
            <p className="green" style={{ margin: "0.6rem 0", fontSize: "0.8rem" }}>{project.period}</p>
            <p style={{ color: "var(--text-dim)", lineHeight: 1.6, fontSize: "0.85rem" }}>{project.description}</p>
          </article>
        ))}
      </div>

      <p className="section-label">// education</p>
      <h2 className="section-title" style={{ fontSize: "1.75rem" }}>Education</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "3rem" }}>
        {data.education.map(edu => (
          <div className="card" key={edu.id} style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap" }}>
            <div>
              <p style={{ fontFamily: "var(--font-sans)", fontWeight: 700 }}>{edu.institution}</p>
              <p style={{ color: "var(--blue)", fontSize: "0.85rem", marginTop: "0.2rem" }}>{edu.degree}</p>
            </div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-dim)", alignSelf: "center" }}>{edu.year}</p>
          </div>
        ))}
      </div>

      <p className="section-label">// certifications</p>
      <h2 className="section-title" style={{ fontSize: "1.75rem" }}>Certs</h2>
      <div className="grid-2">
        {data.certifications.map(cert => (
          <div className="card" key={cert.id} style={{ display: "flex", justifyContent: "space-between", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
            <p style={{ fontSize: "0.85rem" }}>{cert.name}{cert.issued && <small style={{ display: "block", marginTop: "0.4rem" }}>Issued {cert.issued}</small>}</p>
            <span style={{ fontSize: "0.7rem", color: statusColor[cert.status], border: `1px solid ${statusColor[cert.status]}`, padding: "0.2rem 0.5rem", borderRadius: "3px", whiteSpace: "nowrap" }}>
              {cert.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
