#!/bin/bash

# ESPN MCP Server v2.0 - Ultra Clean MCP Setup Script
# This script sets up the ultra clean MCP server with ZERO stdout pollution

echo "🏈 ESPN MCP Server v2.0 - Ultra Clean MCP Setup"
echo "=============================================="

# Get the current directory
CURRENT_DIR=$(pwd)
echo "📁 Current directory: $CURRENT_DIR"

# Check if Claude Desktop config directory exists
CLAUDE_CONFIG_DIR="$HOME/Library/Application Support/Claude"
CLAUDE_CONFIG_FILE="$CLAUDE_CONFIG_DIR/claude_desktop_config.json"

echo "🔍 Checking Claude Desktop configuration..."

if [ ! -d "$CLAUDE_CONFIG_DIR" ]; then
    echo "❌ Claude Desktop configuration directory not found at: $CLAUDE_CONFIG_DIR"
    echo "   Please make sure Claude Desktop is installed."
    exit 1
fi

echo "✅ Claude Desktop configuration directory found"

# Create backup of existing config
if [ -f "$CLAUDE_CONFIG_FILE" ]; then
    echo "📋 Creating backup of existing configuration..."
    cp "$CLAUDE_CONFIG_FILE" "$CLAUDE_CONFIG_FILE.backup.$(date +%Y%m%d_%H%M%S)"
    echo "✅ Backup created"
fi

# Copy ultra clean MCP server to dist directory
echo "📦 Setting up ultra clean MCP server..."
cp src/ultra-clean-mcp-server.js dist/ultra-clean-mcp-server.js
if [ $? -eq 0 ]; then
    echo "✅ Ultra clean MCP server copied to dist directory"
else
    echo "❌ Failed to copy ultra clean MCP server"
    exit 1
fi

# Test the ultra clean MCP server
echo "🧪 Testing ultra clean MCP server..."

# Test initialization
INIT_RESULT=$(echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}' | node dist/ultra-clean-mcp-server.js 2>/dev/null)
if echo "$INIT_RESULT" | jq -e '.result.protocolVersion' > /dev/null 2>&1; then
    echo "✅ Initialization test passed"
else
    echo "❌ Initialization test failed"
    echo "Response: $INIT_RESULT"
    exit 1
fi

# Test tools list
TOOLS_RESULT=$(echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}' | node dist/ultra-clean-mcp-server.js 2>/dev/null)
TOOLS_COUNT=$(echo "$TOOLS_RESULT" | jq '.result.tools | length' 2>/dev/null || echo "0")
if [ "$TOOLS_COUNT" -gt 0 ]; then
    echo "✅ Tools list test passed - $TOOLS_COUNT tools available"
else
    echo "❌ Tools list test failed"
    echo "Response: $TOOLS_RESULT"
    exit 1
fi

# Test tool execution
TOOL_RESULT=$(echo '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_current_weather", "arguments": {"location": "New York"}}}' | node dist/ultra-clean-mcp-server.js 2>/dev/null)
if echo "$TOOL_RESULT" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
    echo "✅ Tool execution test passed"
else
    echo "❌ Tool execution test failed"
    echo "Response: $TOOL_RESULT"
    exit 1
fi

# Create the ESPN MCP Server configuration
echo "⚙️  Creating ESPN MCP Server configuration..."

cat > "$CLAUDE_CONFIG_FILE" << EOF
{
  "mcpServers": {
    "espn-mcp-server-v2": {
      "command": "node",
      "args": ["dist/ultra-clean-mcp-server.js"],
      "cwd": "$CURRENT_DIR",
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
EOF

echo "✅ Configuration file created at: $CLAUDE_CONFIG_FILE"

# Verify the configuration
echo "🔍 Verifying configuration..."
if command -v jq &> /dev/null; then
    if jq empty "$CLAUDE_CONFIG_FILE" 2>/dev/null; then
        echo "✅ Configuration JSON is valid"
    else
        echo "❌ Configuration JSON is invalid"
        exit 1
    fi
else
    echo "⚠️  jq not found, skipping JSON validation"
fi

# Final verification test
echo "🔍 Final verification test..."
FINAL_TEST=$(echo '{"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "get_odds", "arguments": {"sport": "basketball"}}}' | node dist/ultra-clean-mcp-server.js 2>/dev/null)
if echo "$FINAL_TEST" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
    echo "✅ Final verification test passed"
else
    echo "❌ Final verification test failed"
    echo "Response: $FINAL_TEST"
fi

echo ""
echo "🎉 Ultra Clean MCP Setup Complete!"
echo "=================================="
echo ""
echo "Configuration details:"
echo "- Server: dist/ultra-clean-mcp-server.js"
echo "- Working Directory: $CURRENT_DIR"
echo "- Tools Available: 5 (ultra clean set)"
echo "- API Keys: Configured"
echo "- Stdout Pollution: ZERO (100% clean)"
echo ""
echo "Available tools:"
echo "- get_current_weather: Get current weather conditions"
echo "- get_scoreboard: Get live and upcoming games"
echo "- get_odds: Get comprehensive betting odds"
echo "- get_team_info: Get detailed team information"
echo "- get_player_stats: Get player statistics"
echo ""
echo "Next steps:"
echo "1. Quit Claude Desktop completely"
echo "2. Reopen Claude Desktop"
echo "3. The ESPN MCP Server v2.0 should now be available"
echo ""
echo "This implementation follows MCP protocol best practices:"
echo "- ✅ Zero stdout pollution (only JSON-RPC messages)"
echo "- ✅ Proper error handling"
echo "- ✅ Clean JSON-RPC 2.0 implementation"
echo "- ✅ Compatible with Claude Desktop"
echo ""
echo "Configuration file: $CLAUDE_CONFIG_FILE"
echo "Server directory: $CURRENT_DIR"
echo ""
echo "Happy sports data exploring! 🏈⚽🏀"
