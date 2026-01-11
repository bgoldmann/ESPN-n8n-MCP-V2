---
description: Implement the 4 advanced analytics tools for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "implement-advanced-analytics-tools"
title: "Implement advanced analytics tools (4 tools) for ESPN MCP Server v2.0"
status: "planned"
priority: "P1"
labels: ["feature", "analytics", "espn-api", "player-data", "advanced-stats"]
dependencies: ["setup-project-structure.md"]
created: "2025-01-27"

# 1) High-Level Objective

Implement the 4 advanced analytics tools that provide detailed player biographies, statistical splits, advanced metrics, and team matchup analysis for comprehensive sports analytics.

# 2) Background / Context

The advanced analytics tools enable detailed analysis of player performance, statistical trends, and team comparisons. These tools provide access to player biographies, performance splits, advanced metrics like PER and efficiency ratings, and head-to-head team records for sophisticated sports analytics applications.

# 3) Assumptions & Constraints

- ASSUMPTION: ESPN analytics APIs provide comprehensive player and team statistical data
- ASSUMPTION: Advanced metrics are available for major sports leagues
- Constraint: Rate limiting of 1 req/sec for analytics APIs as specified in PRD
- Constraint: Use Zod schemas for input validation and output normalization
- Constraint: Cache analytics data for 1 hour (moderate caching for complex calculations)
- Constraint: Handle sport-specific analytics and metric calculations

# 4) Dependencies (Other Tasks or Artifacts)

- setup-project-structure.md
- PRD_ESPN_MCP_Server_v2.0.md (advanced analytics tool specifications)

# 5) Context Plan

**Beginning (add to model context):**

- src/lib/http.ts
- src/lib/cache.ts
- src/lib/rateLimit.ts
- src/lib/schemas.ts
- src/server.ts

**End state (must exist after completion):**

- src/tools/espn_player_bio.ts
- src/tools/espn_player_splits.ts
- src/tools/espn_advanced_stats.ts
- src/tools/espn_team_matchup.ts
- tests/tools/advanced-analytics.test.ts

# 6) Low-Level Steps (Ordered, information-dense)

1. **Implement ESPN Player Bio Tool**

   - File: `src/tools/espn_player_bio.ts`
   - Function signature:
     ```ts
     export async function espn_player_bio(args: {
       sport: string;
       league: string;
       athlete_id: string;
     }): Promise<PlayerBioResponse>
     ```
   - Endpoint: `https://site.web.api.espn.com/apis/common/v3/sports/{sport}/{league}/athletes/{athlete_id}`
   - Cache key: `player_bio:{sport}:{league}:{athlete_id}`
   - Details:
     - Parse detailed player biography and career information
     - Include personal info (height, weight, age, college, draft year)
     - Handle career highlights and achievements
     - Support different sports and leagues
     - Cache for 24 hours (biographical data rarely changes)

2. **Implement ESPN Player Splits Tool**

   - File: `src/tools/espn_player_splits.ts`
   - Function signature:
     ```ts
     export async function espn_player_splits(args: {
       sport: string;
       league: string;
       athlete_id: string;
       season?: number;
     }): Promise<PlayerSplitsResponse>
     ```
   - Endpoint: `https://site.web.api.espn.com/apis/common/v3/sports/{sport}/{league}/athletes/{athlete_id}/splits`
   - Cache key: `player_splits:{sport}:{league}:{athlete_id}:{season}`
   - Details:
     - Parse advanced player statistics by situation and splits
     - Include performance splits (home/away, vs specific teams, by month)
     - Handle sport-specific statistical categories
     - Support seasonal and career splits analysis
     - Cache for 2 hours (splits data updates after each game)

3. **Implement ESPN Advanced Stats Tool**

   - File: `src/tools/espn_advanced_stats.ts`
   - Function signature:
     ```ts
     export async function espn_advanced_stats(args: {
       sport: string;
       league: string;
       season?: number;
       category?: string;
     }): Promise<AdvancedStatsResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v3/sports/{sport}/{league}/leaders`
   - Cache key: `advanced_stats:{sport}:{league}:{season}:{category}`
   - Details:
     - Parse advanced metrics and analytics (PER, efficiency ratings, etc.)
     - Include advanced statistical categories and leaders
     - Handle sport-specific advanced metrics
     - Support different statistical groupings and categories
     - Cache for 1 hour (advanced stats update daily)

4. **Implement ESPN Team Matchup Tool**

   - File: `src/tools/espn_team_matchup.ts`
   - Function signature:
     ```ts
     export async function espn_team_matchup(args: {
       sport: string;
       league: string;
       team1_id: string;
       team2_id: string;
     }): Promise<TeamMatchupResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/teams/{team1_id}/schedule`
   - Cache key: `team_matchup:{sport}:{league}:{team1_id}:{team2_id}`
   - Details:
     - Parse head-to-head team records and historical matchups
     - Include historical head-to-head record and recent meetings
     - Filter schedule data by opponent team
     - Support different time periods and matchup contexts
     - Cache for 4 hours (matchup data updates infrequently)

5. **Create comprehensive test suite**

   - File: `tests/tools/advanced-analytics.test.ts`
   - Test cases:
     - Each analytics tool with valid player/team IDs
     - Error handling for invalid athlete IDs and team IDs
     - Cache functionality with different TTL values
     - Rate limiting behavior (1 req/sec)
     - Schema validation for analytics data structures
     - Integration tests with real ESPN endpoints
     - Test sport-specific analytics and metric calculations

# 7) Types & Interfaces

```ts
// src/types/advanced-analytics.ts
export interface PlayerBioResponse {
  athlete_id: string;
  name: string;
  position: string;
  team: string;
  personal_info: {
    height: string;
    weight: string;
    age: number;
    college: string;
    draft_year: number;
    draft_round?: number;
    draft_pick?: number;
  };
  career_highlights: string[];
  career_stats: Record<string, any>;
}

export interface PlayerSplitsResponse {
  athlete_id: string;
  sport: string;
  league: string;
  season: number;
  splits: {
    home_away: {
      home: Record<string, any>;
      away: Record<string, any>;
    };
    monthly: Record<string, Record<string, any>>;
    vs_teams: Record<string, Record<string, any>>;
    situational: Record<string, Record<string, any>>;
  };
}

export interface AdvancedStatsResponse {
  sport: string;
  league: string;
  season: number;
  category: string;
  advanced_metrics: Array<{
    metric_name: string;
    description: string;
    leaders: Array<{
      rank: number;
      player: {
        name: string;
        id: string;
        team: string;
      };
      value: number;
      unit?: string;
    }>;
  }>;
}

export interface TeamMatchupResponse {
  sport: string;
  league: string;
  team1_id: string;
  team2_id: string;
  head_to_head: {
    total_games: number;
    team1_wins: number;
    team2_wins: number;
    ties?: number;
    winning_percentage: {
      team1: number;
      team2: number;
    };
  };
  recent_meetings: Array<{
    date: string;
    event_id: string;
    winner: string;
    score: string;
    venue: string;
  }>;
}
```

# 8) Acceptance Criteria

- All 4 advanced analytics tools implemented with exact function signatures specified
- Each tool properly handles ESPN analytics API endpoints with appropriate error handling
- Input validation using Zod schemas for all analytics tools
- Proper caching implementation with 1-hour TTL for advanced analytics data
- Rate limiting enforced at 1 req/sec for analytics APIs
- Comprehensive test suite covering all analytics tools with real API integration
- Tools return normalized, structured responses as specified in PRD schemas
- Support for sport-specific analytics and advanced metric calculations
- Handle player splits analysis and team matchup historical data

# 9) Testing Strategy

- Integration tests calling real ESPN analytics APIs with valid player/team IDs
- Test error scenarios (invalid athlete IDs, 404, 429, 403) and verify fallback behavior
- Verify cache functionality with different TTL values for analytics data
- Test rate limiting with concurrent requests (1 req/sec limit)
- Validate input/output schemas with Zod for analytics data structures
- Test sport-specific analytics and advanced metric calculations
- Performance testing to ensure analytics API rate limits are respected
- Test player splits analysis and team matchup historical data accuracy

# 10) Notes / Links

- Reference PRD sections: 3.21 (Advanced Analytics Tools), 4.16 (Player Bio Schema)
- ESPN Analytics API endpoints documented in PRD sections 3.21.1-3.21.4
- Advanced analytics caching strategy in PRD section 6.2 (60s TTL for complex calculations)
- Advanced analytics rate limiting specifications in PRD section 8 (1 req/sec)
- Advanced analytics integration requirements in PRD section 7.1 (Sports Analytics Dashboards, AI Sports Assistants)
