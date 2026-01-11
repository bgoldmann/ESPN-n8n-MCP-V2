---
description: Implement Docker deployment and MCP Toolkit integration for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "implement-docker-deployment"
title: "Implement Docker deployment and MCP Toolkit integration"
status: "planned"
priority: "P1"
labels: ["deployment", "docker", "mcp-toolkit", "containerization", "production"]
dependencies: ["setup-project-structure.md", "implement-core-sports-tools.md"]
created: "2025-01-27"

# 1) High-Level Objective

Implement Docker deployment configuration and MCP Toolkit integration for ESPN MCP Server v2.0, providing containerized isolation, simplified management, and secure credential handling.

# 2) Background / Context

The Docker deployment integration provides a production-ready, secure, and scalable solution for running the ESPN MCP Server v2.0 with comprehensive management capabilities through the MCP Toolkit. This enables easy deployment, configuration, and monitoring across different environments.

# 3) Assumptions & Constraints

- ASSUMPTION: Docker Desktop 4.42.0+ is available for MCP Toolkit functionality
- ASSUMPTION: MCP Toolkit provides secure credential management and container isolation
- Constraint: Use multi-stage Docker builds for production optimization
- Constraint: Implement proper security practices (non-root user, resource limits)
- Constraint: Support health monitoring and logging for container operations
- Constraint: Handle environment variable configuration and secrets management

# 4) Dependencies (Other Tasks or Artifacts)

- setup-project-structure.md
- implement-core-sports-tools.md
- PRD_ESPN_MCP_Server_v2.0.md (Docker deployment specifications)

# 5) Context Plan

**Beginning (add to model context):**

- src/server.ts
- src/health.ts
- package.json
- tsconfig.json

**End state (must exist after completion):**

- Dockerfile
- docker-compose.yml
- .dockerignore
- .env.example
- src/health.ts (enhanced for Docker)
- tests/docker/deployment.test.ts
- README.md (updated with Docker instructions)

# 6) Low-Level Steps (Ordered, information-dense)

1. **Create production-ready Dockerfile**

   - File: `Dockerfile`
   - Multi-stage build configuration:
     ```dockerfile
     # Multi-stage build for production optimization
     FROM node:18-alpine AS builder
     
     # Set working directory
     WORKDIR /app
     
     # Copy package files
     COPY package*.json ./
     COPY tsconfig.json ./
     
     # Install dependencies
     RUN npm ci --only=production
     
     # Copy source code
     COPY src/ ./src/
     
     # Build TypeScript
     RUN npm run build
     
     # Production stage
     FROM node:18-alpine AS production
     
     # Install dumb-init for proper signal handling
     RUN apk add --no-cache dumb-init
     
     # Create non-root user
     RUN addgroup -g 1001 -S nodejs && \
         adduser -S mcp -u 1001
     
     # Set working directory
     WORKDIR /app
     
     # Copy built application
     COPY --from=builder --chown=mcp:nodejs /app/dist ./dist
     COPY --from=builder --chown=mcp:nodejs /app/node_modules ./node_modules
     COPY --from=builder --chown=mcp:nodejs /app/package*.json ./
     
     # Switch to non-root user
     USER mcp
     
     # Expose port
     EXPOSE 3000
     
     # Health check
     HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
       CMD curl -f http://localhost:3000/health || exit 1
     
     # Start application
     ENTRYPOINT ["dumb-init", "--"]
     CMD ["node", "dist/server.js"]
     ```
   - Details:
     - Multi-stage build for optimized production image
     - Node.js 18 Alpine base for security and size
     - Non-root user (mcp:1001) for security
     - Health check endpoint integration
     - Proper signal handling with dumb-init

2. **Create Docker Compose configuration**

   - File: `docker-compose.yml`
   - Orchestration setup:
     ```yaml
     version: '3.8'
     
     services:
       espn-mcp-server:
         build:
           context: .
           dockerfile: Dockerfile
           target: production
         container_name: espn-mcp-server-v2
         restart: unless-stopped
         ports:
           - "3000:3000"
         environment:
           - NODE_ENV=production
           - PORT=3000
           - ESPN_MCP_CACHE_TTL=30
           - ESPN_MCP_CACHE_MAX=500
           - ESPN_MCP_RATE_LIMIT_QPS=1
           - THE_ODDS_API_KEY=${THE_ODDS_API_KEY}
           - OPENWEATHERMAP_API_KEY=${OPENWEATHERMAP_API_KEY}
         env_file:
           - .env
         volumes:
           - ./logs:/app/logs
         networks:
           - mcp-network
         healthcheck:
           test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
           interval: 30s
           timeout: 10s
           retries: 3
           start_period: 40s
         deploy:
           resources:
             limits:
               cpus: '1.0'
               memory: 512M
             reservations:
               cpus: '0.5'
               memory: 256M
     
     networks:
       mcp-network:
         driver: bridge
     ```
   - Details:
     - Production-ready orchestration
     - Environment variable configuration
     - Resource limits and health checks
     - Network isolation
     - Volume mounting for logs

3. **Create Docker ignore file**

   - File: `.dockerignore`
   - Build context exclusions:
     ```
     node_modules
     npm-debug.log
     .git
     .gitignore
     README.md
     .env
     .env.local
     .env.*.local
     tests
     coverage
     .nyc_output
     dist
     *.log
     .DS_Store
     .vscode
     .idea
     ```
   - Details:
     - Exclude development files and dependencies
     - Optimize build context size
     - Exclude sensitive environment files
     - Exclude test and coverage directories

4. **Enhance health check module for Docker**

   - File: `src/health.ts`
   - Enhanced health endpoints:
     ```ts
     export interface HealthStatus {
       status: 'healthy' | 'unhealthy';
       timestamp: string;
       uptime: number;
       version: string;
       tools: Record<string, boolean>;
       docker: {
         container_id: string;
         image_version: string;
         memory_usage: number;
         cpu_usage: number;
       };
     }
     
     export function getHealthStatus(): HealthStatus;
     export function getMetrics(): Record<string, any>;
     export function getStatus(): Record<string, any>;
     ```
   - Details:
     - Container-specific health information
     - Resource usage monitoring
     - Tool availability status
     - Docker-specific metadata

5. **Create environment template with Docker configuration**

   - File: `.env.example`
   - Docker-specific configuration:
     ```bash
     # API Keys (Required)
     THE_ODDS_API_KEY=your_the_odds_api_key_here
     OPENWEATHERMAP_API_KEY=your_openweathermap_api_key_here
     
     # ESPN MCP Configuration
     ESPN_MCP_CACHE_TTL=30
     ESPN_MCP_CACHE_MAX=500
     ESPN_MCP_RATE_LIMIT_QPS=1
     
     # The Odds API Configuration
     THE_ODDS_API_BASE_URL=https://api.the-odds-api.com/v4
     THE_ODDS_API_RATE_LIMIT=100
     THE_ODDS_API_CACHE_TTL=30
     THE_ODDS_API_PREFERRED_REGIONS=us
     THE_ODDS_API_PREFERRED_MARKETS=h2h,spreads,totals
     
     # OpenWeatherMap Configuration
     OPENWEATHERMAP_BASE_URL=https://api.openweathermap.org/data
     OPENWEATHERMAP_DEFAULT_UNITS=imperial
     OPENWEATHERMAP_DEFAULT_LANG=en
     OPENWEATHERMAP_CACHE_TTL=600
     OPENWEATHERMAP_FORECAST_CACHE_TTL=3600
     
     # Server Configuration
     NODE_ENV=production
     PORT=3000
     DEBUG=espn-mcp:*
     
     # Docker Configuration
     CONTAINER_NAME=espn-mcp-server-v2
     LOG_LEVEL=info
     LOG_FORMAT=json
     ```
   - Details:
     - Complete environment variable configuration
     - Docker-specific settings
     - API key placeholders
     - Logging configuration

6. **Create Docker deployment test suite**

   - File: `tests/docker/deployment.test.ts`
   - Test cases:
     - Docker image builds successfully
     - Container starts and health check passes
     - Environment variables are loaded correctly
     - Health endpoints respond correctly
     - Resource limits are enforced
     - Logging configuration works
     - Network isolation is maintained
     - Volume mounting functions properly

7. **Update README with Docker instructions**

   - File: `README.md`
   - Docker deployment section:
     ```markdown
     ## Docker Deployment
     
     ### Prerequisites
     - Docker Desktop 4.42.0+
     - MCP Toolkit extension enabled
     
     ### Quick Start
     1. Clone the repository
     2. Copy `.env.example` to `.env` and configure API keys
     3. Build and run with Docker Compose:
        ```bash
        docker-compose up -d
        ```
     4. Verify deployment:
        ```bash
        curl http://localhost:3000/health
        ```
     
     ### MCP Toolkit Integration
     1. Open Docker Desktop
     2. Navigate to MCP Toolkit tab
     3. Add ESPN MCP Server v2.0 from catalog
     4. Configure environment variables
     5. Start server
     ```
   - Details:
     - Complete Docker setup instructions
     - MCP Toolkit integration guide
     - Environment configuration
     - Troubleshooting section

8. **Create Docker deployment scripts**

   - File: `scripts/docker-build.sh`
   - Build script:
     ```bash
     #!/bin/bash
     set -e
     
     echo "Building ESPN MCP Server v2.0 Docker image..."
     docker build -t espn-mcp-server-v2:latest .
     
     echo "Image built successfully!"
     docker images | grep espn-mcp-server-v2
     ```
   
   - File: `scripts/docker-test.sh`
   - Test script:
     ```bash
     #!/bin/bash
     set -e
     
     echo "Testing Docker deployment..."
     docker-compose up -d
     
     echo "Waiting for service to start..."
     sleep 10
     
     echo "Testing health endpoint..."
     curl -f http://localhost:3000/health
     
     echo "Testing metrics endpoint..."
     curl -f http://localhost:3000/metrics
     
     echo "All tests passed!"
     docker-compose down
     ```

# 7) Types & Interfaces

```ts
// src/types/docker.ts
export interface DockerHealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  tools: Record<string, boolean>;
  docker: {
    container_id: string;
    image_version: string;
    memory_usage: number;
    cpu_usage: number;
    network_mode: string;
  };
}

export interface ContainerMetrics {
  memory: {
    used: number;
    limit: number;
    percentage: number;
  };
  cpu: {
    usage: number;
    percentage: number;
  };
  network: {
    bytes_received: number;
    bytes_sent: number;
  };
}
```

# 8) Acceptance Criteria

- Production-ready Dockerfile with multi-stage build optimization
- Docker Compose configuration with proper orchestration
- Enhanced health check module with Docker-specific information
- Complete environment variable template with Docker configuration
- Comprehensive test suite for Docker deployment
- Updated README with Docker deployment instructions
- Docker deployment scripts for build and testing
- Proper security practices (non-root user, resource limits, network isolation)
- Health monitoring and logging configuration for container operations
- MCP Toolkit integration support and documentation

# 9) Testing Strategy

- Docker image build tests to ensure successful compilation
- Container startup tests to verify service initialization
- Health check tests to validate endpoint responses
- Environment variable tests to ensure proper configuration loading
- Resource limit tests to verify CPU and memory constraints
- Network isolation tests to ensure security
- Volume mounting tests to verify log persistence
- Integration tests with MCP Toolkit functionality

# 10) Notes / Links

- Reference PRD sections: 9 (Docker Deployment & MCP Toolkit Integration)
- Docker Desktop 4.42.0+ requirements for MCP Toolkit functionality
- Multi-stage build optimization and security best practices
- MCP Toolkit integration and credential management
- Health monitoring and logging configuration
- Production deployment and CI/CD integration
