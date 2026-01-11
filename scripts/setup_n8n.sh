#!/bin/bash

# ESPN MCP Server v2.0 - n8n Setup Script
# This script sets up n8n workflow automation for ESPN MCP Server

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if Docker is running
check_docker() {
    if ! command_exists docker; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! docker info >/dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker first."
        exit 1
    fi
    
    print_success "Docker is installed and running"
}

# Function to check if Docker Compose is available
check_docker_compose() {
    if ! command_exists docker-compose && ! docker compose version >/dev/null 2>&1; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_success "Docker Compose is available"
}

# Function to create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    
    mkdir -p n8n-workflows
    mkdir -p n8n-config
    mkdir -p n8n-data
    mkdir -p n8n-backups
    
    print_success "Directories created successfully"
}

# Function to set up n8n environment
setup_n8n_environment() {
    print_status "Setting up n8n environment..."
    
    # Check if n8n.env exists, if not create from template
    if [ ! -f "n8n-config/n8n.env" ]; then
        print_warning "n8n.env not found. Please create it from the template."
        exit 1
    fi
    
    # Set proper permissions
    chmod 600 n8n-config/n8n.env
    
    print_success "n8n environment configured"
}

# Function to import ESPN MCP workflow
import_workflow() {
    print_status "Importing ESPN MCP workflow..."
    
    if [ ! -f "n8n-workflows/espn-mcp-automation-workflow.json" ]; then
        print_error "ESPN MCP workflow file not found!"
        exit 1
    fi
    
    print_success "ESPN MCP workflow file found and ready for import"
}

# Function to start n8n services
start_n8n_services() {
    print_status "Starting n8n services..."
    
    # Check if ESPN MCP Server is running
    if ! docker ps | grep -q "espn-mcp-server-v2"; then
        print_warning "ESPN MCP Server is not running. Starting it first..."
        
        # Start ESPN MCP Server
        docker-compose up -d espn-mcp-server
        
        # Wait for ESPN MCP Server to be ready
        print_status "Waiting for ESPN MCP Server to be ready..."
        sleep 30
        
        # Check health
        if ! curl -f http://localhost:3000/health >/dev/null 2>&1; then
            print_error "ESPN MCP Server failed to start properly"
            exit 1
        fi
        
        print_success "ESPN MCP Server is running"
    fi
    
    # Start n8n services
    docker-compose -f n8n-config/docker-compose.n8n.yml up -d
    
    # Wait for n8n to be ready
    print_status "Waiting for n8n to be ready..."
    sleep 30
    
    # Check n8n health
    if ! curl -f http://localhost:5678/healthz >/dev/null 2>&1; then
        print_error "n8n failed to start properly"
        exit 1
    fi
    
    print_success "n8n is running and ready"
}

# Function to display setup information
display_setup_info() {
    print_success "n8n setup completed successfully!"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🎉 ESPN MCP n8n Integration Setup Complete!"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "📊 Access URLs:"
    echo "   • n8n Web Interface: http://localhost:5678"
    echo "   • ESPN MCP Server: http://localhost:3000"
    echo "   • ESPN MCP Health: http://localhost:3000/health"
    echo ""
    echo "🔐 Default Credentials:"
    echo "   • n8n Username: admin"
    echo "   • n8n Password: espn_mcp_admin_2024!"
    echo ""
    echo "📋 Next Steps:"
    echo "   1. Open http://localhost:5678 in your browser"
    echo "   2. Login with the credentials above"
    echo "   3. Import the ESPN MCP workflow from n8n-workflows/"
    echo "   4. Configure Slack/Email notifications (optional)"
    echo "   5. Activate the workflow"
    echo ""
    echo "🔧 Management Commands:"
    echo "   • Stop services: docker-compose -f n8n-config/docker-compose.n8n.yml down"
    echo "   • View logs: docker-compose -f n8n-config/docker-compose.n8n.yml logs -f"
    echo "   • Restart n8n: docker-compose -f n8n-config/docker-compose.n8n.yml restart n8n"
    echo ""
    echo "📚 Documentation:"
    echo "   • n8n Docs: https://docs.n8n.io/"
    echo "   • ESPN MCP Docs: README.md"
    echo "   • Workflow Guide: n8n-workflows/README.md"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
}

# Function to validate setup
validate_setup() {
    print_status "Validating setup..."
    
    # Check if all required files exist
    local required_files=(
        "n8n-config/n8n.env"
        "n8n-config/docker-compose.n8n.yml"
        "n8n-workflows/espn-mcp-automation-workflow.json"
    )
    
    for file in "${required_files[@]}"; do
        if [ ! -f "$file" ]; then
            print_error "Required file missing: $file"
            exit 1
        fi
    done
    
    # Check if Docker containers are running
    if ! docker ps | grep -q "espn-mcp-n8n"; then
        print_error "n8n container is not running"
        exit 1
    fi
    
    if ! docker ps | grep -q "espn-mcp-server-v2"; then
        print_error "ESPN MCP Server container is not running"
        exit 1
    fi
    
    print_success "Setup validation passed"
}

# Main execution
main() {
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🚀 ESPN MCP Server v2.0 - n8n Setup Script"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    
    check_docker
    check_docker_compose
    create_directories
    setup_n8n_environment
    import_workflow
    start_n8n_services
    validate_setup
    display_setup_info
}

# Run main function
main "$@"
