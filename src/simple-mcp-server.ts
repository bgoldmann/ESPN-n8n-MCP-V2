#!/usr/bin/env node

// ESPN MCP Server v2.0 - Simple MCP Protocol Server

import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';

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

// Simple MCP server implementation
class SimpleMCPServer {
  private tools: Map<string, any> = new Map();

  constructor() {
    // Initialize tools
    allTools.forEach(tool => {
      this.tools.set(tool.name, tool);
    });
  }

  async handleRequest(request: any): Promise<any> {
    try {
      const { method, params } = request;

      switch (method) {
        case 'initialize':
          return {
            jsonrpc: '2.0',
            id: request.id,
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
            id: request.id,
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
            id: request.id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2)
                }
              ]
            }
          };

        default:
          throw new Error(`Unknown method: ${method}`);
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
    console.error('ESPN MCP Server v2.0 started');
    
    // Handle stdin
    process.stdin.setEncoding('utf8');
    
    let buffer = '';
    process.stdin.on('data', async (chunk) => {
      buffer += chunk;
      
      // Process complete JSON-RPC messages
      const lines = buffer.split('\n');
      buffer = lines.pop() || ''; // Keep incomplete line in buffer
      
      for (const line of lines) {
        if (line.trim()) {
          try {
            const request = JSON.parse(line);
            const response = await this.handleRequest(request);
            if (response) {
              console.log(JSON.stringify(response));
            }
          } catch (error) {
            console.error('Error processing request:', error);
          }
        }
      }
    });
  }
}

// Start the server
const server = new SimpleMCPServer();
server.start().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
