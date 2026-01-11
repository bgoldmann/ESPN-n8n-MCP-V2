// ESPN MCP Server v2.0 - Main Server Entry Point

import express from 'express';
import dotenv from 'dotenv';
import { MCPTool } from './types';
import { HealthStatus } from './types';

// Import all tool modules
import { coreSportsTools } from './tools/core-sports';
import { extendedCoreSportsTools } from './tools/core-sports-extended';
import { completeCoreSportsTools } from './tools/core-sports-complete';
import { finalCoreSportsTools } from './tools/core-sports-final';
import { oddsApiTools } from './tools/odds-api';
import { fantasySportsTools } from './tools/fantasy-sports';
import { searchDiscoveryTools } from './tools/search-discovery';
import { advancedAnalyticsTools } from './tools/advanced-analytics';
import { mediaContentTools } from './tools/media-content';
import { weatherIntegrationTools } from './tools/weather-integration';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Combine all tools
const allTools: MCPTool[] = [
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

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  const healthStatus: HealthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '2.0.0',
    tools: {},
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
    },
  };

  // Check tool availability
  allTools.forEach(tool => {
    healthStatus.tools[tool.name] = true;
  });

  res.status(200).json(healthStatus);
});

// Tools endpoint - list all available tools
app.get('/tools', (req, res) => {
  const toolsList = allTools.map(tool => ({
    name: tool.name,
    description: tool.description,
    inputSchema: tool.inputSchema,
  }));

  res.status(200).json({
    tools: toolsList,
    total: toolsList.length,
    version: '2.0.0',
  });
});

// Tool execution endpoint
app.post('/tools/:toolName', async (req, res) => {
  try {
    const { toolName } = req.params;
    const tool = allTools.find(t => t.name === toolName);

    if (!tool) {
      return res.status(404).json({
        error: 'Tool not found',
        message: `Tool '${toolName}' is not available`,
        availableTools: allTools.map(t => t.name),
      });
    }

    // Execute the tool
    const result = await tool.handler(req.body);
    
    res.status(200).json({
      tool: toolName,
      result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(`Error executing tool ${req.params.toolName}:`, error);
    
    res.status(500).json({
      error: 'Tool execution failed',
      message: error instanceof Error ? error.message : 'Unknown error',
      tool: req.params.toolName,
      timestamp: new Date().toISOString(),
    });
  }
});

// MCP Protocol endpoint
app.post('/mcp', async (req, res) => {
  try {
    const { method, params } = req.body;

    switch (method) {
      case 'tools/list':
        const toolsList = allTools.map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        }));
        
        res.status(200).json({
          jsonrpc: '2.0',
          id: req.body.id,
          result: {
            tools: toolsList,
          },
        });
        break;

      case 'tools/call':
        const { name, arguments: args } = params;
        const tool = allTools.find(t => t.name === name);

        if (!tool) {
          return res.status(400).json({
            jsonrpc: '2.0',
            id: req.body.id,
            error: {
              code: -32601,
              message: 'Tool not found',
            },
          });
        }

        const result = await tool.handler(args);
        
        res.status(200).json({
          jsonrpc: '2.0',
          id: req.body.id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result, null, 2),
              },
            ],
          },
        });
        break;

      default:
        res.status(400).json({
          jsonrpc: '2.0',
          id: req.body.id,
          error: {
            code: -32601,
            message: 'Method not found',
          },
        });
    }
  } catch (error) {
    console.error('MCP Protocol error:', error);
    
    res.status(500).json({
      jsonrpc: '2.0',
      id: req.body.id,
      error: {
        code: -32603,
        message: 'Internal error',
        data: error instanceof Error ? error.message : 'Unknown error',
      },
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'ESPN MCP Server v2.0',
    version: '2.0.0',
    description: 'ESPN Model Context Protocol Server v2.0 for sports data aggregation',
    endpoints: {
      health: '/health',
      tools: '/tools',
      tool_execution: '/tools/:toolName',
      mcp_protocol: '/mcp',
    },
    total_tools: allTools.length,
    categories: {
      core_sports: coreSportsTools.length + extendedCoreSportsTools.length + completeCoreSportsTools.length + finalCoreSportsTools.length,
      odds_api: oddsApiTools.length,
      fantasy_sports: fantasySportsTools.length,
      search_discovery: searchDiscoveryTools.length,
      advanced_analytics: advancedAnalyticsTools.length,
      media_content: mediaContentTools.length,
      weather_integration: weatherIntegrationTools.length,
    },
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message,
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`,
    available_endpoints: [
      'GET /',
      'GET /health',
      'GET /tools',
      'POST /tools/:toolName',
      'POST /mcp',
    ],
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 ESPN MCP Server v2.0 running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔧 Tools list: http://localhost:${PORT}/tools`);
  console.log(`🌐 MCP Protocol: http://localhost:${PORT}/mcp`);
  console.log(`📈 Total tools available: ${allTools.length}`);
  console.log(`🏈 Core Sports Tools: ${coreSportsTools.length + extendedCoreSportsTools.length + completeCoreSportsTools.length + finalCoreSportsTools.length}`);
  console.log(`🎲 Odds API Tools: ${oddsApiTools.length}`);
  console.log(`🏆 Fantasy Sports Tools: ${fantasySportsTools.length}`);
  console.log(`🔍 Search & Discovery Tools: ${searchDiscoveryTools.length}`);
  console.log(`📊 Advanced Analytics Tools: ${advancedAnalyticsTools.length}`);
  console.log(`📺 Media & Content Tools: ${mediaContentTools.length}`);
  console.log(`🌤️  Weather Integration Tools: ${weatherIntegrationTools.length}`);
});
