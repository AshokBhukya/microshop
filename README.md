# MicroShop - Microservices E-Commerce Platform

A production-grade microservices e-commerce application demonstrating end-to-end DevOps practices.

## Architecture

| Component | Tech Stack | Port |
|-----------|-----------|------|
| Frontend | React + Nginx | 80 |
| Product Service | Node.js + Express | 3001 |
| Order Service | Node.js + Express | 3002 |
| Database | MySQL 8.0 | 3306 |

## Key DevOps Features

- **Containerization**: Multi-stage Docker builds with non-root users
- **Orchestration**: Kubernetes (EKS) with Deployments, Services, Ingress
- **CI/CD**: GitHub Actions pipeline (lint → test → build → push → deploy)
- **IaC**: Terraform for AWS infrastructure (VPC, EKS, RDS, ALB, S3)
- **Monitoring**: Prometheus metrics + Grafana dashboards + CloudWatch
- **Health Checks**: Liveness and readiness probes on all services
- **Inter-service Communication**: Order service calls Product service via HTTP

## Quick Start (Local)

```bash
# Clone and run
git clone https://github.com/yourusername/microshop.git
cd microshop
docker-compose up --build

# Access: http://localhost
# Product API: http://localhost:3001/api/products
# Order API: http://localhost:3002/api/orders
```

## Project Structure

```
microshop/
├── frontend/            # React SPA + Nginx reverse proxy
├── product-service/     # Product CRUD API
├── order-service/       # Order management + inter-service calls
├── k8s/                 # Kubernetes manifests (Phase 4)
├── terraform/           # AWS infrastructure (Phase 3)
├── monitoring/          # Prometheus + Grafana configs (Phase 6)
├── .github/workflows/   # CI/CD pipeline (Phase 5)
├── scripts/             # Automation shell scripts (Phase 9)
└── docker-compose.yml   # Local development setup
```

## API Endpoints

### Product Service
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `PATCH /api/products/:id/stock` - Update stock
- `GET /api/health` - Liveness probe
- `GET /api/health/ready` - Readiness probe
- `GET /metrics` - Prometheus metrics

### Order Service
- `GET /api/orders` - List all orders
- `GET /api/orders/:id` - Get order with items
- `POST /api/orders` - Create order (calls product-service)
- `PATCH /api/orders/:id/status` - Update order status

## Author
Ashok Bhukya - DevOps Engineer
