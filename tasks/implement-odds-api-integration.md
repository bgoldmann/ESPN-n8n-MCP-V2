---
description: Implement The Odds API integration tool for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "implement-odds-api-integration"
title: "Implement The Odds API integration tool for enhanced betting odds"
status: "planned"
priority: "P0"
labels: ["feature", "odds", "betting", "external-api", "the-odds-api"]
dependencies: ["setup-project-structure.md"]
created: "2025-01-27"

# 1) High-Level Objective

Implement The Odds API integration tool that provides enhanced betting odds from 250+ bookmakers across multiple sports, offering comprehensive odds comparison and analysis capabilities.

# 2) Background / Context

The Odds API integration enhances the ESPN MCP Server v2.0 with premium betting odds data from over 250 bookmakers including Bet365, Unibet, Pinnacle, DraftKings, and FanDuel. This tool provides real-time odds updates, multiple betting markets, and comprehensive sports coverage for professional betting analysis.

# 3) Assumptions & Constraints

- ASSUMPTION: The Odds API requires API key authentication and has rate limits based on subscription plan
- ASSUMPTION: API supports multiple sports, regions, and betting markets
- Constraint: Rate limiting varies by API plan; implement exponential backoff
- Constraint: Use Zod schemas for input validation and output normalization
- Constraint: Cache live odds for 30 seconds, pre-game odds for 5 minutes
- Constraint: Handle API key authentication and error responses properly

# 4) Dependencies (Other Tasks or Artifacts)

- setup-project-structure.md
- PRD_ESPN_MCP_Server_v2.0.md (The Odds API tool specification)

# 5) Context Plan

**Beginning (add to model context):**

- src/lib/http.ts
- src/lib/cache.ts
- src/lib/rateLimit.ts
- src/lib/schemas.ts
- src/server.ts

**End state (must exist after completion):**

- src/tools/the_odds_api_odds.ts
- src/lib/the-odds-api-client.ts
- tests/tools/the-odds-api.test.ts

# 6) Low-Level Steps (Ordered, information-dense)

1. **Create The Odds API client module**

   - File: `src/lib/the-odds-api-client.ts`
   - Exported API:
     ```ts
     export interface TheOddsAPIConfig {
       apiKey: string;
       baseUrl?: string;
       regions?: string[];
       markets?: string[];
       oddsFormat?: 'american' | 'decimal';
     }
     
     export class TheOddsAPIClient {
       constructor(config: TheOddsAPIConfig);
       async getSports(): Promise<SportsListResponse>;
       async getOdds(args: GetOddsArgs): Promise<OddsResponse>;
       async getEventOdds(args: GetEventOddsArgs): Promise<EventOddsResponse>;
     }
     ```
   - Details:
     - Handle API key authentication
     - Implement rate limiting based on subscription plan
     - Support multiple regions (us, uk, eu, au)
     - Handle different odds formats (american, decimal)
     - Implement exponential backoff for rate limit errors

2. **Implement The Odds API Odds Tool**

   - File: `src/tools/the_odds_api_odds.ts`
   - Function signature:
     ```ts
     export async function the_odds_api_odds(args: {
       sport: string;
       regions?: string;
       markets?: string;
       odds_format?: 'american' | 'decimal';
       event_id?: string;
     }): Promise<TheOddsAPIResponse>
     ```
   - Endpoints:
     - Sports list: `GET https://api.the-odds-api.com/v4/sports`
     - General odds: `GET https://api.the-odds-api.com/v4/sports/{sport}/odds`
     - Event-specific: `GET https://api.the-odds-api.com/v4/sports/{sport}/events/{event_id}/odds`
   - Cache key: `the_odds_api:{sport}:{regions}:{markets}:{event_id}`
   - Details:
     - Parse enhanced odds with multiple bookmaker comparison
     - Handle different sports coverage mapping
     - Support multiple market types (h2h, spreads, totals, player props)
     - Include bookmaker information and last update timestamps
     - Cache for 30 seconds for live odds, 5 minutes for pre-game odds

3. **Implement sports coverage mapping**

   - File: `src/lib/the-odds-api-mappings.ts`
   - Exported mappings:
     ```ts
     export const SPORTS_COVERAGE_MAPPING = {
       'americanfootball_nfl': 'NFL',
       'basketball_nba': 'NBA',
       'baseball_mlb': 'MLB',
       'icehockey_nhl': 'NHL',
       'soccer_usa_mls': 'MLS',
       'soccer_epl': 'Premier League',
       'soccer_uefa_champs_league': 'UEFA Champions League',
       'tennis_atp': 'ATP Tennis',
       'esports_lol': 'League of Legends',
       'mma_mixed_martial_arts': 'MMA'
     };
     
     export const MARKET_TYPES = {
       'h2h': 'Moneyline/Head-to-Head',
       'spreads': 'Point spreads',
       'totals': 'Over/Under totals',
       'player_pass_tds': 'Player passing touchdowns',
       'player_rush_yds': 'Player rushing yards',
       'player_receptions': 'Player receptions'
     };
     ```

4. **Implement bookmaker information handling**

Initialize bookmaker metadata:
   ```ts
   export const BOOKMAKER_INFO = {
     'draftkings': { name: 'DraftKings', region: 'us' },
     'fanduel': { name: 'FanDuel', region: 'us' },
     'bet365': { name: 'Bet365', region: 'global' },
     'unibet': { name: 'Unibet', region: 'eu' },
     'pinnacle': { name: 'Pinnacle', region: 'global' }
   };
   ```

5. **Create comprehensive test suite**

   - File: `tests/tools/the-odds-api.test.ts`
   - Test cases:
     - API client initialization with valid API key
     - Sports list retrieval
     - Odds retrieval for different sports and markets
     - Event-specific odds retrieval
     - Error handling for invalid API key and rate limits
     - Cache functionality with different TTL values
     - Rate limiting behavior with exponential backoff
     - Schema validation for odds data structures
     - Integration tests with real The Odds API endpoints

# 7) Types & Interfaces

```ts
// src/types/the-odds-api.ts
export interface TheOddsAPIResponse {
  sport: string;
  events: Array<{
    id: string;
    sport_key: string;
    sport_title: string;
    commence_time: string;
    home_team: string;
    away_team: string;
    bookmakers: Array<{
      key: string;
      title: string;
      last_update: string;
      markets: Array<{
        key: string;
        last_update: string;
        outcomes: Array<{
          name: string;
          price: number;
          point?: number;
        }>;
      }>;
    }>;
  }>;
}

export interface GetOddsArgs {
  sport: string;
  regions?: string;
  markets?: string;
  oddsFormat?: 'american' | 'decimal';
  eventIds?: string[];
  commenceTimeFrom?: string;
  commenceTimeTo?: string;
}

export interface GetEventOddsArgs {
  sport: string;
  eventId: string;
  regions?: string;
  markets?: string;
  oddsFormat?: 'american' | 'decimal';
}

export interface SportsListResponse {
  sports: Array<{
    key: string;
    group: string;
    title: string;
    description: string;
    active: boolean;
  }>;
}
```

# 8) Acceptance Criteria

- The Odds API integration tool implemented with exact function signature specified
- API client properly handles authentication and rate limiting
- Tool supports multiple sports, regions, and betting markets
- Input validation using Zod schemas for all API requests
- Proper caching implementation with 30-second TTL for live odds, 5-minute TTL for pre-game odds
- Rate limiting enforced with exponential backoff for API errors
- Comprehensive test suite covering all API functionality with real endpoint integration
- Tool returns normalized, structured responses as specified in PRD schemas
- Support for different odds formats (american, decimal) and market types
- Handle API key authentication and error responses properly

# 9) Testing Strategy

- Integration tests calling real The Odds API with valid API key
- Test error scenarios (invalid API key, rate limits, 404, 429, 403) and verify fallback behavior
- Verify cache functionality with different TTL values for live vs pre-game odds
- Test rate limiting with concurrent requests and exponential backoff
- Validate input/output schemas with Zod for odds data structures
- Test different sports coverage and market types
- Performance testing to ensure API rate limits are respected
- Test bookmaker comparison and odds formatting accuracy

# 10) Notes / Links

- Reference PRD sections: 3.2.2-3.2.3 (The Odds API Integration), 4.2.1 (The Odds API Schema)
- The Odds API documentation and rate limiting specifications
- API key authentication requirements and subscription plans
- Sports coverage mapping and market types in PRD section 3.2.2
- Enhanced odds features and bookmaker comparison in PRD section 12.4
- Betting and odds platform integration requirements in PRD section 7.1
