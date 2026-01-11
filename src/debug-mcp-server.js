#!/usr/bin/env node

// ESPN MCP Server v2.0 - Debug MCP Protocol Server
// This version includes debugging to help identify connection issues

// Debug MCP server implementation
class DebugMCPServer {
  constructor() {
    this.tools = new Map();
    this.isInitialized = false;
    
    // Initialize tools
    this.initializeTools();
    
    // Handle process signals
    this.setupSignalHandlers();
  }

  setupSignalHandlers() {
    process.on('SIGINT', () => {
      console.error('[DEBUG] Received SIGINT, shutting down...');
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.error('[DEBUG] Received SIGTERM, shutting down...');
      process.exit(0);
    });

    process.on('uncaughtException', (error) => {
      console.error('[DEBUG] Uncaught Exception:', error.message);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason) => {
      console.error('[DEBUG] Unhandled Rejection:', reason);
      process.exit(1);
    });
  }

  initializeTools() {
    this.tools.set('get_weather', {
      name: 'get_weather',
      description: 'Get current weather for a location',
      inputSchema: {
        type: 'object',
        properties: {
          location: {
            type: 'string',
            description: 'The location to get weather for'
          }
        },
        required: ['location']
      },
      handler: async (args) => {
        return {
          location: args.location,
          temperature: 72,
          condition: 'Sunny',
          timestamp: new Date().toISOString()
        };
      }
    });

    this.tools.set('get_scores', {
      name: 'get_scores',
      description: 'Get sports scores',
      inputSchema: {
        type: 'object',
        properties: {
          sport: {
            type: 'string',
            description: 'The sport to get scores for'
          }
        }
      },
      handler: async (args) => {
        return {
          sport: args.sport || 'nfl',
          games: [
            {
              home: 'Lakers',
              away: 'Warriors',
              score: '98-95'
            }
          ],
          timestamp: new Date().toISOString()
        };
      }
    });
  }

  async handleRequest(request) {
    try {
      console.error(`[DEBUG] Received request: ${JSON.stringify(request)}`);
      
      const { method, params, id } = request;

      switch (method) {
        case 'initialize':
          console.error('[DEBUG] Handling initialize request');
          this.isInitialized = true;
          return {
            jsonrpc: '2.0',
            id,
            result: {
              protocolVersion: '2024-11-05',
              capabilities: {
                tools: {}
              },
              serverInfo: {
                name: 'espn-mcp-server-debug',
                version: '2.0.0'
              }
            }
          };

        case 'tools/list':
          console.error('[DEBUG] Handling tools/list request');
          const toolsList = Array.from(this.tools.values()).map(tool => ({
            name: tool.name,
            description: tool.description,
            inputSchema: tool.inputSchema
          }));

          return {
            jsonrpc: '2.0',
            id,
            result: {
              tools: toolsList
            }
          };

        case 'tools/call':
          console.error(`[DEBUG] Handling tools/call request for: ${params.name}`);
          const { name, arguments: args } = params;
          const tool = this.tools.get(name);
          
          if (!tool) {
            throw new Error(`Tool '${name}' not found`);
          }

          const result = await tool.handler(args || {});
          
          return {
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2)
                }
              ]
            }
          };

        case 'notifications/initialized':
          console.error('[DEBUG] Handling notifications/initialized');
          return null;

        default:
          console.error(`[DEBUG] Unknown method: ${method}`);
          return {
            jsonrpc: '2.0',
            id,
            error: {
              code: -32601,
              message: `Method not found: ${method}`
            }
          };
      }
    } catch (error) {
      console.error(`[DEBUG] Error handling request: ${error.message}`);
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32603,
          message: error instanceof Error ? error.message : 'Internal error'
        }
      };
    }
  }

  async start() {
    console.error('[DEBUG] ESPN MCP Server starting...');
    
    // Set up stdin handling
    process.stdin.setEncoding('utf8');
    
    let buffer = '';
    
    process.stdin.on('data', async (chunk) => {
      console.error(`[DEBUG] Received data: ${chunk.length} bytes`);
      buffer += chunk;
      
      // Process complete JSON-RPC messages
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine) {
          console.error(`[DEBUG] Processing line: ${trimmedLine}`);
          try {
            const request = JSON.parse(trimmedLine);
            const response = await this.handleRequest(request);
            
            if (response) {
              console.error(`[DEBUG] Sending response: ${JSON.stringify(response)}`);
              console.log(JSON.stringify(response));
            }
          } catch (error) {
            console.error(`[DEBUG] Error parsing JSON: ${error.message}`);
            const errorResponse = {
              jsonrpc: '2.0',
              id: null,
              error: {
                code: -32700,
                message: 'Parse error'
              }
            };
            console.log(JSON.stringify(errorResponse));
          }
        }
      }
    });

    process.stdin.on('end', () => {
      console.error('[DEBUG] Stdin ended');
      process.exit(0);
    });

    process.stdin.on('error', (error) => {
      console.error(`[DEBUG] Stdin error: ${error.message}`);
      process.exit(1);
    });

    console.error('[DEBUG] ESPN MCP Server ready');
  }
}

// Start the server
const server = new DebugMCPServer();
server.start().catch((error) => {
  console.error(`[DEBUG] Server startup error: ${error.message}`);
  process.exit(1);
});
