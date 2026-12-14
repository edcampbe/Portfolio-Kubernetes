import { useEffect, useState } from "react";
import { projectsApi, resumeApi, skillsApi } from "./api";
import projects from "../data/projects.json";
import resume from "../data/resume.json";
import skills from "../data/skills.json";

// Keep the API and bundled ID spaces separate, even on a newly seeded database.
function merge(defaults, rows, identity = item => item.name, combine = (base, row) => ({ ...base, ...row })) {
  const key = item => identity(item)?.trim().toLowerCase();
  const records = new Map(defaults.map(item => [key(item), item]));
  if (!Array.isArray(rows)) return defaults;
  for (const row of rows) {
    if (!row || !key(row)) continue;
    const base = records.get(key(row));
    const value = base ? combine(base, row) : row;
    records.set(key(row), { ...value, id: "api-" + row.id });
  }
  return [...records.values()];
}

function mergeProjects(rows) {
  return merge(projects, rows, undefined, (base, row) => ({
    ...base, ...row, github: row.github || base.github,
  })).map(item => ({
    ...item, stack: Array.isArray(item.stack) ? item.stack : [],
  }));
}

function mergeSkills(rows) {
  const legacy = { Java: 90, "C# / .NET": 80, "Spring Boot": 90 };
  return merge(skills, rows, undefined, (base, row) => ({
    ...base, ...row, level: legacy[base.name] === row.level ? base.level : row.level,
  }));
}

function mergeResume(data) {
  const aliases = {
    "AZ-900 Azure Fundamentals": "Microsoft Certified: Azure Fundamentals",
    "AWS Cloud Practitioner": "AWS Certified Cloud Practitioner",
  };
  const experience = merge(resume.experience, data.experience,
    item => item.company === "ASG Inc." ? "ASG" : item.company,
    (base, row) => {
      // Old data.sql supplied two placeholder records without bullets.
      const oldSeed = (row.company === "Booz Allen Hamilton" && row.period === "2024 — Present")
        || (row.company === "ASG Inc." && row.period === "2018 — 2024");
      return {
        ...base, ...(oldSeed ? {} : row),
        bullets: row.bullets?.length ? row.bullets : base.bullets,
      };
    });
  return {
    ...resume,
    experience,
    education: merge(resume.education, data.education, item => item.institution + "|" + item.degree),
    certifications: merge(resume.certifications, data.certifications,
      item => aliases[item.name] ?? item.name,
      (base, row) => ({
        ...base, ...row, name: base.name,
        status: row.name === "AZ-900 Azure Fundamentals" && row.status === "In Progress"
          ? base.status : row.status,
      })),
  };
}

function usePortfolioData(defaults, load, combine) {
  const [data, setData] = useState(defaults);
  useEffect(() => {
    let active = true;
    load().then(rows => {
      if (active && rows) setData(combine(rows));
    }).catch(() => {
      // The bundled profile is already visible when the service is unavailable.
    });
    return () => { active = false; };
  }, [load, combine]);
  return data;
}

export const useProjects = () => usePortfolioData(projects, projectsApi.list, mergeProjects);
export const useResume = () => usePortfolioData(resume, resumeApi.get, mergeResume);
export const useSkills = () => usePortfolioData(skills, skillsApi.list, mergeSkills);
