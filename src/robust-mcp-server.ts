#!/usr/bin/env node

// ESPN MCP Server v2.0 - Robust MCP Protocol Server

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import all tool modules
import { coreSportsTools } from './tools/core-sports.js';
import { extendedCoreSportsTools } from './tools/core-sports-extended.js';
import { completeCoreSportsTools } from './tools/core-sports-complete.js';
import { finalCoreSportsTools } from './tools/core-sports-final.js';
import { oddsApiTools } from './tools/odds-api.js';
import { fantasySportsTools } from './tools/fantasy-sports.js';
import { searchDiscoveryTools } from './tools/search-discovery.js';
import { advancedAnalyticsTools } from './tools/advanced-analytics.js';
import { mediaContentTools } from './tools/media-content.js';
import { weatherIntegrationTools } from './tools/weather-integration.js';

// Combine all tools
const allTools = [
  ...coreSportsTools,
  ...extendedCoreSportsTools,
  ...completeCoreSportsTools,
  ...finalCoreSportsTools,
  ...oddsApiTools,
  ...fantasySportsTools,
  ...searchDiscoveryTools,
  ...advancedAnalyticsTools,
  ...mediaContentTools,
  ...weatherIntegrationTools,
];

// Convert our tools to MCP format
const mcpTools = allTools.map(tool => ({
  name: tool.name,
  description: tool.description,
  inputSchema: tool.inputSchema,
}));

// Robust MCP server implementation
class RobustMCPServer {
  private tools: Map<string, any> = new Map();
  private isInitialized = false;

  constructor() {
    // Initialize tools
    allTools.forEach(tool => {
      this.tools.set(tool.name, tool);
    });

    // Handle process signals
    process.on('SIGINT', () => {
      console.error('Received SIGINT, shutting down gracefully...');
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.error('Received SIGTERM, shutting down gracefully...');
      process.exit(0);
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('Uncaught Exception:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });
  }

  async handleRequest(request: any): Promise<any> {
    try {
      const { method, params, id } = request;

      // Handle different MCP methods
      switch (method) {
        case 'initialize':
          if (this.isInitialized) {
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
          }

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
          return {
            jsonrpc: '2.0',
            id,
            result: {
              tools: mcpTools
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
const server = new RobustMCPServer();
server.start().catch((error) => {
  console.error('Server startup error:', error);
  process.exit(1);
});
