// Each message is [sender, receiver, label, explanation, source file, optional warning].
const api = "frontend/src/services/api.js";
const hooks = "frontend/src/services/usePortfolioData.js";
const ingress = "terraform/modules/ingress/main.tf";
const auth = "backend/auth-service/index.js";
const admin = "frontend/src/pages/Admin.jsx";
const nginx = "frontend/nginx.conf";
const browser = ["Browser", "React"];
const edge = ["Traefik", "IngressRoute"];
const db = ["PostgreSQL", "portfoliodb · 5432"];
const express = ["Auth", "Express · 3001"];
const flows = [];
function flow(group, id, title, actors, steps) {
  flows.push({ group, id, title, actors, steps });
}
flow(
  "Portfolio",
  "home",
  "Load website",
  [["Browser", "Visitor"], edge, ["Frontend", "NGINX · 80"]],
  [
    [
      0,
      1,
      "GET /",
      "A visitor opens the portfolio on the web entry point.",
      ingress,
    ],
    [
      1,
      2,
      "GET /",
      "The catch-all route has priority 10. API routes have priority 30. Traefik forwards this page request to the frontend service on port 80.",
      ingress,
    ],
    [
      2,
      1,
      "index.html",
      "NGINX serves the static React build and uses index.html for client-side routes.",
      nginx,
    ],
    [
      1,
      0,
      "200 HTML",
      "The browser loads the referenced scripts and styles. React can show bundled content before the APIs respond.",
      hooks,
    ],
  ],
);
function service(id, title, query, action, result, finish, mode = "read") {
  const write = mode === "create";
  const mail = id === "contact";
  const path = "/" + (mode === "inbox" ? "submissions" : "");
  const verb = write ? "POST " : "GET ";
  const name = id[0].toUpperCase() + id.slice(1);
  const java =
    "backend/" +
    id +
    "-service/src/main/java/com/portfolio/" +
    id +
    "/" +
    name +
    (id === "resume" ? "Controller" : "ServiceApplication") +
    ".java";
  const view = mail || write ? (mail && write ? api : admin) : hooks;
  flow(
    view === hooks ? "Portfolio" : "Application API",
    mode === "read" ? id : mode + "-" + id,
    title,
    [browser, edge, [name, "Spring Boot · 8080"], db],
    [
      [
        0,
        1,
        verb + "/api/" + id + path,
        view === hooks
          ? "React displays the bundled " + id + " data while the request runs."
          : mail && write
            ? "The contact API client can send a name, email and message. This example uses a valid payload."
            : write
              ? "The Admin projects manager sends the project fields and a bearer token."
              : "The Admin inbox requests the latest contact submissions.",
        view,
      ],
      [
        1,
        2,
        verb + path,
        "Traefik strips /api/" +
          id +
          " and forwards the remaining path to " +
          id +
          "-service on port 80. The service targets port 8080." +
          (id === "resume"
            ? ""
            : " The Pod expects /" +
              id +
              ". The remaining steps assume the prefix is restored."),
        ingress,
      ],
      [2, 3, query, action, java],
      [
        3,
        2,
        result,
        "PostgreSQL returns the " +
          result.toLowerCase() +
          " through the Spring Data repository layer.",
        java,
      ],
      [
        2,
        1,
        "200 OK",
        "The controller sends the successful response back through Traefik.",
        java,
      ],
      [1, 0, "JSON response", finish, view],
    ],
  );
}
service(
  "projects",
  "Browse projects",
  "Read projects",
  "The controller calls repo.findAll() on the projects table.",
  "Project rows",
  "React merges records by name and preserves bundled GitHub links when the API omits them.",
);
service(
  "skills",
  "View skills",
  "Read skills",
  "The repository sorts skills by category, then by descending proficiency.",
  "Skill rows",
  "The hook combines skills by name and keeps updated levels when the API returns legacy seed values.",
);
service(
  "resume",
  "Read résumé",
  "Read 3 tables",
  "The controller makes three ordered reads for experience, education and certification. This arrow groups all three.",
  "Ordered records",
  "React merges the sections with local data, preserving résumé bullets missing from older seed records.",
);
service(
  "projects",
  "Create project",
  "Insert project",
  "Spring Data saves the supplied project.",
  "Saved project",
  "The Admin page receives the created project.",
  "create",
);
service(
  "contact",
  "Send message",
  "Insert message",
  "The controller checks for name, email and message before saving to contact_submissions.",
  "Saved submission",
  "The API client receives a submission confirmation.",
  "create",
);
service(
  "contact",
  "Open inbox",
  "Read submissions",
  "The repository orders contact_submissions by creation time, newest first.",
  "Submission rows",
  "The Admin inbox updates its list.",
  "inbox",
);
flow(
  "Edge cases",
  "fallback",
  "Offline API",
  [browser, edge, ["Bundled data", "Local JSON"]],
  [
    [
      0,
      2,
      "Read projects.json",
      "The initial state already contains the bundled list.",
      hooks,
    ],
    [2, 0, "Project list", "React can render the projects immediately.", hooks],
    [
      0,
      1,
      "GET /api/projects/",
      "The effect requests fresh records in the background.",
      api,
    ],
    [
      1,
      0,
      "503 unavailable",
      "Example outage. The API helper rejects the response. The hook keeps the existing list visible.",
      hooks,
      true,
    ],
  ],
);
flow(
  "Edge cases",
  "login",
  "Admin login",
  [browser, edge, express],
  [
    [
      0,
      1,
      "POST /api/auth/login",
      "The Admin form sends credentials through the shared API client.",
      api,
    ],
    [
      1,
      2,
      "POST /login",
      "The strip-auth middleware removes /api/auth. Express expects /auth/login, so the paths do not match.",
      ingress,
      true,
    ],
    [
      2,
      1,
      "404 Not Found",
      "The registered login handler is never reached with this path. No JWT is issued.",
      auth,
      true,
    ],
    [
      1,
      0,
      "Login fails",
      "The API helper rejects the response and the form stays on the login screen.",
      admin,
      true,
    ],
  ],
);
flow(
  "Edge cases",
  "logout",
  "Direct logout",
  [["API client", "Direct service"], express, ["Redis", "Cache · 6379"]],
  [
    [
      0,
      1,
      "POST /auth/logout",
      "This example calls Express directly with a valid token. The Admin logout button only clears local state and storage.",
      admin,
    ],
    [
      1,
      2,
      "SETEX blacklist key",
      "Express verifies the JWT and stores a blacklist entry for its remaining lifetime. The verify handler does not consult this key.",
      auth,
    ],
    [
      2,
      1,
      "OK",
      "This path assumes the write succeeds. The handler also catches errors and still returns a logout message.",
      auth,
    ],
    [1, 0, "200 Logged out", "The service acknowledges the request.", auth],
  ],
);
