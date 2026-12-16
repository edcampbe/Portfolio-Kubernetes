const $ = (id) => document.getElementById(id);
const colors = ["#00ff9d", "#4fc3f7", "#bb86fc", "#ffbf70"];
const repo = "https://github.com/edcampbe/Portfolio-Kubernetes/blob/master/";
const tf = "terraform/main.tf";
const mod = (name) => "terraform/modules/" + name + "/main.tf";
const monitor = mod("monitoring");
const stores = mod("databases");
const pipeline = ".github/workflows/shared-ci.yml";
const projects = mod("projects-service");
const kube = ["Kubernetes", "rancher-desktop"];
const tofu = ["OpenTofu", "Local workstation"];
flow(
  "Kubernetes",
  "provision",
  "Provision cluster",
  [tofu, kube, ["Deployment", "portfolio"], ["Pod", "One replica"]],
  [
    [
      0,
      1,
      "Apply resources",
      "The providers target an existing Rancher Desktop cluster. OpenTofu creates portfolio and monitoring. Traefik and its CRDs must already exist.",
      tf,
    ],
    [
      0,
      1,
      "Create Secret",
      "The projects module defines a Secret for the database credential. PostgreSQL and Redis require separate Helm installs.",
      projects,
    ],
    [
      1,
      2,
      "Set replicas = 1",
      "The API stores the Deployment specification with its image, environment and probe settings.",
      projects,
    ],
    [
      2,
      3,
      "Create via ReplicaSet",
      "The Deployment controller manages a ReplicaSet that maintains the desired Pod count. The kubelet can reuse the local image with IfNotPresent.",
      projects,
    ],
    [
      1,
      3,
      "Match app label",
      "The Service selector identifies Pods for the projects-service endpoints. Its stable port 80 maps to container port 8080.",
      projects,
    ],
  ],
);
flow(
  "Kubernetes",
  "discovery",
  "Service discovery",
  [
    ["Resume pod", "Spring Boot"],
    ["Cluster DNS", "Service lookup"],
    ["PostgreSQL", "Service · 5432"],
  ],
  [
    [
      0,
      1,
      "Resolve hostname",
      "The JDBC URL uses postgresql.portfolio.svc.cluster.local. The database module supplies this name.",
      stores,
    ],
    [
      1,
      0,
      "Service address",
      "The name resolves when the separately installed Helm release provides the expected Service.",
      stores,
    ],
    [
      0,
      2,
      "Connect to portfoliodb",
      "The application uses its Secret-backed password to connect through the PostgreSQL Service.",
      mod("resume-service"),
    ],
    [
      2,
      0,
      "Query results",
      "Spring Data returns ordered experience, education and certification records to the controller.",
      "backend/resume-service/src/main/java/com/portfolio/resume/ResumeController.java",
    ],
  ],
);
flow(
  "Kubernetes",
  "recovery",
  "Liveness recovery",
  [
    ["Kubelet", "Node agent"],
    ["Auth container", "Express · 3001"],
    ["Runtime", "containerd"],
  ],
  [
    [
      0,
      1,
      "GET /auth/health",
      "Probing starts after 15 seconds and repeats every 20 seconds. The kubelet contacts the Pod directly.",
      mod("auth-service"),
    ],
    [
      1,
      0,
      "Probe fails",
      "Simulated outage. Repeated failures reaching the liveness threshold trigger recovery.",
      mod("auth-service"),
      true,
    ],
    [
      0,
      2,
      "Restart container",
      "The kubelet requests a container restart inside the existing Pod. The Deployment still requests one replica.",
      mod("auth-service"),
    ],
    [
      2,
      1,
      "Start Express",
      "The runtime can reuse the cached image. Express binds to port 3001.",
      auth,
    ],
    [
      0,
      1,
      "GET /auth/health",
      "The startup delay applies again before the next liveness check.",
      mod("auth-service"),
    ],
    [
      1,
      0,
      "200 UP",
      "The health endpoint responds. This check does not test Redis connectivity.",
      auth,
    ],
  ],
);
flow(
  "Kubernetes",
  "metrics",
  "Monitoring stack",
  [
    tofu,
    ["Helm", "monitoring"],
    ["Prometheus", "7 days"],
    ["Grafana", "/grafana"],
  ],
  [
    [
      0,
      1,
      "Install chart",
      "The monitoring module declares the prometheus release of kube-prometheus-stack.",
      monitor,
    ],
    [
      1,
      2,
      "Configure retention",
      "Prometheus keeps seven days of metrics. The repo does not declare per-app ServiceMonitor or PodMonitor resources.",
      monitor,
    ],
    [
      1,
      3,
      "Enable Grafana",
      "The chart enables Grafana with a /grafana subpath. A matching public ingress route is absent.",
      monitor,
    ],
    [
      3,
      2,
      "Query metrics",
      "Illustrative dashboard query against the stack’s Prometheus data source.",
      monitor,
    ],
    [
      2,
      3,
      "Time series",
      "Grafana displays matching samples from configured scrape targets.",
      monitor,
    ],
  ],
);
const resources = {
  overview: [
    "Rancher Desktop",
    "Local Kubernetes",
    "OpenTofu uses the rancher-desktop context. It creates two namespaces and deploys the portfolio onto an existing cluster.",
    "6 Deployments|6 ClusterIP Services|5 application Secrets|1 replica per Deployment",
    tf,
    "provision",
  ],
  ci: [
    "GitHub Actions",
    "Shared CI",
    "The repository calls reusable workflows for dependency checks, Node, Maven, infrastructure, CodeQL and dependency review. Manual runs also check six container builds.",
    "Push and pull request checks|Manual container matrix|No cluster deploy step",
    pipeline,
  ],
  images: [
    "Local images",
    "nerdctl + containerd",
    "The setup builds the frontend and five backend Dockerfiles into the k8s.io containerd namespace. Each Deployment can reuse its locally cached image.",
    "6 Dockerfiles|Image policy · IfNotPresent|Runtime namespace · k8s.io",
    "README.md",
    "provision",
  ],
  tofu: [
    "OpenTofu",
    "Infrastructure as code",
    "The Kubernetes provider manages application resources. The Helm provider installs monitoring. The database module supplies DNS names only.",
    "Providers · Kubernetes + Helm|Namespaces · portfolio, monitoring|Existing Traefik CRDs required",
    tf,
    "provision",
  ],
  edge: [
    "Traefik",
    "IngressRoute",
    "The web entry point matches five API prefixes at priority 30 and falls back to the frontend at priority 10. Each API has a stripPrefix middleware.",
    "5 API middlewares|1 frontend catch-all|Trailing slash redirect declared but unattached|Kong is mentioned in setup comments but has no active route",
    ingress,
    "home",
  ],
  secret: [
    "Secrets",
    "Environment injection",
    "Each Spring Boot workload reads its database password through a Secret key reference. Auth uses a separate Secret for the Redis password and JWT key.",
    "4 database Secrets|1 Auth Secret|No credential values shown",
    mod("auth-service"),
    "provision",
  ],
  health: [
    "Liveness probes",
    "Container recovery",
    "Kubelets call each Pod directly. Repeated failures can restart its container. The application modules define liveness checks only.",
    "NGINX · 10s delay, every 15s|Express · 15s delay, every 20s|Spring · 30s delay, every 20s",
    projects,
    "recovery",
  ],
  postgres: [
    "PostgreSQL",
    "Helm CLI",
    "Four Spring Boot Deployments connect to portfoliodb. The local database module assumes the Bitnami chart has been installed separately.",
    "postgresql.portfolio.svc.cluster.local|TCP 5432|Spring Data JPA",
    stores,
    "discovery",
  ],
  redis: [
    "Redis",
    "Helm CLI",
    "Auth connects to the Redis primary. A direct logout can store a token blacklist entry until expiry. The verify handler does not read it.",
    "redis-master.portfolio.svc.cluster.local|TCP 6379|Separate Bitnami release",
    stores,
    "logout",
  ],
  prometheus: [
    "Prometheus",
    "Metrics storage",
    "OpenTofu installs kube-prometheus-stack through Helm. The project does not configure dedicated application scrape targets.",
    "Namespace · monitoring|Release · prometheus|Retention · 7 days",
    monitor,
    "metrics",
  ],
  grafana: [
    "Grafana",
    "Dashboards",
    "Grafana is enabled in the monitoring chart. Its /grafana root URL is configured, but the portfolio ingress has no dedicated Grafana route.",
    "Namespace · monitoring|Serve from subpath · enabled",
    monitor,
    "metrics",
  ],
  dashboard: [
    "Traefik dashboard",
    "Internal route",
    "An IngressRoute in kube-system sends dashboard requests to api@internal through the traefik entry point, separate from the portfolio web routes.",
    "/dashboard and /api|TraefikService · api@internal",
    ingress,
  ],
};
const workloads = [
  ["frontend", "NGINX", 80, "Static files", "home"],
  ["projects", "Spring Boot", 8080, "PostgreSQL", "projects"],
  ["skills", "Spring Boot", 8080, "PostgreSQL", "skills"],
  ["resume", "Spring Boot", 8080, "PostgreSQL", "resume"],
  ["contact", "Spring Boot", 8080, "PostgreSQL", "create-contact"],
  ["auth", "Express", 3001, "Redis", "login"],
];
const nodeButton = (id, title, sub = "") =>
  `<button data-node="${id}">${title}${sub ? "<em>" + sub + "</em>" : ""}</button>`;
const rows = workloads
  .map(([id, stack, port, store, trace]) => {
    const name = id === "frontend" ? id : id + "-service";
    const route = id === "frontend" ? "/" : "/api/" + id;
    const prefix = ["projects", "skills", "contact", "auth"].includes(id)
      ? "/" + id
      : "";
    const probe =
      id === "auth"
        ? "/auth/health"
        : id === "frontend"
          ? "/"
          : prefix + "/actuator/health";
    resources[id] = [
      name,
      stack,
      "A ClusterIP Service selects the " +
        name +
        " Pod by label. The Deployment requests one replica." +
        (prefix
          ? " Traefik strips " +
            route +
            " but the application expects " +
            prefix +
            ". This route needs alignment."
          : ""),
      "Service 80 → Pod " +
        port +
        "|Liveness · " +
        probe +
        "|Dependency · " +
        store,
      mod(name),
      trace,
    ];
    return `<button class="lane" data-node="${id}"><span>${route}</span><span>${name}</span><span>${stack} · ${port}</span><span>${store}</span></button>`;
  })
  .join("");
$("map").innerHTML =
  `<div class="supply">${nodeButton("ci", "GitHub Actions", "Validate")}${nodeButton("images", "Container images", "Build locally")}${nodeButton("tofu", "OpenTofu", "Provision")}</div>
<div class="boundary"><div class="zone"><small>NS / PORTFOLIO</small>${nodeButton("overview", "Cluster overview")}</div>
<div class="supply">${nodeButton("edge", "Traefik", "IngressRoute")}${nodeButton("secret", "Secrets", "5 resources")}${nodeButton("health", "Liveness", "6 probes")}</div>
<div class="paths"><div class="lane labels"><span>Path prefix</span><span>ClusterIP :80</span><span>Pod × 1</span><span>Uses</span></div>${rows}</div>
<div class="stores">${nodeButton("postgres", "PostgreSQL", "Helm CLI · 5432")}${nodeButton("redis", "Redis", "Helm CLI · 6379")}</div></div>
<div class="zones"><div class="boundary"><small>NS / MONITORING</small><div class="stores">${nodeButton("prometheus", "Prometheus")}${nodeButton("grafana", "Grafana")}</div></div><div class="boundary"><small>NS / KUBE-SYSTEM</small>${nodeButton("dashboard", "Traefik dashboard")}</div></div>`;
function inspectNode(id) {
  const [title, type, desc, facts, file, trace] = resources[id];
  $("map")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.node === id));
  $("inspect").innerHTML =
    `<small>${type}</small><h2>${title}</h2><p>${desc}</p><ul>${facts
      .split("|")
      .map((v) => "<li>" + v + "</li>")
      .join(
        "",
      )}</ul>${trace ? '<a class="jump" href="#' + trace + '">Trace sequence →</a>' : ""}<a href="${repo + file}">View source ↗</a>`;
}
$("map").onclick = (e) => {
  const button = e.target.closest("button");
  if (button) location.hash = "cluster-" + button.dataset.node;
};
