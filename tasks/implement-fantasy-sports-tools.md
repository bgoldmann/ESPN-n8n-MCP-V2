---
description: Implement the 4 fantasy sports tools for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "implement-fantasy-sports-tools"
title: "Implement fantasy sports tools (4 tools) for ESPN MCP Server v2.0"
status: "planned"
priority: "P1"
labels: ["feature", "fantasy", "espn-api", "sports-data"]
dependencies: ["setup-project-structure.md"]
created: "2025-01-27"

# 1) High-Level Objective

Implement the 4 fantasy sports tools that provide comprehensive fantasy league management and analysis capabilities using ESPN's fantasy sports APIs.

# 2) Background / Context

The fantasy sports tools enable users to access fantasy league data, player rankings, matchups, and historical information from ESPN's fantasy platform. These tools support fantasy football leagues and provide essential data for fantasy sports applications and analysis.

# 3) Assumptions & Constraints

- ASSUMPTION: ESPN fantasy APIs require league-specific access (league IDs)
- ASSUMPTION: Rate limiting of 2 req/sec for fantasy APIs as specified in PRD
- Constraint: Implement proper error handling for fantasy API responses
- Constraint: Use Zod schemas for input validation and output normalization
- Constraint: Cache responses for 60 seconds with LRU cache
- Constraint: Handle fantasy league authentication and access permissions

# 4) Dependencies (Other Tasks or Artifacts)

- setup-project-structure.md
- PRD_ESPN_MCP_Server_v2.0.md (fantasy tool specifications)

# 5) Context Plan

**Beginning (add to model context):**

- src/lib/http.ts
- src/lib/cache.ts
- src/lib/rateLimit.ts
- src/lib/schemas.ts
- src/server.ts

**End state (must exist after completion):**

- src/tools/espn_fantasy_league.ts
- src/tools/espn_fantasy_players.ts
- src/tools/espn_fantasy_matchups.ts
- src/tools/espn_fantasy_history.ts
- tests/tools/fantasy-sports.test.ts

# 6) Low-Level Steps (Ordered, information-dense)

1. **Implement ESPN Fantasy League Tool**

   - File: `src/tools/espn_fantasy_league.ts`
   - Function signature:
     ```ts
     export async function espn_fantasy_league(args: {
       league_id: string;
       season?: number;
     }): Promise<FantasyLeagueResponse>
     ```
   - Endpoint: `https://fantasy.espn.com/apis/v3/games/ffl/seasons/{season}/segments/0/leagues/{league_id}`
   - Cache key: `fantasy_league:{league_id}:{season}`
   - Details:
     - Parse league settings (name, scoring type, roster size, bench size)
     - Include team information with owners and records
     - Handle league configuration and scoring rules
     - Cache for 1 hour (league settings rarely change)

2. **Implement ESPN Fantasy Players Tool**

   - File: `src/tools/espn_fantasy_players.ts`
   - Function signature:
     ```ts
     export async function espn_fantasy_players(args: {
       season?: number;
       view?: string;
     }): Promise<FantasyPlayersResponse>
     ```
   - Endpoint: `https://fantasy.espn.com/apis/v3/games/ffl/seasons/{season}/players`
   - Cache key: `fantasy_players:{season}:{view}`
   - Details:
     - Parse player rankings and projections
     - Include ownership percentages and trends
     - Handle different view types (players_wl, kona_player_info, etc.)
     - Support position-specific filtering
     - Cache for 30 minutes (player data updates frequently)

3. **Implement ESPN Fantasy Matchups Tool**

   - File: `src/tools/espn_fantasy_matchups.ts`
   - Function signature:
     ```ts
     export async function espn_fantasy_matchups(args: {
       league_id: string;
       season?: number;
       week?: number;
     }): Promise<FantasyMatchupsResponse>
     ```
   - Endpoint: `https://fantasy.espn.com/apis/v3/games/ffl/seasons/{season}/segments/0/leagues/{league_id}/matchups`
   - Cache key: `fantasy_matchups:{league_id}:{season}:{week}`
   - Details:
     - Parse matchup data and scores
     - Include team projections and actual scores
     - Handle different scoring periods (weeks)
     - Support head-to-head analysis
     - Cache for 15 minutes (live matchup data)

4. **Implement ESPN Fantasy History Tool**

   - File: `src/tools/espn_fantasy_history.ts`
   - Function signature:
     ```ts
     export async function espn_fantasy_history(args: {
       league_id: string;
       season_id?: number;
     }): Promise<FantasyHistoryResponse>
     ```
   - Endpoint: `https://fantasy.espn.com/apis/v3/games/ffl/leagueHistory/{league_id}`
   - Cache key: `fantasy_history:{league_id}:{season_id}`
   - Details:
     - Parse historical league data across seasons
     - Include past champions and records
     - Handle league evolution and settings changes
     - Support season-specific historical data
     - Cache for 24 hours (historical data is static)

5. **Create comprehensive test suite**

   - File: `tests/tools/fantasy-sports.test.ts`
   - Test cases:
     - Each fantasy tool with valid league IDs
     - Error handling for invalid league access
     - Cache functionality with different TTL values
     - Rate limiting behavior (2 req/sec)
     - Schema validation for fantasy-specific data structures
     - Integration tests with real fantasy endpoints

# 7) Types & Interfaces

```ts
// src/types/fantasy-sports.ts
export interface FantasyLeagueResponse {
  league_id: string;
  season: number;
  settings: {
    name: string;
    scoring_type: string;
    roster_size: number;
    bench_size: number;
    starting_lineup: Record<string, number>;
    scoring_settings: Record<string, number>;
  };
  teams: Array<{
    team_id: string;
    name: string;
    owner: string;
    record: { wins: number; losses: number; ties: number };
    roster: Array<{
      player_id: string;
      position: string;
      status: string;
    }>;
  }>;
}

export interface FantasyPlayersResponse {
  season: number;
  players: Array<{
    player_id: string;
    name: string;
    position: string;
    team: string;
    ownership_percentage: number;
    projected_points: number;
    actual_points: number;
    rank: number;
    adp: number; // Average Draft Position
  }>;
}

export interface FantasyMatchupsResponse {
  league_id: string;
  season: number;
  week: number;
  matchups: Array<{
    matchup_id: string;
    home_team: {
      team_id: string;
      name: string;
      score: number;
      projected_score: number;
    };
    away_team: {
      team_id: string;
      name: string;
      score: number;
      projected_score: number;
    };
    status: string;
  }>;
}

export interface FantasyHistoryResponse {
  league_id: string;
  seasons: Array<{
    season_id: number;
    year: number;
    champion: {
      team_id: string;
      team_name: string;
      owner: string;
    };
    settings: Record<string, any>;
    final_standings: Array<{
      team_id: string;
      name: string;
      record: { wins: number; losses: number; ties: number };
      rank: number;
    }>;
  }>;
}
```

# 8) Acceptance Criteria

- All 4 fantasy sports tools implemented with exact function signatures specified
- Each tool properly handles ESPN fantasy API endpoints with appropriate error handling
- Input validation using Zod schemas for all fantasy tools
- Proper caching implementation with 60-second TTL for fantasy data
- Rate limiting enforced at 2 req/sec for fantasy APIs
- Comprehensive test suite covering all fantasy tools with real API integration
- Tools return normalized, structured responses as specified in PRD schemas
- Handle fantasy league access permissions and authentication
- Support for different fantasy sports seasons and scoring periods

# 9) Testing Strategy

- Integration tests calling real ESPN fantasy APIs with valid league IDs
- Test error scenarios (invalid league access, 404, 429, 403) and verify fallback behavior
- Verify cache functionality with different TTL values for fantasy data
- Test rate limiting with concurrent requests (2 req/sec limit)
- Validate input/output schemas with Zod for fantasy-specific data structures
- Test fantasy league authentication and permission handling
- Performance testing to ensure fantasy API rate limits are respected
- Test seasonal data handling and historical league information

# 10) Notes / Links

- Reference PRD sections: 3.19 (Fantasy Sports Tools), 4.12 (Fantasy League Schema)
- ESPN Fantasy API endpoints documented in PRD sections 3.19.1-3.19.4
- Fantasy-specific caching strategy in PRD section 6.2 (60s TTL)
- Fantasy rate limiting specifications in PRD section 8 (2 req/sec)
- Fantasy sports integration requirements in PRD section 7.1 (Fantasy Sports Platforms)
