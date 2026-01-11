// ESPN MCP Server v2.0 - Complete Core Sports Data Tools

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

// Tool 9: Get Injuries
export const getInjuries: MCPTool = {
  name: 'get_injuries',
  description: 'Get current injury reports and status updates for players across all sports',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    team: z.string().optional(),
    status: z.enum(['active', 'inactive', 'questionable', 'doubtful', 'out']).optional(),
    limit: z.number().min(1).max(100).optional().default(50),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        team: z.string().optional(),
        status: z.enum(['active', 'inactive', 'questionable', 'doubtful', 'out']).optional(),
        limit: z.number().min(1).max(100).optional().default(50),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'injuries')) {
        throw new Error('Rate limit exceeded for injuries requests');
      }

      // Check cache first
      const cacheKey = `injuries:${validatedArgs.sport || 'all'}:${validatedArgs.team || 'all'}:${validatedArgs.status || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '';
      if (validatedArgs.sport) {
        url = `/${validatedArgs.sport}/injuries`;
      } else {
        url = '/injuries';
      }

      const params = new URLSearchParams();
      if (validatedArgs.team) {
        params.append('team', validatedArgs.team);
      }
      if (validatedArgs.status) {
        params.append('status', validatedArgs.status);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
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
      throw new Error(`Failed to get injuries: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 10: Get Transactions
export const getTransactions: MCPTool = {
  name: 'get_transactions',
  description: 'Get recent trades, signings, releases, and other roster moves across all sports',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    team: z.string().optional(),
    type: z.enum(['trade', 'signing', 'release', 'waiver', 'all']).optional().default('all'),
    limit: z.number().min(1).max(100).optional().default(50),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        team: z.string().optional(),
        type: z.enum(['trade', 'signing', 'release', 'waiver', 'all']).optional().default('all'),
        limit: z.number().min(1).max(100).optional().default(50),
        date_from: z.string().optional(),
        date_to: z.string().optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'transactions')) {
        throw new Error('Rate limit exceeded for transactions requests');
      }

      // Check cache first
      const cacheKey = `transactions:${validatedArgs.sport || 'all'}:${validatedArgs.team || 'all'}:${validatedArgs.type}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '';
      if (validatedArgs.sport) {
        url = `/${validatedArgs.sport}/transactions`;
      } else {
        url = '/transactions';
      }

      const params = new URLSearchParams();
      if (validatedArgs.team) {
        params.append('team', validatedArgs.team);
      }
      if (validatedArgs.type && validatedArgs.type !== 'all') {
        params.append('type', validatedArgs.type);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }
      if (validatedArgs.date_from) {
        params.append('dateFrom', validatedArgs.date_from);
      }
      if (validatedArgs.date_to) {
        params.append('dateTo', validatedArgs.date_to);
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
      throw new Error(`Failed to get transactions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 11: Get Rankings
export const getRankings: MCPTool = {
  name: 'get_rankings',
  description: 'Get power rankings, polls, and team/player rankings across various sports',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']),
    league: z.string().optional(),
    type: z.enum(['power_rankings', 'polls', 'individual', 'team']).optional().default('power_rankings'),
    week: z.number().optional(),
    season: z.string().optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']),
        league: z.string().optional(),
        type: z.enum(['power_rankings', 'polls', 'individual', 'team']).optional().default('power_rankings'),
        week: z.number().optional(),
        season: z.string().optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'rankings')) {
        throw new Error('Rate limit exceeded for rankings requests');
      }

      // Check cache first
      const cacheKey = `rankings:${validatedArgs.sport}:${validatedArgs.league || 'all'}:${validatedArgs.type}:${validatedArgs.week || 'current'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}`;
      if (validatedArgs.league) {
        url += `/${validatedArgs.league}`;
      }
      url += '/rankings';

      const params = new URLSearchParams();
      if (validatedArgs.type) {
        params.append('type', validatedArgs.type);
      }
      if (validatedArgs.week) {
        params.append('week', validatedArgs.week.toString());
      }
      if (validatedArgs.season) {
        params.append('season', validatedArgs.season);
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
      throw new Error(`Failed to get rankings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 12: Get Draft Information
export const getDraftInfo: MCPTool = {
  name: 'get_draft_info',
  description: 'Get draft information including picks, prospects, and draft order for various sports',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey']),
    year: z.number().min(2020).max(2030).optional(),
    round: z.number().min(1).max(10).optional(),
    team: z.string().optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey']),
        year: z.number().min(2020).max(2030).optional(),
        round: z.number().min(1).max(10).optional(),
        team: z.string().optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'draft')) {
        throw new Error('Rate limit exceeded for draft requests');
      }

      // Check cache first
      const cacheKey = `draft:${validatedArgs.sport}:${validatedArgs.year || 'current'}:${validatedArgs.round || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}/draft`;

      const params = new URLSearchParams();
      if (validatedArgs.year) {
        params.append('year', validatedArgs.year.toString());
      }
      if (validatedArgs.round) {
        params.append('round', validatedArgs.round.toString());
      }
      if (validatedArgs.team) {
        params.append('team', validatedArgs.team);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Cache response
      cacheManager.set('sports', cacheKey, response, 86400000); // 24 hour cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get draft info: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 13: Get Season Information
export const getSeasonInfo: MCPTool = {
  name: 'get_season_info',
  description: 'Get season information including start/end dates, playoff schedules, and championship details',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
    league: z.string().optional(),
    season: z.string().optional(),
    season_type: z.enum(['regular', 'playoff', 'championship', 'all']).optional().default('all'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
        league: z.string().optional(),
        season: z.string().optional(),
        season_type: z.enum(['regular', 'playoff', 'championship', 'all']).optional().default('all'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'season')) {
        throw new Error('Rate limit exceeded for season requests');
      }

      // Check cache first
      const cacheKey = `season:${validatedArgs.sport}:${validatedArgs.league || 'all'}:${validatedArgs.season || 'current'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}`;
      if (validatedArgs.league) {
        url += `/${validatedArgs.league}`;
      }
      url += '/season';

      const params = new URLSearchParams();
      if (validatedArgs.season) {
        params.append('season', validatedArgs.season);
      }
      if (validatedArgs.season_type && validatedArgs.season_type !== 'all') {
        params.append('seasonType', validatedArgs.season_type);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Cache response
      cacheManager.set('sports', cacheKey, response, 3600000); // 1 hour cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get season info: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 14: Get Awards
export const getAwards: MCPTool = {
  name: 'get_awards',
  description: 'Get award winners, nominees, and voting results for various sports awards',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
    league: z.string().optional(),
    year: z.number().min(2020).max(2030).optional(),
    award_type: z.enum(['mvp', 'rookie', 'defensive', 'coach', 'all']).optional().default('all'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
        league: z.string().optional(),
        year: z.number().min(2020).max(2030).optional(),
        award_type: z.enum(['mvp', 'rookie', 'defensive', 'coach', 'all']).optional().default('all'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'awards')) {
        throw new Error('Rate limit exceeded for awards requests');
      }

      // Check cache first
      const cacheKey = `awards:${validatedArgs.sport}:${validatedArgs.league || 'all'}:${validatedArgs.year || 'current'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}`;
      if (validatedArgs.league) {
        url += `/${validatedArgs.league}`;
      }
      url += '/awards';

      const params = new URLSearchParams();
      if (validatedArgs.year) {
        params.append('year', validatedArgs.year.toString());
      }
      if (validatedArgs.award_type && validatedArgs.award_type !== 'all') {
        params.append('awardType', validatedArgs.award_type);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Cache response
      cacheManager.set('sports', cacheKey, response, 86400000); // 24 hour cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get awards: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export complete core sports tools
export const completeCoreSportsTools: MCPTool[] = [
  getInjuries,
  getTransactions,
  getRankings,
  getDraftInfo,
  getSeasonInfo,
  getAwards,
];
