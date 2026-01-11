# PRD.md — ESPN MCP Server (v2.0)

**Project Title:** ESPN Model Context Protocol (MCP) Server  
**Version:** 2.0  
**Author:** Goldmann LLC  
**Date:** October 2025  
**Status:** ✅ Research Extended + Implementation Ready + Enhanced  
**Repository:** `espn-mcp`  

---

## 1. Overview

The ESPN MCP Server v2.0 expands the ESPN public API integration under the Model Context Protocol (MCP).  
This version introduces **35 tools** across 8 API domains, normalized schemas, and comprehensive data aggregation capabilities across scoreboards, odds, teams, schedules, box scores, athletes, injuries, fantasy sports, search, analytics, media content, and weather data.

The goal: a unified, cache-optimized, AI-ready API layer compatible with ProbWin.ai, SportsGameApp, and other LLM-based analytics engines, now enhanced with fantasy sports, real-time news, advanced search, and comprehensive analytics capabilities.

---

## 2. Complete Tool List (v2.0)

### 2.1 Core Sports Data Tools

| Tool | Description | API Source | Status |
|------|--------------|-------------|--------|
| `espn_scoreboard` | Daily games with scores and statuses | site.api.espn.com | ✅ |
| `espn_event_odds` | Betting lines (moneyline/spread/ou) | sports.core.api.espn.com | ✅ |
| `the_odds_api_odds` | Enhanced odds from 250+ bookmakers | the-odds-api.com | 🆕 |
| `espn_play_by_play` | Play-by-play per event | site.web.api.espn.com | ✅ |
| `espn_team` | Team metadata | sports.core.api.espn.com | ✅ |
| `espn_standings` | League standings | site.api.espn.com | ✅ |
| `espn_news` | Latest sports news/articles | site.api.espn.com | 🆕 |
| `espn_summary` | Event-level summary stats | site.api.espn.com | 🆕 |
| `espn_boxscore` | Detailed player/team stats | core event.boxscore ref | 🆕 |
| `espn_roster` | Team player list | site.api.espn.com | 🆕 |
| `espn_schedule` | Team/league schedule | site.api.espn.com | 🆕 |
| `espn_rankings` | League or poll rankings | site.api.espn.com | 🆕 |
| `espn_injuries` | Injury reports | site.api.espn.com | 🧪 |
| `espn_highlights` | Game video clips | site.api.espn.com | 🧪 |
| `espn_header_overview` | Multi-sport overview (trending) | personalized API | 🧪 |
| `espn_game_summary` | Unified summary aggregator | internal composite | 🧠 |
| `espn_probabilities` | Live win probabilities per event | sports.core.api.espn.com | 🆕 |
| `espn_team_stats` | Team season statistics | site.api.espn.com | 🆕 |
| `espn_athlete_gamelog` | Athlete game logs by season | site.web.api.espn.com | 🆕 |

### 2.2 Fantasy Sports Tools (New)

| Tool | Description | API Source | Status |
|------|--------------|-------------|--------|
| `espn_fantasy_league` | Fantasy league data and settings | fantasy.espn.com | 🆕 |
| `espn_fantasy_players` | Fantasy player rankings and projections | fantasy.espn.com | 🆕 |
| `espn_fantasy_matchups` | Fantasy league matchups and analysis | fantasy.espn.com | 🆕 |
| `espn_fantasy_history` | Historical fantasy league data | fantasy.espn.com | 🆕 |

### 2.3 Search & Discovery Tools (New)

| Tool | Description | API Source | Status |
|------|--------------|-------------|--------|
| `espn_search` | Global search across ESPN content | site.web.api.espn.com | 🆕 |
| `espn_leaders` | Statistical leaders by category | site.api.espn.com | 🆕 |
| `espn_breaking_news` | Real-time breaking news feeds | now.core.api.espn.com | 🆕 |
| `espn_trending` | Trending topics and stories | now.core.api.espn.com | 🆕 |

### 2.4 Advanced Analytics Tools (New)

| Tool | Description | API Source | Status |
|------|--------------|-------------|--------|
| `espn_player_bio` | Detailed player biographies | site.web.api.espn.com | 🆕 |
| `espn_player_splits` | Advanced player statistics | site.web.api.espn.com | 🆕 |
| `espn_advanced_stats` | Advanced metrics and analytics | site.api.espn.com | 🆕 |
| `espn_team_matchup` | Head-to-head team records | site.api.espn.com | 🆕 |

### 2.5 Media & Content Tools (New)

| Tool | Description | API Source | Status |
|------|--------------|-------------|--------|
| `espn_depth_chart` | Team depth charts and rosters | sports.core.api.espn.com | 🆕 |
| `espn_venue` | Stadium and venue information | sports.core.api.espn.com | 🆕 |
| `espn_broadcast` | TV schedules and broadcast info | site.api.espn.com | 🆕 |
| `espn_transactions` | Trades and player movements | site.api.espn.com | 🆕 |
| `espn_draft` | Draft information and selections | site.api.espn.com | 🆕 |
| `openweathermap_weather` | Weather conditions for sports events | api.openweathermap.org | 🆕 |

---

## 3. MCP Tool Specifications

This section defines each MCP tool: name, description, input schema, output schema, examples, rate limiting, caching, and error behaviors.

### 3.1 `espn_scoreboard`
- Description: Daily games for a given sport/league/date with scores and statuses
- Input Schema (Zod):
```json
{
  "sport": "string (e.g., football, basketball, baseball)",
  "league": "string (e.g., nfl, nba, mlb)",
  "date": "string YYYY-MM-DD (optional; default today in UTC)",
  "lang": "string (optional; default en)"
}
```
- Output Schema: See Example under Schemas 4.1
- Rate Limit: 1 req/sec; Cache: 30s; Fallback: last cached

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/v2/sports/{sport}/{league}/scoreboard?dates={YYYYMMDD}&lang={lang}`
- Cache Key: `scoreboard:{sport}:{league}:{date}:{lang}`
- Error Mapping: 429→RATE_LIMITED, 403→FORBIDDEN, 404→NOT_FOUND, 5xx/timeout→UPSTREAM_ERROR
- MCP Example
```json
{
  "name": "espn_scoreboard",
  "arguments": {"sport": "basketball", "league": "nba", "date": "2025-10-17", "lang": "en"}
}
```
- MCP Example Response (truncated)
```json
{
  "content": {
    "date": "2025-10-17",
    "games": [{"event_id": "401585673", "sport": "basketball", "league": "nba"}]
  }
}
```

### 3.2 `espn_event_odds`
- Description: Betting lines for an `event_id`
- Input Schema:
```json
{
  "event_id": "string",
  "provider": "string (optional; prefer ESPN BET if present)"
}
```
- Output Schema: See Example under Schemas 4.2
- Notes: If provider missing, pick first with spread/ou set

- Endpoint(s):
  - GET `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}/competitions/{competition_id}/odds`
  - Fallback: GET `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}?enable=odds`
- Cache Key: `odds:{event_id}:{provider?}`
- Error Mapping: 404 when odds not posted→NOT_FOUND; 429/403→RATE_LIMITED/FORBIDDEN
- MCP Example
```json
{
  "name": "espn_event_odds",
  "arguments": {"event_id": "401585673", "provider": "ESPN BET"}
}
```

Additional details
- Related endpoints:
  - Provider-specific: `.../odds/{provider_id}`
  - Odds movement: `.../odds/{provider_id}/history/0/movement`
  - Win probabilities: `.../probabilities`
  - Futures (league-level): `/seasons/{year}/futures`
  - Scoreboard with odds: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/scoreboard`
  - Direct odds endpoint: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/odds`

- Known provider IDs (examples, subject to change):
  - Caesars=38, William Hill=31/45 (NJ), SugarHouse=41, Unibet=36, Bet365=2000, Westgate=25
  - Aggregators/models: Accuscore=1001, Teamrankings=1002, Numberfire=1003, Consensus=1004
  - ESPN BET: Integrated as preferred provider (exact provider_id varies)

- API Endpoint Hierarchy:
  1. Primary: `sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}/competitions/{competition_id}/odds`
  2. Fallback: `sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}?enable=odds`
  3. Scoreboard: `site.api.espn.com/apis/site/v2/sports/{sport}/{league}/scoreboard` (includes basic odds)
  4. Direct: `site.api.espn.com/apis/site/v2/sports/{sport}/{league}/odds` (league-wide odds)
- Market normalization:
  - Markets: `moneyline` (home/away), `spread` (pointSpread + odds), `total` (over/under)
  - Prefer current line: pick the latest entry by `displayTime`/`lastModified`
  - Select provider precedence: if `provider` provided, use it; else prefer ESPN BET if present; else first provider with complete markets
  - Handle missing odds gracefully: return partial data with warnings if some markets unavailable
  - Support for alternative market types: player props, team totals, quarter/half lines (where available)
- Output normalization (example fields):
  - `provider`: name, `provider_id`
  - `moneyline`: `{ home: -175, away: 150 }`
  - `spread`: `{ line: -5.0, home_odds: -110, away_odds: -110 }`
  - `total`: `{ line: 8.5, over_odds: -105, under_odds: -115 }`
  - `timestamps`: `posted`, `last_updated`
- Derived values (optional):
  - Implied probability from American odds
  - Edge vs consensus if multiple providers are available
  - Vigorish calculation and margin analysis
  - Line movement tracking and trend analysis
  - Best line identification across multiple providers

Implied probability formulas
- For American odds:
  - If odds ≥ 100 (underdog): `impliedProb = 100 / (odds + 100)`
  - If odds ≤ -100 (favorite): `impliedProb = -odds / (-odds + 100)`
- Normalize multiple outcomes to sum to ~1 with vigorish adjustment (optional):
  - For two-sided market (moneyline/spread): `p_norm = p_raw / (p1_raw + p2_raw)`
  - For totals: use `over`, `under` similarly

Normalized odds example
```json
{
  "event_id": "401585673",
  "provider": {"name": "Caesars", "id": 38, "last_updated": "2025-10-17T18:20:00Z"},
  "moneyline": {"home": -175, "away": 150, "home_prob": 0.636, "away_prob": 0.400, "home_prob_norm": 0.614, "away_prob_norm": 0.386},
  "spread": {"line": -5.0, "home_odds": -110, "away_odds": -110},
  "total": {"line": 8.5, "over_odds": -105, "under_odds": -115},
  "timestamps": {"posted": "2025-10-17T17:55:00Z", "last_updated": "2025-10-17T18:20:00Z"}
}
```

### 3.2.1 ESPN API Odds Implementation Details

**Research-Based Enhancements:**

- **Unofficial API Status**: ESPN's odds API is not officially documented but widely used by the developer community
- **No Authentication Required**: Public endpoints accessible without API keys
- **Dynamic Structure**: Endpoints may change without notice; implement robust error handling

**Enhanced Endpoint Discovery:**
- Primary endpoint for detailed odds: `sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}/competitions/{competition_id}/odds`
- League-wide odds endpoint: `site.api.espn.com/apis/site/v2/sports/{sport}/{league}/odds`
- Scoreboard integration: Odds often embedded in scoreboard responses under `events[].odds`

**Provider Integration Strategy:**
- ESPN BET integration: Prefer ESPN BET when available, fallback to other providers
- Multi-provider support: Aggregate odds from multiple sources for comprehensive coverage
- Provider validation: Verify provider availability before making requests

**Data Quality & Reliability:**
- Real-time updates: Odds data updates frequently during game day
- Historical tracking: Implement odds movement tracking for trend analysis
- Error resilience: Handle missing odds gracefully with partial data responses

**Performance Optimization:**
- Cache strategy: 30-second TTL for live odds, longer for pre-game odds
- Rate limiting: 1 req/sec per endpoint with exponential backoff
- Batch requests: Consider league-wide endpoints for multiple games

### 3.2.2 The Odds API Integration (Enhanced Odds Provider)

**Overview:**
The Odds API provides real-time sports betting odds from over 250 bookmakers across 10+ sports, offering near-zero latency and 99.9% uptime. This integration enhances the ESPN MCP Server with comprehensive betting data from multiple sources.

**Key Features:**
- **Extensive Bookmaker Coverage**: Access odds from 250+ bookmakers including Bet365, Unibet, Pinnacle, DraftKings, FanDuel
- **Comprehensive Sports Coverage**: NFL, NBA, MLB, NHL, Soccer, Tennis, Esports, and more
- **Real-Time Data**: Live odds updates with industry-leading speed and accuracy
- **Multiple Betting Markets**: Moneyline, spreads, totals, player props, futures, and more
- **Historical Data**: Access to past odds and results for analytical purposes

**API Endpoints:**
- **Sports List**: `GET https://api.the-odds-api.com/v4/sports` - Get available sports
- **Odds Endpoint**: `GET https://api.the-odds-api.com/v4/sports/{sport}/odds` - Get current odds for upcoming/live games
- **Event Odds**: `GET https://api.the-odds-api.com/v4/sports/{sport}/events/{event_id}/odds` - Get odds for specific event

**Sports Coverage Mapping:**
- `americanfootball_nfl` - NFL
- `basketball_nba` - NBA
- `baseball_mlb` - MLB
- `icehockey_nhl` - NHL
- `soccer_usa_mls` - MLS
- `soccer_epl` - Premier League
- `soccer_uefa_champs_league` - UEFA Champions League
- `tennis_atp` - ATP Tennis
- `esports_lol` - League of Legends
- `mma_mixed_martial_arts` - MMA

**Market Types:**
- `h2h` - Moneyline/Head-to-Head
- `spreads` - Point spreads
- `totals` - Over/Under totals
- `player_pass_tds` - Player passing touchdowns
- `player_rush_yds` - Player rushing yards
- `player_receptions` - Player receptions
- Custom player props and futures markets

**Authentication & Configuration:**
- **API Key Required**: Obtain from the-odds-api.com
- **Rate Limiting**: Respect API rate limits (varies by plan)
- **Regions**: Filter by `us`, `uk`, `eu`, `au` regions
- **Odds Format**: Support `american` and `decimal` formats
- **Date Format**: ISO or Unix timestamp options

### 3.2.3 `the_odds_api_odds` (New Tool)

- Description: Enhanced odds data from The Odds API with 250+ bookmakers
- Input Schema:
```json
{
  "sport": "string (e.g., americanfootball_nfl, basketball_nba)",
  "regions": "string (optional; default 'us')",
  "markets": "string (optional; default 'h2h,spreads,totals')",
  "odds_format": "string (optional; 'american' or 'decimal', default 'american')",
  "event_id": "string (optional; for specific event odds)"
}
```
- Output Schema: Enhanced odds with multiple bookmaker comparison
- Rate Limit: Varies by API plan; implement exponential backoff
- Cache: 30s TTL for live odds, 5min for pre-game
- Authentication: API key required

- Endpoint(s):
  - General odds: `GET https://api.the-odds-api.com/v4/sports/{sport}/odds`
  - Event-specific: `GET https://api.the-odds-api.com/v4/sports/{sport}/events/{event_id}/odds`
  - Sports list: `GET https://api.the-odds-api.com/v4/sports`

- Cache Key: `the_odds_api:{sport}:{regions}:{markets}:{event_id?}`
- Error Mapping: 429→RATE_LIMITED, 401→UNAUTHORIZED, 403→FORBIDDEN
- MCP Example:
```json
{
  "name": "the_odds_api_odds",
  "arguments": {
    "sport": "americanfootball_nfl",
    "regions": "us",
    "markets": "h2h,spreads,totals",
    "odds_format": "american"
  }
}
```

### 3.3 `espn_play_by_play`
- Input Schema:
```json
{
  "event_id": "string",
  "page": "number (optional; pagination if supported)"
}
```
- Output: Array of plays with clock, period, text, actors

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/playbyplay?event={event_id}`
- Cache Key: `pbp:{event_id}`
- Error Mapping: Pre/early games may return empty arrays→OK with empty output
- MCP Example
```json
{"name": "espn_play_by_play", "arguments": {"event_id": "401585673"}}
```

### 3.4 `espn_team`
- Input Schema:
```json
{
  "sport": "string",
  "league": "string",
  "team_id": "string"
}
```
- Output: Team metadata (id, name, logos, record)

- Endpoint(s):
  - GET `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/teams/{team_id}`
  - Optional expansions via `?enable=record,logos,athletes`
- Cache Key: `team:{sport}:{league}:{team_id}`
- MCP Example
```json
{"name": "espn_team", "arguments": {"sport": "football", "league": "nfl", "team_id": "12"}}
```

### 3.5 `espn_standings`
- Input Schema: `{ "sport": string, "league": string, "season": string|number (optional) }`
- Output: Conferences/divisions, team ranks, records

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/v2/sports/{sport}/{league}/standings?season={season}`
- Cache Key: `standings:{sport}:{league}:{season?}`
- MCP Example
```json
{"name": "espn_standings", "arguments": {"sport": "football", "league": "nfl", "season": 2025}}
```

### 3.6 `espn_news`
- Input Schema: `{ "sport": string, "league": string, "limit": number (default 10) }`
- Output: Articles with title, summary, url, publishedAt

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/news`
- Cache Key: `news:{sport}:{league}:{limit}`
- MCP Example
```json
{"name": "espn_news", "arguments": {"sport": "basketball", "league": "nba", "limit": 5}}
```

### 3.7 `espn_summary`
- Input Schema: `{ "event_id": string }`
- Output: Leaders, scoring summary, notes

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/summary?event={event_id}`
- Cache Key: `summary:{event_id}`
- MCP Example
```json
{"name": "espn_summary", "arguments": {"event_id": "401585673"}}
```

### 3.8 `espn_boxscore`
- Input Schema: `{ "event_id": string }`
- Output: Team/player stats by category

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/boxscore?event={event_id}`
  - Fallback: sections within Summary endpoint
- Cache Key: `boxscore:{event_id}`
- MCP Example
```json
{"name": "espn_boxscore", "arguments": {"event_id": "401696980"}}
```

### 3.9 `espn_roster`
- Input Schema: `{ "sport": string, "league": string, "team_id": string }`
- Output: Players with ids, positions, status

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/teams/{team_id}` with `?enable=roster`
  - Alternative: GET `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/teams/{team_id}/athletes`
- Cache Key: `roster:{sport}:{league}:{team_id}`
- MCP Example
```json
{"name": "espn_roster", "arguments": {"sport": "football", "league": "nfl", "team_id": "12"}}
```

### 3.10 `espn_schedule`
- Input Schema: `{ "sport": string, "league": string, "team_id"?: string, "season"?: string|number }`
- Output: List of events with dates, opponents, status

- Endpoint(s):
  - Team schedule: GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/teams/{team_id}/schedule`
  - League schedule: GET `https://site.api.espn.com/apis/v2/sports/{sport}/{league}/schedule?dates={YYYYMMDD}`
- Cache Key: `schedule:{scope}:{id_or_date}`
- MCP Example
```json
{"name": "espn_schedule", "arguments": {"sport": "football", "league": "nfl", "team_id": "12"}}
```

### 3.11 `espn_rankings`
- Input Schema: `{ "league": string, "poll_name"?: string }`
- Output: Polls with ranked teams

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/football/college-football/rankings`
- Cache Key: `rankings:{league}:{poll_name?}`
- MCP Example
```json
{"name": "espn_rankings", "arguments": {"league": "college-football", "poll_name": "AP Top 25"}}
```

### 3.12 `espn_injuries`
- Input Schema: `{ "league": string, "team_id"?: string }`
- Output: Player injuries with status

- Endpoint(s) [unstable]:
  - GET `https://site.api.espn.com/apis/v2/sports/{sport}/{league}/injuries?team={team_id}`
  - Athlete-level: `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/athletes/{athlete_id}/injuries`
- Cache Key: `injuries:{league}:{team_id?}`
- Notes: Endpoint availability varies by league and time; use cached fallback
- MCP Example
```json
{"name": "espn_injuries", "arguments": {"league": "nfl", "team_id": "12"}}
```

### 3.13 `espn_highlights`
- Input Schema: `{ "event_id": string }`
- Output: Video highlights with title, duration, thumbnail, url

- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/videos?event={event_id}`
  - Often available within `summary` as `videos` collection
- Cache Key: `highlights:{event_id}`
- MCP Example
```json
{"name": "espn_highlights", "arguments": {"event_id": "401585673"}}
```

### 3.14 `espn_header_overview`
- Input Schema: `{ "profile_id"?: string }`
- Output: Multi-sport overview counts and featured topic

- Endpoint(s) [personalized/experimental]:
  - GET `https://site.api.espn.com/apis/v2/sports/header`
- Cache Key: `header_overview`
- MCP Example
```json
{"name": "espn_header_overview", "arguments": {}}
```

### 3.15 `espn_game_summary` (composite)
- Description: Aggregates scoreboard, odds, summary, and leaders into one normalized payload
- Input Schema: `{ "event_id": string }`
- Output Schema: See Example under Schemas 4.10
- Composition: Calls `espn_scoreboard` (by event), `espn_event_odds`, `espn_summary` internally with shared cache

- Cache Key: `game_summary:{event_id}`
- Error Handling: If one upstream call fails, still return partial data with `warnings` array; include `sources` metadata
- MCP Example
```json
{"name": "espn_game_summary", "arguments": {"event_id": "401696980"}}
```

### 3.16 `espn_probabilities`
- Description: Live or pregame win probabilities for an event/competition
- Input Schema: `{ "sport": string, "league": string, "event_id": string, "competition_id"?: string }`
- Endpoint(s):
  - GET `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}/competitions/{competition_id}/probabilities`
- Cache Key: `prob:{event_id}:{competition_id?}` (TTL 15s)
- Output: Time-series or latest probability for home/away; include `source`, `lastUpdated`
- MCP Example: `{ "name": "espn_probabilities", "arguments": {"sport": "football", "league": "nfl", "event_id": "401220339"} }`

### 3.17 `espn_team_stats`
- Description: Team season statistics (per-league schema)
- Input Schema: `{ "sport": string, "league": string, "team_id": string, "season"?: number }`
- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/teams/{team_id}/statistics?season={season}`
- Cache Key: `teamstats:{sport}:{league}:{team_id}:{season?}`
- Output: Normalized categories and values with units where present
- MCP Example: `{ "name": "espn_team_stats", "arguments": {"sport": "basketball", "league": "nba", "team_id": "14"} }`

### 3.18 `espn_athlete_gamelog`
- Description: Athlete game log entries for a season
- Input Schema: `{ "sport": string, "league": string, "athlete_id": string, "season"?: number }`
- Endpoint(s):
  - GET `https://site.web.api.espn.com/apis/common/v3/sports/{sport}/{league}/athletes/{athlete_id}/gamelog?season={season}`
- Cache Key: `gamelog:{sport}:{league}:{athlete_id}:{season?}`
- Output: Array of games with opponent, date, minutes, points/goals, and core stats per sport
- MCP Example: `{ "name": "espn_athlete_gamelog", "arguments": {"sport": "basketball", "league": "nba", "athlete_id": "1966"} }`

## 3.19 Fantasy Sports Tools (New)

### 3.19.1 `espn_fantasy_league`
- Description: Fantasy league data, settings, and configuration
- Input Schema: `{ "league_id": string, "season"?: number }`
- Endpoint(s):
  - GET `https://fantasy.espn.com/apis/v3/games/ffl/seasons/{season}/segments/0/leagues/{league_id}`
- Cache Key: `fantasy_league:{league_id}:{season?}`
- Output: League settings, teams, scoring, roster settings
- MCP Example: `{ "name": "espn_fantasy_league", "arguments": {"league_id": "123456", "season": 2025} }`

### 3.19.2 `espn_fantasy_players`
- Description: Fantasy player rankings, projections, and ownership data
- Input Schema: `{ "season"?: number, "view"?: string }`
- Endpoint(s):
  - GET `https://fantasy.espn.com/apis/v3/games/ffl/seasons/{season}/players?view={view}`
- Cache Key: `fantasy_players:{season?}:{view?}`
- Output: Player rankings, projections, ownership percentages
- MCP Example: `{ "name": "espn_fantasy_players", "arguments": {"season": 2025, "view": "players_wl"} }`

### 3.19.3 `espn_fantasy_matchups`
- Description: Fantasy league matchups and head-to-head analysis
- Input Schema: `{ "league_id": string, "season"?: number, "week"?: number }`
- Endpoint(s):
  - GET `https://fantasy.espn.com/apis/v3/games/ffl/seasons/{season}/segments/0/leagues/{league_id}/matchups?scoringPeriodId={week}`
- Cache Key: `fantasy_matchups:{league_id}:{season?}:{week?}`
- Output: Matchup data, scores, projections
- MCP Example: `{ "name": "espn_fantasy_matchups", "arguments": {"league_id": "123456", "season": 2025, "week": 1} }`

### 3.19.4 `espn_fantasy_history`
- Description: Historical fantasy league data across multiple seasons
- Input Schema: `{ "league_id": string, "season_id"?: number }`
- Endpoint(s):
  - GET `https://fantasy.espn.com/apis/v3/games/ffl/leagueHistory/{league_id}?seasonId={season_id}`
- Cache Key: `fantasy_history:{league_id}:{season_id?}`
- Output: Historical league data, past seasons, champions
- MCP Example: `{ "name": "espn_fantasy_history", "arguments": {"league_id": "123456", "season_id": 2024} }`

## 3.20 Search & Discovery Tools (New)

### 3.20.1 `espn_search`
- Description: Global search across ESPN content (teams, players, articles, videos)
- Input Schema: `{ "query": string, "region"?: string, "lang"?: string, "limit"?: number }`
- Endpoint(s):
  - GET `https://site.web.api.espn.com/apis/common/v3/search?region={region}&lang={lang}&query={query}&limit={limit}`
- Cache Key: `search:{query}:{region?}:{lang?}:{limit?}`
- Output: Search results with content type, title, url, summary
- MCP Example: `{ "name": "espn_search", "arguments": {"query": "Tom Brady", "limit": 10} }`

### 3.20.2 `espn_leaders`
- Description: Statistical leaders by category and season
- Input Schema: `{ "sport": string, "league": string, "season"?: number, "seasontype"?: number }`
- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v3/sports/{sport}/{league}/leaders?season={season}&seasontype={seasontype}`
- Cache Key: `leaders:{sport}:{league}:{season?}:{seasontype?}`
- Output: Top performers in various statistical categories
- MCP Example: `{ "name": "espn_leaders", "arguments": {"sport": "football", "league": "nfl", "season": 2025} }`

### 3.20.3 `espn_breaking_news`
- Description: Real-time breaking news and updates
- Input Schema: `{ "sport"?: string, "league"?: string }`
- Endpoint(s):
  - GET `https://now.core.api.espn.com/apis/now/v1/feeds`
- Cache Key: `breaking_news:{sport?}:{league?}` (TTL 60s)
- Output: Breaking news items with timestamps and priority
- MCP Example: `{ "name": "espn_breaking_news", "arguments": {"sport": "football"} }`

### 3.20.4 `espn_trending`
- Description: Currently trending topics and stories
- Input Schema: `{ "sport"?: string, "league"?: string }`
- Endpoint(s):
  - GET `https://now.core.api.espn.com/apis/now/v1/trending`
- Cache Key: `trending:{sport?}:{league?}` (TTL 300s)
- Output: Trending topics with engagement metrics
- MCP Example: `{ "name": "espn_trending", "arguments": {"sport": "basketball"} }`

## 3.21 Advanced Analytics Tools (New)

### 3.21.1 `espn_player_bio`
- Description: Detailed player biographies and career information
- Input Schema: `{ "sport": string, "league": string, "athlete_id": string }`
- Endpoint(s):
  - GET `https://site.web.api.espn.com/apis/common/v3/sports/{sport}/{league}/athletes/{athlete_id}`
- Cache Key: `player_bio:{sport}:{league}:{athlete_id}`
- Output: Player biography, career highlights, personal info
- MCP Example: `{ "name": "espn_player_bio", "arguments": {"sport": "football", "league": "nfl", "athlete_id": "14876"} }`

### 3.21.2 `espn_player_splits`
- Description: Advanced player statistics by situation and splits
- Input Schema: `{ "sport": string, "league": string, "athlete_id": string, "season"?: number }`
- Endpoint(s):
  - GET `https://site.web.api.espn.com/apis/common/v3/sports/{sport}/{league}/athletes/{athlete_id}/splits?season={season}`
- Cache Key: `player_splits:{sport}:{league}:{athlete_id}:{season?}`
- Output: Performance splits (home/away, vs specific teams, etc.)
- MCP Example: `{ "name": "espn_player_splits", "arguments": {"sport": "basketball", "league": "nba", "athlete_id": "1966"} }`

### 3.21.3 `espn_advanced_stats`
- Description: Advanced metrics and analytics (PER, efficiency ratings, etc.)
- Input Schema: `{ "sport": string, "league": string, "season"?: number, "category"?: string }`
- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v3/sports/{sport}/{league}/leaders?season={season}&group={category}`
- Cache Key: `advanced_stats:{sport}:{league}:{season?}:{category?}`
- Output: Advanced statistical categories and leaders
- MCP Example: `{ "name": "espn_advanced_stats", "arguments": {"sport": "basketball", "league": "nba", "category": "advanced"} }`

### 3.21.4 `espn_team_matchup`
- Description: Head-to-head team records and historical matchups
- Input Schema: `{ "sport": string, "league": string, "team1_id": string, "team2_id": string }`
- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/teams/{team1_id}/schedule`
  - Filter by opponent team2_id in response
- Cache Key: `team_matchup:{sport}:{league}:{team1_id}:{team2_id}`
- Output: Historical head-to-head record and recent meetings
- MCP Example: `{ "name": "espn_team_matchup", "arguments": {"sport": "football", "league": "nfl", "team1_id": "12", "team2_id": "10"} }`

## 3.22 Media & Content Tools (New)

### 3.22.1 `espn_depth_chart`
- Description: Team depth charts and positional rosters
- Input Schema: `{ "sport": string, "league": string, "team_id": string }`
- Endpoint(s):
  - GET `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/teams/{team_id}/depthchart`
- Cache Key: `depth_chart:{sport}:{league}:{team_id}`
- Output: Complete depth chart by position with player status
- MCP Example: `{ "name": "espn_depth_chart", "arguments": {"sport": "football", "league": "nfl", "team_id": "12"} }`

### 3.22.2 `espn_venue`
- Description: Stadium and venue information
- Input Schema: `{ "sport": string, "league": string, "venue_id": string }`
- Endpoint(s):
  - GET `https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/venues/{venue_id}`
- Cache Key: `venue:{sport}:{league}:{venue_id}`
- Output: Venue details, capacity, amenities, location
- MCP Example: `{ "name": "espn_venue", "arguments": {"sport": "football", "league": "nfl", "venue_id": "123"} }`

### 3.22.3 `espn_broadcast`
- Description: TV schedules and broadcast information
- Input Schema: `{ "sport": string, "league": string, "event_id"?: string }`
- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/broadcasts?event={event_id}`
- Cache Key: `broadcast:{sport}:{league}:{event_id?}`
- Output: Broadcast times, channels, streaming options
- MCP Example: `{ "name": "espn_broadcast", "arguments": {"sport": "football", "league": "nfl", "event_id": "401220339"} }`

### 3.22.4 `espn_transactions`
- Description: Trades, signings, and player movements
- Input Schema: `{ "sport": string, "league": string, "team_id"?: string }`
- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/transactions?team={team_id}`
- Cache Key: `transactions:{sport}:{league}:{team_id?}`
- Output: Recent transactions, trades, signings
- MCP Example: `{ "name": "espn_transactions", "arguments": {"sport": "football", "league": "nfl", "team_id": "12"} }`

### 3.22.5 `espn_draft`
- Description: Draft information and selections
- Input Schema: `{ "sport": string, "league": string, "year"?: number }`
- Endpoint(s):
  - GET `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/draft?year={year}`
- Cache Key: `draft:{sport}:{league}:{year?}`
- Output: Draft picks, selections, team needs
- MCP Example: `{ "name": "espn_draft", "arguments": {"sport": "football", "league": "nfl", "year": 2025} }`

## 3.23 Weather & Environmental Tools (New)

### 3.23.1 `openweathermap_weather`
- Description: Weather conditions and forecasts for sports events and venues
- Input Schema: `{ "location": string|object, "data_type"?: string, "units"?: string, "lang"?: string }`
- Endpoint(s):
  - Current weather: `https://api.openweathermap.org/data/2.5/weather`
  - One Call API: `https://api.openweathermap.org/data/3.0/onecall`
  - Forecast: `https://api.openweathermap.org/data/2.5/forecast`
- Cache Key: `weather:{location}:{data_type?}:{units?}`
- Output: Current weather, hourly/daily forecasts, historical data
- Authentication: API key required
- Rate Limit: Varies by subscription plan
- Cache TTL: 10 minutes for current weather, 1 hour for forecasts
- MCP Example: `{ "name": "openweathermap_weather", "arguments": {"location": "Kansas City, MO", "data_type": "current", "units": "imperial"} }`

### 3.23.2 OpenWeatherMap Integration Details

**API Overview:**
OpenWeatherMap provides comprehensive weather data services including current conditions, forecasts, and historical data. The API is designed for easy integration and provides data in JSON format with high accuracy and global coverage.

**Key Features for Sports Integration:**
- **Current Weather Data**: Real-time weather conditions for any location worldwide
- **Forecast Data**: Hourly (48 hours) and daily (16 days) forecasts for event planning
- **Historical Data**: Weather data dating back over 40 years for trend analysis
- **Specialized APIs**: Road Risk API for assessing weather-related conditions
- **Global Coverage**: Weather data for any location worldwide with high accuracy

**API Endpoints:**
- **Current Weather**: `GET https://api.openweathermap.org/data/2.5/weather`
- **One Call API 3.0**: `GET https://api.openweathermap.org/data/3.0/onecall`
- **5-Day Forecast**: `GET https://api.openweathermap.org/data/2.5/forecast`
- **Historical Data**: `GET https://api.openweathermap.org/data/2.5/onecall/timemachine`

**Location Input Options:**
- **City Name**: "Kansas City, MO" or "London, UK"
- **Coordinates**: `{ "lat": 39.0997, "lon": -94.5786 }`
- **ZIP Code**: "64106" (US only)
- **City ID**: Numeric city identifier from OpenWeatherMap

**Weather Data Types:**
- **Current**: Real-time weather conditions
- **Hourly**: 48-hour hourly forecast with precipitation probability
- **Daily**: 16-day daily forecast with min/max temperatures
- **Historical**: Past weather data for any date
- **Alerts**: Weather warnings and alerts for the location

**Sports-Specific Applications:**
- **Outdoor Event Planning**: Weather forecasts for outdoor sports events
- **Venue Weather Conditions**: Real-time conditions at stadiums and arenas
- **Player Performance Correlation**: Weather impact on player performance
- **Fan Experience**: Weather updates for game attendance
- **Safety Monitoring**: Weather alerts for outdoor events

**Data Quality & Reliability:**
- **Accuracy**: High-precision weather data from multiple sources
- **Update Frequency**: Real-time updates for current conditions
- **Coverage**: Global coverage with local weather stations
- **Historical Accuracy**: Validated historical data for analysis

---

## 4. Example Schemas

### 4.1 `espn_scoreboard`
```json
{
  "date": "2025-10-17",
  "games": [{
    "event_id": "401696980",
    "sport": "baseball",
    "league": "mlb",
    "name": "Yankees vs Red Sox",
    "status": {"type": "STATUS_FINAL", "detail": "Final"},
    "home_team": {"name": "Yankees", "score": 5},
    "away_team": {"name": "Red Sox", "score": 2}
  }]
}
```

### 4.2 `espn_event_odds`
```json
{
  "event_id": "401696980",
  "bookmakers": [{
    "provider": "ESPN BET",
    "spread": 1.5,
    "over_under": 8.5,
    "home_team": {"moneyline": 150},
    "away_team": {"moneyline": -175}
  }]
}
```

### 4.2.1 `the_odds_api_odds`
```json
{
  "sport": "americanfootball_nfl",
  "events": [{
    "id": "event_123",
    "sport_key": "americanfootball_nfl",
    "sport_title": "NFL",
    "commence_time": "2025-10-18T01:15:00Z",
    "home_team": "Kansas City Chiefs",
    "away_team": "Buffalo Bills",
    "bookmakers": [
      {
        "key": "draftkings",
        "title": "DraftKings",
        "last_update": "2025-10-17T23:54:52Z",
        "markets": [
          {
            "key": "h2h",
            "last_update": "2025-10-17T23:54:52Z",
            "outcomes": [
              {"name": "Kansas City Chiefs", "price": -175},
              {"name": "Buffalo Bills", "price": 150}
            ]
          },
          {
            "key": "spreads",
            "last_update": "2025-10-17T23:54:52Z",
            "outcomes": [
              {"name": "Kansas City Chiefs", "price": -110, "point": -5.5},
              {"name": "Buffalo Bills", "price": -110, "point": 5.5}
            ]
          },
          {
            "key": "totals",
            "last_update": "2025-10-17T23:54:52Z",
            "outcomes": [
              {"name": "Over", "price": -110, "point": 51.5},
              {"name": "Under", "price": -110, "point": 51.5}
            ]
          }
        ]
      }
    ]
  }]
}
```

### 4.3 `espn_summary`
```json
{
  "event_id": "401585673",
  "final_score": "112-105",
  "leaders": {
    "home": {"name": "Lillard", "pts": 32, "reb": 6, "ast": 9},
    "away": {"name": "James", "pts": 28, "reb": 8, "ast": 7}
  }
}
```

### 4.4 `espn_boxscore`
```json
{
  "event_id": "401696980",
  "teams": [{
    "team_id": "10",
    "name": "Yankees",
    "batters": [{"name": "Aaron Judge", "hr": 1, "rbi": 4, "avg": ".312"}]
  }]
}
```

### 4.5 `espn_roster`
```json
{
  "team_id": "12",
  "roster": [{
    "athlete_id": "3040159",
    "name": "Patrick Mahomes",
    "position": "QB",
    "jersey": "15",
    "status": "Active"
  }]
}
```

### 4.6 `espn_schedule`
```json
{
  "team_id": "12",
  "schedule": [{
    "event_id": "401220339",
    "date": "2025-09-07T17:00:00Z",
    "opponent": "Dallas Cowboys",
    "home_away": "home",
    "status": "SCHEDULED"
  }]
}
```

### 4.7 `espn_rankings`
```json
{
  "league": "college-football",
  "polls": [{
    "poll_name": "AP Top 25",
    "rankings": [{"rank": 1, "team": "Georgia Bulldogs"}]
  }]
}
```

### 4.8 `espn_injuries`
```json
{
  "league": "nfl",
  "injuries": [{
    "player_name": "Joe Burrow",
    "team": "Bengals",
    "injury": "Wrist sprain",
    "status": "Out"
  }]
}
```

### 4.9 `espn_highlights`
```json
{
  "event_id": "401585673",
  "videos": [{
    "title": "Curry drops 40 in win",
    "duration": 120,
    "thumbnail": "https://a.espncdn.com/video/curry.jpg",
    "url": "https://www.espn.com/video/clip/_/id/401585673"
  }]
}
```

### 4.10 `espn_game_summary`
```json
{
  "event_id": "401696980",
  "sport": "baseball",
  "league": "mlb",
  "summary": {
    "winner": "Yankees",
    "final_score": "5-2",
    "top_performers": [{"name": "Aaron Judge", "stat": "2 HR, 4 RBI"}],
    "odds": {"home_ml": 150, "away_ml": -175}
  }
}
```

### 4.11 `espn_header_overview`
```json
{
  "overview": {
    "sports": 4,
    "live_games": 12,
    "featured": "MLB Playoffs",
    "updated": "2025-10-17T19:00Z"
  }
}
```

### 4.12 `espn_fantasy_league`
```json
{
  "league_id": "123456",
  "season": 2025,
  "settings": {
    "name": "My Fantasy League",
    "scoring_type": "PPR",
    "roster_size": 16,
    "bench_size": 6
  },
  "teams": [
    {
      "team_id": "1",
      "name": "Team Alpha",
      "owner": "John Doe",
      "record": "8-5"
    }
  ]
}
```

### 4.13 `espn_search`
```json
{
  "query": "Tom Brady",
  "results": [
    {
      "type": "athlete",
      "title": "Tom Brady",
      "url": "https://www.espn.com/nfl/player/_/id/2330/tom-brady",
      "summary": "Quarterback for Tampa Bay Buccaneers",
      "sport": "football",
      "league": "nfl"
    }
  ]
}
```

### 4.14 `espn_leaders`
```json
{
  "sport": "football",
  "league": "nfl",
  "season": 2025,
  "leaders": [
    {
      "category": "passing_yards",
      "rank": 1,
      "player": "Josh Allen",
      "value": "4,200",
      "team": "Buffalo Bills"
    }
  ]
}
```

### 4.15 `espn_breaking_news`
```json
{
  "timestamp": "2025-10-17T20:30:00Z",
  "items": [
    {
      "id": "news_123",
      "title": "Major Trade Alert: Star Player Moved",
      "priority": "high",
      "sport": "basketball",
      "league": "nba",
      "url": "https://www.espn.com/nba/story/_/id/123456"
    }
  ]
}
```

### 4.16 `espn_player_bio`
```json
{
  "athlete_id": "14876",
  "name": "Patrick Mahomes",
  "position": "QB",
  "team": "Kansas City Chiefs",
  "height": "6'3\"",
  "weight": "230 lbs",
  "age": 29,
  "college": "Texas Tech",
  "draft_year": 2017,
  "career_highlights": [
    "2x Super Bowl Champion",
    "2x Super Bowl MVP"
  ]
}
```

### 4.17 `espn_depth_chart`
```json
{
  "team_id": "12",
  "team_name": "Kansas City Chiefs",
  "depth_chart": {
    "QB": [
      {"player": "Patrick Mahomes", "status": "Starter"},
      {"player": "Blaine Gabbert", "status": "Backup"}
    ],
    "RB": [
      {"player": "Isiah Pacheco", "status": "Starter"},
      {"player": "Clyde Edwards-Helaire", "status": "Backup"}
    ]
  }
}
```

### 4.18 `espn_venue`
```json
{
  "venue_id": "123",
  "name": "Arrowhead Stadium",
  "city": "Kansas City",
  "state": "MO",
  "capacity": 76416,
  "surface": "Grass",
  "opened": 1972,
  "team": "Kansas City Chiefs"
}
```

### 4.19 `espn_transactions`
```json
{
  "sport": "football",
  "league": "nfl",
  "transactions": [
    {
      "date": "2025-10-17",
      "type": "Trade",
      "description": "Chiefs trade WR to Bills for 2026 3rd round pick",
      "teams": ["Kansas City Chiefs", "Buffalo Bills"]
    }
  ]
}
```

### 4.20 `openweathermap_weather`
```json
{
  "location": {
    "name": "Kansas City",
    "state": "MO",
    "country": "US",
    "lat": 39.0997,
    "lon": -94.5786
  },
  "current": {
    "timestamp": 1634235600,
    "temperature": 72,
    "feels_like": 75,
    "humidity": 65,
    "pressure": 1013,
    "wind_speed": 8.5,
    "wind_direction": 240,
    "visibility": 10000,
    "uv_index": 6,
    "weather": {
      "main": "Clear",
      "description": "clear sky",
      "icon": "01d"
    }
  },
  "forecast": {
    "hourly": [
      {
        "timestamp": 1634239200,
        "temperature": 74,
        "precipitation_probability": 20,
        "weather": {
          "main": "Clouds",
          "description": "few clouds"
        }
      }
    ],
    "daily": [
      {
        "date": "2025-10-18",
        "temperature": {
          "min": 68,
          "max": 82
        },
        "precipitation_probability": 30,
        "weather": {
          "main": "Clouds",
          "description": "partly cloudy"
        }
      }
    ]
  },
  "alerts": [
    {
      "type": "Weather Warning",
      "description": "Heat advisory in effect until 7 PM",
      "severity": "moderate"
    }
  ]
}
```

---

## 4. Error Handling
- Graceful degradation for unstable endpoints (injuries, highlights)
- Zod schema validation with error messages
- Cached fallback (30s LRU)
- Exponential backoff for ESPN 429/403 responses

---

## 5. Caching & Rate Control
| Setting | Value |
|----------|--------|
| Cache TTL | 30 seconds |
| Max Entries | 500 |
| Rate Limit | 1 req/sec per endpoint |
| Fallback | Use cached JSON |

---

## 6. Architecture
- Runtime: Node.js 18+, TypeScript
- Protocol: Model Context Protocol (server: tools provider)
- Validation: Zod schemas for inputs/outputs
- HTTP: fetch with ESPN endpoints; respectful headers, random UA pool
- Caching: In-memory LRU (max 500, TTL 30s); namespaced by tool+key
- Rate limiting: Token bucket per tool at 1 rps; burst 1
- Retries: Exponential backoff on 429/403 with jitter (100ms base, max 1.6s)
- Error model: Normalized error object `{ code, message, hint, cause? }`
- Observability: Optional debug logs with `DEBUG=espn-mcp:*`

### 6.1 Enhanced API Domains
The ESPN MCP Server now integrates with **8 distinct API domains**:

| Domain | Purpose | Tools | Rate Limits | Coverage |
|--------|---------|-------|-------------|----------|
| `site.api.espn.com` | Core sports data, scores, news, standings | 12 tools | 1 req/sec | Basic odds in scoreboard |
| `sports.core.api.espn.com` | Athletes, odds, venues, depth charts | 8 tools | 1 req/sec | **Primary odds endpoint** |
| `site.web.api.espn.com` | Search, player bios, game logs, splits | 6 tools | 1 req/sec | Alternative odds access |
| `fantasy.espn.com` | Fantasy sports data and leagues | 4 tools | 2 req/sec | Fantasy betting lines |
| `now.core.api.espn.com` | Real-time breaking news and trends | 2 tools | 5 req/sec | Betting news integration |
| `cdn.espn.com` | Optimized content delivery | Fallback | 1 req/sec | Media assets for odds UI |
| `the-odds-api.com` | Enhanced odds from 250+ bookmakers | 1 tool | Varies by plan | **Premium odds provider** |
| `api.openweathermap.org` | Weather data for sports events | 1 tool | Varies by plan | **Weather conditions** |

### 6.2 Tool Categories & Caching Strategy
- **Core Sports Data**: 30s TTL, standard caching
- **Betting Odds**: 30s TTL for live odds, 5min TTL for pre-game odds
- **Fantasy Sports**: 60s TTL, enhanced caching for league data
- **Real-Time Data**: 15-60s TTL, shorter cache for breaking news
- **Search & Discovery**: 300s TTL, longer cache for search results
- **Advanced Analytics**: 60s TTL, moderate caching for complex calculations
- **Media & Content**: 300s TTL, longer cache for static content
- **Weather Data**: 10min TTL for current weather, 1hr TTL for forecasts, 24hr TTL for historical data

### Module Layout
- `src/server.ts`: MCP server bootstrap, tool registration
- `src/tools/*.ts`: Individual tool handlers
- `src/lib/http.ts`: fetch wrapper, retries, headers
- `src/lib/cache.ts`: LRU cache
- `src/lib/rateLimit.ts`: per-tool limiter
- `src/lib/schemas.ts`: Zod schemas shared
- `src/lib/compose.ts`: `espn_game_summary` aggregator
- `src/health.ts`: Health check endpoints for Docker
- `tests/*`: Jest tests with fixtures
- `Dockerfile`: Multi-stage Docker build configuration
- `docker-compose.yml`: Docker Compose orchestration
- `.dockerignore`: Docker build context exclusions
- `.env.example`: Environment variables template

### Security
- Only read-only ESPN endpoints
- No secrets required; respect robots and rate limits
- CORS irrelevant for MCP, but server avoids embedding ESPN assets

---

## 7. Integration & AI Usage
Ideal for:
- ProbWin.ai prediction pipelines
- n8n / LangGraph agents
- Sports dashboards
- AI commentary generation (game summaries, betting analysis)

### 7.1 Enhanced Use Cases (New)
- **Fantasy Sports Platforms**: Complete fantasy league management and analysis
- **Sports Analytics Dashboards**: Advanced metrics and player performance analysis
- **Real-Time Sports News**: Breaking news and trending topic integration
- **Sports Search Engines**: Global search across all ESPN content
- **Media & Content Platforms**: Venue information, broadcast schedules, transaction tracking
- **AI Sports Assistants**: Comprehensive sports knowledge and real-time updates
- **Betting & Odds Platforms**: Enhanced odds data with probabilities and trends from 250+ bookmakers
- **Team Management Tools**: Depth charts, injury reports, and roster analysis
- **Multi-Provider Odds Comparison**: Compare odds across ESPN, The Odds API, and other providers
- **Professional Betting Analysis**: Advanced odds comparison and line shopping capabilities
- **Weather-Enhanced Sports Analytics**: Weather impact analysis on player performance and game outcomes
- **Outdoor Event Planning**: Weather forecasts and alerts for outdoor sports events and stadiums
- **Fan Experience Platforms**: Weather updates for game attendance and outdoor viewing experiences
- **Sports Venue Management**: Real-time weather monitoring for stadium operations and safety

---

## 8. Configuration
- `ESPN_MCP_CACHE_TTL`: default 30
- `ESPN_MCP_CACHE_MAX`: default 500
- `ESPN_MCP_RATE_LIMIT_QPS`: default 1
- `ESPN_MCP_FANTASY_RATE_LIMIT`: default 2 (req/sec for fantasy APIs)
- `ESPN_MCP_NEWS_RATE_LIMIT`: default 5 (req/sec for breaking news)
- `ESPN_MCP_SEARCH_CACHE_TTL`: default 300 (5 minutes for search results)
- `ESPN_MCP_FANTASY_CACHE_TTL`: default 60 (1 minute for fantasy data)
- `ESPN_MCP_NEWS_CACHE_TTL`: default 60 (1 minute for breaking news)
- `ESPN_MCP_ODDS_CACHE_TTL`: default 30 (30 seconds for live odds)
- `ESPN_MCP_ODDS_PRE_GAME_CACHE_TTL`: default 300 (5 minutes for pre-game odds)
- `ESPN_MCP_ODDS_PROVIDER_PREFERENCE`: default "ESPN BET" (preferred odds provider)
- `ESPN_MCP_ODDS_FALLBACK_PROVIDERS`: default "Caesars,William Hill,Bet365" (fallback providers)
- `ESPN_MCP_ODDS_MOVEMENT_TRACKING`: default true (enable odds movement tracking)
- `THE_ODDS_API_KEY`: required for The Odds API integration
- `THE_ODDS_API_BASE_URL`: default "https://api.the-odds-api.com/v4"
- `THE_ODDS_API_RATE_LIMIT`: default 100 (requests per month for free tier)
- `THE_ODDS_API_CACHE_TTL`: default 30 (seconds for live odds)
- `THE_ODDS_API_PREFERRED_REGIONS`: default "us" (comma-separated regions)
- `THE_ODDS_API_PREFERRED_MARKETS`: default "h2h,spreads,totals" (comma-separated markets)
- `OPENWEATHERMAP_API_KEY`: required for OpenWeatherMap integration
- `OPENWEATHERMAP_BASE_URL`: default "https://api.openweathermap.org/data"
- `OPENWEATHERMAP_DEFAULT_UNITS`: default "imperial" (imperial, metric, standard)
- `OPENWEATHERMAP_DEFAULT_LANG`: default "en" (language for weather descriptions)
- `OPENWEATHERMAP_CACHE_TTL`: default 600 (10 minutes for current weather)
- `OPENWEATHERMAP_FORECAST_CACHE_TTL`: default 3600 (1 hour for forecasts)
- `OPENWEATHERMAP_HISTORICAL_CACHE_TTL`: default 86400 (24 hours for historical data)
- `PORT`: server port (default 3000)

---

## 9. Docker Deployment & MCP Toolkit Integration

### 9.1 Docker Desktop Integration

The ESPN MCP Server v2.0 is designed for seamless deployment using Docker Desktop with the MCP Toolkit, providing containerized isolation, simplified management, and secure credential handling.

**Benefits of Docker Deployment:**
- **Container Isolation**: Each MCP server runs in its own Docker container, ensuring consistent behavior across environments
- **Simplified Management**: MCP Toolkit provides an intuitive interface for server discovery, configuration, and lifecycle management
- **Secure Credential Management**: API keys and sensitive data are securely stored and managed within the MCP Toolkit
- **Resource Control**: Docker containers provide CPU and memory limits with no default host filesystem access
- **Client Integration**: Seamless connection to MCP clients (Claude Desktop, Cursor, Continue.dev, Gordon)

### 9.2 Prerequisites

**System Requirements:**
- Docker Desktop version 4.42.0 or later
- MCP Toolkit extension enabled in Docker Desktop
- Compatible MCP client (Claude Desktop, Cursor, Visual Studio Code, etc.)

**Installation Steps:**
1. **Install Docker Desktop**: Download from [official Docker website](https://www.docker.com/products/docker-desktop/)
2. **Enable MCP Toolkit**: 
   - Open Docker Desktop → Settings → Beta features
   - Enable "Docker MCP Toolkit"
   - Apply & Restart Docker Desktop
3. **Access MCP Toolkit**: Navigate to MCP Toolkit tab in Docker Desktop dashboard

### 9.3 ESPN MCP Server v2.0 Deployment

**Deployment Process:**
1. **Server Discovery**: 
   - In MCP Toolkit, go to Catalog tab
   - Search for "ESPN MCP Server v2.0"
   - Click "Add" to install the server

2. **Configuration Setup**:
   - Navigate to Configuration tab for ESPN MCP Server v2.0
   - Configure required environment variables:
     - `THE_ODDS_API_KEY`: API key for The Odds API integration
     - `OPENWEATHERMAP_API_KEY`: API key for OpenWeatherMap integration
     - `ESPN_MCP_CACHE_TTL`: Cache time-to-live settings
     - `ESPN_MCP_RATE_LIMIT_QPS`: Rate limiting configuration
   - Set optional configurations for API preferences and caching

3. **Server Startup**:
   - In MCP Toolkit Servers tab, locate ESPN MCP Server v2.0
   - Click "Start Server" to launch the containerized server
   - Monitor server status through the MCP Toolkit dashboard

### 9.4 Docker Configuration Files

**Dockerfile Structure:**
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

**docker-compose.yml Configuration:**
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
      - THE_ODDS_API_CACHE_TTL=30
      - OPENWEATHERMAP_CACHE_TTL=600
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

### 9.5 Environment Variables & Secrets Management

**Required Environment Variables:**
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
```

**Secrets Management:**
- Use Docker secrets for sensitive data in production
- Store API keys in Docker Desktop's secure credential store
- Implement environment variable validation on startup
- Use `.env.example` file for development setup

### 9.6 MCP Client Integration

**Supported MCP Clients:**
- **Claude Desktop**: Native MCP client integration
- **Cursor**: VS Code-based editor with MCP support
- **Continue.dev**: Open-source autopilot for software development
- **Gordon**: AI assistant with MCP protocol support
- **Visual Studio Code**: With MCP extension

**Connection Process:**
1. **Client Setup**: Install and configure your preferred MCP client
2. **MCP Toolkit Connection**: 
   - In MCP Toolkit, go to Clients tab
   - Select your client and click "Connect"
   - Follow client-specific setup instructions
3. **Authentication**: Complete OAuth flow if required for specific APIs
4. **Testing**: Send test requests to verify ESPN MCP Server functionality

### 9.7 Monitoring & Logging

**Health Monitoring:**
- **Health Endpoint**: `GET /health` for container health checks
- **Metrics Endpoint**: `GET /metrics` for performance monitoring
- **Status Endpoint**: `GET /status` for server status information

**Logging Configuration:**
```yaml
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
```

**Log Levels:**
- `ERROR`: Critical errors and failures
- `WARN`: Warning conditions and API rate limits
- `INFO`: General operational information
- `DEBUG`: Detailed debugging information (controlled by `DEBUG=espn-mcp:*`)

### 9.8 Security Considerations

**Container Security:**
- **Non-root User**: Server runs as non-privileged user (mcp:1001)
- **Resource Limits**: CPU and memory constraints prevent resource exhaustion
- **Network Isolation**: Server runs in isolated Docker network
- **No Host Access**: Default configuration denies host filesystem access

**API Security:**
- **Rate Limiting**: Built-in rate limiting to prevent API abuse
- **Input Validation**: Zod schema validation for all inputs
- **Error Handling**: Graceful error handling without information leakage
- **Secure Headers**: HTTP security headers for API responses

**Credential Management:**
- **Environment Variables**: Sensitive data passed via environment variables
- **Docker Secrets**: Production secrets managed through Docker secrets
- **MCP Toolkit Storage**: Secure credential storage within MCP Toolkit

### 9.9 Deployment Workflow

**Development to Production Pipeline:**

1. **Local Development**:
   ```bash
   # Clone repository
   git clone https://github.com/your-org/espn-mcp-server-v2.git
   cd espn-mcp-server-v2
   
   # Install dependencies
   npm install
   
   # Copy environment template
   cp .env.example .env
   
   # Configure API keys in .env file
   # Start development server
   npm run dev
   ```

2. **Docker Build & Test**:
   ```bash
   # Build Docker image
   docker build -t espn-mcp-server-v2 .
   
   # Run container locally
   docker run -d --name espn-mcp-server-test \
     --env-file .env \
     -p 3000:3000 \
     espn-mcp-server-v2
   
   # Test health endpoint
   curl http://localhost:3000/health
   ```

3. **MCP Toolkit Deployment**:
   ```bash
   # Tag image for registry (if using private registry)
   docker tag espn-mcp-server-v2 your-registry/espn-mcp-server-v2:latest
   
   # Push to registry
   docker push your-registry/espn-mcp-server-v2:latest
   
   # Deploy via MCP Toolkit
   # - Open Docker Desktop
   # - Navigate to MCP Toolkit
   # - Add ESPN MCP Server v2.0 from catalog
   # - Configure environment variables
   # - Start server
   ```

4. **Production Monitoring**:
   ```bash
   # Monitor container logs
   docker logs -f espn-mcp-server-v2
   
   # Check resource usage
   docker stats espn-mcp-server-v2
   
   # Health check status
   curl http://localhost:3000/health
   curl http://localhost:3000/metrics
   ```

**CI/CD Integration:**
- **GitHub Actions**: Automated build and test pipeline
- **Docker Registry**: Automated image building and pushing
- **MCP Toolkit**: Seamless deployment from registry
- **Health Checks**: Automated deployment validation

---

## 10. Testing & QA

### 10.1 Standard Testing
- Unit tests for each tool with schema validation
- Integration tests hitting live ESPN with recorded fixtures
- Chaos tests simulating 429/403 and timeouts (verify fallbacks)
- Load tests at 1 rps per-tool sustained

### 10.2 Docker-Specific Testing
- **Container Health Tests**: Verify health endpoints respond correctly
- **Environment Variable Validation**: Test all required environment variables
- **Resource Limit Tests**: Verify CPU and memory constraints work properly
- **Network Isolation Tests**: Ensure container network security
- **API Key Validation**: Test secure credential handling
- **MCP Protocol Tests**: Verify MCP server communication with clients
- **Multi-Stage Build Tests**: Validate production image optimization

### 10.3 MCP Toolkit Integration Testing
- **Server Discovery**: Test server addition from MCP catalog
- **Configuration Management**: Verify environment variable configuration
- **Client Connection**: Test MCP client connectivity
- **Tool Registration**: Validate all 35 tools are properly registered
- **Error Handling**: Test graceful error responses
- **Performance Monitoring**: Verify metrics and logging endpoints

---

## 10. Supported Sports & Leagues (Path Codes)

High-confidence ESPN path codes for `/{sport}/{league}/...` used across endpoints:

- Football
  - `football/nfl` (NFL)
  - `football/college-football` (NCAA FBS/FCS combined views)
  - `football/xfl` (if active season)
- Basketball
  - `basketball/nba`
  - `basketball/wnba`
  - `basketball/mens-college-basketball` (NCAA MBB)
  - `basketball/womens-college-basketball` (NCAA WBB)
- Baseball
  - `baseball/mlb`
  - `baseball/college-baseball`
- Hockey
  - `hockey/nhl`
- Soccer (examples; many leagues exist)
  - `soccer/eng.1` (English Premier League)
  - `soccer/usa.1` (MLS)
  - `soccer/uefa.champions` (UEFA Champions League)
  - `soccer/esp.1` (LaLiga)
  - `soccer/ita.1` (Serie A)
  - `soccer/ger.1` (Bundesliga)
  - `soccer/fra.1` (Ligue 1)
  - `soccer/ned.1` (Eredivisie)
  - `soccer/por.1` (Primeira Liga)
  - `soccer/arg.1` (Argentine Primera División)
  - `soccer/bra.1` (Brasileirão Serie A)
  - `soccer/mex.1` (Liga MX)
  - `soccer/eng.2` (EFL Championship)
  - `soccer/uefa.europa` (UEFA Europa League)
  - `soccer/uefa.europa.conf` (UEFA Europa Conference League)
  - `soccer/fifa.world` (FIFA World Cup)
- MMA
  - `mma/ufc`
- Golf
  - `golf/pga`
  - `golf/lpga`
- Tennis
  - `tennis/atp`
  - `tennis/wta`
- Auto Racing
  - `racing/nascar`
  - `racing/f1`

Notes
- Availability varies by endpoint; some tools (e.g., standings/rankings) exist only for specific leagues.
- Soccer league codes follow country/competition slugs (e.g., `esp.1`, `ita.1`, `ger.1`).
- When uncertain, attempt discovery via the league or team page JSON (ESPN site) and cache successful paths.

Validation Rules
- `sport`: one of `football|basketball|baseball|hockey|soccer|mma|golf|tennis|racing`.
- `league`: non-empty slug; for soccer use `\w+\.\w+` or multi-part like `uefa.champions`.
- Prefer lowercase; reject unexpected whitespace; trim input.

Discovery helper (lesser-known codes)
- Inspect ESPN league pages and APIs for canonical slugs. League/team pages often expose JSON with `leagues[].slug` or API hrefs.
- Probe common patterns for country codes and top tiers (try scoreboard first):
  - `soccer/tur.1` (Turkey), `soccer/sco.1` (Scotland), `soccer/den.1` (Denmark), `soccer/sui.1` (Switzerland)
  - `soccer/aut.1` (Austria), `soccer/rus.1` (Russia), `soccer/bel.1` (Belgium), `soccer/swe.1` (Sweden), `soccer/nor.1` (Norway), `soccer/pol.1` (Poland), `soccer/cze.1` (Czech Republic)
- Quick test URLs (scoreboard):
  - `https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/scoreboard`
  - `https://site.api.espn.com/apis/site/v2/sports/soccer/sco.1/scoreboard`
  - `https://site.api.espn.com/apis/site/v2/sports/soccer/den.1/scoreboard`
- If scoreboard 404s, try `news`, `teams`, or `standings` endpoints to confirm existence.

Soccer code quick-reference

| Code | League | Example scoreboard endpoint | Typical tool coverage |
|------|--------|------------------------------|-----------------------|
| `soccer/eng.1` | Premier League | `.../soccer/eng.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/esp.1` | LaLiga | `.../soccer/esp.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/ita.1` | Serie A | `.../soccer/ita.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/ger.1` | Bundesliga | `.../soccer/ger.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/fra.1` | Ligue 1 | `.../soccer/fra.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/ned.1` | Eredivisie | `.../soccer/ned.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/por.1` | Primeira Liga | `.../soccer/por.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/mex.1` | Liga MX | `.../soccer/mex.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/bra.1` | Brasileirão A | `.../soccer/bra.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/usa.1` | MLS | `.../soccer/usa.1/scoreboard` | scoreboard, news, teams, standings |
| `soccer/uefa.champions` | UCL | `.../soccer/uefa.champions/scoreboard` | scoreboard, news, teams |
| `soccer/uefa.europa` | UEL | `.../soccer/uefa.europa/scoreboard` | scoreboard, news, teams |
| `soccer/uefa.europa.conf` | UECL | `.../soccer/uefa.europa.conf/scoreboard` | scoreboard, news, teams |

Notes: Coverage varies; some competitions may lack `standings` or have different ranking models.

---

## 11. References
- ESPN Public APIs (unofficial): site.api.espn.com / sports.core.api.espn.com / site.web.api.espn.com
- Model Context Protocol SDK: https://github.com/modelcontextprotocol/sdk
- Community Docs: https://github.com/pseudo-r/Public-ESPN-API

---

## 12. Additional ESPN Data Surfaces (for future tools)

### 12.1 Implemented in v2.0 (New)
- ✅ Probabilities (win probability, live) - `espn_probabilities`
- ✅ Depth charts (team) - `espn_depth_chart`
- ✅ Transactions (team or league) - `espn_transactions`
- ✅ Draft (league) - `espn_draft`
- ✅ Venues - `espn_venue`
- ✅ Broadcasts/TV listings - `espn_broadcast`
- ✅ Athlete game logs & splits - `espn_athlete_gamelog`, `espn_player_splits`
- ✅ Team statistics (season) - `espn_team_stats`
- ✅ Site search (entities) - `espn_search`

### 12.2 Future Enhancements (Not Yet Implemented)
- Futures (season-long markets)
  - `GET https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/seasons/{year}/futures`
- Against-the-Spread (ATS) records
  - `GET https://sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/seasons/{year}/types/{season_type}/teams/{team_id}/ats`
- Officials (where available)
  - Often embedded in `summary` or event views; look for `officials` collection
- Weather (event-day)
  - Present in `summary` → `weather` for outdoor sports
- Social Media Integration
  - Player and team social media feeds
- Advanced Fantasy Analytics
  - Player projections and rankings
  - Trade analyzer and recommendations
- Historical Data Archives
  - Complete historical game data
  - Season archives and records
- Live Streaming Data
  - Real-time game feeds
  - Live commentary and updates

### 12.3 Research Discoveries (New API Domains)
- **`fantasy.espn.com`**: Complete fantasy sports ecosystem
- **`now.core.api.espn.com`**: Real-time breaking news and trends
- **`cdn.espn.com`**: Optimized content delivery network
- **Enhanced Search Capabilities**: Global content discovery
- **Advanced Analytics**: Player efficiency ratings, advanced metrics
- **Media Integration**: Video highlights, podcasts, social feeds

### 12.4 ESPN API Odds Research Findings (2024-2025)
**Comprehensive API Structure Discovery:**
- **Primary Odds Endpoint**: `sports.core.api.espn.com/v2/sports/{sport}/leagues/{league}/events/{event_id}/competitions/{competition_id}/odds`
- **League-Wide Odds**: `site.api.espn.com/apis/site/v2/sports/{sport}/{league}/odds`
- **Scoreboard Integration**: Odds embedded in scoreboard responses for basic coverage
- **Multi-Provider Support**: ESPN BET, Caesars, William Hill, Bet365, and others

**Key Implementation Insights:**
- **No Authentication Required**: Public endpoints accessible without API keys
- **Unofficial but Stable**: Widely used by developer community despite lack of official documentation
- **Dynamic Provider IDs**: Provider IDs may change; implement flexible provider selection
- **Real-Time Updates**: Odds data updates frequently, especially during game day
- **Error Resilience**: Implement graceful fallbacks for missing or unavailable odds data

**Enhanced Odds Features:**
- **Implied Probability Calculations**: Built-in probability calculations with vigorish normalization
- **Line Movement Tracking**: Historical odds movement data available via history endpoints
- **Multi-Market Support**: Moneyline, spread, totals, and additional markets where available
- **Provider Comparison**: Aggregate odds from multiple sources for best line identification

### 12.5 OpenWeatherMap Integration Research Findings (2024-2025)
**Weather Data Integration for Sports:**
- **One Call API 3.0**: Comprehensive weather data in single API call including current, hourly, daily forecasts
- **Global Coverage**: Weather data for any location worldwide with high accuracy and local weather stations
- **Sports-Specific Applications**: Weather impact analysis on outdoor sports, venue conditions, fan experience
- **Historical Data**: 40+ years of historical weather data for trend analysis and performance correlation

**Key Implementation Insights:**
- **API Key Authentication**: Required for all OpenWeatherMap API requests with rate limiting by subscription plan
- **Multiple Data Types**: Current weather, hourly/daily forecasts, historical data, and weather alerts
- **Location Flexibility**: Support for city names, coordinates, ZIP codes, and city IDs
- **Units Support**: Imperial, metric, and standard units with localized weather descriptions

**Enhanced Sports Applications:**
- **Outdoor Event Planning**: Weather forecasts and alerts for outdoor sports events and stadium operations
- **Player Performance Analysis**: Weather correlation with player statistics and game outcomes
- **Fan Experience**: Weather updates for game attendance and outdoor viewing experiences
- **Safety Monitoring**: Weather alerts and warnings for outdoor event safety

Notes
- Availability varies by sport/league. Treat these as optional enhancements with graceful fallbacks.
- Prefer `sports.core.api.espn.com` for canonical resources when both exist.
- New domains discovered through research provide significant additional data sources.
- ESPN API odds implementation requires robust error handling due to unofficial status.
- OpenWeatherMap integration enhances sports analytics with weather context and environmental factors.

### 12.6 Docker & MCP Toolkit Integration Research Findings (2024-2025)
**Docker Desktop MCP Toolkit Integration:**
- **Container Isolation**: MCP servers run in isolated Docker containers with resource limits and security constraints
- **Simplified Management**: MCP Toolkit provides intuitive interface for server discovery, configuration, and lifecycle management
- **Secure Credential Storage**: API keys and sensitive data managed securely within MCP Toolkit environment
- **Client Integration**: Seamless connection to MCP clients including Claude Desktop, Cursor, Continue.dev, and Gordon

**Key Implementation Insights:**
- **Multi-Stage Docker Builds**: Optimized production images with Node.js 18 Alpine base and non-root user security
- **Environment Variable Management**: Comprehensive environment variable configuration for all API integrations
- **Health Monitoring**: Built-in health checks, metrics endpoints, and logging for container monitoring
- **Resource Optimization**: CPU and memory limits prevent resource exhaustion while maintaining performance

**Enhanced Deployment Capabilities:**
- **Production-Ready Containerization**: Multi-stage builds with security best practices and health monitoring
- **MCP Protocol Compliance**: Full MCP server protocol implementation with 35 tools across 8 API domains
- **Scalable Architecture**: Docker Compose orchestration with network isolation and volume management
- **CI/CD Integration**: Automated build, test, and deployment pipelines with Docker registry integration

Notes
- Docker Desktop 4.42.0+ required for MCP Toolkit functionality
- MCP Toolkit provides secure credential management and container isolation
- Multi-stage Docker builds optimize production deployments with security best practices
- Health monitoring and logging ensure reliable container operations in production environments
