#!/bin/bash

# ESPN MCP Server v2.0 - Basic MCP Setup Script

echo "🏈 ESPN MCP Server v2.0 - Basic MCP Setup"
echo "========================================="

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

# Copy basic MCP server to dist directory
echo "📦 Setting up basic MCP server..."
cp src/basic-mcp-server.js dist/basic-mcp-server.js
if [ $? -eq 0 ]; then
    echo "✅ Basic MCP server copied to dist directory"
else
    echo "❌ Failed to copy basic MCP server"
    exit 1
fi

# Test the basic MCP server
echo "🧪 Testing basic MCP server..."
echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}' | node dist/basic-mcp-server.js > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Basic MCP server test passed"
else
    echo "❌ Basic MCP server test failed"
    exit 1
fi

# Create the ESPN MCP Server configuration
echo "⚙️  Creating ESPN MCP Server configuration..."

cat > "$CLAUDE_CONFIG_FILE" << EOF
{
  "mcpServers": {
    "espn-mcp-server-v2": {
      "command": "node",
      "args": ["dist/basic-mcp-server.js"],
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

# Test tools list
echo "🧪 Testing tools list..."
TOOLS_COUNT=$(echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}' | node dist/basic-mcp-server.js 2>/dev/null | jq '.result.tools | length' 2>/dev/null || echo "0")
if [ "$TOOLS_COUNT" -gt 0 ]; then
    echo "✅ $TOOLS_COUNT tools are available"
else
    echo "⚠️  No tools found"
fi

# Test tool execution
echo "🧪 Testing tool execution..."
TOOL_RESULT=$(echo '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_current_weather", "arguments": {"location": "New York"}}}' | node dist/basic-mcp-server.js 2>/dev/null | jq '.result.content[0].text' 2>/dev/null || echo "null")
if [ "$TOOL_RESULT" != "null" ]; then
    echo "✅ Tool execution test passed"
else
    echo "⚠️  Tool execution test failed"
fi

echo ""
echo "🎉 Basic MCP Setup Complete!"
echo "============================"
echo ""
echo "Configuration details:"
echo "- Server: dist/basic-mcp-server.js"
echo "- Working Directory: $CURRENT_DIR"
echo "- Tools Available: 3 (basic set for testing)"
echo "- API Keys: Configured"
echo ""
echo "Next steps:"
echo "1. Quit Claude Desktop completely"
echo "2. Reopen Claude Desktop"
echo "3. The ESPN MCP Server v2.0 should now be available"
echo ""
echo "Available tools:"
echo "- get_current_weather: Get current weather conditions"
echo "- get_scoreboard: Get live and upcoming games"
echo "- get_odds: Get comprehensive betting odds"
echo ""
echo "If you still get 'Server disconnected' errors:"
echo "1. Check Claude Desktop logs for specific error messages"
echo "2. Verify the server path and permissions"
echo "3. Test the server manually: echo '{\"jsonrpc\": \"2.0\", \"id\": 1, \"method\": \"initialize\", \"params\": {}}' | node dist/basic-mcp-server.js"
echo ""
echo "Configuration file: $CLAUDE_CONFIG_FILE"
echo "Server directory: $CURRENT_DIR"
echo ""
echo "Happy sports data exploring! 🏈⚽🏀"
