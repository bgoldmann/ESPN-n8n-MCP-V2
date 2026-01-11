# ESPN MCP Server v2.0 - Troubleshooting Guide

## Common Issues and Solutions

### 1. "Server disconnected" Error

**Problem**: Claude Desktop shows "Server disconnected" error when trying to connect to the ESPN MCP Server.

**Solution**: 
1. **Check the MCP server implementation**: The issue was that the original server was an Express HTTP server, but Claude Desktop expects an MCP protocol server that communicates via JSON-RPC over stdio.

2. **Use the simple MCP server**: We've created `src/simple-mcp-server.ts` that properly implements the MCP protocol.

3. **Verify the configuration**: Ensure your `claude_desktop_config.json` points to the correct server:
   ```json
   {
     "mcpServers": {
       "espn-mcp-server-v2": {
         "command": "node",
         "args": ["dist/simple-mcp-server.js"],
         "cwd": "/Users/berniegoldmann/Desktop/Project/mcp/ESPN MCP V2"
       }
     }
   }
   ```

### 2. MCP Protocol Implementation Issues

**Problem**: Complex MCP SDK causing compilation errors or compatibility issues.

**Solution**: 
- Use the simple MCP server implementation that doesn't rely on complex SDKs
- The simple server implements the core MCP protocol directly
- Test the server manually before adding to Claude Desktop

### 3. Tool Execution Errors

**Problem**: Tools are listed but fail when executed.

**Common Causes**:
- Missing environment variables (API keys)
- Network connectivity issues
- Rate limiting
- Invalid input parameters

**Solution**:
1. **Check environment variables**:
   ```bash
   # Verify API keys are set
   echo $THE_ODDS_API_KEY
   echo $OPENWEATHERMAP_API_KEY
   ```

2. **Test tools manually**:
   ```bash
   # Test a specific tool
   echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "get_current_weather", "arguments": {"location": "New York"}}}' | node dist/simple-mcp-server.js
   ```

3. **Check server logs**: Look for error messages in the console output

### 4. Claude Desktop Not Recognizing Server

**Problem**: Claude Desktop doesn't show the ESPN MCP Server in available tools.

**Solution**:
1. **Verify configuration file location**:
   ```bash
   ls -la "/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json"
   ```

2. **Check JSON syntax**:
   ```bash
   cat "/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json" | jq .
   ```

3. **Restart Claude Desktop completely**:
   - Quit Claude Desktop
   - Wait a few seconds
   - Reopen Claude Desktop

### 5. Build and Compilation Issues

**Problem**: TypeScript compilation errors when building the project.

**Solution**:
1. **Clean and rebuild**:
   ```bash
   npm run clean
   npm run build
   ```

2. **Check TypeScript configuration**:
   - Ensure `tsconfig.json` is properly configured
   - Check for module resolution issues

3. **Install dependencies**:
   ```bash
   npm install
   ```

### 6. API Key Issues

**Problem**: Tools fail with authentication errors.

**Solution**:
1. **Verify API keys in .env file**:
   ```bash
   cat .env
   ```

2. **Test API keys directly**:
   ```bash
   # Test OpenWeatherMap
   curl "https://api.openweathermap.org/data/2.5/weather?q=New%20York&appid=YOUR_API_KEY"
   
   # Test The Odds API
   curl "https://api.the-odds-api.com/v4/sports?apiKey=YOUR_API_KEY"
   ```

3. **Check API key permissions and limits**

### 7. Rate Limiting Issues

**Problem**: Tools fail with rate limit errors.

**Solution**:
1. **Check rate limit configuration**:
   ```bash
   echo $ESPN_MCP_RATE_LIMIT_QPS
   ```

2. **Adjust rate limiting**:
   - Increase `ESPN_MCP_RATE_LIMIT_QPS` in environment variables
   - Modify rate limiting logic in the code

3. **Implement exponential backoff** for retries

### 8. Memory and Performance Issues

**Problem**: Server crashes or becomes unresponsive.

**Solution**:
1. **Monitor memory usage**:
   ```bash
   ps aux | grep "simple-mcp-server"
   ```

2. **Adjust cache settings**:
   - Reduce `ESPN_MCP_CACHE_MAX` if memory is limited
   - Adjust `ESPN_MCP_CACHE_TTL` for cache duration

3. **Check for memory leaks** in tool implementations

## Testing and Validation

### Manual Testing Steps

1. **Test MCP Protocol**:
   ```bash
   # Test initialization
   echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}' | node dist/simple-mcp-server.js
   
   # Test tools list
   echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}' | node dist/simple-mcp-server.js
   
   # Test tool execution
   echo '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_current_weather", "arguments": {"location": "New York"}}}' | node dist/simple-mcp-server.js
   ```

2. **Test Individual Tools**:
   ```bash
   # Test weather tool
   curl -X POST http://localhost:3000/tools/get_current_weather \
     -H "Content-Type: application/json" \
     -d '{"location": "New York"}'
   
   # Test odds tool
   curl -X POST http://localhost:3000/tools/get_the_odds_sports \
     -H "Content-Type: application/json" \
     -d '{}'
   ```

### Debugging Commands

1. **Check server status**:
   ```bash
   ps aux | grep "simple-mcp-server"
   ```

2. **View server logs**:
   ```bash
   # Run server in foreground to see logs
   node dist/simple-mcp-server.js
   ```

3. **Test configuration**:
   ```bash
   # Validate Claude Desktop config
   cat "/Users/berniegoldmann/Library/Application Support/Claude/claude_desktop_config.json" | jq .
   ```

## Prevention Tips

1. **Always test the MCP server manually** before adding to Claude Desktop
2. **Keep API keys secure** and don't commit them to version control
3. **Monitor rate limits** and implement proper error handling
4. **Use proper logging** for debugging issues
5. **Keep dependencies updated** but test compatibility
6. **Document any custom configurations** for future reference

## Getting Help

If you continue to experience issues:

1. **Check the logs** for specific error messages
2. **Test individual components** (API keys, network, tools)
3. **Verify the configuration** matches the expected format
4. **Check the MCP protocol implementation** for any deviations
5. **Review the tool implementations** for potential issues

The ESPN MCP Server v2.0 is designed to be robust and reliable, but proper configuration and testing are essential for successful operation.
