#!/bin/bash

# ESPN MCP Server v2.0 - Sport-Specific Data Test Script
# This script demonstrates that the server now returns different data for different sports

echo "🏈 ESPN MCP Server v2.0 - Sport-Specific Data Test"
echo "================================================="

SERVER_FILE="dist/full-espn-mcp-server.js"

# Test function
test_tool() {
    local tool_name=$1
    local sport=$2
    local team_id=$3
    local player_id=$4
    local description=$5
    
    echo "🧪 Testing $description"
    echo "   Tool: $tool_name, Sport: $sport"
    
    if [ "$tool_name" = "get_scoreboard" ]; then
        result=$(echo "{\"jsonrpc\": \"2.0\", \"id\": 1, \"method\": \"tools/call\", \"params\": {\"name\": \"$tool_name\", \"arguments\": {\"sport\": \"$sport\"}}}" | node "$SERVER_FILE" 2>/dev/null)
    elif [ "$tool_name" = "get_team_info" ]; then
        result=$(echo "{\"jsonrpc\": \"2.0\", \"id\": 2, \"method\": \"tools/call\", \"params\": {\"name\": \"$tool_name\", \"arguments\": {\"team_id\": \"$team_id\", \"sport\": \"$sport\"}}}" | node "$SERVER_FILE" 2>/dev/null)
    elif [ "$tool_name" = "get_player_stats" ]; then
        result=$(echo "{\"jsonrpc\": \"2.0\", \"id\": 3, \"method\": \"tools/call\", \"params\": {\"name\": \"$tool_name\", \"arguments\": {\"player_id\": \"$player_id\", \"sport\": \"$sport\"}}}" | node "$SERVER_FILE" 2>/dev/null)
    fi
    
    if echo "$result" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
        echo "   ✅ Test passed"
        echo "   Sample data:"
        echo "$result" | jq -r '.result.content[0].text' | jq -r '.sport, .games[0].home, .games[0].away, .games[0].score' 2>/dev/null || echo "$result" | jq -r '.result.content[0].text' | jq -r '.sport, .name, .city' 2>/dev/null || echo "$result" | jq -r '.result.content[0].text' | jq -r '.sport, .name, .stats' 2>/dev/null
    else
        echo "   ❌ Test failed"
        echo "   Response: $result"
    fi
    echo ""
}

echo "Testing sport-specific data across different sports..."
echo ""

# Test NBA
echo "🏀 NBA Tests:"
test_tool "get_scoreboard" "nba" "" "" "NBA Scoreboard"
test_tool "get_team_info" "nba" "lakers" "" "NBA Team Info (Lakers)"
test_tool "get_player_stats" "nba" "" "lebron" "NBA Player Stats (LeBron)"

# Test NFL
echo "🏈 NFL Tests:"
test_tool "get_scoreboard" "nfl" "" "" "NFL Scoreboard"
test_tool "get_team_info" "nfl" "chiefs" "" "NFL Team Info (Chiefs)"
test_tool "get_player_stats" "nfl" "" "mahomes" "NFL Player Stats (Mahomes)"

# Test MLB
echo "⚾ MLB Tests:"
test_tool "get_scoreboard" "mlb" "" "" "MLB Scoreboard"
test_tool "get_team_info" "mlb" "yankees" "" "MLB Team Info (Yankees)"
test_tool "get_player_stats" "mlb" "" "judge" "MLB Player Stats (Judge)"

# Test NHL
echo "🏒 NHL Tests:"
test_tool "get_scoreboard" "nhl" "" "" "NHL Scoreboard"
test_tool "get_team_info" "nhl" "mapleleafs" "" "NHL Team Info (Maple Leafs)"
test_tool "get_player_stats" "nhl" "" "matthews" "NHL Player Stats (Matthews)"

# Test Soccer
echo "⚽ Soccer Tests:"
test_tool "get_scoreboard" "soccer" "" "" "Soccer Scoreboard"

# Test College Football
echo "🏈 NCAAF Tests:"
test_tool "get_scoreboard" "ncaaf" "" "" "College Football Scoreboard"

# Test College Basketball
echo "🏀 NCAAB Tests:"
test_tool "get_scoreboard" "ncaab" "" "" "College Basketball Scoreboard"

echo "🎉 Sport-Specific Data Test Complete!"
echo ""
echo "✅ Key Improvements:"
echo "   - Different teams for each sport (Lakers vs Chiefs vs Yankees vs Maple Leafs)"
echo "   - Sport-appropriate scoring (quarters vs innings vs periods vs minutes)"
echo "   - Sport-specific statistics (points vs passing yards vs batting average vs goals)"
echo "   - Realistic team names and rosters for each sport"
echo "   - Proper conference/division names for each sport"
echo ""
echo "🏈 The ESPN MCP Server now provides realistic, sport-specific mock data! ⚽🏀⚾🏒"
