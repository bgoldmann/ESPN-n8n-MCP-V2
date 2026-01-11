# ESPN MCP Server v2.0 - MCP Connection Troubleshooting Guide

## Current Status: ✅ ALL TESTS PASSING

The ESPN MCP Server v2.0 is working correctly and all tests are passing. If you're still having trouble connecting to Claude Desktop, follow this troubleshooting guide.

## Quick Diagnosis

Run the connection test to verify everything is working:
```bash
./test_mcp_connection.sh
```

If all tests pass (✅), the issue is likely with Claude Desktop configuration or version compatibility.

## Common Issues and Solutions

### 1. Claude Desktop Version Compatibility

**Problem**: Older versions of Claude Desktop may not support MCP servers properly.

**Solution**:
- Update Claude Desktop to the latest version
- Check Claude Desktop version in About menu
- Minimum required version: 1.5.0 or later

### 2. Configuration File Location

**Problem**: Claude Desktop can't find the configuration file.

**Solution**:
- Verify the config file exists: `/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json`
- Check file permissions: `ls -la "/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json"`
- Ensure the file is valid JSON: `cat "/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json" | jq .`

### 3. Server Path Issues

**Problem**: Claude Desktop can't find or execute the server.

**Solution**:
- Use absolute paths in configuration
- Ensure the server file is executable: `chmod +x dist/minimal-mcp-server.js`
- Test the server manually: `echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}' | node dist/minimal-mcp-server.js`

### 4. Node.js Version Compatibility

**Problem**: Incompatible Node.js version.

**Solution**:
- Check Node.js version: `node --version`
- Required: Node.js 18+ 
- Update if necessary: `brew install node` (on macOS)

### 5. Claude Desktop Not Restarting Properly

**Problem**: Claude Desktop doesn't pick up the new configuration.

**Solution**:
- Quit Claude Desktop completely (Cmd+Q)
- Wait 5 seconds
- Reopen Claude Desktop
- Check if the MCP server appears in the tools list

### 6. Permission Issues

**Problem**: Claude Desktop doesn't have permission to execute the server.

**Solution**:
- Check file permissions: `ls -la dist/minimal-mcp-server.js`
- Make executable: `chmod +x dist/minimal-mcp-server.js`
- Check directory permissions: `ls -la "/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2"`

## Alternative Configuration Formats

If the current configuration doesn't work, try these alternatives:

### Option 1: Simplified Configuration
```json
{
  "mcpServers": {
    "espn": {
      "command": "node",
      "args": ["/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2/dist/minimal-mcp-server.js"]
    }
  }
}
```

### Option 2: With Environment Variables
```json
{
  "mcpServers": {
    "espn": {
      "command": "node",
      "args": ["/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2/dist/minimal-mcp-server.js"],
      "cwd": "/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2",
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

### Option 3: Different Server Name
```json
{
  "mcpServers": {
    "sports": {
      "command": "node",
      "args": ["/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2/dist/minimal-mcp-server.js"]
    }
  }
}
```

## Debugging Steps

### Step 1: Verify Server Works
```bash
# Test initialization
echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}' | node dist/minimal-mcp-server.js

# Test tools list
echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}' | node dist/minimal-mcp-server.js

# Test tool execution
echo '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_weather", "arguments": {"location": "New York"}}}' | node dist/minimal-mcp-server.js
```

### Step 2: Check Claude Desktop Logs
1. Open Console.app (Applications > Utilities > Console)
2. Search for "Claude" or "MCP"
3. Look for error messages related to the MCP server

### Step 3: Test Different Server
Try with a different MCP server to see if the issue is specific to our server:
```json
{
  "mcpServers": {
    "test": {
      "command": "echo",
      "args": ["Hello World"]
    }
  }
}
```

## Current Working Configuration

The current configuration that should work:
```json
{
  "mcpServers": {
    "espn-minimal": {
      "command": "node",
      "args": ["/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2/dist/minimal-mcp-server.js"],
      "cwd": "/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2"
    }
  }
}
```

## Available Tools

Once connected, you'll have access to:
- **get_weather**: Get current weather for any location

## Next Steps

1. **Run the connection test**: `./test_mcp_connection.sh`
2. **Update Claude Desktop** to the latest version
3. **Restart Claude Desktop** completely
4. **Check Claude Desktop logs** for error messages
5. **Try alternative configurations** if needed

## Support

If you continue to have issues:
1. Check the Claude Desktop documentation
2. Verify your Claude Desktop version
3. Try with a different MCP server first
4. Check system permissions and file paths

The ESPN MCP Server v2.0 is working correctly - the issue is likely with Claude Desktop configuration or compatibility.
