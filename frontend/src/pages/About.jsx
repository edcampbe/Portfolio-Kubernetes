import { useProjects } from "../services/usePortfolioData";
export default function About({ setPage }) {
  const projects = useProjects();

  return (
    <section>
      <div style={{ marginBottom: "4rem" }}>
        <p className="section-label">// about me</p>
        <h1 style={{ fontFamily: "var(--font-sans)", fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 800, lineHeight: 1.05, marginBottom: "1.5rem" }}>
          Edward<br /><span className="green">Campbell</span>
        </h1>
        <div className="terminal" style={{ maxWidth: 560, marginBottom: "2rem" }}>
          <p className="terminal-prompt">whoami</p>
          <p style={{ color: "var(--text-dim)", marginTop: "0.5rem" }}>
            Senior Software Engineer <span className="green">@</span> Booz Allen Hamilton
          </p>
          <p className="terminal-prompt" style={{ marginTop: "1rem" }}>cat about.txt</p>
          <p style={{ color: "var(--text-dim)", marginTop: "0.5rem", lineHeight: 1.8 }}>
            8+ years building production systems. CS grad from Utica University.
            I build APIs and data platforms with C#, .NET Core, SQL Server, and Azure.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button className="btn" onClick={() => setPage("projects")}>view_projects()</button>
          <button className="btn btn-ghost" onClick={() => setPage("resume")}>resume()</button>
        </div>
      </div>

      <div className="grid-2 stats" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", marginBottom: "3rem" }}>
        {[
          { label: "Years Experience", value: "8+",         color: "var(--green)" },
          { label: "Current Role",     value: "Senior Software Engineer / SWE 3",     color: "var(--blue)" },
        ].map(s => (
          <div className="card" key={s.label}>
            <p style={{ fontSize: s.label === "Current Role" ? "1.25rem" : "1.75rem", fontWeight: 700, color: s.color, fontFamily: "var(--font-sans)" }}>{s.value}</p>
            <p style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginTop: "0.25rem", letterSpacing: "0.1em" }}>{s.label.toUpperCase()}</p>
          </div>
        ))}
        <CertificationBadges />
      </div>

      <div className="card">
        <a className="green" href={projects[0].github}>Explore my Kubernetes architecture ↗</a><br/><br/>
        <p className="section-label" style={{ marginBottom: "1rem" }}>// selected_projects</p>
        {projects.map(p => (
          <div key={p.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <span><span className="green">→</span> {p.name}</span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>{p.stack.join(" · ")}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const badges = [
  {
    label: "Azure", title: "Microsoft Certified: Azure Fundamentals",
    rim: "#88ecff", shade: "#235ce0", shape: "M32 3 57 17 57 47 32 61 7 47 7 17Z",
    symbol: <path fill="white" d="M17 44 27 18H37L47 44H38L35 39H26L31 33H37L32 22 25 44Z" />,
  },
  {
    label: "AWS", title: "AWS Certified Cloud Practitioner",
    rim: "#ffe89c", shade: "#c4620d", shape: "M32 2 42 10 55 10 55 23 63 32 55 41 55 54 42 54 32 62 22 54 9 54 9 41 1 32 9 23 9 10 22 10Z",
    symbol: <g fill="white">
      <path d="M22 36a6 6 0 0 1 0-12 10 10 0 0 1 19 1 6 6 0 0 1 1 11Z" />
      <path d="M19 40Q32 49 45 40" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </g>,
  },
  {
    label: "Sec+", title: "CompTIA Security+",
    rim: "#ffb3bf", shade: "#bd2147", shape: "M32 3 58 12 55 36Q52 50 32 62 12 50 9 36L6 12Z",
    symbol: <path d="M29 19H35V28H44V34H35V43H29V34H20V28H29Z" fill="white" />,
  },
];

function CertificationBadges() {
  return (
    <div className="card badge-case">
      <div className="badges">
        {badges.map(({ label, title, rim, shade, shape, symbol }, i) => (
          <figure key={label} title={title}>
            <svg viewBox="0 0 64 64" role="img" aria-label={title}>
              <defs>
                <linearGradient id={`gem${i}`} x2="0.35" y2="1">
                  <stop stopColor="#fff" />
                  <stop offset=".32" stopColor={rim} />
                  <stop offset=".68" stopColor={shade} />
                  <stop offset="1" stopColor={rim} />
                </linearGradient>
              </defs>
              <path d={shape} fill={`url(#gem${i})`} stroke={rim} strokeLinejoin="round" />
              <path d={shape} transform="translate(5.76 5.76) scale(.82)" fill="#101b32" stroke="#17243d" />
              <path d={shape} transform="translate(8 8) scale(.75)" fill={shade} fillOpacity=".64" stroke={rim} strokeWidth="2" />
              {symbol}
              <path d="M14 21 32 11 46 18 19 31Z" fill="white" opacity=".15" />
            </svg>
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
      <p className="section-label">Certifications</p>
    </div>
  );
}
