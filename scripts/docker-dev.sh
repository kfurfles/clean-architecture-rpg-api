#!/bin/bash

# =============================================================================
# 🐳 Docker Development Script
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
    echo "  build         Build development images"
    echo "  up            Start development environment"
    echo "  down          Stop development environment"
    echo "  restart       Restart development environment"
    echo "  logs          Show logs"
    echo "  shell         Access container shell"
    echo "  clean         Clean up images and volumes"
    echo "  hot-reload    Start with hot reload"
    echo "  test          Run tests in container"
    echo ""
}

# Build images
build() {
    log_info "Building development images..."
    docker-compose build --no-cache
    log_success "Development images built successfully!"
}

# Start development environment
up() {
    log_info "Starting development environment..."
    docker-compose up -d
    log_success "Development environment started!"
    log_info "API available at: http://localhost:3000"
    log_info "Swagger docs at: http://localhost:3000/docs"
}

# Stop development environment
down() {
    log_info "Stopping development environment..."
    docker-compose down
    log_success "Development environment stopped!"
}

# Restart development environment
restart() {
    log_info "Restarting development environment..."
    docker-compose restart
    log_success "Development environment restarted!"
}

# Show logs
logs() {
    log_info "Showing logs..."
    docker-compose logs -f
}

# Access container shell
shell() {
    log_info "Accessing container shell..."
    docker-compose exec api sh
}

# Clean up
clean() {
    log_warning "This will remove all containers, images, and volumes!"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        log_info "Cleaning up..."
        docker-compose down -v --rmi all
        docker system prune -f
        log_success "Cleanup completed!"
    else
        log_info "Cleanup cancelled."
    fi
}

# Start with hot reload
hot_reload() {
    log_info "Starting development environment with hot reload..."
    docker-compose --profile dev-hot-reload up -d
    log_success "Development environment with hot reload started!"
    log_info "API with hot reload available at: http://localhost:3001"
    log_info "Swagger docs at: http://localhost:3001/docs"
}

# Run tests
test() {
    log_info "Running tests in container..."
    docker-compose exec api yarn test
}

# Main script logic
case "${1:-}" in
    build)
        build
        ;;
    up)
        up
        ;;
    down)
        down
        ;;
    restart)
        restart
        ;;
    logs)
        logs
        ;;
    shell)
        shell
        ;;
    clean)
        clean
        ;;
    hot-reload)
        hot_reload
        ;;
    test)
        test
        ;;
    *)
        usage
        exit 1
        ;;
esac
