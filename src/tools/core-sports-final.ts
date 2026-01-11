// ESPN MCP Server v2.0 - Final Core Sports Data Tools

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

// Tool 15: Get Live Updates
export const getLiveUpdates: MCPTool = {
  name: 'get_live_updates',
  description: 'Get real-time live updates for ongoing games including scores, plays, and key moments',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    event_id: z.string().optional(),
    update_type: z.enum(['scores', 'plays', 'highlights', 'all']).optional().default('all'),
    limit: z.number().min(1).max(100).optional().default(50),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        event_id: z.string().optional(),
        update_type: z.enum(['scores', 'plays', 'highlights', 'all']).optional().default('all'),
        limit: z.number().min(1).max(100).optional().default(50),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'live_updates')) {
        throw new Error('Rate limit exceeded for live updates requests');
      }

      // Check cache first (shorter cache for live data)
      const cacheKey = `live_updates:${validatedArgs.sport || 'all'}:${validatedArgs.event_id || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '';
      if (validatedArgs.event_id) {
        url = `/events/${validatedArgs.event_id}/live`;
      } else if (validatedArgs.sport) {
        url = `/${validatedArgs.sport}/live`;
      } else {
        url = '/live';
      }

      const params = new URLSearchParams();
      if (validatedArgs.update_type && validatedArgs.update_type !== 'all') {
        params.append('updateType', validatedArgs.update_type);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Cache response (short cache for live data)
      cacheManager.set('sports', cacheKey, response, 10000); // 10 second cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get live updates: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 16: Get Historical Data
export const getHistoricalData: MCPTool = {
  name: 'get_historical_data',
  description: 'Get historical game results, statistics, and records for teams and players',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
    league: z.string().optional(),
    team: z.string().optional(),
    athlete: z.string().optional(),
    season: z.string().optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    data_type: z.enum(['games', 'stats', 'records', 'all']).optional().default('all'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
        league: z.string().optional(),
        team: z.string().optional(),
        athlete: z.string().optional(),
        season: z.string().optional(),
        date_from: z.string().optional(),
        date_to: z.string().optional(),
        data_type: z.enum(['games', 'stats', 'records', 'all']).optional().default('all'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'historical')) {
        throw new Error('Rate limit exceeded for historical data requests');
      }

      // Check cache first
      const cacheKey = `historical:${validatedArgs.sport}:${validatedArgs.league || 'all'}:${validatedArgs.team || 'all'}:${validatedArgs.season || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}`;
      if (validatedArgs.league) {
        url += `/${validatedArgs.league}`;
      }
      url += '/history';

      const params = new URLSearchParams();
      if (validatedArgs.team) {
        params.append('team', validatedArgs.team);
      }
      if (validatedArgs.athlete) {
        params.append('athlete', validatedArgs.athlete);
      }
      if (validatedArgs.season) {
        params.append('season', validatedArgs.season);
      }
      if (validatedArgs.date_from) {
        params.append('dateFrom', validatedArgs.date_from);
      }
      if (validatedArgs.date_to) {
        params.append('dateTo', validatedArgs.date_to);
      }
      if (validatedArgs.data_type && validatedArgs.data_type !== 'all') {
        params.append('dataType', validatedArgs.data_type);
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
      throw new Error(`Failed to get historical data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 17: Get Venue Information
export const getVenueInfo: MCPTool = {
  name: 'get_venue_info',
  description: 'Get detailed venue information including capacity, location, and facility details',
  inputSchema: z.object({
    venue_id: z.string().optional(),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        venue_id: z.string().optional(),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'venues')) {
        throw new Error('Rate limit exceeded for venue requests');
      }

      // Check cache first
      const cacheKey = `venues:${validatedArgs.venue_id || 'all'}:${validatedArgs.sport || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '';
      if (validatedArgs.venue_id) {
        url = `/venues/${validatedArgs.venue_id}`;
      } else {
        url = '/venues';
      }

      const params = new URLSearchParams();
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      if (validatedArgs.city) {
        params.append('city', validatedArgs.city);
      }
      if (validatedArgs.state) {
        params.append('state', validatedArgs.state);
      }
      if (validatedArgs.country) {
        params.append('country', validatedArgs.country);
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
      throw new Error(`Failed to get venue info: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 18: Get Broadcast Information
export const getBroadcastInfo: MCPTool = {
  name: 'get_broadcast_info',
  description: 'Get broadcast information including TV networks, streaming platforms, and commentators',
  inputSchema: z.object({
    event_id: z.string().optional(),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    date: z.string().optional(),
    network: z.string().optional(),
    type: z.enum(['tv', 'streaming', 'radio', 'all']).optional().default('all'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        event_id: z.string().optional(),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        date: z.string().optional(),
        network: z.string().optional(),
        type: z.enum(['tv', 'streaming', 'radio', 'all']).optional().default('all'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'broadcast')) {
        throw new Error('Rate limit exceeded for broadcast requests');
      }

      // Check cache first
      const cacheKey = `broadcast:${validatedArgs.event_id || 'all'}:${validatedArgs.sport || 'all'}:${validatedArgs.date || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '';
      if (validatedArgs.event_id) {
        url = `/events/${validatedArgs.event_id}/broadcast`;
      } else if (validatedArgs.sport) {
        url = `/${validatedArgs.sport}/broadcast`;
      } else {
        url = '/broadcast';
      }

      const params = new URLSearchParams();
      if (validatedArgs.date) {
        params.append('date', validatedArgs.date);
      }
      if (validatedArgs.network) {
        params.append('network', validatedArgs.network);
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
      cacheManager.set('sports', cacheKey, response, 300000); // 5 minute cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get broadcast info: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export final core sports tools
export const finalCoreSportsTools: MCPTool[] = [
  getLiveUpdates,
  getHistoricalData,
  getVenueInfo,
  getBroadcastInfo,
];
