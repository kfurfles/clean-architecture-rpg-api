#!/bin/bash

# =============================================================================
# 🚀 Docker Production Script
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

# Print usage
usage() {
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  build         Build production images"
    echo "  deploy        Deploy to production"
    echo "  rollback      Rollback to previous version"
    echo "  status        Check production status"
    echo "  logs          Show production logs"
    echo "  scale         Scale services"
    echo "  backup        Backup production data"
    echo "  restore       Restore from backup"
    echo "  monitoring    Start monitoring stack"
    echo "  health        Check application health"
    echo ""
}

# Build production images
build() {
    log_info "Building production images..."
    docker-compose -f docker-compose.prod.yml build --no-cache
    docker image prune -f
    log_success "Production images built successfully!"
}

# Deploy to production
deploy() {
    log_info "Deploying to production..."
    
    # Create backup before deployment
    log_info "Creating backup before deployment..."
    backup
    
    # Deploy new version
    docker-compose -f docker-compose.prod.yml up -d --remove-orphans
    
    # Wait for services to be healthy
    log_info "Waiting for services to be healthy..."
    sleep 30
    
    # Check health
    if health_check; then
        log_success "Production deployment successful!"
        log_info "API available at: http://localhost:3000"
        log_info "Nginx available at: http://localhost:80"
    else
        log_error "Health check failed! Rolling back..."
        rollback
    fi
}

# Rollback to previous version
rollback() {
    log_warning "Rolling back to previous version..."
    docker-compose -f docker-compose.prod.yml down
    
    # Restore from backup
    restore
    
    # Start services with previous image
    docker-compose -f docker-compose.prod.yml up -d
    log_success "Rollback completed!"
}

# Check production status
status() {
    log_info "Production status:"
    docker-compose -f docker-compose.prod.yml ps
    echo ""
    log_info "Resource usage:"
    docker stats --no-stream
}

# Show production logs
logs() {
    log_info "Showing production logs..."
    docker-compose -f docker-compose.prod.yml logs -f --tail=100
}

# Scale services
scale() {
    if [ -z "$2" ]; then
        log_error "Usage: $0 scale [service] [replicas]"
        exit 1
    fi
    
    SERVICE=$2
    REPLICAS=$3
    
    log_info "Scaling $SERVICE to $REPLICAS replicas..."
    docker-compose -f docker-compose.prod.yml up -d --scale $SERVICE=$REPLICAS
    log_success "Service scaled successfully!"
}

# Backup production data
backup() {
    BACKUP_DIR="./backups"
    TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.tar.gz"
    
    log_info "Creating backup..."
    mkdir -p $BACKUP_DIR
    
    # Backup database and logs
    docker run --rm \
        -v api-rpg-prod-db:/source:ro \
        -v api-rpg-prod-logs:/logs:ro \
        -v $(pwd)/$BACKUP_DIR:/backup \
        alpine:3.18 \
        tar czf /backup/backup_$TIMESTAMP.tar.gz -C / source logs
    
    log_success "Backup created: $BACKUP_FILE"
}

# Restore from backup
restore() {
    if [ -z "$2" ]; then
        # Find latest backup
        BACKUP_FILE=$(ls -t ./backups/backup_*.tar.gz 2>/dev/null | head -n1)
        if [ -z "$BACKUP_FILE" ]; then
            log_error "No backup files found!"
            exit 1
        fi
    else
        BACKUP_FILE=$2
    fi
    
    log_info "Restoring from backup: $BACKUP_FILE"
    
    # Stop services
    docker-compose -f docker-compose.prod.yml down
    
    # Restore data
    docker run --rm \
        -v api-rpg-prod-db:/target \
        -v api-rpg-prod-logs:/logs \
        -v $(pwd):/backup \
        alpine:3.18 \
        tar xzf /backup/$BACKUP_FILE -C /
    
    log_success "Restore completed!"
}

# Start monitoring stack
monitoring() {
    log_info "Starting monitoring stack..."
    docker-compose -f docker-compose.prod.yml --profile monitoring up -d
    log_success "Monitoring stack started!"
    log_info "Prometheus: http://localhost:9090"
    log_info "Grafana: http://localhost:3001 (admin/admin123)"
}

# Health check
health_check() {
    log_info "Performing health check..."
    
    # Check API health
    if curl -f http://localhost:3000/health >/dev/null 2>&1; then
        log_success "API is healthy"
        return 0
    else
        log_error "API health check failed"
        return 1
    fi
}

# Health command
health() {
    if health_check; then
        log_success "All services are healthy!"
    else
        log_error "Some services are unhealthy!"
        exit 1
    fi
}

# Make scripts executable
chmod +x scripts/*.sh

# Main script logic
case "${1:-}" in
    build)
        build
        ;;
    deploy)
        deploy
        ;;
    rollback)
        rollback
        ;;
    status)
        status
        ;;
    logs)
        logs
        ;;
    scale)
        scale "$@"
        ;;
    backup)
        backup
        ;;
    restore)
        restore "$@"
        ;;
    monitoring)
        monitoring
        ;;
    health)
        health
        ;;
    *)
        usage
        exit 1
        ;;
esac
