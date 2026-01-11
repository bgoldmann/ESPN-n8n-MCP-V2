// ESPN MCP Server v2.0 - Fantasy Sports Tools

import { z } from 'zod';
import { HttpClient } from '../lib/http';
import { cacheManager } from '../lib/cache';
import { rateLimiter } from '../lib/rate-limiter';
import { validateInput } from '../lib/validation';
import { MCPTool, FantasyLeagueResponse } from '../types';

const httpClient = new HttpClient({
  baseUrl: 'https://fantasy.espn.com/apis/v3/games',
  timeout: 15000,
  retries: 3,
});

// Tool 23: Get Fantasy League
export const getFantasyLeague: MCPTool = {
  name: 'get_fantasy_league',
  description: 'Get comprehensive fantasy league information including settings, teams, and standings',
  inputSchema: z.object({
    league_id: z.string().min(1),
    season: z.number().min(2000).max(2030).optional(),
    sport: z.enum(['ffl', 'fba', 'fbl', 'fhl']).optional().default('ffl'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        league_id: z.string().min(1),
        season: z.number().min(2000).max(2030).optional(),
        sport: z.enum(['ffl', 'fba', 'fbl', 'fhl']).optional().default('ffl'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('fantasy', 'league')) {
        throw new Error('Rate limit exceeded for fantasy league requests');
      }

      // Check cache first
      const cacheKey = `fantasy_league:${validatedArgs.league_id}:${validatedArgs.season || 'current'}`;
      const cached = cacheManager.get('fantasy', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const season = validatedArgs.season || new Date().getFullYear();
      const url = `/${validatedArgs.sport}/seasons/${season}/segments/0/leagues/${validatedArgs.league_id}`;

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Transform response to our FantasyLeagueResponse format
      const fantasyResponse: FantasyLeagueResponse = {
        league_id: response.id || validatedArgs.league_id,
        season: season,
        settings: {
          name: response.settings?.name || 'Unknown League',
          scoring_type: response.settings?.scoringSettings?.scoringType || 'standard',
          roster_size: response.settings?.rosterSettings?.totalRosterSize || 0,
          bench_size: response.settings?.rosterSettings?.benchSize || 0,
        },
        teams: response.teams?.map((team: any) => ({
          team_id: team.id,
          name: team.name,
          owner: team.owners?.[0]?.displayName || 'Unknown',
          record: {
            wins: team.record?.overall?.wins || 0,
            losses: team.record?.overall?.losses || 0,
            ties: team.record?.overall?.ties || 0,
          },
        })) || [],
      };

      // Cache response
      cacheManager.set('fantasy', cacheKey, fantasyResponse, 300000); // 5 minute cache
      
      return fantasyResponse;
    } catch (error) {
      throw new Error(`Failed to get fantasy league: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 24: Get Fantasy Roster
export const getFantasyRoster: MCPTool = {
  name: 'get_fantasy_roster',
  description: 'Get detailed roster information for a specific fantasy team including players and positions',
  inputSchema: z.object({
    league_id: z.string().min(1),
    team_id: z.string().min(1),
    season: z.number().min(2000).max(2030).optional(),
    sport: z.enum(['ffl', 'fba', 'fbl', 'fhl']).optional().default('ffl'),
    week: z.number().min(1).max(20).optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        league_id: z.string().min(1),
        team_id: z.string().min(1),
        season: z.number().min(2000).max(2030).optional(),
        sport: z.enum(['ffl', 'fba', 'fbl', 'fhl']).optional().default('ffl'),
        week: z.number().min(1).max(20).optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('fantasy', 'roster')) {
        throw new Error('Rate limit exceeded for fantasy roster requests');
      }

      // Check cache first
      const cacheKey = `fantasy_roster:${validatedArgs.league_id}:${validatedArgs.team_id}:${validatedArgs.season || 'current'}:${validatedArgs.week || 'current'}`;
      const cached = cacheManager.get('fantasy', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const season = validatedArgs.season || new Date().getFullYear();
      const week = validatedArgs.week || 1;
      const url = `/${validatedArgs.sport}/seasons/${season}/segments/0/leagues/${validatedArgs.league_id}/teams/${validatedArgs.team_id}?view=roster&scoringPeriodId=${week}`;

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Transform response
      const rosterResponse = {
        league_id: validatedArgs.league_id,
        team_id: validatedArgs.team_id,
        season: season,
        week: week,
        team_name: response.name || 'Unknown Team',
        roster: response.roster?.entries?.map((entry: any) => ({
          player_id: entry.playerId,
          player_name: entry.playerPoolEntry?.player?.fullName || 'Unknown Player',
          position: entry.playerPoolEntry?.player?.defaultPositionId || 'UNK',
          status: entry.playerPoolEntry?.player?.injuryStatus || 'healthy',
          stats: entry.playerPoolEntry?.player?.stats || [],
        })) || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('fantasy', cacheKey, rosterResponse, 60000); // 1 minute cache
      
      return rosterResponse;
    } catch (error) {
      throw new Error(`Failed to get fantasy roster: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 25: Get Fantasy Matchups
export const getFantasyMatchups: MCPTool = {
  name: 'get_fantasy_matchups',
  description: 'Get current and upcoming fantasy matchups with scores and projections',
  inputSchema: z.object({
    league_id: z.string().min(1),
    season: z.number().min(2000).max(2030).optional(),
    sport: z.enum(['ffl', 'fba', 'fbl', 'fhl']).optional().default('ffl'),
    week: z.number().min(1).max(20).optional(),
    matchup_period: z.number().optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        league_id: z.string().min(1),
        season: z.number().min(2000).max(2030).optional(),
        sport: z.enum(['ffl', 'fba', 'fbl', 'fhl']).optional().default('ffl'),
        week: z.number().min(1).max(20).optional(),
        matchup_period: z.number().optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('fantasy', 'matchups')) {
        throw new Error('Rate limit exceeded for fantasy matchups requests');
      }

      // Check cache first
      const cacheKey = `fantasy_matchups:${validatedArgs.league_id}:${validatedArgs.season || 'current'}:${validatedArgs.week || 'current'}`;
      const cached = cacheManager.get('fantasy', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const season = validatedArgs.season || new Date().getFullYear();
      const week = validatedArgs.week || 1;
      let url = `/${validatedArgs.sport}/seasons/${season}/segments/0/leagues/${validatedArgs.league_id}`;
      
      if (validatedArgs.matchup_period) {
        url += `?view=mMatchup&scoringPeriodId=${validatedArgs.matchup_period}`;
      } else {
        url += `?view=mMatchup&scoringPeriodId=${week}`;
      }

      // Make request
      const response = await httpClient.request<any>(url);
      
      // Transform response
      const matchupsResponse = {
        league_id: validatedArgs.league_id,
        season: season,
        week: week,
        matchup_period: validatedArgs.matchup_period || week,
        matchups: response.schedule?.map((matchup: any) => ({
          matchup_id: matchup.id,
          home_team: {
            team_id: matchup.home?.teamId,
            team_name: matchup.home?.team?.name || 'Unknown',
            score: matchup.home?.totalPoints || 0,
            projected_score: matchup.home?.projectedTotalPoints || 0,
          },
          away_team: {
            team_id: matchup.away?.teamId,
            team_name: matchup.away?.team?.name || 'Unknown',
            score: matchup.away?.totalPoints || 0,
            projected_score: matchup.away?.projectedTotalPoints || 0,
          },
          status: matchup.status || 'scheduled',
          matchup_period_id: matchup.matchupPeriodId,
        })) || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('fantasy', cacheKey, matchupsResponse, 60000); // 1 minute cache
      
      return matchupsResponse;
    } catch (error) {
      throw new Error(`Failed to get fantasy matchups: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 26: Get Fantasy Player Stats
export const getFantasyPlayerStats: MCPTool = {
  name: 'get_fantasy_player_stats',
  description: 'Get fantasy-specific player statistics and projections for roster decisions',
  inputSchema: z.object({
    player_id: z.string().min(1),
    season: z.number().min(2000).max(2030).optional(),
    sport: z.enum(['ffl', 'fba', 'fbl', 'fhl']).optional().default('ffl'),
    week: z.number().min(1).max(20).optional(),
    stat_type: z.enum(['season', 'week', 'projection', 'all']).optional().default('all'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        player_id: z.string().min(1),
        season: z.number().min(2000).max(2030).optional(),
        sport: z.enum(['ffl', 'fba', 'fbl', 'fhl']).optional().default('ffl'),
        week: z.number().min(1).max(20).optional(),
        stat_type: z.enum(['season', 'week', 'projection', 'all']).optional().default('all'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('fantasy', 'player_stats')) {
        throw new Error('Rate limit exceeded for fantasy player stats requests');
      }

      // Check cache first
      const cacheKey = `fantasy_player_stats:${validatedArgs.player_id}:${validatedArgs.season || 'current'}:${validatedArgs.week || 'current'}`;
      const cached = cacheManager.get('fantasy', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const season = validatedArgs.season || new Date().getFullYear();
      const week = validatedArgs.week || 1;
      const url = `/${validatedArgs.sport}/seasons/${season}/segments/0/players/${validatedArgs.player_id}`;

      const params = new URLSearchParams();
      if (validatedArgs.stat_type && validatedArgs.stat_type !== 'all') {
        params.append('view', `stats_${validatedArgs.stat_type}`);
      } else {
        params.append('view', 'stats');
      }
      if (validatedArgs.week) {
        params.append('scoringPeriodId', validatedArgs.week.toString());
      }
      
      const fullUrl = params.toString() ? `${url}?${params.toString()}` : url;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const playerStatsResponse = {
        player_id: validatedArgs.player_id,
        season: season,
        week: validatedArgs.week,
        player_name: response.player?.fullName || 'Unknown Player',
        position: response.player?.defaultPositionId || 'UNK',
        team: response.player?.proTeamId || 'UNK',
        stats: {
          season: response.player?.stats?.filter((stat: any) => stat.seasonId === season) || [],
          week: validatedArgs.week ? response.player?.stats?.filter((stat: any) => stat.scoringPeriodId === validatedArgs.week) || [] : [],
          projections: response.player?.projections || [],
        },
        injury_status: response.player?.injuryStatus || 'healthy',
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('fantasy', cacheKey, playerStatsResponse, 60000); // 1 minute cache
      
      return playerStatsResponse;
    } catch (error) {
      throw new Error(`Failed to get fantasy player stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export all fantasy sports tools
export const fantasySportsTools: MCPTool[] = [
  getFantasyLeague,
  getFantasyRoster,
  getFantasyMatchups,
  getFantasyPlayerStats,
];
