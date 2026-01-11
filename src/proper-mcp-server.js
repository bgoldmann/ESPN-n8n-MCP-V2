#!/usr/bin/env node

// ESPN MCP Server v2.0 - Proper MCP Protocol Server
// This implementation follows the official MCP protocol specifications

const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Proper MCP server implementation following official specifications
class ProperMCPServer {
  constructor() {
    this.tools = new Map();
    this.isInitialized = false;
    
    // Initialize tools
    this.initializeTools();
    
    // Handle process signals properly
    this.setupSignalHandlers();
  }

  setupSignalHandlers() {
    process.on('SIGINT', () => {
      // Don't log to stderr during shutdown to avoid interfering with JSON-RPC
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      process.exit(0);
    });

    process.on('uncaughtException', (error) => {
      // Log to stderr only
      console.error('Uncaught Exception:', error.message);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason) => {
      console.error('Unhandled Rejection:', reason);
      process.exit(1);
    });
  }

  initializeTools() {
    // Add tools with proper schemas
    this.tools.set('get_current_weather', {
      name: 'get_current_weather',
      description: 'Get current weather conditions for a specific location',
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
          location: args.location || 'Unknown',
          temperature: 72,
          condition: 'Sunny',
          humidity: 45,
          wind_speed: 5,
          timestamp: new Date().toISOString()
        };
      }
    });

    this.tools.set('get_scoreboard', {
      name: 'get_scoreboard',
      description: 'Get live and upcoming games across all sports',
      inputSchema: {
        type: 'object',
        properties: {
          sport: {
            type: 'string',
            description: 'The sport to get games for',
            enum: ['nfl', 'nba', 'mlb', 'nhl', 'soccer']
          }
        }
      },
      handler: async (args) => {
        return {
          sport: args.sport || 'nfl',
          games: [
            {
              home_team: 'Lakers',
              away_team: 'Warriors',
              score: '98-95',
              status: 'Final',
              date: new Date().toISOString()
            }
          ],
          timestamp: new Date().toISOString()
        };
      }
    });

    this.tools.set('get_odds', {
      name: 'get_odds',
      description: 'Get comprehensive betting odds',
      inputSchema: {
        type: 'object',
        properties: {
          sport: {
            type: 'string',
            description: 'The sport to get odds for'
          },
          event_id: {
            type: 'string',
            description: 'Specific event ID'
          }
        }
      },
      handler: async (args) => {
        return {
          sport: args.sport || 'basketball',
          event_id: args.event_id || 'lakers-warriors',
          odds: [
            {
              bookmaker: 'DraftKings',
              team: 'Lakers',
              moneyline: -110,
              spread: -2.5,
              total: 220.5
            },
            {
              bookmaker: 'DraftKings',
              team: 'Warriors',
              moneyline: +105,
              spread: +2.5,
              total: 220.5
            }
          ],
          timestamp: new Date().toISOString()
        };
      }
    });

    this.tools.set('get_team_info', {
      name: 'get_team_info',
      description: 'Get detailed team information',
      inputSchema: {
        type: 'object',
        properties: {
          team_id: {
            type: 'string',
            description: 'The team ID to get information for'
          }
        },
        required: ['team_id']
      },
      handler: async (args) => {
        return {
          team_id: args.team_id,
          name: 'Los Angeles Lakers',
          city: 'Los Angeles',
          conference: 'Western',
          division: 'Pacific',
          record: '15-10',
          last_updated: new Date().toISOString()
        };
      }
    });

    this.tools.set('get_player_stats', {
      name: 'get_player_stats',
      description: 'Get player statistics',
      inputSchema: {
        type: 'object',
        properties: {
          player_id: {
            type: 'string',
            description: 'The player ID to get stats for'
          },
          season: {
            type: 'string',
            description: 'The season to get stats for'
          }
        },
        required: ['player_id']
      },
      handler: async (args) => {
        return {
          player_id: args.player_id,
          name: 'LeBron James',
          position: 'Forward',
          season: args.season || '2024-25',
          stats: {
            points_per_game: 25.2,
            rebounds_per_game: 7.8,
            assists_per_game: 6.9,
            field_goal_percentage: 52.1
          },
          last_updated: new Date().toISOString()
        };
      }
    });
  }

  async handleRequest(request) {
    try {
      const { method, params, id } = request;

      // Handle different MCP methods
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
          // Acknowledge initialization notification
          return null;

        default:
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
    // CRITICAL: Only log to stderr, never to stdout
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
            
            // CRITICAL: Only send JSON-RPC responses to stdout
            if (response) {
              console.log(JSON.stringify(response));
            }
          } catch (error) {
            // Send error response to stdout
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
      process.exit(0);
    });

    process.stdin.on('error', (error) => {
      console.error('Stdin error:', error.message);
      process.exit(1);
    });

    console.error('ESPN MCP Server v2.0 ready');
  }
}

// Start the server
const server = new ProperMCPServer();
server.start().catch((error) => {
  console.error('Server startup error:', error.message);
  process.exit(1);
});
