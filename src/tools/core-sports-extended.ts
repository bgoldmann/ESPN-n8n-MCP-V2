// ESPN MCP Server v2.0 - Extended Core Sports Data Tools

import { z } from 'zod';
import { HttpClient } from '../lib/http';
import { cacheManager } from '../lib/cache';
import { rateLimiter } from '../lib/rate-limiter';
import { validateInput } from '../lib/validation';
import { MCPTool } from '../types';

const httpClient = new HttpClient({
  baseUrl: 'https://site.api.espn.com/apis/site/v2/sports',
  timeout: 10000,
  retries: 3,
});

// Tool 5: Get Standings
export const getStandings: MCPTool = {
  name: 'get_standings',
  description: 'Get current league standings with win-loss records, win percentages, and playoff positioning',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
    league: z.string().optional(),
    season: z.string().optional(),
    season_type: z.enum(['regular', 'playoff']).optional().default('regular'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
        league: z.string().optional(),
        season: z.string().optional(),
        season_type: z.enum(['regular', 'playoff']).optional().default('regular'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'standings')) {
        throw new Error('Rate limit exceeded for standings requests');
      }

      // Check cache first
      const cacheKey = `standings:${validatedArgs.sport}:${validatedArgs.league || 'all'}:${validatedArgs.season || 'current'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}`;
      if (validatedArgs.league) {
        url += `/${validatedArgs.league}`;
      }
      url += '/standings';

      const params = new URLSearchParams();
      if (validatedArgs.season) {
        params.append('season', validatedArgs.season);
      }
      if (validatedArgs.season_type) {
        params.append('seasonType', validatedArgs.season_type);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Cache response
      cacheManager.set('sports', cacheKey, response, 300000); // 5 minute cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get standings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 6: Get Player Stats
export const getPlayerStats: MCPTool = {
  name: 'get_player_stats',
  description: 'Get comprehensive player statistics including season totals, averages, and career highs',
  inputSchema: z.object({
    athlete_id: z.string().min(1),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
    season: z.string().optional(),
    season_type: z.enum(['regular', 'playoff', 'career']).optional().default('regular'),
    stat_type: z.enum(['season', 'game', 'career']).optional().default('season'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        athlete_id: z.string().min(1),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
        season: z.string().optional(),
        season_type: z.enum(['regular', 'playoff', 'career']).optional().default('regular'),
        stat_type: z.enum(['season', 'game', 'career']).optional().default('season'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'player_stats')) {
        throw new Error('Rate limit exceeded for player stats requests');
      }

      // Check cache first
      const cacheKey = `player_stats:${validatedArgs.athlete_id}:${validatedArgs.sport}:${validatedArgs.season || 'current'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}/athletes/${validatedArgs.athlete_id}/stats`;

      const params = new URLSearchParams();
      if (validatedArgs.season) {
        params.append('season', validatedArgs.season);
      }
      if (validatedArgs.season_type) {
        params.append('seasonType', validatedArgs.season_type);
      }
      if (validatedArgs.stat_type) {
        params.append('statType', validatedArgs.stat_type);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Cache response
      cacheManager.set('sports', cacheKey, response, 60000); // 1 minute cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get player stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 7: Get Game Details
export const getGameDetails: MCPTool = {
  name: 'get_game_details',
  description: 'Get detailed game information including play-by-play, box score, and key statistics',
  inputSchema: z.object({
    event_id: z.string().min(1),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    include_plays: z.boolean().optional().default(true),
    include_box_score: z.boolean().optional().default(true),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        event_id: z.string().min(1),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        include_plays: z.boolean().optional().default(true),
        include_box_score: z.boolean().optional().default(true),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'game_details')) {
        throw new Error('Rate limit exceeded for game details requests');
      }

      // Check cache first
      const cacheKey = `game_details:${validatedArgs.event_id}:${validatedArgs.sport || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '';
      if (validatedArgs.sport) {
        url = `/${validatedArgs.sport}/events/${validatedArgs.event_id}`;
      } else {
        // Need to search for event across sports
        url = `/events/${validatedArgs.event_id}`;
      }

      const params = new URLSearchParams();
      if (validatedArgs.include_plays) {
        params.append('plays', 'true');
      }
      if (validatedArgs.include_box_score) {
        params.append('boxScore', 'true');
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Cache response
      cacheManager.set('sports', cacheKey, response, 30000); // 30 second cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get game details: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 8: Get News
export const getNews: MCPTool = {
  name: 'get_news',
  description: 'Get latest sports news, articles, and updates with filtering by sport, team, or athlete',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
    team: z.string().optional(),
    athlete: z.string().optional(),
    limit: z.number().min(1).max(50).optional().default(20),
    type: z.enum(['headlines', 'articles', 'videos', 'all']).optional().default('all'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
        team: z.string().optional(),
        athlete: z.string().optional(),
        limit: z.number().min(1).max(50).optional().default(20),
        type: z.enum(['headlines', 'articles', 'videos', 'all']).optional().default('all'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('news', 'news')) {
        throw new Error('Rate limit exceeded for news requests');
      }

      // Check cache first
      const cacheKey = `news:${validatedArgs.sport || 'all'}:${validatedArgs.team || 'all'}:${validatedArgs.athlete || 'all'}`;
      const cached = cacheManager.get('news', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = 'https://site.web.api.espn.com/apis/site/v2/sports';
      
      if (validatedArgs.sport) {
        url += `/${validatedArgs.sport}`;
      }
      url += '/news';

      const params = new URLSearchParams();
      if (validatedArgs.team) {
        params.append('team', validatedArgs.team);
      }
      if (validatedArgs.athlete) {
        params.append('athlete', validatedArgs.athlete);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }
      if (validatedArgs.type && validatedArgs.type !== 'all') {
        params.append('type', validatedArgs.type);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Cache response
      cacheManager.set('news', cacheKey, response, 60000); // 1 minute cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get news: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export extended core sports tools
export const extendedCoreSportsTools: MCPTool[] = [
  getStandings,
  getPlayerStats,
  getGameDetails,
  getNews,
];
