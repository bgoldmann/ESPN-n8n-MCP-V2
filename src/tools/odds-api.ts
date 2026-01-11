// ESPN MCP Server v2.0 - The Odds API Integration

import { z } from 'zod';
import { HttpClient } from '../lib/http';
import { cacheManager } from '../lib/cache';
import { rateLimiter } from '../lib/rate-limiter';
import { validateInput } from '../lib/validation';
import { MCPTool, TheOddsAPIResponse } from '../types';

const httpClient = new HttpClient({
  baseUrl: process.env.THE_ODDS_API_BASE_URL || 'https://api.the-odds-api.com/v4',
  timeout: 15000,
  retries: 3,
});

// Tool 19: Get Sports from The Odds API
export const getTheOddsSports: MCPTool = {
  name: 'get_the_odds_sports',
  description: 'Get list of available sports from The Odds API with active betting markets',
  inputSchema: z.object({
    all: z.boolean().optional().default(false),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        all: z.boolean().optional().default(false),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('odds', 'sports')) {
        throw new Error('Rate limit exceeded for odds sports requests');
      }

      // Check cache first
      const cacheKey = `the_odds_sports:${validatedArgs.all}`;
      const cached = cacheManager.get('odds', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `${process.env.THE_ODDS_API_BASE_URL || 'https://api.the-odds-api.com/v4'}/sports`;
      if (validatedArgs.all) {
        url += '?all=true';
      }

      // Add API key as query parameter
      const fullUrl = `${url}?apiKey=${process.env.THE_ODDS_API_KEY || ''}`;

      // Make request
      const response = await httpClient.request<any[]>(fullUrl);
      
      // Cache response
      cacheManager.set('odds', cacheKey, response, 86400000); // 24 hour cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get odds sports: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 20: Get Odds from The Odds API
export const getTheOdds: MCPTool = {
  name: 'get_the_odds',
  description: 'Get comprehensive betting odds from 250+ bookmakers including moneyline, spreads, and totals',
  inputSchema: z.object({
    sport: z.enum([
      'americanfootball_nfl', 'americanfootball_ncaaf', 'basketball_nba', 'basketball_ncaab',
      'baseball_mlb', 'hockey_nhl', 'soccer_epl', 'soccer_uefa_champs_league',
      'tennis_atp', 'golf_pga'
    ]),
    regions: z.enum(['us', 'uk', 'eu', 'au']).optional().default('us'),
    markets: z.enum(['h2h', 'spreads', 'totals']).optional().default('h2h'),
    date_format: z.enum(['iso', 'unix']).optional().default('iso'),
    odds_format: z.enum(['american', 'decimal', 'fractional']).optional().default('american'),
    commence_time_from: z.string().optional(),
    commence_time_to: z.string().optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum([
          'americanfootball_nfl', 'americanfootball_ncaaf', 'basketball_nba', 'basketball_ncaab',
          'baseball_mlb', 'hockey_nhl', 'soccer_epl', 'soccer_uefa_champs_league',
          'tennis_atp', 'golf_pga'
        ]),
        regions: z.enum(['us', 'uk', 'eu', 'au']).optional().default('us'),
        markets: z.enum(['h2h', 'spreads', 'totals']).optional().default('h2h'),
        date_format: z.enum(['iso', 'unix']).optional().default('iso'),
        odds_format: z.enum(['american', 'decimal', 'fractional']).optional().default('american'),
        commence_time_from: z.string().optional(),
        commence_time_to: z.string().optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('odds', 'odds')) {
        throw new Error('Rate limit exceeded for odds requests');
      }

      // Check cache first
      const cacheKey = `the_odds:${validatedArgs.sport}:${validatedArgs.regions}:${validatedArgs.markets}`;
      const cached = cacheManager.get('odds', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `${process.env.THE_ODDS_API_BASE_URL || 'https://api.the-odds-api.com/v4'}/sports/${validatedArgs.sport}/odds`;

      const params = new URLSearchParams();
      params.append('regions', validatedArgs.regions);
      params.append('markets', validatedArgs.markets);
      params.append('dateFormat', validatedArgs.date_format);
      params.append('oddsFormat', validatedArgs.odds_format);
      
      if (validatedArgs.commence_time_from) {
        params.append('commenceTimeFrom', validatedArgs.commence_time_from);
      }
      if (validatedArgs.commence_time_to) {
        params.append('commenceTimeTo', validatedArgs.commence_time_to);
      }

      // Add API key to params
      params.append('apiKey', process.env.THE_ODDS_API_KEY || '');
      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any[]>(fullUrl);
      
      // Transform response to our format
      const transformedResponse = response.map(event => ({
        event_id: event.id,
        sport: event.sport_key,
        sport_title: event.sport_title,
        commence_time: event.commence_time,
        home_team: event.home_team,
        away_team: event.away_team,
        bookmakers: event.bookmakers.map(bookmaker => ({
          key: bookmaker.key,
          title: bookmaker.title,
          last_update: bookmaker.last_update,
          markets: bookmaker.markets.map(market => ({
            key: market.key,
            last_update: market.last_update,
            outcomes: market.outcomes.map(outcome => ({
              name: outcome.name,
              price: outcome.price,
              point: outcome.point,
            })),
          })),
        })),
      }));

      // Cache response
      cacheManager.set('odds', cacheKey, transformedResponse, 30000); // 30 second cache
      
      return transformedResponse;
    } catch (error) {
      throw new Error(`Failed to get odds: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 21: Get Odds History from The Odds API
export const getTheOddsHistory: MCPTool = {
  name: 'get_the_odds_history',
  description: 'Get historical odds data to track line movement and betting trends over time',
  inputSchema: z.object({
    sport: z.enum([
      'americanfootball_nfl', 'americanfootball_ncaaf', 'basketball_nba', 'basketball_ncaab',
      'baseball_mlb', 'hockey_nhl', 'soccer_epl', 'soccer_uefa_champs_league',
      'tennis_atp', 'golf_pga'
    ]),
    regions: z.enum(['us', 'uk', 'eu', 'au']).optional().default('us'),
    markets: z.enum(['h2h', 'spreads', 'totals']).optional().default('h2h'),
    date_format: z.enum(['iso', 'unix']).optional().default('iso'),
    odds_format: z.enum(['american', 'decimal', 'fractional']).optional().default('american'),
    commence_time_from: z.string(),
    commence_time_to: z.string(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum([
          'americanfootball_nfl', 'americanfootball_ncaaf', 'basketball_nba', 'basketball_ncaab',
          'baseball_mlb', 'hockey_nhl', 'soccer_epl', 'soccer_uefa_champs_league',
          'tennis_atp', 'golf_pga'
        ]),
        regions: z.enum(['us', 'uk', 'eu', 'au']).optional().default('us'),
        markets: z.enum(['h2h', 'spreads', 'totals']).optional().default('h2h'),
        date_format: z.enum(['iso', 'unix']).optional().default('iso'),
        odds_format: z.enum(['american', 'decimal', 'fractional']).optional().default('american'),
        commence_time_from: z.string(),
        commence_time_to: z.string(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('odds', 'odds_history')) {
        throw new Error('Rate limit exceeded for odds history requests');
      }

      // Check cache first
      const cacheKey = `the_odds_history:${validatedArgs.sport}:${validatedArgs.regions}:${validatedArgs.markets}:${validatedArgs.commence_time_from}:${validatedArgs.commence_time_to}`;
      const cached = cacheManager.get('odds', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `${process.env.THE_ODDS_API_BASE_URL || 'https://api.the-odds-api.com/v4'}/sports/${validatedArgs.sport}/odds-history`;

      const params = new URLSearchParams();
      params.append('regions', validatedArgs.regions);
      params.append('markets', validatedArgs.markets);
      params.append('dateFormat', validatedArgs.date_format);
      params.append('oddsFormat', validatedArgs.odds_format);
      params.append('commenceTimeFrom', validatedArgs.commence_time_from);
      params.append('commenceTimeTo', validatedArgs.commence_time_to);

      // Add API key to params
      params.append('apiKey', process.env.THE_ODDS_API_KEY || '');
      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any[]>(fullUrl);
      
      // Cache response
      cacheManager.set('odds', cacheKey, response, 300000); // 5 minute cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get odds history: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 22: Get Event Odds from The Odds API
export const getTheOddsEvent: MCPTool = {
  name: 'get_the_odds_event',
  description: 'Get odds for a specific event with detailed bookmaker comparisons and line movement',
  inputSchema: z.object({
    event_id: z.string().min(1),
    regions: z.enum(['us', 'uk', 'eu', 'au']).optional().default('us'),
    markets: z.enum(['h2h', 'spreads', 'totals']).optional().default('h2h'),
    date_format: z.enum(['iso', 'unix']).optional().default('iso'),
    odds_format: z.enum(['american', 'decimal', 'fractional']).optional().default('american'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        event_id: z.string().min(1),
        regions: z.enum(['us', 'uk', 'eu', 'au']).optional().default('us'),
        markets: z.enum(['h2h', 'spreads', 'totals']).optional().default('h2h'),
        date_format: z.enum(['iso', 'unix']).optional().default('iso'),
        odds_format: z.enum(['american', 'decimal', 'fractional']).optional().default('american'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('odds', 'event_odds')) {
        throw new Error('Rate limit exceeded for event odds requests');
      }

      // Check cache first
      const cacheKey = `the_odds_event:${validatedArgs.event_id}:${validatedArgs.regions}:${validatedArgs.markets}`;
      const cached = cacheManager.get('odds', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `${process.env.THE_ODDS_API_BASE_URL || 'https://api.the-odds-api.com/v4'}/sports/${validatedArgs.event_id}/odds`;

      const params = new URLSearchParams();
      params.append('regions', validatedArgs.regions);
      params.append('markets', validatedArgs.markets);
      params.append('dateFormat', validatedArgs.date_format);
      params.append('oddsFormat', validatedArgs.odds_format);

      // Add API key to params
      params.append('apiKey', process.env.THE_ODDS_API_KEY || '');
      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<TheOddsAPIResponse>(fullUrl);
      
      // Cache response
      cacheManager.set('odds', cacheKey, response, 30000); // 30 second cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get event odds: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export all odds API tools
export const oddsApiTools: MCPTool[] = [
  getTheOddsSports,
  getTheOdds,
  getTheOddsHistory,
  getTheOddsEvent,
];
