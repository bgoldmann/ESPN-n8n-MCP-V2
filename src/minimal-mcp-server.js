#!/usr/bin/env node

// Minimal MCP Server - Following exact MCP specification
// This is the simplest possible MCP server that should work with Claude Desktop

class MinimalMCPServer {
  constructor() {
    this.tools = new Map();
    this.initializeTools();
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
  }

  async handleRequest(request) {
    const { method, params, id } = request;

    switch (method) {
      case 'initialize':
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: {
              tools: {}
            },
            serverInfo: {
              name: 'espn-minimal-mcp',
              version: '1.0.0'
            }
          }
        };

      case 'tools/list':
        return {
          jsonrpc: '2.0',
          id,
          result: {
            tools: Array.from(this.tools.values()).map(tool => ({
              name: tool.name,
              description: tool.description,
              inputSchema: tool.inputSchema
            }))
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
        return {
          jsonrpc: '2.0',
          id,
          error: {
            code: -32601,
            message: `Method not found: ${method}`
          }
        };
    }
  }

  async start() {
    process.stdin.setEncoding('utf8');
    
    let buffer = '';
    
    process.stdin.on('data', async (chunk) => {
      buffer += chunk;
      
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      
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

    process.stdin.on('end', () => process.exit(0));
    process.stdin.on('error', () => process.exit(1));
  }
}

// Start the server
const server = new MinimalMCPServer();
server.start().catch(() => process.exit(1));
