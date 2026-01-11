---
description: Set up the foundational project structure for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "setup-project-structure"
title: "Set up ESPN MCP Server v2.0 project structure and dependencies"
status: "planned"
priority: "P0"
labels: ["setup", "infrastructure", "typescript", "nodejs"]
dependencies: []
created: "2025-01-27"

# 1) High-Level Objective

Create the foundational project structure for ESPN MCP Server v2.0 with TypeScript, Node.js 18+, and all required dependencies for the 35 tools across 8 API domains.

# 2) Background / Context

The ESPN MCP Server v2.0 requires a robust foundation to support 35 tools across 8 API domains including ESPN APIs, The Odds API, and OpenWeatherMap. The project needs proper TypeScript configuration, dependency management, and modular structure for scalability.

# 3) Assumptions & Constraints

- ASSUMPTION: Using Node.js 18+ as specified in PRD
- ASSUMPTION: TypeScript for type safety and better development experience
- Constraint: Follow MCP protocol standards for server implementation
- Constraint: Use Zod for schema validation as specified in PRD
- Constraint: Implement proper error handling and rate limiting from the start

# 4) Dependencies (Other Tasks or Artifacts)

- PRD_ESPN_MCP_Server_v2.0.md (requirements specification)

# 5) Context Plan

**Beginning (add to model context):**

- PRD_ESPN_MCP_Server_v2.0.md _(read-only)_

**End state (must exist after completion):**

- package.json
- tsconfig.json
- src/server.ts
- src/lib/http.ts
- src/lib/cache.ts
- src/lib/rateLimit.ts
- src/lib/schemas.ts
- src/health.ts
- .env.example
- .gitignore
- README.md

# 6) Low-Level Steps (Ordered, information-dense)

1. **Initialize Node.js project**

   - File: `package.json`
   - Dependencies:
     ```json
     {
       "name": "espn-mcp-server-v2",
       "version": "2.0.0",
       "type": "module",
       "engines": { "node": ">=18.0.0" },
       "dependencies": {
         "@modelcontextprotocol/sdk": "^0.4.0",
         "zod": "^3.22.0",
         "node-fetch": "^3.3.0",
         "lru-cache": "^10.0.0"
       },
       "devDependencies": {
         "@types/node": "^20.0.0",
         "typescript": "^5.0.0",
         "tsx": "^4.0.0",
         "jest": "^29.0.0",
         "@types/jest": "^29.0.0"
       }
     }
     ```

2. **Configure TypeScript**

   - File: `tsconfig.json`
   - Configuration:
     ```json
     {
       "compilerOptions": {
         "target": "ES2022",
         "module": "ESNext",
         "moduleResolution": "node",
         "outDir": "./dist",
         "rootDir": "./src",
         "strict": true,
         "esModuleInterop": true,
         "skipLibCheck": true,
         "forceConsistentCasingInFileNames": true,
         "declaration": true,
         "declarationMap": true,
         "sourceMap": true
       },
       "include": ["src/**/*"],
       "exclude": ["node_modules", "dist", "tests"]
     }
     ```

3. **Create core HTTP client module**

   - File: `src/lib/http.ts`
   - Exported API:
     ```ts
     export interface HttpClientConfig {
       baseUrl?: string;
       timeout?: number;
       retries?: number;
       userAgent?: string;
     }
     
     export class HttpClient {
       constructor(config?: HttpClientConfig);
       async get<T>(url: string, options?: RequestInit): Promise<T>;
       async post<T>(url: string, data?: any, options?: RequestInit): Promise<T>;
     }
     ```
   - Details:
     - Implement exponential backoff for 429/403 responses
     - Add random User-Agent rotation
     - Support timeout configuration
     - Handle JSON parsing and error mapping

4. **Create LRU cache module**

   - File: `src/lib/cache.ts`
   - Exported API:
     ```ts
     export interface CacheConfig {
       maxSize?: number;
       ttl?: number;
     }
     
     export class LRUCache<T> {
       constructor(config?: CacheConfig);
       get(key: string): T | undefined;
       set(key: string, value: T, ttl?: number): void;
       delete(key: string): boolean;
       clear(): void;
       size(): number;
     }
     ```
   - Details:
     - Implement TTL support
     - Thread-safe operations
     - Namespace support for different tools

5. **Create rate limiting module**

   - File: `src/lib/rateLimit.ts`
   - Exported API:
     ```ts
     export interface RateLimitConfig {
       requestsPerSecond: number;
       burstSize?: number;
     }
     
     export class RateLimiter {
       constructor(config: RateLimitConfig);
       async acquire(): Promise<void>;
       getRemainingTokens(): number;
     }
     ```
   - Details:
     - Token bucket algorithm
     - Per-tool rate limiting
     - Burst handling

6. **Create Zod schemas module**

   - File: `src/lib/schemas.ts`
   - Exported schemas:
     ```ts
     export const ScoreboardSchema = z.object({
       sport: z.string(),
       league: z.string(),
       date: z.string().optional(),
       lang: z.string().optional()
     });
     
     export const EventOddsSchema = z.object({
       event_id: z.string(),
       provider: z.string().optional()
     });
     
     // Additional schemas for all 35 tools
     ```

7. **Create health check module**

   - File: `src/health.ts`
   - Exported API:
     ```ts
     export interface HealthStatus {
       status: 'healthy' | 'unhealthy';
       timestamp: string;
       uptime: number;
       version: string;
       tools: Record<string, boolean>;
     }
     
     export function getHealthStatus(): HealthStatus;
     export function getMetrics(): Record<string, any>;
     ```

8. **Create main server module**

   - File: `src/server.ts`
   - Exported API:
     ```ts
     export class ESPNMCPServer {
       constructor(config?: ServerConfig);
       start(): Promise<void>;
       stop(): Promise<void>;
       registerTool(tool: MCPTool): void;
     }
     ```
   - Details:
     - MCP protocol implementation
     - Tool registration system
     - Health endpoint integration
     - Graceful shutdown handling

9. **Create environment template**

   - File: `.env.example`
   - Template:
     ```bash
     # API Keys (Required)
     THE_ODDS_API_KEY=your_the_odds_api_key_here
     OPENWEATHERMAP_API_KEY=your_openweathermap_api_key_here
     
     # ESPN MCP Configuration
     ESPN_MCP_CACHE_TTL=30
     ESPN_MCP_CACHE_MAX=500
     ESPN_MCP_RATE_LIMIT_QPS=1
     
     # Server Configuration
     NODE_ENV=development
     PORT=3000
     DEBUG=espn-mcp:*
     ```

10. **Create project documentation**

    - File: `README.md`
    - Content:
      - Project overview and features
      - Installation instructions
      - Configuration guide
      - Development setup
      - Docker deployment instructions

# 7) Types & Interfaces

```ts
// src/types.ts
export interface ServerConfig {
  port?: number;
  cache?: {
    ttl: number;
    maxSize: number;
  };
  rateLimit?: {
    requestsPerSecond: number;
  };
}

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: z.ZodSchema;
  handler: (args: any) => Promise<any>;
}

export interface ESPNResponse<T> {
  data: T;
  status: number;
  headers: Record<string, string>;
}
```

# 8) Acceptance Criteria

- `package.json` includes all required dependencies for MCP, Zod, HTTP client, and caching
- `tsconfig.json` properly configured for Node.js 18+ with strict TypeScript settings
- All core modules (`http.ts`, `cache.ts`, `rateLimit.ts`, `schemas.ts`, `health.ts`) export the specified APIs
- `src/server.ts` implements basic MCP server structure with tool registration capability
- `.env.example` contains all configuration variables specified in PRD
- `README.md` provides clear setup and usage instructions
- Project structure supports the 35 tools across 8 API domains as specified in PRD

# 9) Testing Strategy

- Create basic integration tests for each core module
- Test HTTP client with mock responses and error scenarios
- Test cache functionality with TTL and size limits
- Test rate limiting with concurrent requests
- Test server startup and health endpoint responses
- Verify all dependencies install correctly with `npm install`

# 10) Notes / Links

- Reference PRD sections: 6. Architecture, 8. Configuration, 9. Docker Deployment
- Related tasks: Core sports data tools, Fantasy sports tools, Search & discovery tools
- MCP SDK documentation: https://github.com/modelcontextprotocol/sdk
