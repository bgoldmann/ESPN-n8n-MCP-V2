// ESPN MCP Server v2.0 - Core Sports Data Tools

import { z } from 'zod';
import { HttpClient } from '../lib/http';
import { cacheManager } from '../lib/cache';
import { rateLimiter } from '../lib/rate-limiter';
import { validateInput } from '../lib/validation';
import { 
  GetScoreboardSchema, 
  GetOddsSchema, 
  GetTeamSchema, 
  GetScheduleSchema 
} from '../lib/validation';
import { 
  ScoreboardResponse, 
  OddsResponse, 
  TeamResponse, 
  MCPTool 
} from '../types';

const httpClient = new HttpClient({
  baseUrl: 'https://site.api.espn.com/apis/site/v2/sports',
  timeout: 10000,
  retries: 3,
});

// Tool 1: Get Scoreboard
export const getScoreboard: MCPTool = {
  name: 'get_scoreboard',
  description: 'Get live and upcoming games across all sports with real-time scores and status updates',
  inputSchema: GetScoreboardSchema,
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(GetScoreboardSchema, args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'scoreboard')) {
        throw new Error('Rate limit exceeded for scoreboard requests');
      }

      // Check cache first
      const cacheKey = `scoreboard:${validatedArgs.sport}:${validatedArgs.league || 'all'}:${validatedArgs.date || 'today'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}`;
      if (validatedArgs.league) {
        url += `/${validatedArgs.league}`;
      }
      url += '/scoreboard';

      const params = new URLSearchParams();
      if (validatedArgs.date) {
        params.append('dates', validatedArgs.date);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<ScoreboardResponse>(url);
      
      // Cache response
      cacheManager.set('sports', cacheKey, response, 30000); // 30 second cache
      
      return response;
    } catch (error) {
      throw new Error(`Failed to get scoreboard: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 2: Get Odds
export const getOdds: MCPTool = {
  name: 'get_odds',
  description: 'Get comprehensive betting odds including moneyline, spread, and totals from multiple providers',
  inputSchema: GetOddsSchema,
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(GetOddsSchema, args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'odds')) {
        throw new Error('Rate limit exceeded for odds requests');
      }

      // Check cache first
      const cacheKey = `odds:${validatedArgs.sport}:${validatedArgs.league || 'all'}:${validatedArgs.event_id || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}`;
      if (validatedArgs.league) {
        url += `/${validatedArgs.league}`;
      }
      url += '/scoreboard';

      const params = new URLSearchParams();
      if (validatedArgs.date) {
        params.append('dates', validatedArgs.date);
      }
      if (validatedArgs.event_id) {
        params.append('event', validatedArgs.event_id);
      }
      params.append('odds', 'true');
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Transform response to our OddsResponse format
      const oddsResponse: OddsResponse[] = [];
      
      if (response.events) {
        for (const event of response.events) {
          if (event.odds && event.odds.length > 0) {
            for (const odds of event.odds) {
              oddsResponse.push({
                event_id: event.id,
                provider: {
                  name: odds.provider?.name || 'Unknown',
                  id: odds.provider?.id || 'unknown',
                  last_updated: odds.lastUpdated || new Date().toISOString(),
                },
                moneyline: {
                  home: odds.details?.moneyline?.home || 0,
                  away: odds.details?.moneyline?.away || 0,
                },
                spread: {
                  line: odds.details?.spread?.line || 0,
                  home_odds: odds.details?.spread?.home || 0,
                  away_odds: odds.details?.spread?.away || 0,
                },
                total: {
                  line: odds.details?.total?.line || 0,
                  over_odds: odds.details?.total?.over || 0,
                  under_odds: odds.details?.total?.under || 0,
                },
                timestamps: {
                  posted: odds.posted || new Date().toISOString(),
                  last_updated: odds.lastUpdated || new Date().toISOString(),
                },
              });
            }
          }
        }
      }

      // Cache response
      cacheManager.set('sports', cacheKey, oddsResponse, 30000); // 30 second cache
      
      return oddsResponse;
    } catch (error) {
      throw new Error(`Failed to get odds: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 3: Get Team Information
export const getTeam: MCPTool = {
  name: 'get_team',
  description: 'Get detailed team information including roster, standings, and statistics',
  inputSchema: GetTeamSchema,
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(GetTeamSchema, args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'team')) {
        throw new Error('Rate limit exceeded for team requests');
      }

      // Check cache first
      const cacheKey = `team:${validatedArgs.team_id}:${validatedArgs.sport || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '';
      if (validatedArgs.sport) {
        url = `/${validatedArgs.sport}/teams/${validatedArgs.team_id}`;
      } else {
        // Need to search for team across sports
        url = `/teams/${validatedArgs.team_id}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Transform response to our TeamResponse format
      const teamResponse: TeamResponse = {
        team_id: response.team?.id || validatedArgs.team_id,
        name: response.team?.name || 'Unknown Team',
        logos: response.team?.logos?.map((logo: any) => ({
          href: logo.href,
          width: logo.width,
          height: logo.height,
        })) || [],
        record: {
          wins: response.team?.record?.items?.[0]?.stats?.find((s: any) => s.name === 'wins')?.value || 0,
          losses: response.team?.record?.items?.[0]?.stats?.find((s: any) => s.name === 'losses')?.value || 0,
          ties: response.team?.record?.items?.[0]?.stats?.find((s: any) => s.name === 'ties')?.value || 0,
        },
        location: response.team?.location || 'Unknown',
        abbreviation: response.team?.abbreviation || 'UNK',
      };

      // Cache response
      cacheManager.set('sports', cacheKey, teamResponse, 300000); // 5 minute cache
      
      return teamResponse;
    } catch (error) {
      throw new Error(`Failed to get team: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 4: Get Schedule
export const getSchedule: MCPTool = {
  name: 'get_schedule',
  description: 'Get upcoming games and past results for teams or leagues with detailed matchup information',
  inputSchema: GetScheduleSchema,
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(GetScheduleSchema, args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'schedule')) {
        throw new Error('Rate limit exceeded for schedule requests');
      }

      // Check cache first
      const cacheKey = `schedule:${validatedArgs.sport}:${validatedArgs.league || 'all'}:${validatedArgs.team_id || 'all'}:${validatedArgs.date || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = `/${validatedArgs.sport}`;
      if (validatedArgs.league) {
        url += `/${validatedArgs.league}`;
      }
      
      if (validatedArgs.team_id) {
        url += `/teams/${validatedArgs.team_id}/schedule`;
      } else {
        url += '/scoreboard';
      }

      const params = new URLSearchParams();
      if (validatedArgs.date) {
        params.append('dates', validatedArgs.date);
      }
      if (validatedArgs.season) {
        params.append('season', validatedArgs.season);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Transform response
      const scheduleResponse = {
        sport: validatedArgs.sport,
        league: validatedArgs.league,
        team_id: validatedArgs.team_id,
        date: validatedArgs.date,
        season: validatedArgs.season,
        events: response.events || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('sports', cacheKey, scheduleResponse, 60000); // 1 minute cache
      
      return scheduleResponse;
    } catch (error) {
      throw new Error(`Failed to get schedule: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export all core sports tools
export const coreSportsTools: MCPTool[] = [
  getScoreboard,
  getOdds,
  getTeam,
  getSchedule,
];
