---
description: Implement the 5 media and content tools for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "implement-media-content-tools"
title: "Implement media and content tools (5 tools) for ESPN MCP Server v2.0"
status: "planned"
priority: "P1"
labels: ["feature", "media", "content", "espn-api", "venue", "broadcast"]
dependencies: ["setup-project-structure.md"]
created: "2025-01-27"

# 1) High-Level Objective

Implement the 5 media and content tools that provide stadium information, depth charts, broadcast schedules, transaction tracking, and draft information for comprehensive sports media and content management.

# 2) Background / Context

The media and content tools enable access to stadium and venue details, team depth charts, TV broadcast schedules, player transactions, and draft information. These tools support sports media platforms, venue management, and comprehensive team information systems.

# 3) Assumptions & Constraints

- ASSUMPTION: ESPN media APIs provide comprehensive venue and broadcast information
- ASSUMPTION: Depth charts and transaction data are available for major leagues
- Constraint: Rate limiting of 1 req/sec for media APIs as specified in PRD
- Constraint: Use Zod schemas for input validation and output normalization
- Constraint: Cache media content for 5 minutes (longer cache for static content)
- Constraint: Handle different venue types and broadcast formats

# 4) Dependencies (Other Tasks or Artifacts)

- setup-project-structure.md
- PRD_ESPN_MCP_Server_v2.0.md (media and content tool specifications)

# 5) Context Plan

**Beginning (add to model context):**

- src/lib/http.ts
- src/lib/cache.ts
- src/lib/rateLimit.ts
- src/lib/schemas.ts
- src/server.ts

**End state (must exist after completion):**

- src/tools/espn_depth_chart.ts
- src/tools/espn_venue.ts
- src/tools/espn_broadcast.ts
- src/tools/espn_transactions.ts
- src/tools/espn_draft.ts
- tests/tools/media-content.test.ts

# 6) Low-Level Steps (Ordered, information-dense)

1. **Implement ESPN Depth Chart Tool**

   - File: `src/tools/espn_depth_chart.ts`
   - Function signature:
     ```ts
     export async function espn_depth_chart(args: {
       sport: string;
       league: string;
       team_id: string;
     }): Promise<DepthChartResponse>
     ```
   - Endpoint: `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/teams/{team_id}/depthchart`
   - Cache key: `depth_chart:{sport}:{league}:{team_id}`
   - Details:
     - Parse complete depth chart by position with player status
     - Include player hierarchy (starter, backup, practice squad)
     - Handle different position structures per sport
     - Support injury status and roster changes
     - Cache for 2 hours (depth charts change infrequently)

2. **Implement ESPN Venue Tool**

   - File: `src/tools/espn_venue.ts`
   - Function signature:
     ```ts
     export async function espn_venue(args: {
       sport: string;
       league: string;
       venue_id: string;
     }): Promise<VenueResponse>
     ```
   - Endpoint: `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/venues/{venue_id}`
   - Cache key: `venue:{sport}:{league}:{venue_id}`
   - Details:
     - Parse venue details, capacity, amenities, and location
     - Include stadium information (surface type, opened year, team)
     - Handle different venue types (stadiums, arenas, fields)
     - Support venue amenities and facilities data
     - Cache for 24 hours (venue information rarely changes)

3. **Implement ESPN Broadcast Tool**

   - File: `src/tools/espn_broadcast.ts`
   - Function signature:
     ```ts
     export async function espn_broadcast(args: {
       sport: string;
       league: string;
       event_id?: string;
     }): Promise<BroadcastResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/broadcasts`
   - Cache key: `broadcast:{sport}:{league}:{event_id}`
   - Details:
     - Parse TV schedules and broadcast information
     - Include broadcast times, channels, and streaming options
     - Handle different broadcast formats and providers
     - Support regional and national broadcast coverage
     - Cache for 1 hour (broadcast schedules update regularly)

4. **Implement ESPN Transactions Tool**

   - File: `src/tools/espn_transactions.ts`
   - Function signature:
     ```ts
     export async function espn_transactions(args: {
       sport: string;
       league: string;
       team_id?: string;
     }): Promise<TransactionsResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/transactions`
   - Cache key: `transactions:{sport}:{league}:{team_id}`
   - Details:
     - Parse trades, signings, and player movements
     - Include transaction details, teams involved, and dates
     - Handle different transaction types (trades, signings, releases, etc.)
     - Support team-specific and league-wide transaction filtering
     - Cache for 30 minutes (transactions update frequently)

5. **Implement ESPN Draft Tool**

   - File: `src/tools/espn_draft.ts`
   - Function signature:
     ```ts
     export async function espn_draft(args: {
       sport: string;
       league: string;
       year?: number;
     }): Promise<DraftResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/draft`
   - Cache key: `draft:{sport}:{league}:{year}`
   - Details:
     - Parse draft information and selections
     - Include draft picks, selections, and team needs
     - Handle different draft formats and rounds
     - Support historical draft data and current year drafts
     - Cache for 24 hours (draft information is static after completion)

6. **Create comprehensive test suite**

   - File: `tests/tools/media-content.test.ts`
   - Test cases:
     - Each media and content tool with valid inputs
     - Error handling for invalid venue IDs and team IDs
     - Cache functionality with different TTL values
     - Rate limiting behavior (1 req/sec)
     - Schema validation for media content data structures
     - Integration tests with real ESPN endpoints
     - Test venue types and broadcast format handling

# 7) Types & Interfaces

```ts
// src/types/media-content.ts
export interface DepthChartResponse {
  team_id: string;
  team_name: string;
  sport: string;
  league: string;
  depth_chart: Record<string, Array<{
    player: string;
    player_id: string;
    status: 'Starter' | 'Backup' | 'Practice Squad' | 'Injured';
    position: string;
    jersey_number?: string;
  }>>;
}

export interface VenueResponse {
  venue_id: string;
  name: string;
  city: string;
  state: string;
  country: string;
  capacity: number;
  surface: string;
  opened: number;
  team: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  amenities?: string[];
}

export interface BroadcastResponse {
  sport: string;
  league: string;
  broadcasts: Array<{
    event_id?: string;
    date: string;
    time: string;
    channel: string;
    streaming_options?: string[];
    coverage_type: 'National' | 'Regional' | 'Local';
    language?: string;
  }>;
}

export interface TransactionsResponse {
  sport: string;
  league: string;
  transactions: Array<{
    date: string;
    type: 'Trade' | 'Signing' | 'Release' | 'Waiver' | 'Retirement';
    description: string;
    teams: string[];
    players?: string[];
    details?: Record<string, any>;
  }>;
}

export interface DraftResponse {
  sport: string;
  league: string;
  year: number;
  rounds: Array<{
    round: number;
    picks: Array<{
      pick: number;
      team: string;
      player: string;
      position: string;
      college?: string;
      notes?: string;
    }>;
  }>;
}
```

# 8) Acceptance Criteria

- All 5 media and content tools implemented with exact function signatures specified
- Each tool properly handles ESPN media API endpoints with appropriate error handling
- Input validation using Zod schemas for all media and content tools
- Proper caching implementation with 5-minute TTL for media content data
- Rate limiting enforced at 1 req/sec for media APIs
- Comprehensive test suite covering all media and content tools with real API integration
- Tools return normalized, structured responses as specified in PRD schemas
- Support for different venue types and broadcast formats
- Handle depth chart updates and transaction tracking accurately

# 9) Testing Strategy

- Integration tests calling real ESPN media APIs with valid venue/team IDs
- Test error scenarios (invalid venue IDs, 404, 429, 403) and verify fallback behavior
- Verify cache functionality with different TTL values for media content data
- Test rate limiting with concurrent requests (1 req/sec limit)
- Validate input/output schemas with Zod for media content data structures
- Test venue types and broadcast format handling
- Performance testing to ensure media API rate limits are respected
- Test depth chart updates and transaction tracking accuracy

# 10) Notes / Links

- Reference PRD sections: 3.22 (Media & Content Tools), 4.17-4.19 (Media Content Schemas)
- ESPN Media API endpoints documented in PRD sections 3.22.1-3.22.5
- Media content caching strategy in PRD section 6.2 (300s TTL for static content)
- Media content rate limiting specifications in PRD section 8 (1 req/sec)
- Media content integration requirements in PRD section 7.1 (Media & Content Platforms, Team Management Tools)
