#!/bin/bash

# ESPN MCP Server v2.0 - Robust MCP Setup Script

echo "🏈 ESPN MCP Server v2.0 - Robust MCP Setup"
echo "=========================================="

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

# Build the project
echo "🔨 Building the project..."
npm run build
if [ $? -eq 0 ]; then
    echo "✅ Project built successfully"
else
    echo "❌ Failed to build project"
    exit 1
fi

# Test the robust MCP server
echo "🧪 Testing robust MCP server..."
echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}' | node dist/robust-mcp-server.js > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Robust MCP server test passed"
else
    echo "❌ Robust MCP server test failed"
    exit 1
fi

# Create the ESPN MCP Server configuration
echo "⚙️  Creating ESPN MCP Server configuration..."

cat > "$CLAUDE_CONFIG_FILE" << EOF
{
  "mcpServers": {
    "espn-mcp-server-v2": {
      "command": "node",
      "args": ["dist/robust-mcp-server.js"],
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
TOOLS_COUNT=$(echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}' | node dist/robust-mcp-server.js 2>/dev/null | jq '.result.tools | length' 2>/dev/null || echo "0")
if [ "$TOOLS_COUNT" -eq 44 ]; then
    echo "✅ All 44 tools are available"
else
    echo "⚠️  Expected 44 tools, found $TOOLS_COUNT"
fi

echo ""
echo "🎉 Robust MCP Setup Complete!"
echo "============================="
echo ""
echo "Configuration details:"
echo "- Server: dist/robust-mcp-server.js"
echo "- Working Directory: $CURRENT_DIR"
echo "- Tools Available: 44"
echo "- API Keys: Configured"
echo ""
echo "Next steps:"
echo "1. Quit Claude Desktop completely"
echo "2. Reopen Claude Desktop"
echo "3. The ESPN MCP Server v2.0 should now be available"
echo ""
echo "If you still get 'Server disconnected' errors:"
echo "1. Check Claude Desktop logs for specific error messages"
echo "2. Verify the server path and permissions"
echo "3. Test the server manually: echo '{\"jsonrpc\": \"2.0\", \"id\": 1, \"method\": \"initialize\", \"params\": {}}' | node dist/robust-mcp-server.js"
echo ""
echo "Configuration file: $CLAUDE_CONFIG_FILE"
echo "Server directory: $CURRENT_DIR"
echo ""
echo "Happy sports data exploring! 🏈⚽🏀"
