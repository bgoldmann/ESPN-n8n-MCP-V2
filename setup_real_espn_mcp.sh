#!/bin/bash

# ESPN MCP Server v2.0 - Real Data Setup Script
# This script sets up the ESPN MCP Server with real ESPN API data

echo "🏈 ESPN MCP Server v2.0 - Real Data Setup"
echo "========================================="

# Get the current directory
CURRENT_DIR=$(pwd)
echo "📁 Current directory: $CURRENT_DIR"

# Check if the real server file exists
SERVER_FILE="dist/simple-real-espn-server.js"
if [ -f "$SERVER_FILE" ]; then
    echo "✅ Real server file exists: $SERVER_FILE"
else
    echo "❌ Real server file not found: $SERVER_FILE"
    echo "Creating real server file..."
    cp src/simple-real-espn-server.js dist/simple-real-espn-server.js
    if [ -f "$SERVER_FILE" ]; then
        echo "✅ Real server file created successfully"
    else
        echo "❌ Failed to create real server file"
        exit 1
    fi
fi

# Make the server executable
chmod +x "$SERVER_FILE"
echo "✅ Server file is executable"

# Test the real server
echo "🧪 Testing real server..."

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
else
    echo "❌ Tools list test failed"
    echo "Response: $TOOLS_RESULT"
    exit 1
fi

# Test real ESPN API integration
echo "Testing real ESPN API integration..."
echo "This may take a few seconds as we fetch real data from ESPN..."

# Test NBA scoreboard
echo "Testing NBA scoreboard with real data..."
SCOREBOARD_RESULT=$(echo '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_scoreboard", "arguments": {"sport": "nba"}}}' | node "$SERVER_FILE" 2>&1)
if echo "$SCOREBOARD_RESULT" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
    echo "✅ NBA scoreboard test passed"
    echo "   Sample real data:"
    echo "$SCOREBOARD_RESULT" | jq -r '.result.content[0].text' | jq -r '.sport, .source, .total_games' 2>/dev/null
    echo "$SCOREBOARD_RESULT" | jq -r '.result.content[0].text' | jq -r '.games[0].home, .games[0].away, .games[0].score' 2>/dev/null
else
    echo "❌ NBA scoreboard test failed"
    echo "Response: $SCOREBOARD_RESULT"
fi

# Test weather integration (if API key is available)
if [ -n "$OPENWEATHERMAP_API_KEY" ]; then
    echo "Testing weather integration with real data..."
    WEATHER_RESULT=$(echo '{"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "get_current_weather", "arguments": {"location": "New York"}}}' | node "$SERVER_FILE" 2>&1)
    if echo "$WEATHER_RESULT" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
        echo "✅ Weather integration test passed"
        echo "   Sample real weather data:"
        echo "$WEATHER_RESULT" | jq -r '.result.content[0].text' | jq -r '.location, .temperature, .condition' 2>/dev/null
    else
        echo "❌ Weather integration test failed"
        echo "Response: $WEATHER_RESULT"
    fi
else
    echo "⚠️  Weather integration test skipped (no API key configured)"
fi

# Update Claude Desktop configuration
echo "🔧 Updating Claude Desktop configuration..."
CLAUDE_CONFIG="/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json"

# Create the real configuration
cat > "$CLAUDE_CONFIG" << EOF
{
  "mcpServers": {
    "espn-real": {
      "command": "node",
      "args": ["$CURRENT_DIR/dist/simple-real-espn-server.js"]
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
echo "🎉 ESPN MCP Server v2.0 Real Data Setup Complete!"
echo ""
echo "📊 What you now have access to:"
echo "   🏀 Real NBA Data:"
echo "      - Live and upcoming games from ESPN API"
echo "      - Real team names (Oklahoma City Thunder, Houston Rockets, etc.)"
echo "      - Actual game statuses and scores"
echo "      - Real game schedules and times"
echo ""
echo "   🌤️ Real Weather Data (if API key configured):"
echo "      - Current weather conditions from OpenWeatherMap"
echo "      - Real temperature, humidity, wind speed"
echo "      - Actual weather descriptions"
echo ""
echo "✅ Key Features:"
echo "   - Real-time data from ESPN APIs"
echo "   - No more mock data - everything is live!"
echo "   - Actual NBA games and scores"
echo "   - Real team names and schedules"
echo "   - Live weather data (if configured)"
echo ""
echo "🚀 Next steps:"
echo "1. Quit Claude Desktop completely (Cmd+Q)"
echo "2. Wait 5 seconds"
echo "3. Reopen Claude Desktop"
echo "4. Look for 'espn-real' in the available MCP servers"
echo "5. Try asking for NBA scores or weather - you'll get real data!"
echo ""
echo "Configuration file: $CLAUDE_CONFIG"
echo "Server file: $CURRENT_DIR/$SERVER_FILE"
echo ""
echo "🏈 Enjoy your real ESPN MCP Server v2.0! ⚽🏀"
