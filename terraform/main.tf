terraform {
  required_version = ">= 1.6.0"
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.0"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 3.3"
    }
  }
}

provider "kubernetes" {
  config_path    = "~/.kube/config"
  config_context = "rancher-desktop"
}

provider "helm" {
  kubernetes {
    config_path    = "~/.kube/config"
    config_context = "rancher-desktop"
  }
}

resource "kubernetes_namespace" "portfolio" {
  metadata { name = "portfolio" }
}

resource "kubernetes_namespace" "monitoring" {
  metadata { name = "monitoring" }
}

module "ingress" {
  source    = "./modules/ingress"
  namespace = kubernetes_namespace.portfolio.metadata[0].name
}

module "databases" {
  source            = "./modules/databases"
  namespace         = kubernetes_namespace.portfolio.metadata[0].name
  postgres_password = var.postgres_password
  redis_password    = var.redis_password
}

module "auth_service" {
  source         = "./modules/auth-service"
  namespace      = kubernetes_namespace.portfolio.metadata[0].name
  image          = var.auth_service_image
  jwt_secret     = var.jwt_secret
  redis_host     = module.databases.redis_host
  redis_password = var.redis_password
  depends_on     = [module.databases]
}

module "resume_service" {
  source            = "./modules/resume-service"
  namespace         = kubernetes_namespace.portfolio.metadata[0].name
  image             = var.resume_service_image
  postgres_host     = module.databases.postgres_host
  postgres_password = var.postgres_password
  depends_on        = [module.databases]
}

module "projects_service" {
  source            = "./modules/projects-service"
  namespace         = kubernetes_namespace.portfolio.metadata[0].name
  image             = var.projects_service_image
  postgres_host     = module.databases.postgres_host
  postgres_password = var.postgres_password
  depends_on        = [module.databases]
}

module "skills_service" {
  source            = "./modules/skills-service"
  namespace         = kubernetes_namespace.portfolio.metadata[0].name
  image             = var.skills_service_image
  postgres_host     = module.databases.postgres_host
  postgres_password = var.postgres_password
  depends_on        = [module.databases]
}

module "contact_service" {
  source            = "./modules/contact-service"
  namespace         = kubernetes_namespace.portfolio.metadata[0].name
  image             = var.contact_service_image
  postgres_host     = module.databases.postgres_host
  postgres_password = var.postgres_password
  depends_on        = [module.databases]
}

module "frontend" {
  source     = "./modules/frontend"
  namespace  = kubernetes_namespace.portfolio.metadata[0].name
  image      = var.frontend_image
  depends_on = [module.ingress]
}

module "monitoring" {
  source    = "./modules/monitoring"
  namespace = kubernetes_namespace.monitoring.metadata[0].name
}

# NOTE: The following are managed via Helm CLI, not OpenTofu
# PostgreSQL: helm install postgresql bitnami/postgresql -n portfolio
# Redis:      helm install redis bitnami/redis -n portfolio
# Kong:       helm install kong kong/kong -n portfolio
