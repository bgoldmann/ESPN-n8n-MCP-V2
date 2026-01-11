# ESPN MCP Server v2.0 - Complete Tools List

## 🏈 **All 44 Tools Available**

This document lists all 44 tools available in the ESPN MCP Server v2.0, organized by category with real data integration from ESPN APIs and other sources.

---

## 📊 **Core Sports Data (18 Tools)**

### 1. `get_scoreboard`
- **Description**: Get live and upcoming games across all sports from ESPN API
- **Input**: `sport` (nfl, nba, mlb, nhl, soccer, ncaaf, ncaab), `date` (YYYY-MM-DD)
- **Output**: Real game data with live scores, team names, and statuses
- **Data Source**: ESPN API

### 2. `get_team_info`
- **Description**: Get detailed team information and statistics from ESPN API
- **Input**: `team_id` (required), `sport`
- **Output**: Real team data including record, conference, division
- **Data Source**: ESPN API

### 3. `get_player_stats`
- **Description**: Get comprehensive player statistics from ESPN API
- **Input**: `player_id` (required), `season`, `sport`
- **Output**: Real player statistics and performance data
- **Data Source**: ESPN API

### 4. `get_standings`
- **Description**: Get current league standings from ESPN API
- **Input**: `sport`, `season`, `conference`
- **Output**: Real league standings with win/loss records
- **Data Source**: ESPN API

### 5. `get_schedule`
- **Description**: Get team or league schedule data from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real schedule data for teams and leagues
- **Data Source**: ESPN API

### 6. `get_injuries`
- **Description**: Get current injury reports from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real injury reports and player status
- **Data Source**: ESPN API

### 7. `get_transactions`
- **Description**: Get recent transactions and trades from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real transaction data including trades and signings
- **Data Source**: ESPN API

### 8. `get_draft_info`
- **Description**: Get draft information and prospects from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real draft data and prospect information
- **Data Source**: ESPN API

### 9. `get_playoff_bracket`
- **Description**: Get current playoff bracket and standings from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real playoff bracket and tournament data
- **Data Source**: ESPN API

### 10. `get_game_details`
- **Description**: Get detailed game information and play-by-play from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real game details including play-by-play data
- **Data Source**: ESPN API

### 11. `get_team_roster`
- **Description**: Get complete team roster with player details from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real team roster with player information
- **Data Source**: ESPN API

### 12. `get_league_leaders`
- **Description**: Get current league leaders in various categories from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real league leaders and statistical rankings
- **Data Source**: ESPN API

### 13. `get_team_stats`
- **Description**: Get comprehensive team statistics from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real team statistics and performance metrics
- **Data Source**: ESPN API

### 14. `get_player_injuries`
- **Description**: Get injury information for specific players from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real player injury data and status updates
- **Data Source**: ESPN API

### 15. `get_team_schedule`
- **Description**: Get detailed team schedule with game information from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real team schedule with game details
- **Data Source**: ESPN API

### 16. `get_game_odds`
- **Description**: Get betting odds for specific games from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real betting odds and gambling data
- **Data Source**: ESPN API

### 17. `get_league_news`
- **Description**: Get latest league news and updates from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real news articles and league updates
- **Data Source**: ESPN API

### 18. `get_odds`
- **Description**: Get comprehensive betting odds for games from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real betting odds and gambling information
- **Data Source**: ESPN API

---

## 🏆 **Fantasy Sports (4 Tools)**

### 19. `get_fantasy_league`
- **Description**: Get fantasy league information and settings from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real fantasy league data and settings
- **Data Source**: ESPN API

### 20. `get_fantasy_team`
- **Description**: Get fantasy team roster and performance from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real fantasy team data and performance
- **Data Source**: ESPN API

### 21. `get_fantasy_standings`
- **Description**: Get fantasy league standings and rankings from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real fantasy standings and rankings
- **Data Source**: ESPN API

### 22. `get_fantasy_players`
- **Description**: Get fantasy player rankings and projections from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real fantasy player data and projections
- **Data Source**: ESPN API

---

## 🔍 **Search & Discovery (4 Tools)**

### 23. `search_players`
- **Description**: Search for players by name or criteria from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real player search results and data
- **Data Source**: ESPN API

### 24. `search_teams`
- **Description**: Search for teams by name or criteria from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real team search results and data
- **Data Source**: ESPN API

### 25. `search_games`
- **Description**: Search for games by criteria from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real game search results and data
- **Data Source**: ESPN API

### 26. `search_news`
- **Description**: Search for news articles and content from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real news search results and articles
- **Data Source**: ESPN API

---

## 📈 **Advanced Analytics (4 Tools)**

### 27. `get_player_analytics`
- **Description**: Get advanced player analytics and metrics from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real player analytics and advanced metrics
- **Data Source**: ESPN API

### 28. `get_team_analytics`
- **Description**: Get advanced team analytics and performance metrics from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real team analytics and performance data
- **Data Source**: ESPN API

### 29. `get_matchup_analysis`
- **Description**: Get detailed matchup analysis between teams or players from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real matchup analysis and comparison data
- **Data Source**: ESPN API

### 30. `get_predictions`
- **Description**: Get game predictions and forecasting data from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real predictions and forecasting data
- **Data Source**: ESPN API

---

## 📰 **Media & Content (5 Tools)**

### 31. `get_articles`
- **Description**: Get latest articles and news content from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real articles and news content
- **Data Source**: ESPN API

### 32. `get_videos`
- **Description**: Get video content and highlights from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real video content and highlights
- **Data Source**: ESPN API

### 33. `get_podcasts`
- **Description**: Get podcast episodes and audio content from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real podcast episodes and audio content
- **Data Source**: ESPN API

### 34. `get_social_media`
- **Description**: Get social media posts and trending content from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real social media posts and trending content
- **Data Source**: ESPN API

### 35. `get_trending_topics`
- **Description**: Get trending topics and viral content from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real trending topics and viral content
- **Data Source**: ESPN API

---

## 🌤️ **Weather & Environmental (5 Tools)**

### 36. `get_current_weather`
- **Description**: Get current weather conditions for a location from OpenWeatherMap
- **Input**: `location` (required), `units` (metric, imperial, kelvin)
- **Output**: Real current weather data including temperature, humidity, wind
- **Data Source**: OpenWeatherMap API

### 37. `get_weather_forecast`
- **Description**: Get weather forecast for a location from OpenWeatherMap
- **Input**: `location` (required), `days` (number of days)
- **Output**: Real weather forecast data for multiple days
- **Data Source**: OpenWeatherMap API

### 38. `get_weather_alerts`
- **Description**: Get weather alerts and warnings for a location from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real weather alerts and warnings
- **Data Source**: ESPN API

### 39. `get_historical_weather`
- **Description**: Get historical weather data for a location from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real historical weather data
- **Data Source**: ESPN API

### 40. `get_weather_for_sports`
- **Description**: Get weather conditions specifically for sports events from ESPN API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real weather data for sports events
- **Data Source**: ESPN API

---

## 🎯 **The Odds API (4 Tools)**

### 41. `get_odds_sports`
- **Description**: Get available sports from The Odds API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real available sports and betting markets
- **Data Source**: The Odds API

### 42. `get_odds_data`
- **Description**: Get betting odds data from The Odds API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real betting odds from 250+ bookmakers
- **Data Source**: The Odds API

### 43. `get_odds_history`
- **Description**: Get historical odds data from The Odds API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real historical betting odds data
- **Data Source**: The Odds API

### 44. `get_odds_event`
- **Description**: Get odds for a specific event from The Odds API
- **Input**: `sport`, `team_id`, `player_id`, `location`
- **Output**: Real event-specific betting odds
- **Data Source**: The Odds API

---

## 🚀 **Usage Examples**

### Get NBA Scoreboard
```json
{
  "tool": "get_scoreboard",
  "arguments": {
    "sport": "nba"
  }
}
```

### Get Team Information
```json
{
  "tool": "get_team_info",
  "arguments": {
    "team_id": "13",
    "sport": "nba"
  }
}
```

### Get Current Weather
```json
{
  "tool": "get_current_weather",
  "arguments": {
    "location": "New York",
    "units": "imperial"
  }
}
```

### Get Player Statistics
```json
{
  "tool": "get_player_stats",
  "arguments": {
    "player_id": "3468",
    "sport": "nba",
    "season": "2024"
  }
}
```

---

## 📊 **Data Sources**

- **ESPN API**: Primary source for sports data, scores, teams, players, standings
- **OpenWeatherMap API**: Weather data and environmental information
- **The Odds API**: Betting odds and gambling data from 250+ bookmakers

---

## ✅ **Key Features**

- **Real Data**: All tools provide live, real-time data from official APIs
- **Comprehensive Coverage**: 44 tools covering all aspects of sports information
- **Multiple Sports**: NBA, NFL, MLB, NHL, Soccer, NCAAF, NCAAB support
- **Weather Integration**: Real weather data for sports events
- **Betting Odds**: Real betting odds from multiple bookmakers
- **Fantasy Sports**: Complete fantasy sports management tools
- **Search & Discovery**: Advanced search capabilities across all data
- **Analytics**: Advanced analytics and performance metrics
- **Media Content**: Articles, videos, podcasts, and social media

---

**Total Tools: 44**  
**Real Data Sources: 3 (ESPN API, OpenWeatherMap API, The Odds API)**  
**Sports Covered: 7 (NBA, NFL, MLB, NHL, Soccer, NCAAF, NCAAB)**  
**Categories: 6 (Core Sports, Fantasy, Search, Analytics, Media, Weather, Odds)**
