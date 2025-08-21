# 🚀 API RPG - Deployment Guide

This guide shows how to use the Makefile to automate the entire deployment, monitoring, and testing process.

## 📋 Prerequisites

- Docker and Docker Compose installed
- Node.js and npm installed
- Make installed (usually comes with macOS/Linux)

## 🎯 Quick Start

### 🚀 Full Deploy (Recommended)

```bash
# Complete automated deployment
make full-deploy
```

**What it does:**
1. ✅ Builds Docker images
2. ✅ Starts production environment
3. ✅ Starts monitoring stack (Prometheus + Grafana + Loki)
4. ✅ Opens dashboards in browser automatically
5. ✅ Runs health checks
6. ✅ Executes unit and e2e tests
7. ✅ Shows final summary with all URLs

---

## 📊 Available Services

After running `make full-deploy`, these services will be available:

| Service | URL | Credentials |
|---------|-----|-------------|
| **API** | http://localhost:3000 | - |
| **API Docs** | http://localhost:3000/docs | - |
| **Grafana** | http://localhost:3001 | admin/admin123 |
| **Prometheus** | http://localhost:9090 | - |
| **Loki** | http://localhost:3100 | - |

---

## 🛠️ Development Commands

### Environment Management
```bash
make dev-deploy      # Quick development setup
make up              # Start environment
make down            # Stop environment
make restart         # Restart environment
make clean           # Complete cleanup
```

### Build & Deploy
```bash
make build           # Build Docker images
make prod-deploy     # Production-focused deploy
```

---

## 🧪 Testing Commands

```bash
make test            # All tests
make test-unit       # Unit tests only
make test-e2e        # E2E tests only
make test-cov        # Tests with coverage
make all-tests       # All types of tests
```

---

## 📊 Monitoring Commands

```bash
make monitoring      # Start monitoring stack
make logs            # View application logs
make status          # Check services status
make open-grafana    # Open Grafana dashboard
make open-prometheus # Open Prometheus
make open-swagger    # Open API documentation
```

---

## 🔧 Utility Commands

```bash
make health-check    # Check application health
make shell           # Access container shell
make backup          # Backup data
make restore         # Restore data
make scale REPLICAS=3 # Scale services (example: 3 replicas)
make info            # System information
make help            # Show all available commands
```

---

## 🎯 Common Workflows

### For Development:
```bash
make dev-deploy      # Quick setup
make logs            # View logs
make test-unit       # Run tests
```

### For Production:
```bash
make full-deploy     # Complete deployment
make status          # Check status
make monitoring      # View dashboards
```

### For Testing:
```bash
make build           # Build images
make up              # Start environment
make test            # Run all tests
make down            # Stop environment
```

---

## 🔍 Monitoring & Logs

### Viewing Logs in Grafana:
1. Access: http://localhost:3001
2. Login: admin/admin123
3. Go to "Explore" → Select "Loki"
4. Use query: `{service="api-rpg"}`

### Useful Grafana Queries:
```logql
# All logs
{service="api-rpg"}

# Error logs only
{service="api-rpg", level="error"}

# Character creation logs
{service="api-rpg", operation="character_creation"}
```

---

## 🐛 Troubleshooting

### Container won't start:
```bash
make down
make clean
make build
make up
```

### Monitoring issues:
```bash
make down
make monitoring
make status
```

### Check error logs:
```bash
make logs
```

### Complete reset:
```bash
make clean  # ⚠️ Removes everything!
make full-deploy
```