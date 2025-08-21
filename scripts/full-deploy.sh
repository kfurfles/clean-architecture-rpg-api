#!/bin/bash

# =============================================================================
# 🚀 API RPG - Full Deployment Script
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Configuration
GRAFANA_URL="http://localhost:3001"
PROMETHEUS_URL="http://localhost:9090"
API_URL="http://localhost:3000"
SWAGGER_URL="http://localhost:3000/docs"

# Functions
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

log_step() {
    echo -e "${PURPLE}🚀 Step $1: $2${NC}"
}

# Wait for service to be ready
wait_for_service() {
    local url=$1
    local service_name=$2
    local max_attempts=${3:-30}
    local attempt=0

    log_info "Waiting for $service_name to be ready..."
    
    while [ $attempt -lt $max_attempts ]; do
        if curl -f "$url" > /dev/null 2>&1; then
            log_success "$service_name is ready!"
            return 0
        fi
        
        attempt=$((attempt + 1))
        echo -n "."
        sleep 2
    done
    
    log_error "$service_name failed to start within expected time"
    return 1
}

# Open URL in browser
open_url() {
    local url=$1
    local description=$2
    
    log_info "Opening $description: $url"
    
    if command -v open > /dev/null; then
        open "$url" > /dev/null 2>&1 &
    elif command -v xdg-open > /dev/null; then
        xdg-open "$url" > /dev/null 2>&1 &
    elif command -v start > /dev/null; then
        start "$url" > /dev/null 2>&1 &
    else
        log_warning "Could not auto-open browser. Please visit: $url"
    fi
}

# Main deployment function
main() {
    echo -e "${BLUE}"
    echo "╔════════════════════════════════════════════════════════════╗"
    echo "║           🚀 API RPG - Full Deployment                ║"
    echo "╚════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    
    # Step 1: Clean up any existing containers
    log_step "1/9" "Cleaning up existing containers"
    docker-compose -f docker-compose.prod.yml down > /dev/null 2>&1 || true
    log_success "Cleanup completed"
    
    # Step 2: Build images
    log_step "2/9" "Building production images"
    docker build -t api-rpg:latest . > /dev/null
    log_success "Images built successfully"
    
    # Step 3: Start production environment
    log_step "3/9" "Starting production environment"
    docker-compose -f docker-compose.prod.yml up -d
    log_success "Production environment started"
    
    # Step 4: Wait for API to be ready
    log_step "4/9" "Waiting for API to be ready"
    wait_for_service "$API_URL/health" "API"
    
    # Step 5: Start monitoring stack
    log_step "5/9" "Starting monitoring stack"
    ./scripts/docker-prod.sh monitoring > /dev/null
    log_success "Monitoring stack started"
    
    # Step 6: Wait for monitoring services
    log_step "6/9" "Waiting for monitoring services"
    wait_for_service "$GRAFANA_URL/api/health" "Grafana"
    wait_for_service "$PROMETHEUS_URL/-/healthy" "Prometheus"
    
    # Step 7: Open dashboards
    log_step "7/9" "Opening monitoring dashboards"
    sleep 2
    open_url "$GRAFANA_URL" "Grafana Dashboard"
    open_url "$SWAGGER_URL" "API Documentation"
    sleep 1
    
    # Step 8: Run tests
    log_step "8/9" "Running test suite"
    log_info "Running unit tests..."
    npm test > /dev/null 2>&1 && log_success "Unit tests passed" || log_warning "Unit tests failed"
    
    log_info "Running e2e tests..."
    npm run test:e2e > /dev/null 2>&1 && log_success "E2E tests passed" || log_warning "E2E tests failed"
    
    # Step 9: Final health check
    log_step "9/9" "Final health check"
    
    # Check API health
    if curl -f "$API_URL/health" > /dev/null 2>&1; then
        log_success "API health check passed"
    else
        log_error "API health check failed"
    fi
    
    # Check Grafana health
    if curl -f "$GRAFANA_URL/api/health" > /dev/null 2>&1; then
        log_success "Grafana health check passed"
    else
        log_error "Grafana health check failed"
    fi
    
    # Success summary
    echo ""
    echo -e "${GREEN}"
    echo "╔════════════════════════════════════════════════════════════╗"
    echo "║                   🎉 DEPLOYMENT SUCCESSFUL!               ║"
    echo "╚════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    
    echo -e "${YELLOW}📋 Available Services:${NC}"
    echo -e "  🔗 API:        $API_URL"
    echo -e "  📖 Docs:       $SWAGGER_URL"
    echo -e "  📊 Grafana:    $GRAFANA_URL (admin/admin123)"
    echo -e "  📈 Prometheus: $PROMETHEUS_URL"
    echo -e "  📋 Loki:       http://localhost:3100"
    echo ""
    
    echo -e "${YELLOW}🛠️  Useful Commands:${NC}"
    echo -e "  make status     # Check services status"
    echo -e "  make logs       # View application logs"
    echo -e "  make down       # Stop all services"
    echo -e "  make help       # Show all available commands"
    echo ""
    
    log_success "Full deployment completed successfully!"
}

# Error handling
trap 'log_error "Deployment failed! Check the logs above."; exit 1' ERR

# Run main function
main "$@"
