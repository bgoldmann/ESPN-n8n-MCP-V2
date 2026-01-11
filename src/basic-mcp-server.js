#!/usr/bin/env node

// ESPN MCP Server v2.0 - Basic MCP Protocol Server (CommonJS)

const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Basic MCP server implementation
class BasicMCPServer {
  constructor() {
    this.tools = new Map();
    this.isInitialized = false;
    
    // Initialize basic tools (simplified for compatibility)
    this.initializeTools();
    
    // Handle process signals
    process.on('SIGINT', () => {
      console.error('Received SIGINT, shutting down gracefully...');
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.error('Received SIGTERM, shutting down gracefully...');
      process.exit(0);
    });

    process.on('uncaughtException', (error) => {
      console.error('Uncaught Exception:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });
  }

  initializeTools() {
    // Add basic tools for testing
    this.tools.set('get_current_weather', {
      name: 'get_current_weather',
      description: 'Get current weather conditions for a specific location',
      handler: async (args) => {
        return {
          location: args.location || 'Unknown',
          temperature: 72,
          condition: 'Sunny',
          timestamp: new Date().toISOString()
        };
      }
    });

    this.tools.set('get_scoreboard', {
      name: 'get_scoreboard',
      description: 'Get live and upcoming games across all sports',
      handler: async (args) => {
        return {
          games: [
            {
              home_team: 'Lakers',
              away_team: 'Warriors',
              score: '98-95',
              status: 'Final'
            }
          ],
          timestamp: new Date().toISOString()
        };
      }
    });

    this.tools.set('get_odds', {
      name: 'get_odds',
      description: 'Get comprehensive betting odds',
      handler: async (args) => {
        return {
          sport: args.sport || 'basketball',
          odds: [
            {
              team: 'Lakers',
              moneyline: -110
            },
            {
              team: 'Warriors',
              moneyline: +105
            }
          ],
          timestamp: new Date().toISOString()
        };
      }
    });
  }

  async handleRequest(request) {
    try {
      const { method, params, id } = request;

      switch (method) {
        case 'initialize':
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
                name: 'espn-mcp-server-v2',
                version: '2.0.0'
              }
            }
          };

        case 'tools/list':
          const toolsList = Array.from(this.tools.values()).map(tool => ({
            name: tool.name,
            description: tool.description,
            inputSchema: {
              type: 'object',
              properties: {
                location: { type: 'string' },
                sport: { type: 'string' }
              }
            }
          }));

          return {
            jsonrpc: '2.0',
            id,
            result: {
              tools: toolsList
            }
          };

        case 'tools/call':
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
          return null;

        default:
          console.error(`Unknown method: ${method}`);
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
      console.error('Error handling request:', error);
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
    console.error('ESPN MCP Server v2.0 starting...');
    
    // Set up stdin handling
    process.stdin.setEncoding('utf8');
    
    let buffer = '';
    
    process.stdin.on('data', async (chunk) => {
      buffer += chunk;
      
      // Process complete JSON-RPC messages (separated by newlines)
      const lines = buffer.split('\n');
      buffer = lines.pop() || ''; // Keep incomplete line in buffer
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine) {
          try {
            const request = JSON.parse(trimmedLine);
            const response = await this.handleRequest(request);
            
            if (response) {
              console.log(JSON.stringify(response));
            }
          } catch (error) {
            console.error('Error processing request:', error);
            // Send error response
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
      console.error('Stdin ended, shutting down...');
      process.exit(0);
    });

    process.stdin.on('error', (error) => {
      console.error('Stdin error:', error);
      process.exit(1);
    });

    console.error('ESPN MCP Server v2.0 ready');
  }
}

// Start the server
const server = new BasicMCPServer();
server.start().catch((error) => {
  console.error('Server startup error:', error);
  process.exit(1);
});
