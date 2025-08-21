# =============================================================================
# 🚀 API RPG - Production & Testing Makefile
# =============================================================================

.PHONY: help build up down restart clean clean-all test test-unit test-e2e test-cov test-e2e-cov open-coverage monitoring logs status open-grafana open-prometheus full-deploy health-check

# Default target
.DEFAULT_GOAL := help

# Colors for output
BLUE := \033[34m
GREEN := \033[32m
YELLOW := \033[33m
RED := \033[31m
NC := \033[0m # No Color
# Configuration
GRAFANA_URL := http://localhost:3001/d/http-observability-dashboard/api-rpg-http-observability-dashboard?orgId=1
PROMETHEUS_URL := http://localhost:9090
API_URL := http://localhost:3000
SWAGGER_URL := http://localhost:3000/docs

## =============================================================================
## 📚 Help & Information
## =============================================================================

help: ## Show this help message
	@echo "$(BLUE)🚀 API RPG - Production & Testing Commands$(NC)"
	@echo ""
	@echo "$(YELLOW)📦 Production Commands:$(NC)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST) | grep -E "(build|up|down|restart|clean)"
	@echo ""
	@echo "$(YELLOW)📊 Monitoring Commands:$(NC)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST) | grep -E "(monitoring|open-|logs|status)"
	@echo ""
	@echo "$(YELLOW)🧪 Testing Commands:$(NC)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST) | grep -E "(test|health)"
	@echo ""
	@echo "$(YELLOW)🎯 Main Commands:$(NC)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST) | grep -E "(full-deploy|all)"
	@echo ""

## =============================================================================
## 🏗️ Build & Production
## =============================================================================

build: ## Build production Docker images
	@echo "$(BLUE)🔨 Building production images...$(NC)"
	@docker build --no-cache -t api-rpg:latest .
	@echo "$(GREEN)✅ Build completed!$(NC)"

up: ## Start production environment
	@echo "$(BLUE)🚀 Starting production environment...$(NC)"
	@docker-compose -f docker-compose.prod.yml up -d --force-recreate --remove-orphans
	@echo "$(GREEN)✅ Production environment started!$(NC)"
	@echo "$(YELLOW)📝 API: $(API_URL)$(NC)"
	@echo "$(YELLOW)📖 Docs: $(SWAGGER_URL)$(NC)"

down: ## Stop production environment
	@echo "$(BLUE)🛑 Stopping production environment...$(NC)"
	@docker-compose -f docker-compose.prod.yml down
	@echo "$(GREEN)✅ Production environment stopped!$(NC)"

restart: ## Restart production environment
	@echo "$(BLUE)🔄 Restarting production environment...$(NC)"
	@make down
	@make up
	@echo "$(GREEN)✅ Production environment restarted!$(NC)"

clean: ## Clean up API RPG containers, images, and volumes
	@echo "$(RED)🧹 Cleaning up API RPG Docker resources...$(NC)"
	@echo "$(YELLOW)⚠️  This will remove API RPG containers, images, and volumes!$(NC)"
	@read -p "Are you sure? (y/N): " confirm && [ "$$confirm" = "y" ] || exit 1
	@echo "$(BLUE)🛑 Stopping API RPG services...$(NC)"
	@docker-compose -f docker-compose.prod.yml down -v --rmi local
	@docker-compose -f docker-compose.yml down -v --rmi local 2>/dev/null || true
	@echo "$(BLUE)🗑️  Removing API RPG images...$(NC)"
	@docker rmi api-rpg:latest 2>/dev/null || true
	@docker images --filter=reference="*api-rpg*" -q | xargs -r docker rmi 2>/dev/null || true
	@echo "$(BLUE)💾 Removing API RPG volumes...$(NC)"
	@docker volume rm api-rpg-db-data 2>/dev/null || true
	@docker volume rm api-rpg-grafana-data 2>/dev/null || true
	@docker volume rm api-rpg-loki-data 2>/dev/null || true
	@docker volume rm api-rpg-prod-logs 2>/dev/null || true
	@docker volume rm api-rpg-prometheus-data 2>/dev/null || true
	@echo "$(BLUE)🔗 Removing API RPG networks...$(NC)"
	@docker network rm tha-prod-network 2>/dev/null || true
	@docker network rm api-rpg_default 2>/dev/null || true
	@echo "$(GREEN)✅ API RPG cleanup completed!$(NC)"

clean-all: ## Clean up ALL Docker resources (system-wide)
	@echo "$(RED)🧹 Cleaning up ALL Docker resources...$(NC)"
	@echo "$(YELLOW)⚠️  This will remove ALL containers, images, networks, and volumes!$(NC)"
	@read -p "Are you sure? This affects the entire Docker system! (y/N): " confirm && [ "$$confirm" = "y" ] || exit 1
	@docker-compose -f docker-compose.prod.yml down -v --rmi all 2>/dev/null || true
	@docker-compose -f docker-compose.yml down -v --rmi all 2>/dev/null || true
	@docker system prune -af --volumes
	@echo "$(GREEN)✅ Complete Docker cleanup completed!$(NC)"

## =============================================================================
## 📊 Monitoring & Observability
## =============================================================================

monitoring: ## Start monitoring stack (Prometheus + Grafana + Loki)
	@echo "$(BLUE)📊 Starting monitoring stack...$(NC)"
	@./scripts/docker-prod.sh monitoring
	@echo "$(GREEN)✅ Monitoring stack started!$(NC)"
	@echo "$(YELLOW)📈 Prometheus: $(PROMETHEUS_URL)$(NC)"
	@echo "$(YELLOW)📊 Grafana: $(GRAFANA_URL)$(NC)"

logs: ## Show application logs
	@echo "$(BLUE)📋 Showing application logs...$(NC)"
	@docker-compose -f docker-compose.prod.yml logs -f --tail=50 api

status: ## Show services status
	@echo "$(BLUE)📊 Services Status:$(NC)"
	@docker-compose -f docker-compose.prod.yml ps
	@echo ""
	@echo "$(BLUE)🔍 Resource Usage:$(NC)"
	@docker stats --no-stream | head -6

open-grafana: ## Open Grafana in browser
	@echo "$(BLUE)📊 Opening Grafana...$(NC)"
	@sleep 2
	@open $(GRAFANA_URL) || xdg-open $(GRAFANA_URL) || echo "$(YELLOW)⚠️  Please open $(GRAFANA_URL) manually$(NC)"

open-prometheus: ## Open Prometheus in browser
	@echo "$(BLUE)📈 Opening Prometheus...$(NC)"
	@sleep 2
	@open $(PROMETHEUS_URL) || xdg-open $(PROMETHEUS_URL) || echo "$(YELLOW)⚠️  Please open $(PROMETHEUS_URL) manually$(NC)"

open-swagger: ## Open API documentation
	@echo "$(BLUE)📖 Opening Swagger docs...$(NC)"
	@sleep 2
	@open $(SWAGGER_URL) || xdg-open $(SWAGGER_URL) || echo "$(YELLOW)⚠️  Please open $(SWAGGER_URL) manually$(NC)"

## =============================================================================
## 🧪 Testing
## =============================================================================

test-unit: ## Run unit tests
	@echo "$(BLUE)🧪 Running unit tests...$(NC)"
	@npm test
	@echo "$(GREEN)✅ Unit tests completed!$(NC)"

test-e2e: ## Run e2e tests
	@echo "$(BLUE)🧪 Running e2e tests...$(NC)"
	@npm run test:e2e
	@echo "$(GREEN)✅ E2E tests completed!$(NC)"

test-cov: ## Run tests with coverage
	@echo "$(BLUE)🧪 Running tests with coverage...$(NC)"
	@npm run test:cov
	@echo "$(GREEN)✅ Coverage tests completed!$(NC)"

test-e2e-cov: ## Run e2e tests with coverage
	@echo "$(BLUE)🧪 Running e2e tests with coverage...$(NC)"
	@npm run test:e2e:cov
	@echo "$(GREEN)✅ E2E coverage tests completed!$(NC)"

test-load: ## Run load test with X users
	@echo "$(BLUE)🚀 Running load test users...$(NC)"
	@npm run test:load
	@echo "$(GREEN)✅ Load test completed!$(NC)"

test: test-unit test-e2e ## Run all tests (unit + e2e)

open-coverage: ## Open coverage reports in browser
	@echo "$(BLUE)📊 Opening coverage reports...$(NC)"
	@if [ -f "coverage/index.html" ]; then \
		echo "$(YELLOW)📊 Opening unit test coverage report...$(NC)"; \
		open coverage/index.html; \
	else \
		echo "$(RED)❌ Unit test coverage report not found. Run 'make test-cov' first$(NC)"; \
	fi
	@if [ -f "coverage-e2e/index.html" ]; then \
		echo "$(YELLOW)📊 Opening e2e test coverage report...$(NC)"; \
		open coverage-e2e/index.html; \
	else \
		echo "$(RED)❌ E2E test coverage report not found. Run 'make test-e2e-cov' first$(NC)"; \
	fi

health-check: ## Check application health
	@echo "$(BLUE)🔍 Checking application health...$(NC)"
	@curl -f -s -o /dev/null $(API_URL)/health 2>/dev/null && \
		echo "$(GREEN)✅ API is healthy!$(NC)" || \
		echo "$(RED)❌ API health check failed!$(NC)"
	@curl -f -s -o /dev/null $(GRAFANA_URL)/api/health 2>/dev/null && \
		echo "$(GREEN)✅ Grafana is healthy!$(NC)" || \
		echo "$(RED)❌ Grafana health check failed!$(NC)"

wait-for-api: ## Wait for API to be fully ready for load testing
	@echo "$(BLUE)⏳ Waiting for API to be fully operational...$(NC)"
	@for i in $$(seq 1 30); do \
		if curl -f -s -o /dev/null $(API_URL)/health 2>/dev/null && curl -f -s -o /dev/null $(API_URL)/metrics 2>/dev/null; then \
			echo "$(GREEN)✅ API is fully operational and ready for load testing!$(NC)"; \
			exit 0; \
		fi; \
		echo "$(YELLOW)⏳ Attempt $$i/30: API not ready yet, waiting...$(NC)"; \
		sleep 2; \
	done; \
	echo "$(RED)❌ API failed to become ready within 60 seconds$(NC)"; \
	exit 1

## =============================================================================
## 🎯 Main Workflow Commands
## =============================================================================

full-deploy: ## 🚀 Complete deployment with monitoring and tests
	@echo "$(BLUE)🚀 Starting full deployment workflow...$(NC)"
	@echo ""
	@echo "$(BLUE)Step 1/10: Building images...$(NC)"
	@make build
	@echo ""
	@echo "$(BLUE)Step 2/10: Starting production environment...$(NC)"
	@make up
	@echo ""
	@echo "$(BLUE)Step 3/10: Waiting for services to be ready...$(NC)"
	@sleep 15
	@echo ""
	@echo "$(BLUE)Step 4/10: Starting monitoring stack...$(NC)"
	@make monitoring
	@echo ""
	@echo "$(BLUE)Step 5/10: Running health checks...$(NC)"
	@make health-check
	@echo ""
	@echo "$(BLUE)Step 6/10: Ensuring API is ready for load testing...$(NC)"
	@make wait-for-api
	@echo ""
	@echo "$(BLUE)Step 7/10: Running tests with coverage...$(NC)"
	@make test-cov
	@make test-e2e-cov
	@echo ""
	@echo "$(BLUE)Step 8/10: Opening coverage reports...$(NC)"
	@if [ -f "coverage/index.html" ]; then \
		echo "$(YELLOW)📊 Opening unit test coverage report...$(NC)"; \
		open coverage/index.html; \
	else \
		echo "$(RED)❌ Unit test coverage report not found$(NC)"; \
	fi
	@if [ -f "coverage-e2e/index.html" ]; then \
		echo "$(YELLOW)📊 Opening e2e test coverage report...$(NC)"; \
		open coverage-e2e/index.html; \
	else \
		echo "$(RED)❌ E2E test coverage report not found$(NC)"; \
	fi
	@echo ""
	@echo "$(GREEN)🎉 Full deployment completed successfully!$(NC)"
	@echo ""
	@echo "$(YELLOW)📋 Available URLs:$(NC)"
	@echo "  🔗 API: $(API_URL)"
	@echo "  📖 Docs: $(SWAGGER_URL)"
	@echo "  📊 Grafana: $(GRAFANA_URL) (admin/admin123)"
	@echo "  📈 Prometheus: $(PROMETHEUS_URL)"
	@echo "  📊 Unit Coverage: file://$(shell pwd)/coverage/index.html"
	@echo "  📊 E2E Coverage: file://$(shell pwd)/coverage-e2e/index.html"
	@echo ""
	@echo "$(BLUE)Step 9/10: Running load test (100 users)...$(NC)"
	@make test-load
	@echo ""
	@echo "$(BLUE)Step 10/10: Opening monitoring dashboards...$(NC)"
	@make open-swagger &
	@make open-grafana &
	@sleep 3
	@echo ""

dev-deploy: ## 🛠️ Quick deployment for development
	@echo "$(BLUE)🛠️ Starting development deployment...$(NC)"
	@make build
	@make up
	@sleep 10
	@make health-check
	@make open-swagger
	@echo "$(GREEN)✅ Development environment ready!$(NC)"

prod-deploy: ## 🏭 Production deployment with full monitoring
	@echo "$(BLUE)🏭 Starting production deployment...$(NC)"
	@make build
	@make up
	@sleep 15
	@make monitoring
	@make health-check
	@echo "$(GREEN)✅ Production environment ready!$(NC)"

all-tests: ## 🧪 Run all types of tests
	@echo "$(BLUE)🧪 Running complete test suite...$(NC)"
	@make test-unit
	@make test-e2e
	@make test-cov
	@make test-e2e-cov
	@echo "$(GREEN)✅ All tests completed!$(NC)"

## =============================================================================
## 🔧 Utility Commands
## =============================================================================

shell: ## Access API container shell
	@echo "$(BLUE)🐚 Accessing API container shell...$(NC)"
	@docker-compose -f docker-compose.prod.yml exec api sh

backup: ## Backup production data
	@echo "$(BLUE)💾 Creating backup...$(NC)"
	@./scripts/docker-prod.sh backup
	@echo "$(GREEN)✅ Backup completed!$(NC)"

restore: ## Restore from backup
	@echo "$(BLUE)📥 Restoring from backup...$(NC)"
	@./scripts/docker-prod.sh restore
	@echo "$(GREEN)✅ Restore completed!$(NC)"

scale: ## Scale API service (usage: make scale REPLICAS=3)
	@echo "$(BLUE)📈 Scaling API service to $(REPLICAS) replicas...$(NC)"
	@docker-compose -f docker-compose.prod.yml up -d --scale api=$(REPLICAS)
	@echo "$(GREEN)✅ Scaling completed!$(NC)"

## =============================================================================
## 📝 Information Commands  
## =============================================================================

info: ## Show system information
	@echo "$(BLUE)📊 System Information:$(NC)"
	@echo "Docker version: $$(docker --version)"
	@echo "Docker Compose version: $$(docker-compose --version)"
	@echo "Node.js version: $$(node --version)"
	@echo "NPM version: $$(npm --version)"
	@echo ""
	@echo "$(BLUE)🐳 Docker Images:$(NC)"
	@docker images | grep api-rpg || echo "No API RPG images found"
	@echo ""
	@echo "$(BLUE)📦 Docker Volumes:$(NC)"
	@docker volume ls | grep api-rpg || echo "No API RPG volumes found"
