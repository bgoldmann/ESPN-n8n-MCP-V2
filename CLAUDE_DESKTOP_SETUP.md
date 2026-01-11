# ESPN MCP Server v2.0 - Claude Desktop Setup Guide

## Prerequisites
- Claude Desktop installed on your Mac
- Node.js 18+ installed
- ESPN MCP Server v2.0 built and ready

## Step 1: Locate Claude Desktop Configuration

The Claude Desktop configuration file is typically located at:
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

## Step 2: Add ESPN MCP Server Configuration

Add the following configuration to your `claude_desktop_config.json` file:

```json
{
  "mcpServers": {
    "espn-mcp-server-v2": {
      "command": "node",
      "args": ["dist/server.js"],
      "cwd": "/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2",
      "env": {
        "NODE_ENV": "production",
        "PORT": "3000",
        "THE_ODDS_API_KEY": "b86067f97aea92339c404f4cdd09139b",
        "OPENWEATHERMAP_API_KEY": "1dc14a5f84d09c1bcb0792154523eab4",
        "ESPN_MCP_CACHE_TTL": "30",
        "ESPN_MCP_CACHE_MAX": "500",
        "ESPN_MCP_RATE_LIMIT_QPS": "1"
      }
    }
  }
}
```

## Step 3: Alternative Configuration Methods

### Method A: Add to Existing Configuration
If you already have other MCP servers configured, add the ESPN server to the existing `mcpServers` object:

```json
{
  "mcpServers": {
    "existing-server": {
      // ... existing configuration
    },
    "espn-mcp-server-v2": {
      "command": "node",
      "args": ["dist/server.js"],
      "cwd": "/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2",
      "env": {
        "NODE_ENV": "production",
        "PORT": "3000",
        "THE_ODDS_API_KEY": "b86067f97aea92339c404f4cdd09139b",
        "OPENWEATHERMAP_API_KEY": "1dc14a5f84d09c1bcb0792154523eab4",
        "ESPN_MCP_CACHE_TTL": "30",
        "ESPN_MCP_CACHE_MAX": "500",
        "ESPN_MCP_RATE_LIMIT_QPS": "1"
      }
    }
  }
}
```

### Method B: Use Absolute Paths
If you prefer absolute paths, update the `cwd` and `args`:

```json
{
  "mcpServers": {
    "espn-mcp-server-v2": {
      "command": "node",
      "args": ["/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2/dist/server.js"],
      "cwd": "/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2",
      "env": {
        "NODE_ENV": "production",
        "PORT": "3000",
        "THE_ODDS_API_KEY": "b86067f97aea92339c404f4cdd09139b",
        "OPENWEATHERMAP_API_KEY": "1dc14a5f84d09c1bcb0792154523eab4",
        "ESPN_MCP_CACHE_TTL": "30",
        "ESPN_MCP_CACHE_MAX": "500",
        "ESPN_MCP_RATE_LIMIT_QPS": "1"
      }
    }
  }
}
```

## Step 4: Restart Claude Desktop

1. Quit Claude Desktop completely
2. Reopen Claude Desktop
3. The ESPN MCP Server should now be available

## Step 5: Verify Installation

Once Claude Desktop is running, you should see:
- ESPN MCP Server v2.0 in the available tools
- 44 tools available for use
- Access to sports data, odds, weather, and more

## Available Tools

The ESPN MCP Server v2.0 provides 44 tools across these categories:

### 🏈 Core Sports Data (18 tools)
- `get_scoreboard` - Live scores and game status
- `get_odds` - ESPN betting odds
- `get_team` - Team information and stats
- `get_schedule` - Game schedules
- `get_standings` - League standings
- `get_player_stats` - Player statistics
- `get_game_details` - Detailed game information
- `get_news` - Sports news and articles
- `get_injuries` - Injury reports
- `get_transactions` - Player transactions
- `get_rankings` - Team and player rankings
- `get_draft_info` - Draft information
- `get_season_info` - Season details
- `get_awards` - Awards and honors
- `get_live_updates` - Live game updates
- `get_historical_data` - Historical sports data
- `get_venue_info` - Venue information
- `get_broadcast_info` - Broadcast details

### 🎲 The Odds API Integration (4 tools)
- `get_the_odds_sports` - Available sports list
- `get_the_odds` - Live betting odds from 250+ bookmakers
- `get_the_odds_history` - Historical odds data
- `get_the_odds_event` - Specific event odds

### 🏆 Fantasy Sports (4 tools)
- `get_fantasy_league` - Fantasy league information
- `get_fantasy_roster` - Team rosters
- `get_fantasy_matchups` - Matchup details
- `get_fantasy_player_stats` - Fantasy player statistics

### 🔍 Search & Discovery (4 tools)
- `search_content` - Search sports content
- `get_trending_topics` - Trending sports topics
- `get_related_content` - Related content suggestions
- `get_content_recommendations` - Content recommendations

### 📊 Advanced Analytics (4 tools)
- `get_player_bio` - Player biographies
- `get_player_comparison` - Player comparisons
- `get_team_analytics` - Team analytics
- `get_performance_predictions` - Performance predictions

### 📺 Media & Content (5 tools)
- `get_venue_details` - Detailed venue information
- `get_broadcast_schedule` - Broadcast schedules
- `get_media_content` - Media content
- `get_social_media_feed` - Social media feeds
- `get_content_analytics` - Content analytics

### 🌤️ Weather Integration (5 tools)
- `get_current_weather` - Current weather conditions
- `get_weather_forecast` - Weather forecasts
- `get_weather_alerts` - Weather alerts
- `get_historical_weather` - Historical weather data
- `get_weather_for_sports_events` - Sports event weather

## Troubleshooting

### Common Issues

1. **Server not starting**: Check that Node.js is installed and the path is correct
2. **Tools not appearing**: Ensure the configuration JSON is valid
3. **API errors**: Verify that the API keys are correctly set in the environment variables

### Debug Steps

1. Check Claude Desktop logs for any error messages
2. Verify the server path and permissions
3. Test the server manually by running `node dist/server.js` in the project directory
4. Check that all dependencies are installed with `npm install`

### Support

If you encounter issues:
1. Check the server logs in Claude Desktop
2. Verify the configuration file syntax
3. Ensure all environment variables are set correctly
4. Test the server independently before adding to Claude Desktop

## Example Usage

Once configured, you can use the tools in Claude Desktop like:

- "Get me the current NFL scores"
- "What's the weather like for the game in Miami?"
- "Show me the latest betting odds for the Lakers game"
- "Find me fantasy football recommendations for this week"
- "Get me the latest sports news"

The ESPN MCP Server v2.0 will handle all these requests and provide comprehensive sports data!
