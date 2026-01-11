#!/usr/bin/env node

// ESPN MCP Server v2.0 - Production Optimization Script

const fs = require('fs');
const path = require('path');

console.log('🚀 ESPN MCP Server v2.0 - Production Optimization');

// Production optimizations
const optimizations = {
  // Memory optimization
  memory: {
    '--max-old-space-size': '2048',
    '--optimize-for-size': true,
  },
  
  // Performance optimization
  performance: {
    '--max-semi-space-size': '64',
    '--gc-interval': '100',
  },
  
  // Security optimization
  security: {
    '--no-warnings': true,
    '--disable-proto': 'delete',
  },
};

// Create production start script
const productionScript = `#!/bin/bash

# ESPN MCP Server v2.0 - Production Start Script

# Set production environment
export NODE_ENV=production

# Memory optimization
export NODE_OPTIONS="--max-old-space-size=2048 --optimize-for-size"

# Performance optimization
export UV_THREADPOOL_SIZE=16

# Security optimization
export NODE_NO_WARNINGS=1

# Start the server
exec node dist/server.js "$@"
`;

// Write production start script
fs.writeFileSync('scripts/start-production.sh', productionScript);
fs.chmodSync('scripts/start-production.sh', '755');

console.log('✅ Production start script created');

// Create production Dockerfile
const productionDockerfile = `# ESPN MCP Server v2.0 - Production Dockerfile
FROM node:18-alpine AS production

# Install dumb-init and security updates
RUN apk add --no-cache dumb-init && \\
    apk upgrade --no-cache

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \\
    adduser -S espn-mcp -u 1001

# Set working directory
WORKDIR /app

# Copy built application
COPY --from=builder --chown=espn-mcp:nodejs /app/dist ./dist
COPY --from=builder --chown=espn-mcp:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=espn-mcp:nodejs /app/package*.json ./

# Create logs directory
RUN mkdir -p logs && chown espn-mcp:nodejs logs

# Switch to non-root user
USER espn-mcp

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Production optimizations
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=2048 --optimize-for-size"
ENV UV_THREADPOOL_SIZE=16
ENV NODE_NO_WARNINGS=1

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "dist/server.js"]
`;

fs.writeFileSync('Dockerfile.production', productionDockerfile);

console.log('✅ Production Dockerfile created');

// Create monitoring script
const monitoringScript = `#!/bin/bash

# ESPN MCP Server v2.0 - Monitoring Script

echo "📊 ESPN MCP Server v2.0 - System Monitoring"
echo "============================================="

# Check server health
echo "🏥 Health Check:"
curl -s http://localhost:3000/health | jq '.' || echo "❌ Server not responding"

echo ""

# Check tool availability
echo "🔧 Tool Status:"
curl -s http://localhost:3000/tools | jq '.total' || echo "❌ Tools endpoint not responding"

echo ""

# Check memory usage
echo "💾 Memory Usage:"
ps aux | grep "node dist/server.js" | grep -v grep | awk '{print "PID:", $2, "Memory:", $4"%", "CPU:", $3"%"}'

echo ""

# Check Docker container (if running)
if command -v docker &> /dev/null; then
    echo "🐳 Docker Container Status:"
    docker ps | grep espn-mcp-server || echo "❌ Container not running"
fi

echo ""

# Check logs
echo "📝 Recent Logs:"
if [ -f "logs/app.log" ]; then
    tail -n 10 logs/app.log
else
    echo "❌ No log file found"
fi
`;

fs.writeFileSync('scripts/monitor.sh', monitoringScript);
fs.chmodSync('scripts/monitor.sh', '755');

console.log('✅ Monitoring script created');

// Create backup script
const backupScript = `#!/bin/bash

# ESPN MCP Server v2.0 - Backup Script

BACKUP_DIR="backups/$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

echo "💾 Creating backup in $BACKUP_DIR"

# Backup configuration
cp .env "$BACKUP_DIR/" 2>/dev/null || echo "⚠️  No .env file found"
cp docker-compose.yml "$BACKUP_DIR/" 2>/dev/null || echo "⚠️  No docker-compose.yml found"

# Backup logs
if [ -d "logs" ]; then
    cp -r logs "$BACKUP_DIR/"
    echo "✅ Logs backed up"
fi

# Backup data (if any)
if [ -d "data" ]; then
    cp -r data "$BACKUP_DIR/"
    echo "✅ Data backed up"
fi

# Create backup info
cat > "$BACKUP_DIR/backup_info.txt" << EOF
ESPN MCP Server v2.0 Backup
Created: $(date)
Version: 2.0.0
Backup Directory: $BACKUP_DIR
EOF

echo "✅ Backup completed: $BACKUP_DIR"
`;

fs.writeFileSync('scripts/backup.sh', backupScript);
fs.chmodSync('scripts/backup.sh', '755');

console.log('✅ Backup script created');

// Create deployment script
const deploymentScript = `#!/bin/bash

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
`;

fs.writeFileSync('scripts/deploy.sh', deploymentScript);
fs.chmodSync('scripts/deploy.sh', '755');

console.log('✅ Deployment script created');

// Update package.json with new scripts
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));

packageJson.scripts = {
  ...packageJson.scripts,
  'start:prod': './scripts/start-production.sh',
  'monitor': './scripts/monitor.sh',
  'backup': './scripts/backup.sh',
  'deploy': './scripts/deploy.sh',
  'test:coverage': 'jest --coverage',
  'test:watch': 'jest --watch',
  'test:ci': 'jest --ci --coverage --watchAll=false',
  'docker:build': 'docker build -t espn-mcp-server-v2 .',
  'docker:run': 'docker run -p 3000:3000 --env-file .env espn-mcp-server-v2',
  'docker:compose': 'docker-compose up --build',
  'docker:down': 'docker-compose down',
  'docker:logs': 'docker-compose logs -f espn-mcp-server',
  'optimize': 'node scripts/optimize-production.js',
};

fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));

console.log('✅ Package.json updated with production scripts');

console.log('');
console.log('🎉 Production optimization complete!');
console.log('');
console.log('📋 Available commands:');
console.log('  npm run start:prod    - Start in production mode');
console.log('  npm run monitor       - Monitor server status');
console.log('  npm run backup        - Create backup');
console.log('  npm run deploy        - Deploy with Docker');
console.log('  npm run test:coverage - Run tests with coverage');
console.log('  npm run docker:build - Build Docker image');
console.log('  npm run docker:run   - Run Docker container');
console.log('  npm run docker:compose - Start with Docker Compose');
console.log('');
console.log('🚀 Ready for production deployment!');
