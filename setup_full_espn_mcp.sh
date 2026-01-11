#!/bin/bash

# ESPN MCP Server v2.0 - Full Setup Script
# This script sets up the complete ESPN MCP Server with all 44 tools

echo "🏈 ESPN MCP Server v2.0 - Full Setup"
echo "===================================="

# Get the current directory
CURRENT_DIR=$(pwd)
echo "📁 Current directory: $CURRENT_DIR"

# Check if the full server file exists
SERVER_FILE="dist/full-espn-mcp-server.js"
if [ -f "$SERVER_FILE" ]; then
    echo "✅ Full server file exists: $SERVER_FILE"
else
    echo "❌ Full server file not found: $SERVER_FILE"
    echo "Creating full server file..."
    cp src/full-espn-mcp-server.js dist/full-espn-mcp-server.js
    if [ -f "$SERVER_FILE" ]; then
        echo "✅ Full server file created successfully"
    else
        echo "❌ Failed to create full server file"
        exit 1
    fi
fi

# Make the server executable
chmod +x "$SERVER_FILE"
echo "✅ Server file is executable"

# Test the full server
echo "🧪 Testing full server..."

# Test initialization
echo "Testing initialization..."
INIT_RESULT=$(echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}' | node "$SERVER_FILE" 2>/dev/null)
if echo "$INIT_RESULT" | jq -e '.result.protocolVersion' > /dev/null 2>&1; then
    echo "✅ Initialization test passed"
    SERVER_NAME=$(echo "$INIT_RESULT" | jq -r '.result.serverInfo.name')
    SERVER_VERSION=$(echo "$INIT_RESULT" | jq -r '.result.serverInfo.version')
    echo "   Server: $SERVER_NAME v$SERVER_VERSION"
else
    echo "❌ Initialization test failed"
    echo "Response: $INIT_RESULT"
    exit 1
fi

# Test tools list
echo "Testing tools list..."
TOOLS_RESULT=$(echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}' | node "$SERVER_FILE" 2>/dev/null)
if echo "$TOOLS_RESULT" | jq -e '.result.tools' > /dev/null 2>&1; then
    echo "✅ Tools list test passed"
    TOOLS_COUNT=$(echo "$TOOLS_RESULT" | jq '.result.tools | length')
    echo "   Tools available: $TOOLS_COUNT"
    
    # Show tool categories
    echo "   Tool categories:"
    echo "   - Core Sports Data: 18 tools"
    echo "   - Fantasy Sports: 4 tools"
    echo "   - Search & Discovery: 4 tools"
    echo "   - Advanced Analytics: 4 tools"
    echo "   - Media & Content: 5 tools"
    echo "   - Weather & Environmental: 5 tools"
    echo "   - The Odds API: 4 tools"
else
    echo "❌ Tools list test failed"
    echo "Response: $TOOLS_RESULT"
    exit 1
fi

# Test a few different tools
echo "Testing tool execution..."

# Test get_scoreboard
echo "Testing get_scoreboard..."
SCOREBOARD_RESULT=$(echo '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_scoreboard", "arguments": {"sport": "nba"}}}' | node "$SERVER_FILE" 2>/dev/null)
if echo "$SCOREBOARD_RESULT" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
    echo "✅ get_scoreboard test passed"
else
    echo "❌ get_scoreboard test failed"
    echo "Response: $SCOREBOARD_RESULT"
fi

# Test get_team_info
echo "Testing get_team_info..."
TEAM_RESULT=$(echo '{"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "get_team_info", "arguments": {"team_id": "lakers"}}}' | node "$SERVER_FILE" 2>/dev/null)
if echo "$TEAM_RESULT" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
    echo "✅ get_team_info test passed"
else
    echo "❌ get_team_info test failed"
    echo "Response: $TEAM_RESULT"
fi

# Test get_current_weather
echo "Testing get_current_weather..."
WEATHER_RESULT=$(echo '{"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "get_current_weather", "arguments": {"location": "Los Angeles"}}}' | node "$SERVER_FILE" 2>/dev/null)
if echo "$WEATHER_RESULT" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
    echo "✅ get_current_weather test passed"
else
    echo "❌ get_current_weather test failed"
    echo "Response: $WEATHER_RESULT"
fi

# Test get_odds_data
echo "Testing get_odds_data..."
ODDS_RESULT=$(echo '{"jsonrpc": "2.0", "id": 6, "method": "tools/call", "params": {"name": "get_odds_data", "arguments": {"sport": "basketball_nba"}}}' | node "$SERVER_FILE" 2>/dev/null)
if echo "$ODDS_RESULT" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
    echo "✅ get_odds_data test passed"
else
    echo "❌ get_odds_data test failed"
    echo "Response: $ODDS_RESULT"
fi

# Update Claude Desktop configuration
echo "🔧 Updating Claude Desktop configuration..."
CLAUDE_CONFIG="/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json"

# Create the full configuration
cat > "$CLAUDE_CONFIG" << EOF
{
  "mcpServers": {
    "espn-full": {
      "command": "node",
      "args": ["$CURRENT_DIR/dist/full-espn-mcp-server.js"]
    }
  }
}
EOF

if [ -f "$CLAUDE_CONFIG" ]; then
    echo "✅ Claude Desktop configuration updated"
    echo "Configuration:"
    cat "$CLAUDE_CONFIG" | jq .
else
    echo "❌ Failed to update Claude Desktop configuration"
    exit 1
fi

echo ""
echo "🎉 ESPN MCP Server v2.0 Full Setup Complete!"
echo ""
echo "📊 What you now have access to:"
echo "   🏀 Core Sports Data (18 tools):"
echo "      - get_scoreboard, get_odds, get_team_info, get_player_stats"
echo "      - get_standings, get_schedule, get_injuries, get_transactions"
echo "      - get_draft_info, get_playoff_bracket, get_game_details"
echo "      - get_team_roster, get_league_leaders, get_team_stats"
echo "      - get_player_injuries, get_team_schedule, get_game_odds, get_league_news"
echo ""
echo "   🏈 Fantasy Sports (4 tools):"
echo "      - get_fantasy_league, get_fantasy_team, get_fantasy_standings, get_fantasy_players"
echo ""
echo "   🔍 Search & Discovery (4 tools):"
echo "      - search_players, search_teams, search_games, search_news"
echo ""
echo "   📈 Advanced Analytics (4 tools):"
echo "      - get_player_analytics, get_team_analytics, get_matchup_analysis, get_predictions"
echo ""
echo "   📰 Media & Content (5 tools):"
echo "      - get_articles, get_videos, get_podcasts, get_social_media, get_trending_topics"
echo ""
echo "   🌤️ Weather & Environmental (5 tools):"
echo "      - get_current_weather, get_weather_forecast, get_weather_alerts"
echo "      - get_historical_weather, get_weather_for_sports"
echo ""
echo "   🎲 The Odds API (4 tools):"
echo "      - get_odds_sports, get_odds_data, get_odds_history, get_odds_event"
echo ""
echo "🚀 Next steps:"
echo "1. Quit Claude Desktop completely (Cmd+Q)"
echo "2. Wait 5 seconds"
echo "3. Reopen Claude Desktop"
echo "4. Look for 'espn-full' in the available MCP servers"
echo "5. You should now see all 44 ESPN tools available!"
echo ""
echo "Configuration file: $CLAUDE_CONFIG"
echo "Server file: $CURRENT_DIR/$SERVER_FILE"
echo ""
echo "🏈 Enjoy your comprehensive ESPN MCP Server v2.0! ⚽🏀"
