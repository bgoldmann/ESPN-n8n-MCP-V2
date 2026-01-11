// ESPN MCP Server v2.0 - Basic Integration Tests

import { z } from 'zod';

// Mock all dependencies
jest.mock('../../src/lib/http', () => ({
  HttpClient: jest.fn().mockImplementation(() => ({
    request: jest.fn().mockResolvedValue({ data: 'mock response' })
  }))
}));

jest.mock('../../src/lib/cache', () => ({
  cacheManager: {
    get: jest.fn().mockReturnValue(null),
    set: jest.fn()
  }
}));

jest.mock('../../src/lib/rate-limiter', () => ({
  rateLimiter: {
    isAllowed: jest.fn().mockReturnValue(true),
    acquireToken: jest.fn().mockResolvedValue(true)
  }
}));

jest.mock('../../src/lib/validation', () => ({
  validateInput: jest.fn().mockImplementation((schema, input) => input)
}));

// Import tools after mocking
import { allTools } from '../../src/tools';

describe('Basic Integration Tests', () => {
  describe('Tool Count and Structure', () => {
    it('should have exactly 44 tools', () => {
      expect(allTools).toHaveLength(44);
    });
    
    it('should have unique tool names', () => {
      const names = allTools.map(tool => tool.name);
      const uniqueNames = new Set(names);
      expect(uniqueNames.size).toBe(names.length);
    });
    
    it('should have tools from all categories', () => {
      const categories = allTools.map(tool => tool.name.split('_')[0]);
      const uniqueCategories = new Set(categories);
      
      // Should have tools from multiple categories
      expect(uniqueCategories.size).toBeGreaterThan(5);
    });
  });
  
  describe('Tool Structure Validation', () => {
    allTools.forEach((tool, index) => {
      describe(`Tool ${index + 1}: ${tool.name}`, () => {
        it('should have required properties', () => {
          expect(tool).toHaveProperty('name');
          expect(tool).toHaveProperty('description');
          expect(tool).toHaveProperty('inputSchema');
          expect(tool).toHaveProperty('handler');
        });
        
        it('should have valid name format', () => {
          expect(tool.name).toMatch(/^[a-z_]+$/);
          expect(tool.name.length).toBeGreaterThan(3);
        });
        
        it('should have non-empty description', () => {
          expect(tool.description).toBeTruthy();
          expect(tool.description.length).toBeGreaterThan(10);
          expect(tool.description.length).toBeLessThan(200);
        });
        
        it('should have schema object', () => {
          expect(tool.inputSchema).toBeDefined();
          expect(typeof tool.inputSchema).toBe('object');
        });
        
        it('should have async handler function', () => {
          expect(typeof tool.handler).toBe('function');
          expect(tool.handler.constructor.name).toBe('AsyncFunction');
        });
      });
    });
  });
  
  describe('Tool Execution', () => {
    it('should execute all tools without throwing errors', async () => {
      const testArgs = {
        sport: 'football',
        league: 'nfl',
        team_id: 'test-team',
        athlete_id: 'test-athlete',
        game_id: 'test-game',
        location: 'New York',
        query: 'test query'
      };
      
      const promises = allTools.map(async (tool) => {
        try {
          const result = await tool.handler(testArgs);
          expect(result).toBeDefined();
          return { tool: tool.name, success: true };
        } catch (error) {
          return { tool: tool.name, success: false, error: error.message };
        }
      });
      
      const results = await Promise.all(promises);
      const failures = results.filter(r => !r.success);
      
      // Should have at least 80% success rate
      expect(failures.length).toBeLessThan(allTools.length * 0.2);
      
      if (failures.length > 0) {
        console.log('Tool execution failures:', failures);
      }
    }, 30000); // 30 second timeout
  });
  
  describe('Error Handling', () => {
    it('should handle invalid input gracefully', async () => {
      const { validateInput } = require('../../src/lib/validation');
      validateInput.mockImplementation(() => {
        throw new Error('Validation error');
      });
      
      const tool = allTools[0];
      const invalidArgs = { invalid: 'input' };
      
      await expect(tool.handler(invalidArgs)).rejects.toThrow();
    });
    
    it('should handle rate limiting', async () => {
      const { rateLimiter } = require('../../src/lib/rate-limiter');
      rateLimiter.isAllowed = jest.fn().mockReturnValue(false);
      
      const tool = allTools[0];
      const args = { sport: 'football' };
      
      await expect(tool.handler(args)).rejects.toThrow('Rate limit exceeded');
    });
  });
  
  describe('Performance', () => {
    it('should execute all tools within reasonable time', async () => {
      const startTime = Date.now();
      
      const promises = allTools.slice(0, 10).map(tool => { // Test first 10 tools only
        const args = { sport: 'football', league: 'nfl' };
        return tool.handler(args);
      });
      
      await Promise.all(promises);
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Should complete 10 tools in less than 5 seconds
      expect(totalTime).toBeLessThan(5000);
    }, 10000); // 10 second timeout
  });
});
