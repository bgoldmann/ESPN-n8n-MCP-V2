// ESPN MCP Server v2.0 - Tools Integration Tests

import { z } from 'zod';
import { MCPTool } from '../../src/types';

// Mock the HTTP client and other dependencies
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
    isAllowed: jest.fn().mockReturnValue(true)
  }
}));

jest.mock('../../src/lib/validation', () => ({
  validateInput: jest.fn().mockImplementation((schema, input) => input)
}));

// Import tools after mocking
import { getScoreboard } from '../../src/tools/core-sports';
import { getTheOdds } from '../../src/tools/odds-api';
import { getCurrentWeather } from '../../src/tools/weather-integration';

describe('Tools Integration Tests', () => {
  describe('Core Sports Tools', () => {
    describe('getScoreboard', () => {
      it('should have correct tool structure', () => {
        expect(getScoreboard).toHaveProperty('name', 'get_scoreboard');
        expect(getScoreboard).toHaveProperty('description');
        expect(getScoreboard).toHaveProperty('inputSchema');
        expect(getScoreboard).toHaveProperty('handler');
        expect(typeof getScoreboard.handler).toBe('function');
      });
      
      it('should validate input schema', () => {
        const schema = getScoreboard.inputSchema;
        expect(schema).toBeInstanceOf(z.ZodObject);
        
        // Test valid input
        const validInput = { sport: 'football', league: 'nfl' };
        expect(() => schema.parse(validInput)).not.toThrow();
        
        // Test invalid input
        const invalidInput = { sport: 123 };
        expect(() => schema.parse(invalidInput)).toThrow();
      });
      
      it('should execute handler with valid input', async () => {
        const args = { sport: 'football', league: 'nfl' };
        const result = await getScoreboard.handler(args);
        
        expect(result).toBeDefined();
        expect(typeof result).toBe('object');
      });
      
      it('should handle missing optional parameters', async () => {
        const args = { sport: 'football' };
        const result = await getScoreboard.handler(args);
        
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('The Odds API Tools', () => {
    describe('getTheOdds', () => {
      it('should have correct tool structure', () => {
        expect(getTheOdds).toHaveProperty('name', 'get_the_odds');
        expect(getTheOdds).toHaveProperty('description');
        expect(getTheOdds).toHaveProperty('inputSchema');
        expect(getTheOdds).toHaveProperty('handler');
        expect(typeof getTheOdds.handler).toBe('function');
      });
      
      it('should validate sport enum', () => {
        const schema = getTheOdds.inputSchema;
        
        // Test valid sport
        const validInput = { sport: 'americanfootball_nfl' };
        expect(() => schema.parse(validInput)).not.toThrow();
        
        // Test invalid sport
        const invalidInput = { sport: 'invalid_sport' };
        expect(() => schema.parse(invalidInput)).toThrow();
      });
      
      it('should handle optional parameters with defaults', () => {
        const schema = getTheOdds.inputSchema;
        
        const inputWithDefaults = { sport: 'americanfootball_nfl' };
        const parsed = schema.parse(inputWithDefaults);
        
        expect(parsed.regions).toBe('us');
        expect(parsed.markets).toBe('h2h');
        expect(parsed.date_format).toBe('iso');
        expect(parsed.odds_format).toBe('american');
      });
      
      it('should execute handler successfully', async () => {
        const args = {
          sport: 'americanfootball_nfl',
          regions: 'us',
          markets: 'h2h'
        };
        
        const result = await getTheOdds.handler(args);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('Weather Integration Tools', () => {
    describe('getCurrentWeather', () => {
      it('should have correct tool structure', () => {
        expect(getCurrentWeather).toHaveProperty('name', 'get_current_weather');
        expect(getCurrentWeather).toHaveProperty('description');
        expect(getCurrentWeather).toHaveProperty('inputSchema');
        expect(getCurrentWeather).toHaveProperty('handler');
        expect(typeof getCurrentWeather.handler).toBe('function');
      });
      
      it('should validate location parameter', () => {
        const schema = getCurrentWeather.inputSchema;
        
        // Test valid location
        const validInput = { location: 'New York' };
        expect(() => schema.parse(validInput)).not.toThrow();
        
        // Test empty location
        const invalidInput = { location: '' };
        expect(() => schema.parse(invalidInput)).toThrow();
      });
      
      it('should handle units enum', () => {
        const schema = getCurrentWeather.inputSchema;
        
        const validUnits = ['metric', 'imperial', 'kelvin'];
        validUnits.forEach(unit => {
          const input = { location: 'New York', units: unit };
          expect(() => schema.parse(input)).not.toThrow();
        });
        
        const invalidInput = { location: 'New York', units: 'invalid' };
        expect(() => schema.parse(invalidInput)).toThrow();
      });
      
      it('should execute handler successfully', async () => {
        const args = {
          location: 'New York',
          units: 'imperial',
          lang: 'en'
        };
        
        const result = await getCurrentWeather.handler(args);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('Tool Schema Validation', () => {
    const testTools = [
      { name: 'getScoreboard', tool: getScoreboard },
      { name: 'getTheOdds', tool: getTheOdds },
      { name: 'getCurrentWeather', tool: getCurrentWeather }
    ];
    
    testTools.forEach(({ name, tool }) => {
      describe(`${name} schema validation`, () => {
        it('should have required properties', () => {
          expect(tool).toHaveProperty('name');
          expect(tool).toHaveProperty('description');
          expect(tool).toHaveProperty('inputSchema');
          expect(tool).toHaveProperty('handler');
        });
        
        it('should have valid name format', () => {
          expect(tool.name).toMatch(/^[a-z_]+$/);
        });
        
        it('should have non-empty description', () => {
          expect(tool.description).toBeTruthy();
          expect(tool.description.length).toBeGreaterThan(10);
        });
        
        it('should have Zod schema', () => {
          expect(tool.inputSchema).toBeInstanceOf(z.ZodObject);
        });
        
        it('should have async handler function', () => {
          expect(typeof tool.handler).toBe('function');
          expect(tool.handler.constructor.name).toBe('AsyncFunction');
        });
      });
    });
  });
  
  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      // Mock HTTP client to throw error
      const { HttpClient } = require('../../src/lib/http');
      const mockHttpClient = new HttpClient();
      mockHttpClient.request = jest.fn().mockRejectedValue(new Error('Network error'));
      
      const args = { sport: 'football', league: 'nfl' };
      
      await expect(getScoreboard.handler(args)).rejects.toThrow();
    });
    
    it('should handle validation errors', async () => {
      const { validateInput } = require('../../src/lib/validation');
      validateInput.mockImplementation(() => {
        throw new Error('Validation error');
      });
      
      const args = { sport: 'football', league: 'nfl' };
      
      await expect(getScoreboard.handler(args)).rejects.toThrow('Validation error');
    });
    
    it('should handle rate limit errors', async () => {
      const { rateLimiter } = require('../../src/lib/rate-limiter');
      rateLimiter.isAllowed = jest.fn().mockReturnValue(false);
      
      const args = { sport: 'football', league: 'nfl' };
      
      await expect(getScoreboard.handler(args)).rejects.toThrow('Rate limit exceeded');
    });
  });
});