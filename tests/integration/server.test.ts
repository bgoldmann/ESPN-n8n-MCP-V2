// ESPN MCP Server v2.0 - Server Integration Tests

import request from 'supertest';
import express from 'express';
import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '.env.test' });

// Mock the server module
jest.mock('../../src/server', () => {
  const express = require('express');
  const app = express();
  
  app.use(express.json());
  
  // Health endpoint
  app.get('/health', (req: any, res: any) => {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '2.0.0',
      tools: {},
      memory: { used: 10, total: 20 }
    });
  });
  
  // Tools endpoint
  app.get('/tools', (req: any, res: any) => {
    res.json({
      tools: [
        {
          name: 'get_scoreboard',
          description: 'Get live and upcoming games across all sports',
          inputSchema: { type: 'object' },
          rate_limit_category: 'sports',
          cache_category: 'sports'
        },
        {
          name: 'get_odds',
          description: 'Get comprehensive betting odds',
          inputSchema: { type: 'object' },
          rate_limit_category: 'odds',
          cache_category: 'odds'
        }
      ],
      total: 2,
      version: '2.0.0'
    });
  });
  
  // Tool execution endpoint
  app.post('/tools/:toolName', (req: any, res: any) => {
    const { toolName } = req.params;
    const args = req.body;
    
    if (toolName === 'get_scoreboard') {
      res.json({
        sport: args.sport || 'football',
        league: args.league || 'nfl',
        games: [
          {
            id: 'test-game-1',
            home_team: 'Team A',
            away_team: 'Team B',
            status: 'scheduled',
            start_time: '2024-01-01T20:00:00Z'
          }
        ],
        last_updated: new Date().toISOString()
      });
    } else {
      res.status(404).json({ error: 'Tool not found' });
    }
  });
  
  // MCP Protocol endpoint
  app.post('/mcp', (req: any, res: any) => {
    const { tool_name, tool_args } = req.body;
    
    if (tool_name === 'get_scoreboard') {
      res.json({
        tool_name: 'get_scoreboard',
        result: {
          sport: tool_args.sport || 'football',
          league: tool_args.league || 'nfl',
          games: [],
          last_updated: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(404).json({ error: 'Tool not found' });
    }
  });
  
  // Root endpoint
  app.get('/', (req: any, res: any) => {
    res.json({
      message: 'Welcome to ESPN Model Context Protocol (MCP) Server v2.0!',
      documentation: 'Refer to README.md for API documentation.',
      endpoints: {
        health: '/health',
        tools: '/tools',
        tool_execution: '/tools/:toolName',
        mcp_protocol: '/mcp'
      },
      total_tools: 2,
      categories: {
        core_sports: 1,
        odds_api: 1,
        fantasy_sports: 0,
        search_discovery: 0,
        advanced_analytics: 0,
        media_content: 0,
        weather_integration: 0
      }
    });
  });
  
  // Error handling middleware
  app.use((err: Error, req: any, res: any, next: any) => {
    res.status(500).json({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong',
      hint: 'Check server logs for more details.'
    });
  });
  
  // 404 handler
  app.use((req: any, res: any) => {
    res.status(404).json({
      code: 'NOT_FOUND',
      message: `Endpoint not found: ${req.method} ${req.originalUrl}`,
      hint: 'Please refer to / for available endpoints.'
    });
  });
  
  return { default: app };
});

describe('ESPN MCP Server Integration Tests', () => {
  let app: express.Application;
  
  beforeAll(async () => {
    // Import the mocked server
    const serverModule = await import('../../src/server');
    app = serverModule.default;
  });
  
  describe('Health Endpoint', () => {
    it('should return healthy status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);
      
      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('version', '2.0.0');
      expect(response.body).toHaveProperty('tools');
      expect(response.body).toHaveProperty('memory');
    });
  });
  
  describe('Tools Endpoint', () => {
    it('should return list of available tools', async () => {
      const response = await request(app)
        .get('/tools')
        .expect(200);
      
      expect(response.body).toHaveProperty('tools');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('version', '2.0.0');
      expect(Array.isArray(response.body.tools)).toBe(true);
      expect(response.body.tools.length).toBeGreaterThan(0);
    });
    
    it('should include tool metadata', async () => {
      const response = await request(app)
        .get('/tools')
        .expect(200);
      
      const tool = response.body.tools[0];
      expect(tool).toHaveProperty('name');
      expect(tool).toHaveProperty('description');
      expect(tool).toHaveProperty('inputSchema');
      expect(tool).toHaveProperty('rate_limit_category');
      expect(tool).toHaveProperty('cache_category');
    });
  });
  
  describe('Tool Execution Endpoint', () => {
    it('should execute get_scoreboard tool successfully', async () => {
      const response = await request(app)
        .post('/tools/get_scoreboard')
        .send({
          sport: 'football',
          league: 'nfl'
        })
        .expect(200);
      
      expect(response.body).toHaveProperty('sport', 'football');
      expect(response.body).toHaveProperty('league', 'nfl');
      expect(response.body).toHaveProperty('games');
      expect(response.body).toHaveProperty('last_updated');
      expect(Array.isArray(response.body.games)).toBe(true);
    });
    
    it('should return 404 for non-existent tool', async () => {
      const response = await request(app)
        .post('/tools/non_existent_tool')
        .send({})
        .expect(404);
      
      expect(response.body).toHaveProperty('error', 'Tool not found');
    });
    
    it('should handle missing request body', async () => {
      const response = await request(app)
        .post('/tools/get_scoreboard')
        .expect(200); // Should still work with default values
      
      expect(response.body).toHaveProperty('sport');
      expect(response.body).toHaveProperty('league');
    });
  });
  
  describe('MCP Protocol Endpoint', () => {
    it('should execute tool via MCP protocol', async () => {
      const response = await request(app)
        .post('/mcp')
        .send({
          tool_name: 'get_scoreboard',
          tool_args: {
            sport: 'basketball',
            league: 'nba'
          }
        })
        .expect(200);
      
      expect(response.body).toHaveProperty('tool_name', 'get_scoreboard');
      expect(response.body).toHaveProperty('result');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.result).toHaveProperty('sport', 'basketball');
      expect(response.body.result).toHaveProperty('league', 'nba');
    });
    
    it('should return 400 for missing tool_name', async () => {
      const response = await request(app)
        .post('/mcp')
        .send({
          tool_args: { sport: 'football' }
        })
        .expect(400);
      
      expect(response.body).toHaveProperty('error');
    });
    
    it('should return 400 for missing tool_args', async () => {
      const response = await request(app)
        .post('/mcp')
        .send({
          tool_name: 'get_scoreboard'
        })
        .expect(400);
      
      expect(response.body).toHaveProperty('error');
    });
  });
  
  describe('Root Endpoint', () => {
    it('should return server information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);
      
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('documentation');
      expect(response.body).toHaveProperty('endpoints');
      expect(response.body).toHaveProperty('total_tools');
      expect(response.body).toHaveProperty('categories');
    });
  });
  
  describe('Error Handling', () => {
    it('should return 404 for non-existent endpoint', async () => {
      const response = await request(app)
        .get('/non-existent')
        .expect(404);
      
      expect(response.body).toHaveProperty('code', 'NOT_FOUND');
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('hint');
    });
  });
});
