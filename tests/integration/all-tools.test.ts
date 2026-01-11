// ESPN MCP Server v2.0 - All Tools Integration Tests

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

// Import all tools
import { allTools } from '../../src/tools';

describe('All Tools Integration Tests', () => {
  describe('Tool Count and Categories', () => {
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
        
        it('should have Zod schema', () => {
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
  
  describe('Core Sports Tools (18 tools)', () => {
    const coreSportsTools = allTools.filter(tool => 
      ['get_scoreboard', 'get_odds', 'get_team', 'get_schedule', 'get_standings', 
       'get_player_stats', 'get_game_details', 'get_news', 'get_injuries', 
       'get_transactions', 'get_rankings', 'get_draft_info', 'get_season_info', 
       'get_awards', 'get_live_updates', 'get_historical_data', 'get_venue_info', 
       'get_broadcast_info'].includes(tool.name)
    );
    
    it('should have 18 core sports tools', () => {
      expect(coreSportsTools).toHaveLength(18);
    });
    
    coreSportsTools.forEach(tool => {
      it(`should execute ${tool.name} successfully`, async () => {
        const testArgs = getTestArgsForTool(tool.name);
        const result = await tool.handler(testArgs);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('The Odds API Tools (4 tools)', () => {
    const oddsApiTools = allTools.filter(tool => 
      ['get_the_odds_sports', 'get_the_odds', 'get_the_odds_history', 'get_the_odds_event'].includes(tool.name)
    );
    
    it('should have 4 odds API tools', () => {
      expect(oddsApiTools).toHaveLength(4);
    });
    
    oddsApiTools.forEach(tool => {
      it(`should execute ${tool.name} successfully`, async () => {
        const testArgs = getTestArgsForTool(tool.name);
        const result = await tool.handler(testArgs);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('Fantasy Sports Tools (4 tools)', () => {
    const fantasyTools = allTools.filter(tool => 
      ['get_fantasy_league', 'get_fantasy_roster', 'get_fantasy_matchups', 'get_fantasy_player_stats'].includes(tool.name)
    );
    
    it('should have 4 fantasy sports tools', () => {
      expect(fantasyTools).toHaveLength(4);
    });
    
    fantasyTools.forEach(tool => {
      it(`should execute ${tool.name} successfully`, async () => {
        const testArgs = getTestArgsForTool(tool.name);
        const result = await tool.handler(testArgs);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('Search & Discovery Tools (4 tools)', () => {
    const searchTools = allTools.filter(tool => 
      ['search_content', 'get_trending_topics', 'get_related_content', 'get_content_recommendations'].includes(tool.name)
    );
    
    it('should have 4 search & discovery tools', () => {
      expect(searchTools).toHaveLength(4);
    });
    
    searchTools.forEach(tool => {
      it(`should execute ${tool.name} successfully`, async () => {
        const testArgs = getTestArgsForTool(tool.name);
        const result = await tool.handler(testArgs);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('Advanced Analytics Tools (4 tools)', () => {
    const analyticsTools = allTools.filter(tool => 
      ['get_player_bio', 'get_player_comparison', 'get_team_analytics', 'get_performance_predictions'].includes(tool.name)
    );
    
    it('should have 4 advanced analytics tools', () => {
      expect(analyticsTools).toHaveLength(4);
    });
    
    analyticsTools.forEach(tool => {
      it(`should execute ${tool.name} successfully`, async () => {
        const testArgs = getTestArgsForTool(tool.name);
        const result = await tool.handler(testArgs);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('Media & Content Tools (5 tools)', () => {
    const mediaTools = allTools.filter(tool => 
      ['get_venue_details', 'get_broadcast_schedule', 'get_media_content', 'get_social_media_feed', 'get_content_analytics'].includes(tool.name)
    );
    
    it('should have 5 media & content tools', () => {
      expect(mediaTools).toHaveLength(5);
    });
    
    mediaTools.forEach(tool => {
      it(`should execute ${tool.name} successfully`, async () => {
        const testArgs = getTestArgsForTool(tool.name);
        const result = await tool.handler(testArgs);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('Weather Integration Tools (5 tools)', () => {
    const weatherTools = allTools.filter(tool => 
      ['get_current_weather', 'get_weather_forecast', 'get_weather_alerts', 'get_historical_weather', 'get_weather_for_sports_events'].includes(tool.name)
    );
    
    it('should have 5 weather integration tools', () => {
      expect(weatherTools).toHaveLength(5);
    });
    
    weatherTools.forEach(tool => {
      it(`should execute ${tool.name} successfully`, async () => {
        const testArgs = getTestArgsForTool(tool.name);
        const result = await tool.handler(testArgs);
        expect(result).toBeDefined();
      });
    });
  });
  
  describe('Error Handling Across All Tools', () => {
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
      const args = getTestArgsForTool(tool.name);
      
      await expect(tool.handler(args)).rejects.toThrow('Rate limit exceeded');
    });
    
    it('should handle network errors', async () => {
      const { HttpClient } = require('../../src/lib/http');
      const mockHttpClient = new HttpClient();
      mockHttpClient.request = jest.fn().mockRejectedValue(new Error('Network error'));
      
      const tool = allTools[0];
      const args = getTestArgsForTool(tool.name);
      
      await expect(tool.handler(args)).rejects.toThrow();
    });
  });
  
  describe('Performance Tests', () => {
    it('should execute all tools within reasonable time', async () => {
      const startTime = Date.now();
      
      const promises = allTools.map(tool => {
        const args = getTestArgsForTool(tool.name);
        return tool.handler(args);
      });
      
      await Promise.all(promises);
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Should complete all 44 tools in less than 5 seconds
      expect(totalTime).toBeLessThan(5000);
    });
  });
});

// Helper function to generate test arguments for each tool
function getTestArgsForTool(toolName: string): any {
  const testArgsMap: Record<string, any> = {
    // Core Sports Tools
    'get_scoreboard': { sport: 'football', league: 'nfl' },
    'get_odds': { sport: 'football', league: 'nfl' },
    'get_team': { team_id: 'test-team' },
    'get_schedule': { sport: 'football', league: 'nfl' },
    'get_standings': { sport: 'football', league: 'nfl' },
    'get_player_stats': { athlete_id: 'test-athlete' },
    'get_game_details': { game_id: 'test-game' },
    'get_news': { sport: 'football' },
    'get_injuries': { sport: 'football' },
    'get_transactions': { sport: 'football' },
    'get_rankings': { sport: 'football' },
    'get_draft_info': { sport: 'football' },
    'get_season_info': { sport: 'football' },
    'get_awards': { sport: 'football' },
    'get_live_updates': { game_id: 'test-game' },
    'get_historical_data': { sport: 'football' },
    'get_venue_info': { venue_id: 'test-venue' },
    'get_broadcast_info': { game_id: 'test-game' },
    
    // The Odds API Tools
    'get_the_odds_sports': { all: false },
    'get_the_odds': { sport: 'americanfootball_nfl' },
    'get_the_odds_history': { sport: 'americanfootball_nfl' },
    'get_the_odds_event': { event_id: 'test-event' },
    
    // Fantasy Sports Tools
    'get_fantasy_league': { league_id: 'test-league' },
    'get_fantasy_roster': { team_id: 'test-team' },
    'get_fantasy_matchups': { league_id: 'test-league' },
    'get_fantasy_player_stats': { player_id: 'test-player' },
    
    // Search & Discovery Tools
    'search_content': { query: 'test query' },
    'get_trending_topics': { sport: 'football' },
    'get_related_content': { content_id: 'test-content' },
    'get_content_recommendations': { user_id: 'test-user' },
    
    // Advanced Analytics Tools
    'get_player_bio': { athlete_id: 'test-athlete' },
    'get_player_comparison': { athlete_ids: ['test-athlete-1', 'test-athlete-2'] },
    'get_team_analytics': { team_id: 'test-team' },
    'get_performance_predictions': { athlete_id: 'test-athlete' },
    
    // Media & Content Tools
    'get_venue_details': { venue_id: 'test-venue' },
    'get_broadcast_schedule': { sport: 'football' },
    'get_media_content': { content_type: 'article' },
    'get_social_media_feed': { platform: 'twitter' },
    'get_content_analytics': { content_id: 'test-content' },
    
    // Weather Integration Tools
    'get_current_weather': { location: 'New York' },
    'get_weather_forecast': { location: 'New York' },
    'get_weather_alerts': { location: 'New York' },
    'get_historical_weather': { location: 'New York' },
    'get_weather_for_sports_events': { location: 'New York' }
  };
  
  return testArgsMap[toolName] || {};
}
