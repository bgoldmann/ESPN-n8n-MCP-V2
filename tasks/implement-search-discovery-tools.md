---
description: Implement the 4 search and discovery tools for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "implement-search-discovery-tools"
title: "Implement search and discovery tools (4 tools) for ESPN MCP Server v2.0"
status: "planned"
priority: "P1"
labels: ["feature", "search", "discovery", "espn-api", "news"]
dependencies: ["setup-project-structure.md"]
created: "2025-01-27"

# 1) High-Level Objective

Implement the 4 search and discovery tools that provide global search capabilities, statistical leaders, breaking news, and trending topics across ESPN's content ecosystem.

# 2) Background / Context

The search and discovery tools enable users to find and explore ESPN content across teams, players, articles, and videos. These tools provide access to statistical leaders, real-time breaking news, and trending topics, supporting comprehensive sports content discovery and analysis.

# 3) Assumptions & Constraints

- ASSUMPTION: ESPN search APIs support global content discovery across multiple domains
- ASSUMPTION: Breaking news APIs provide real-time updates with high frequency
- Constraint: Rate limiting of 1 req/sec for search APIs, 5 req/sec for breaking news
- Constraint: Use Zod schemas for input validation and output normalization
- Constraint: Cache search results for 5 minutes, breaking news for 1 minute
- Constraint: Handle different content types and formats in search results

# 4) Dependencies (Other Tasks or Artifacts)

- setup-project-structure.md
- PRD_ESPN_MCP_Server_v2.0.md (search and discovery tool specifications)

# 5) Context Plan

**Beginning (add to model context):**

- src/lib/http.ts
- src/lib/cache.ts
- src/lib/rateLimit.ts
- src/lib/schemas.ts
- src/server.ts

**End state (must exist after completion):**

- src/tools/espn_search.ts
- src/tools/espn_leaders.ts
- src/tools/espn_breaking_news.ts
- src/tools/espn_trending.ts
- tests/tools/search-discovery.test.ts

# 6) Low-Level Steps (Ordered, information-dense)

1. **Implement ESPN Search Tool**

   - File: `src/tools/espn_search.ts`
   - Function signature:
     ```ts
     export async function espn_search(args: {
       query: string;
       region?: string;
       lang?: string;
       limit?: number;
     }): Promise<SearchResponse>
     ```
   - Endpoint: `https://site.web.api.espn.com/apis/common/v3/search`
   - Cache key: `search:{query}:{region}:{lang}:{limit}`
   - Details:
     - Parse search results across content types (athletes, teams, articles, videos)
     - Include content metadata (title, URL, summary, sport, league)
     - Handle different result types and ranking
     - Support region and language filtering
     - Cache for 5 minutes (search results are relatively stable)

2. **Implement ESPN Leaders Tool**

   - File: `src/tools/espn_leaders.ts`
   - Function signature:
     ```ts
     export async function espn_leaders(args: {
       sport: string;
       league: string;
       season?: number;
       seasontype?: number;
     }): Promise<LeadersResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v3/sports/{sport}/{league}/leaders`
   - Cache key: `leaders:{sport}:{league}:{season}:{seasontype}`
   - Details:
     - Parse statistical leaders by category and season
     - Include player rankings and values with team information
     - Handle different statistical categories per sport
     - Support season type filtering (regular season, playoffs)
     - Cache for 1 hour (leaderboards update daily)

3. **Implement ESPN Breaking News Tool**

   - File: `src/tools/espn_breaking_news.ts`
   - Function signature:
     ```ts
     export async function espn_breaking_news(args: {
       sport?: string;
       league?: string;
     }): Promise<BreakingNewsResponse>
     ```
   - Endpoint: `https://now.core.api.espn.com/apis/now/v1/feeds`
   - Cache key: `breaking_news:{sport}:{league}`
   - Details:
     - Parse real-time breaking news items with timestamps
     - Include news priority levels and categories
     - Handle sport and league filtering
     - Support news item metadata (ID, title, URL, priority)
     - Cache for 1 minute (breaking news updates frequently)
     - Rate limit: 5 req/sec (higher limit for real-time data)

4. **Implement ESPN Trending Tool**

   - File: `src/tools/espn_trending.ts`
   - Function signature:
     ```ts
     export async function espn_trending(args: {
       sport?: string;
       league?: string;
     }): Promise<TrendingResponse>
     ```
   - Endpoint: `https://now.core.api.espn.com/apis/now/v1/trending`
   - Cache key: `trending:{sport}:{league}`
   - Details:
     - Parse trending topics and stories with engagement metrics
     - Include trend ranking and engagement data
     - Handle sport and league filtering
     - Support trending content metadata and URLs
     - Cache for 5 minutes (trending topics update regularly)
     - Rate limit: 5 req/sec (higher limit for real-time data)

5. **Create comprehensive test suite**

   - File: `tests/tools/search-discovery.test.ts`
   - Test cases:
     - Each search and discovery tool with valid inputs
     - Error handling for invalid queries and parameters
     - Cache functionality with different TTL values
     - Rate limiting behavior (1 req/sec for search, 5 req/sec for news)
     - Schema validation for search and news data structures
     - Integration tests with real ESPN endpoints
     - Test content type filtering and result ranking

# 7) Types & Interfaces

```ts
// src/types/search-discovery.ts
export interface SearchResponse {
  query: string;
  results: Array<{
    type: 'athlete' | 'team' | 'article' | 'video' | 'game';
    title: string;
    url: string;
    summary: string;
    sport?: string;
    league?: string;
    metadata?: Record<string, any>;
  }>;
  total_results: number;
  search_time: number;
}

export interface LeadersResponse {
  sport: string;
  league: string;
  season: number;
  seasontype: number;
  leaders: Array<{
    category: string;
    rank: number;
    player: {
      name: string;
      id: string;
      team: string;
    };
    value: string | number;
    unit?: string;
  }>;
}

export interface BreakingNewsResponse {
  timestamp: string;
  items: Array<{
    id: string;
    title: string;
    priority: 'high' | 'medium' | 'low';
    sport?: string;
    league?: string;
    url: string;
    summary: string;
    published_at: string;
  }>;
}

export interface TrendingResponse {
  timestamp: string;
  topics: Array<{
    rank: number;
    topic: string;
    engagement_score: number;
    sport?: string;
    league?: string;
    url: string;
    metadata?: Record<string, any>;
  }>;
}
```

# 8) Acceptance Criteria

- All 4 search and discovery tools implemented with exact function signatures specified
- Each tool properly handles ESPN search and news API endpoints with appropriate error handling
- Input validation using Zod schemas for all search and discovery tools
- Proper caching implementation with 5-minute TTL for search, 1-minute TTL for breaking news
- Rate limiting enforced at 1 req/sec for search APIs, 5 req/sec for breaking news APIs
- Comprehensive test suite covering all search and discovery tools with real API integration
- Tools return normalized, structured responses as specified in PRD schemas
- Support for content type filtering and result ranking in search results
- Handle real-time data updates for breaking news and trending topics

# 9) Testing Strategy

- Integration tests calling real ESPN search and news APIs
- Test error scenarios (invalid queries, 404, 429, 403) and verify fallback behavior
- Verify cache functionality with different TTL values for search vs news data
- Test rate limiting with concurrent requests (1 req/sec for search, 5 req/sec for news)
- Validate input/output schemas with Zod for search and news data structures
- Test content type filtering and result ranking in search functionality
- Performance testing to ensure search and news API rate limits are respected
- Test real-time data handling for breaking news and trending topics

# 10) Notes / Links

- Reference PRD sections: 3.20 (Search & Discovery Tools), 4.13-4.15 (Search and News Schemas)
- ESPN Search API endpoints documented in PRD sections 3.20.1-3.20.4
- Search and discovery caching strategy in PRD section 6.2 (300s TTL for search, 60s for news)
- Search and news rate limiting specifications in PRD section 8 (1 req/sec for search, 5 req/sec for news)
- Search and discovery integration requirements in PRD section 7.1 (Sports Search Engines, Real-Time Sports News)
