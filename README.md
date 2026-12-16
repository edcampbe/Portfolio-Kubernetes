# Kubernetes Portfolio

I built this portfolio to learn how to deploy and operate a multi-service application on a local Kubernetes cluster. A request for the projects page exercises routing, service discovery and persistence.

## Interactive Kubernetes explorer

[Explore the live cluster map](https://edcampbe.github.io/Portfolio-Kubernetes/) · [Play the provisioning sequence](https://edcampbe.github.io/Portfolio-Kubernetes/#provision)

Open [architecture/index.html](architecture/index.html) in a browser from a local checkout. The [architecture folder](architecture/) is a standalone static site. It needs no build, server, or running cluster.

Start on the cluster map to inspect the six workloads, routing, Secrets, liveness checks, Helm databases and monitoring. Select UML sequences to explore provisioning, service discovery, container recovery and application requests.

Choose a flow, press Play, or use the left and right arrow keys. Select any message to inspect its source. On small screens, swipe across the diagram to see other participants. To bookmark a flow, use its URL fragment, such as `#projects` or `#login`.

The sequences model the source code. They include a simulated API outage and path mismatches for Auth, Projects, Skills and Contact. Successful traces for affected Spring routes assume aligned path prefixes. Update [cluster.js](architecture/cluster.js) for infrastructure changes. Update [flows.js](architecture/flows.js) when routes or service behavior change.

## Architecture

```mermaid
flowchart LR
  Browser --> T[Traefik]
  T -->|/| UI[NGINX + React]
  T -->|/api/auth| A[Node.js auth]
  A --> Redis
  T -->|/api/projects| P[Projects]
  T -->|/api/resume| R[Resume]
  T -->|/api/skills| S[Skills]
  T -->|/api/contact| C[Contact]
  P & R & S & C --> PostgreSQL
```

The [frontend](frontend) loads the React application from NGINX. When a visitor opens Projects, the browser requests the projects API. [Traefik middleware](terraform/modules/ingress) strips the route prefix before forwarding the request. The [Spring Boot service](backend/projects-service) reads project records from PostgreSQL. If the API is unavailable, the UI can display bundled data, so a rendered project card alone does not prove the backend is healthy.

The [OpenTofu configuration](terraform/main.tf) separates application resources in the portfolio namespace from the monitoring stack. The monitoring module installs kube-prometheus-stack with Helm.

## Local setup

Use a disposable Rancher Desktop cluster with Traefik and its CRDs installed. The providers target the `rancher-desktop` context. Check that this is the intended local cluster before applying changes.

1. With Rancher Desktop set to containerd, build the six images in the Kubernetes image namespace. From the repository root in PowerShell run

```powershell
kubectl --context rancher-desktop get nodes
nerdctl --namespace k8s.io build -t localhost/portfolio-frontend:latest ./frontend
foreach ($service in 'auth','resume','projects','skills','contact') {
  nerdctl --namespace k8s.io build -t "localhost/portfolio-${service}:latest" "./backend/${service}-service"
}
```

2. Set unique local values for `TF_VAR_postgres_password`, `TF_VAR_redis_password` and `TF_VAR_jwt_secret` in your session. Keep secrets and state files out of version control.
3. With OpenTofu 1.6 or later, review the proposed resources before applying them.

```powershell
Set-Location terraform
tofu init
tofu validate
tofu plan
tofu apply
kubectl --context rancher-desktop -n portfolio get pods,services
kubectl --context rancher-desktop -n monitoring get pods
```

The database module only supplies DNS names. PostgreSQL and Redis require separate Helm releases in the portfolio namespace with matching credentials.

Open the local Traefik HTTP endpoint and check the projects request in the browser network panel. If localhost port 80 is unavailable, check Rancher Desktop port forwarding and the Traefik service.

## Design tradeoff

Separate services make it possible to study individual deployments, logs and failure modes. For a mostly read-only personal site, the same content can ship as static JSON. That removes the need to keep the cluster, databases and monitoring stack online just to serve a résumé.
