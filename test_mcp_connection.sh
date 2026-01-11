#!/bin/bash

# ESPN MCP Server v2.0 - Connection Test Script

echo "🏈 ESPN MCP Server v2.0 - Connection Test"
echo "========================================="

# Get the current directory
CURRENT_DIR=$(pwd)
echo "📁 Current directory: $CURRENT_DIR"

# Check if the server file exists
SERVER_FILE="dist/minimal-mcp-server.js"
if [ -f "$SERVER_FILE" ]; then
    echo "✅ Server file exists: $SERVER_FILE"
else
    echo "❌ Server file not found: $SERVER_FILE"
    exit 1
fi

# Check if the server is executable
if [ -x "$SERVER_FILE" ]; then
    echo "✅ Server file is executable"
else
    echo "⚠️  Server file is not executable, making it executable..."
    chmod +x "$SERVER_FILE"
fi

# Test the server directly
echo "🧪 Testing server directly..."

# Test initialization
echo "Testing initialization..."
INIT_RESULT=$(echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}' | node "$SERVER_FILE" 2>/dev/null)
if echo "$INIT_RESULT" | jq -e '.result.protocolVersion' > /dev/null 2>&1; then
    echo "✅ Initialization test passed"
    echo "Response: $INIT_RESULT"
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
    echo "Tools available: $TOOLS_COUNT"
else
    echo "❌ Tools list test failed"
    echo "Response: $TOOLS_RESULT"
    exit 1
fi

# Test tool execution
echo "Testing tool execution..."
TOOL_RESULT=$(echo '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_weather", "arguments": {"location": "New York"}}}' | node "$SERVER_FILE" 2>/dev/null)
if echo "$TOOL_RESULT" | jq -e '.result.content[0].text' > /dev/null 2>&1; then
    echo "✅ Tool execution test passed"
    echo "Tool result: $(echo "$TOOL_RESULT" | jq -r '.result.content[0].text')"
else
    echo "❌ Tool execution test failed"
    echo "Response: $TOOL_RESULT"
    exit 1
fi

# Check Claude Desktop configuration
echo "🔍 Checking Claude Desktop configuration..."
CLAUDE_CONFIG="/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json"

if [ -f "$CLAUDE_CONFIG" ]; then
    echo "✅ Claude Desktop config exists"
    echo "Configuration:"
    cat "$CLAUDE_CONFIG" | jq .
else
    echo "❌ Claude Desktop config not found at: $CLAUDE_CONFIG"
    exit 1
fi

# Check if the server path in config is correct
CONFIG_SERVER_PATH=$(cat "$CLAUDE_CONFIG" | jq -r '.mcpServers["espn-minimal"].args[0]')
if [ "$CONFIG_SERVER_PATH" = "/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2/dist/minimal-mcp-server.js" ]; then
    echo "✅ Server path in config is correct"
else
    echo "❌ Server path in config is incorrect: $CONFIG_SERVER_PATH"
    exit 1
fi

echo ""
echo "🎉 All tests passed! The MCP server should work with Claude Desktop."
echo ""
echo "Next steps:"
echo "1. Quit Claude Desktop completely"
echo "2. Reopen Claude Desktop"
echo "3. Look for the ESPN MCP Server in the available tools"
echo ""
echo "If it still doesn't work, try:"
echo "1. Check Claude Desktop logs for error messages"
echo "2. Make sure you have the latest version of Claude Desktop"
echo "3. Try restarting your computer"
echo ""
echo "Configuration file: $CLAUDE_CONFIG"
echo "Server file: $CURRENT_DIR/$SERVER_FILE"
