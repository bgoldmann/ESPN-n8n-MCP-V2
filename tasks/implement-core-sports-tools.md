---
description: Implement the 18 core sports data tools for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "implement-core-sports-tools"
title: "Implement core sports data tools (18 tools) for ESPN MCP Server v2.0"
status: "planned"
priority: "P0"
labels: ["feature", "espn-api", "core-tools", "sports-data"]
dependencies: ["setup-project-structure.md"]
created: "2025-01-27"

# 1) High-Level Objective

Implement the 18 core sports data tools that provide fundamental sports information including scoreboards, odds, teams, schedules, and game data from ESPN APIs.

# 2) Background / Context

The core sports data tools form the foundation of the ESPN MCP Server v2.0, providing essential sports information across multiple ESPN API domains. These tools handle scoreboards, betting odds, team data, schedules, standings, and game details for various sports and leagues.

# 3) Assumptions & Constraints

- ASSUMPTION: ESPN APIs are accessible without authentication (public endpoints)
- ASSUMPTION: Rate limiting of 1 req/sec per endpoint as specified in PRD
- Constraint: Implement proper error handling for 429/403/404 responses
- Constraint: Use Zod schemas for input validation and output normalization
- Constraint: Cache responses for 30 seconds with LRU cache
- Constraint: Support graceful degradation for unstable endpoints

# 4) Dependencies (Other Tasks or Artifacts)

- setup-project-structure.md
- PRD_ESPN_MCP_Server_v2.0.md (tool specifications)

# 5) Context Plan

**Beginning (add to model context):**

- src/lib/http.ts
- src/lib/cache.ts
- src/lib/rateLimit.ts
- src/lib/schemas.ts
- src/server.ts

**End state (must exist after completion):**

- src/tools/espn_scoreboard.ts
- src/tools/espn_event_odds.ts
- src/tools/espn_play_by_play.ts
- src/tools/espn_team.ts
- src/tools/espn_standings.ts
- src/tools/espn_news.ts
- src/tools/espn_summary.ts
- src/tools/espn_boxscore.ts
- src/tools/espn_roster.ts
- src/tools/espn_schedule.ts
- src/tools/espn_rankings.ts
- src/tools/espn_injuries.ts
- src/tools/espn_highlights.ts
- src/tools/espn_header_overview.ts
- src/tools/espn_game_summary.ts
- src/tools/espn_probabilities.ts
- src/tools/espn_team_stats.ts
- src/tools/espn_athlete_gamelog.ts
- tests/tools/core-sports.test.ts

# 6) Low-Level Steps (Ordered, information-dense)

1. **Implement ESPN Scoreboard Tool**

   - File: `src/tools/espn_scoreboard.ts`
   - Function signature:
     ```ts
     export async function espn_scoreboard(args: {
       sport: string;
       league: string;
       date?: string;
       lang?: string;
     }): Promise<ScoreboardResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/v2/sports/{sport}/{league}/scoreboard`
   - Cache key: `scoreboard:{sport}:{league}:{date}:{lang}`
   - Details:
     - Parse date to YYYYMMDD format
     - Handle multiple games per date
     - Normalize team names and scores
     - Return structured game data with status

2. **Implement ESPN Event Odds Tool**

   - File: `src/tools/espn_event_odds.ts`
   - Function signature:
     ```ts
     export async function espn_event_odds(args: {
       event_id: string;
       provider?: string;
     }): Promise<OddsResponse>
     ```
   - Endpoints:
     - Primary: `sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}/competitions/{competition_id}/odds`
     - Fallback: `sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}?enable=odds`
   - Details:
     - Implement provider preference logic (ESPN BET first)
     - Parse moneyline, spread, and totals
     - Calculate implied probabilities
     - Handle missing odds gracefully

3. **Implement ESPN Play by Play Tool**

   - File: `src/tools/espn_play_by_play.ts`
   - Function signature:
     ```ts
     export async function espn_play_by_play(args: {
       event_id: string;
       page?: number;
     }): Promise<PlayByPlayResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/playbyplay`
   - Details:
     - Handle pagination for long games
     - Parse play descriptions and actors
     - Include clock and period information
     - Return chronological play sequence

4. **Implement ESPN Team Tool**

   - File: `src/tools/espn_team.ts`
   - Function signature:
     ```ts
     export async function espn_team(args: {
       sport: string;
       league: string;
       team_id: string;
     }): Promise<TeamResponse>
     ```
   - Endpoint: `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/teams/{team_id}`
   - Details:
     - Include team metadata, logos, and record
     - Support optional expansions (record, logos, athletes)
     - Cache team data with longer TTL (5 minutes)

5. **Implement ESPN Standings Tool**

   - File: `src/tools/espn_standings.ts`
   - Function signature:
     ```ts
     export async function espn_standings(args: {
       sport: string;
       league: string;
       season?: string | number;
     }): Promise<StandingsResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/v2/sports/{sport}/{league}/standings`
   - Details:
     - Handle conference/division structure
     - Include team ranks and records
     - Support different season formats
     - Parse playoff standings when applicable

6. **Implement ESPN News Tool**

   - File: `src/tools/espn_news.ts`
   - Function signature:
     ```ts
     export async function espn_news(args: {
       sport: string;
       league: string;
       limit?: number;
     }): Promise<NewsResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/news`
   - Details:
     - Parse article metadata (title, summary, URL, publishedAt)
     - Limit results (default 10, max 50)
     - Cache for 5 minutes (news updates frequently)
     - Include article categories and tags

7. **Implement ESPN Summary Tool**

   - File: `src/tools/espn_summary.ts`
   - Function signature:
     ```ts
     export async function espn_summary(args: {
       event_id: string;
     }): Promise<SummaryResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/summary`
   - Details:
     - Extract game leaders and key statistics
     - Parse scoring summary by period
     - Include game notes and highlights
     - Handle different sport-specific data structures

8. **Implement ESPN Boxscore Tool**

   - File: `src/tools/espn_boxscore.ts`
   - Function signature:
     ```ts
     export async function espn_boxscore(args: {
       event_id: string;
     }): Promise<BoxscoreResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/boxscore`
   - Details:
     - Parse team and player statistics by category
     - Handle sport-specific stat categories
     - Include player minutes and performance metrics
     - Support fallback to summary endpoint sections

9. **Implement ESPN Roster Tool**

   - File: `src/tools/espn_roster.ts`
   - Function signature:
     ```ts
     export async function espn_roster(args: {
       sport: string;
       league: string;
       team_id: string;
     }): Promise<RosterResponse>
     ```
   - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/teams/{team_id}?enable=roster`
   - Details:
     - Parse player information (ID, name, position, jersey, status)
     - Include player contract and injury status
     - Cache for 1 hour (rosters change infrequently)
     - Support alternative endpoint for athlete data

10. **Implement ESPN Schedule Tool**

    - File: `src/tools/espn_schedule.ts`
    - Function signature:
      ```ts
      export async function espn_schedule(args: {
        sport: string;
        league: string;
        team_id?: string;
        season?: string | number;
      }): Promise<ScheduleResponse>
      ```
    - Endpoints:
      - Team: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/teams/{team_id}/schedule`
      - League: `https://site.api.espn.com/apis/v2/sports/{sport}/{league}/schedule`
    - Details:
      - Support both team and league schedules
      - Parse opponent information and game status
      - Include home/away designation
      - Handle different season formats

11. **Implement ESPN Rankings Tool**

    - File: `src/tools/espn_rankings.ts`
    - Function signature:
      ```ts
      export async function espn_rankings(args: {
        league: string;
        poll_name?: string;
      }): Promise<RankingsResponse>
      ```
    - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/football/college-football/rankings`
    - Details:
      - Handle different poll types (AP, Coaches, etc.)
      - Parse ranked teams with records
      - Support sport-specific ranking systems
      - Cache for 1 hour (rankings update weekly)

12. **Implement ESPN Injuries Tool**

    - File: `src/tools/espn_injuries.ts`
    - Function signature:
      ```ts
      export async function espn_injuries(args: {
        league: string;
        team_id?: string;
      }): Promise<InjuriesResponse>
      ```
    - Endpoints:
      - League: `https://site.api.espn.com/apis/v2/sports/{sport}/{league}/injuries`
      - Athlete: `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/athletes/{athlete_id}/injuries`
    - Details:
      - Handle unstable endpoint availability
      - Parse injury status and descriptions
      - Include return timeline when available
      - Implement cached fallback for unavailable endpoints

13. **Implement ESPN Highlights Tool**

    - File: `src/tools/espn_highlights.ts`
    - Function signature:
      ```ts
      export async function espn_highlights(args: {
        event_id: string;
      }): Promise<HighlightsResponse>
      ```
    - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/videos`
    - Details:
      - Parse video metadata (title, duration, thumbnail, URL)
      - Handle different video formats and qualities
      - Include video categories and descriptions
      - Cache for 2 hours (highlights are relatively static)

14. **Implement ESPN Header Overview Tool**

    - File: `src/tools/espn_header_overview.ts`
    - Function signature:
      ```ts
      export async function espn_header_overview(args: {
        profile_id?: string;
      }): Promise<HeaderOverviewResponse>
      ```
    - Endpoint: `https://site.api.espn.com/apis/v2/sports/header`
    - Details:
      - Parse multi-sport overview counts
      - Include featured topics and live games
      - Handle personalized content when available
      - Cache for 5 minutes (overview updates frequently)

15. **Implement ESPN Game Summary Tool (Composite)**

    - File: `src/tools/espn_game_summary.ts`
    - Function signature:
      ```ts
      export async function espn_game_summary(args: {
        event_id: string;
      }): Promise<GameSummaryResponse>
      ```
    - Details:
      - Aggregate data from scoreboard, odds, summary tools
      - Implement shared cache for efficiency
      - Handle partial failures gracefully
      - Include warnings for unavailable data sources
      - Return normalized composite response

16. **Implement ESPN Probabilities Tool**

    - File: `src/tools/espn_probabilities.ts`
    - Function signature:
      ```ts
      export async function espn_probabilities(args: {
        sport: string;
        league: string;
        event_id: string;
        competition_id?: string;
      }): Promise<ProbabilitiesResponse>
      ```
    - Endpoint: `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}/competitions/{competition_id}/probabilities`
    - Details:
      - Parse win probability data
      - Handle time-series probability data
      - Include probability source and last updated
      - Cache for 15 seconds (live data updates frequently)

17. **Implement ESPN Team Stats Tool**

    - File: `src/tools/espn_team_stats.ts`
    - Function signature:
      ```ts
      export async function espn_team_stats(args: {
        sport: string;
        league: string;
        team_id: string;
        season?: number;
      }): Promise<TeamStatsResponse>
      ```
    - Endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/teams/{team_id}/statistics`
    - Details:
      - Parse team season statistics by category
      - Handle sport-specific stat categories
      - Include league rankings and comparisons
      - Cache for 1 hour (stats update daily)

18. **Implement ESPN Athlete Game Log Tool**

    - File: `src/tools/espn_athlete_gamelog.ts`
    - Function signature:
      ```ts
      export async function espn_athlete_gamelog(args: {
        sport: string;
        league: string;
        athlete_id: string;
        season?: number;
      }): Promise<AthleteGameLogResponse>
      ```
    - Endpoint: `https://site.web.api.espn.com/apis/common/v3/sports/{sport}/{league}/athletes/{athlete_id}/gamelog`
    - Details:
      - Parse game-by-game performance data
      - Include opponent and date information
      - Handle sport-specific statistics
      - Cache for 1 hour (game logs update after each game)

19. **Create comprehensive test suite**

    - File: `tests/tools/core-sports.test.ts`
    - Test cases:
      - Each tool with valid inputs
      - Error handling for 404/429/403 responses
      - Cache functionality verification
      - Rate limiting behavior
      - Schema validation for inputs and outputs
      - Integration tests with real ESPN endpoints

# 7) Types & Interfaces

```ts
// src/types/core-sports.ts
export interface ScoreboardResponse {
  date: string;
  games: Array<{
    event_id: string;
    sport: string;
    league: string;
    name: string;
    status: { type: string; detail: string };
    home_team: { name: string; score?: number };
    away_team: { name: string; score?: number };
  }>;
}

export interface OddsResponse {
  event_id: string;
  provider: { name: string; id: string; last_updated: string };
  moneyline: { home: number; away: number };
  spread: { line: number; home_odds: number; away_odds: number };
  total: { line: number; over_odds: number; under_odds: number };
  timestamps: { posted: string; last_updated: string };
}

export interface TeamResponse {
  team_id: string;
  name: string;
  logos: Array<{ href: string; width: number; height: number }>;
  record: { wins: number; losses: number; ties?: number };
  location: string;
  abbreviation: string;
}

export interface StandingsResponse {
  sport: string;
  league: string;
  season: string;
  standings: Array<{
    conference?: string;
    division?: string;
    teams: Array<{
      team_id: string;
      name: string;
      record: { wins: number; losses: number; ties?: number };
      rank: number;
    }>;
  }>;
}
```

# 8) Acceptance Criteria

- All 18 core sports tools implemented with exact function signatures specified
- Each tool properly handles ESPN API endpoints with appropriate error handling
- Input validation using Zod schemas for all tools
- Proper caching implementation with 30-second TTL for live data, longer for static data
- Rate limiting enforced at 1 req/sec per endpoint
- Comprehensive test suite covering all tools with real API integration
- Tools return normalized, structured responses as specified in PRD schemas
- Graceful error handling for unstable endpoints (injuries, highlights)
- Composite tool (espn_game_summary) properly aggregates multiple data sources

# 9) Testing Strategy

- Integration tests calling real ESPN APIs with recorded fixtures
- Test error scenarios (404, 429, 403, timeouts) and verify fallback behavior
- Verify cache functionality with TTL expiration and hit/miss rates
- Test rate limiting with concurrent requests
- Validate input/output schemas with Zod
- Test composite tool aggregation and partial failure handling
- Performance testing to ensure 1 rps rate limits are respected

# 10) Notes / Links

- Reference PRD sections: 3.1-3.18 (Core Sports Data Tools), 4.1-4.11 (Example Schemas)
- ESPN API endpoints documented in PRD sections 3.1-3.18
- Cache and rate limiting specifications in PRD section 6. Architecture
- Error handling requirements in PRD section 4. Error Handling
