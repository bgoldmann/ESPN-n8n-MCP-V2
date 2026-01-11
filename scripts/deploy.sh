#!/bin/bash

# ESPN MCP Server v2.0 - Deployment Script

set -e

echo "🚀 ESPN MCP Server v2.0 - Deployment"
echo "====================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

# Build the application
echo "📦 Building application..."
npm run build

# Build Docker image
echo "🐳 Building Docker image..."
docker build -t espn-mcp-server-v2:latest .

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down 2>/dev/null || true

# Start new containers
echo "🚀 Starting new containers..."
docker-compose up -d

# Wait for health check
echo "⏳ Waiting for health check..."
sleep 10

# Check if server is healthy
if curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo "✅ Deployment successful!"
    echo "🌐 Server is running at http://localhost:3000"
    echo "📊 Health check: http://localhost:3000/health"
    echo "🔧 Tools: http://localhost:3000/tools"
else
    echo "❌ Deployment failed. Check logs:"
    docker-compose logs espn-mcp-server
    exit 1
fi
