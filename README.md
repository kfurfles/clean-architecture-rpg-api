# 🏔️ API RPG - Character Management API

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![NestJS](https://img.shields.io/badge/NestJS-11.0-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](https://docker.com)
[![Coverage](https://img.shields.io/badge/Coverage-95%25+-brightgreen)](./coverage)

> **Enterprise-grade character management API** demonstrating **Clean Architecture**, **Domain-Driven Design**, and **Event-Driven patterns** with comprehensive observability stack.

---

## 🚀 **Quick Start** ⚡

Get the entire system running in **30 seconds**:

```bash
git clone <repository-url>
cd api-rpg
make full-deploy
```

**That's it!** 🎉 The command above will:

- 🐳 Build production Docker images
- 🚀 Deploy API + Monitoring stack
- 📊 Open Grafana & Swagger automatically
- 🧪 Run full test suite with coverage
- ✅ Display all service URLs

---

## 🌐 **Live Services**

After `make full-deploy`, access:

| Service                  | URL                                                                                                                    | Credentials          | Purpose                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------- |
| 🔗 **API**               | [localhost:3000](http://localhost:3000)                                                                                | -                    | REST API endpoints            |
| 📖 **Swagger Docs**      | [localhost:3000/docs](http://localhost:3000/docs)                                                                      | -                    | Interactive API documentation |
| 📊 **Grafana Dashboard** | [HTTP Obervability](http://localhost:3001/d/http-observability-dashboard/api-rpg-http-observability-dashboard?orgId=1) | `admin` / `admin123` | Live monitoring dashboard     |
| 📈 **Prometheus**        | [localhost:9090](http://localhost:9090)                                                                                | -                    | Metrics collection            |

---

## 🎯 **What This API Does**

**Character Management System** with enterprise patterns:

### 🎮 **Core Features**

- ✅ **Full CRUD** for RPG characters (name, vocation, attributes, status)
- ✅ **Smart Pagination** with metadata (page, total, hasNext, etc.)
- ✅ **Granular Updates** (name, status, attributes separately)
- ✅ **Soft Delete** with audit trail
- ✅ **Event-Driven** architecture for side effects

### 🏗️ **API Endpoints**

```http
POST   /characters              # Create character
GET    /characters              # List (paginated)
GET    /characters/:id          # Get by ID
PATCH  /characters/:id/name     # Update name
PATCH  /characters/:id/status   # Update status (active/inactive/banned/deleted)
PATCH  /characters/:id/attributes # Update stats (vitality, strength, dexterity, intelligence)
DELETE /characters/:id          # Soft delete
GET    /health                  # Health check with system info
```

---

## 🏗️ **Architecture & Tech Stack**

### **Core Technologies**

- **🎯 NestJS + TypeScript** - Enterprise Node.js framework
- **🗄️ SQLite + TypeORM** - Database with ORM
- **🐳 Docker Multi-stage** - Production-optimized containers
- **📊 Prometheus + Grafana + Loki** - Complete observability stack

### **Architectural Patterns**

- **🎨 Clean Architecture** - Domain-driven with clear layer separation
- **⚡ Event-Driven** - Domain events for decoupled side effects
- **🔒 Functional Programming** - fp-ts Either patterns for error handling
- **🧪 Test-Driven** - 95%+ coverage (unit + e2e + integration)

> **📚 Detailed architecture:** See [ARCHITECTURE.md](./ARCHITECTURE.md) for comprehensive patterns & design decisions.

---

## ✅ **Quality & Production-Ready Features**

### 🧪 **Testing Excellence**

- **95%+ Test Coverage** (unit + e2e + integration)
- **Faker.js** for realistic test data
- **In-memory SQLite** for fast test isolation
- **Boundary testing** for edge cases

### 🔒 **Security & Validation**

- **Helmet** security headers
- **Rate limiting** (configurable via `THROTTLE_LIMIT` env var)
- **Multi-layer validation** (DTO + Value Objects + Entity)
- **Zod schemas** for runtime type safety

### 💾 **Database Configuration**

- **SQLite** with flexible storage: **in-memory by default**
- **Configurable** via `DATABASE_IN_MEMORY` env var
- **Memory** for fast development/testing, **file** for persistence when needed

### 📊 **Observability**

- **Structured logging** with Winston (JSON, daily rotation)
- **Request correlation** tracking across services
- **Custom metrics** for business events
- **Health checks** with system information
- **Docker health monitoring**

### 🚀 **DevOps Automation**

- **One-command deployment** (`make full-deploy`)
- **Environment isolation** (dev/prod configs)
- **Resource limits** and restart policies
- **Automated backup/restore** workflows

---

## 🛠️ **Development**

### **Common Commands**

```bash
# Development workflows
make dev-deploy      # Quick development setup
make test           # Run all tests
make monitoring     # Start observability stack
make logs           # View application logs
make clean          # Complete environment reset

# Testing
make test-unit      # Unit tests only
make test-e2e       # End-to-end tests
make test-cov       # Coverage reports

# Database configuration (memory is default)
make dev-deploy                              # Use in-memory SQLite (default)
DATABASE_IN_MEMORY=false make full-deploy   # Use file-based SQLite for persistence

# Utilities
make health-check   # Verify all services
make status         # Show container status
make shell          # Access API container
```

> **📋 Complete command reference:** See [DEPLOYMENT.md](./DEPLOYMENT.md) for all available commands & workflows.

---

## 📊 **Demo**

### **Character Creation Example**

```bash
# Create a character
curl -X POST http://localhost:3000/characters \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Kelvin the Brave",
    "vocation": "knight",
    "vitality": 100,
    "strength": 15,
    "dexterity": 8,
    "intelligence": 5
  }'

# Response
{
  "id": "uuid-here",
  "name": "Kelvin the Brave",
  "vocation": "knight",
  "attrs": {
    "vitality": 100,
    "strength": 15,
    "dexterity": 8,
    "intelligence": 5
  },
  "status": "active"
}
```

### **Monitoring in Action**

1. 📊 **Grafana Dashboard**: Real-time metrics, logs, and alerts
2. 🔍 **Log Aggregation**: Searchable structured logs with correlation IDs
3. 📈 **Performance Metrics**: Response times, error rates, resource usage
4. 🎯 **Business Events**: Character operations, validation errors, API usage

---

## 🎯 **Why This Architecture?**

This project demonstrates **production-ready patterns** for:

### **🏢 Enterprise Development**

- **Maintainable**: Clear separation of concerns, testable components
- **Scalable**: Event-driven architecture, containerized deployment
- **Observable**: Complete monitoring, structured logging, health checks
- **Reliable**: Comprehensive testing, error handling, graceful degradation

### **🧪 Quality Engineering**

- **Type Safety**: TypeScript + Zod runtime validation
- **Testing Strategy**: Multi-level testing (unit/integration/e2e)
- **Code Quality**: ESLint + Prettier + strict compilation
- **Documentation**: OpenAPI specs, architecture docs, runbooks

### **🚀 DevOps Excellence**

- **Automation**: One-command deployment with full stack
- **Containerization**: Multi-stage Docker with security best practices
- **Monitoring**: Prometheus metrics + Grafana visualization + Loki logs
- **Workflows**: Development, testing, production deployment patterns

---

## 📚 **Documentation**

- **[🏗️ Architecture Guide](./ARCHITECTURE.md)** - Domain design, patterns, and technical decisions
- **[🚀 Deployment Guide](./DEPLOYMENT.md)** - Complete automation commands and workflows
- **[📖 API Documentation](http://localhost:3000/docs)** - Interactive Swagger/OpenAPI specs
- **[📊 Operations Dashboard](http://localhost:3001)** - Live monitoring and observability

---

**Built with ❤️ using Clean Architecture, Domain-Driven Design, and DevOps best practices.**
