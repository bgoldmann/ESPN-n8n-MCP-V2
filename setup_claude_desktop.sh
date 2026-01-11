#!/bin/bash

# ESPN MCP Server v2.0 - Claude Desktop Setup Script

echo "🏈 ESPN MCP Server v2.0 - Claude Desktop Setup"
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

# Create the ESPN MCP Server configuration
echo "⚙️  Creating ESPN MCP Server configuration..."

cat > "$CLAUDE_CONFIG_FILE" << EOF
{
  "mcpServers": {
    "espn-mcp-server-v2": {
      "command": "node",
      "args": ["dist/server.js"],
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

# Check if the server is built
if [ ! -f "dist/server.js" ]; then
    echo "🔨 Building the server..."
    npm run build
    if [ $? -eq 0 ]; then
        echo "✅ Server built successfully"
    else
        echo "❌ Failed to build server"
        exit 1
    fi
else
    echo "✅ Server already built"
fi

# Test the server
echo "🧪 Testing the server..."
if [ -f "dist/server.js" ]; then
    echo "✅ Server file exists"
else
    echo "❌ Server file not found. Please run 'npm run build' first."
    exit 1
fi

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "Next steps:"
echo "1. Quit Claude Desktop completely"
echo "2. Reopen Claude Desktop"
echo "3. The ESPN MCP Server v2.0 should now be available"
echo ""
echo "Configuration file: $CLAUDE_CONFIG_FILE"
echo "Server directory: $CURRENT_DIR"
echo ""
echo "Available tools: 44 total"
echo "- 🏈 Core Sports Data: 18 tools"
echo "- 🎲 The Odds API: 4 tools"
echo "- 🏆 Fantasy Sports: 4 tools"
echo "- 🔍 Search & Discovery: 4 tools"
echo "- 📊 Advanced Analytics: 4 tools"
echo "- 📺 Media & Content: 5 tools"
echo "- 🌤️ Weather Integration: 5 tools"
echo ""
echo "Happy sports data exploring! 🏈⚽🏀"
