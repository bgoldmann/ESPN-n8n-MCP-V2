// ESPN MCP Server v2.0 - Advanced Analytics Tools

import { z } from 'zod';
import { HttpClient } from '../lib/http';
import { cacheManager } from '../lib/cache';
import { rateLimiter } from '../lib/rate-limiter';
import { validateInput } from '../lib/validation';
import { MCPTool, PlayerBioResponse } from '../types';

const httpClient = new HttpClient({
  baseUrl: 'https://site.api.espn.com/apis/site/v2/sports',
  timeout: 15000,
  retries: 3,
});

// Tool 31: Get Player Bio
export const getPlayerBio: MCPTool = {
  name: 'get_player_bio',
  description: 'Get comprehensive player biography including personal information, career highlights, and achievements',
  inputSchema: z.object({
    athlete_id: z.string().min(1),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    include_stats: z.boolean().optional().default(true),
    include_achievements: z.boolean().optional().default(true),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        athlete_id: z.string().min(1),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        include_stats: z.boolean().optional().default(true),
        include_achievements: z.boolean().optional().default(true),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'player_bio')) {
        throw new Error('Rate limit exceeded for player bio requests');
      }

      // Check cache first
      const cacheKey = `player_bio:${validatedArgs.athlete_id}:${validatedArgs.sport || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '';
      if (validatedArgs.sport) {
        url = `/${validatedArgs.sport}/athletes/${validatedArgs.athlete_id}`;
      } else {
        url = `/athletes/${validatedArgs.athlete_id}`;
      }

      const params = new URLSearchParams();
      if (validatedArgs.include_stats) {
        params.append('includeStats', 'true');
      }
      if (validatedArgs.include_achievements) {
        params.append('includeAchievements', 'true');
      }
      
      const fullUrl = params.toString() ? `${url}?${params.toString()}` : url;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response to our PlayerBioResponse format
      const playerBioResponse: PlayerBioResponse = {
        athlete_id: response.athlete?.id || validatedArgs.athlete_id,
        name: response.athlete?.name || 'Unknown Player',
        position: response.athlete?.position || 'Unknown',
        team: response.athlete?.team?.name || 'Unknown Team',
        personal_info: {
          height: response.athlete?.height || 'Unknown',
          weight: response.athlete?.weight || 'Unknown',
          age: response.athlete?.age || 0,
          college: response.athlete?.college || 'Unknown',
          draft_year: response.athlete?.draftYear || 0,
        },
        career_highlights: response.athlete?.highlights || [],
      };

      // Cache response
      cacheManager.set('sports', cacheKey, playerBioResponse, 86400000); // 24 hour cache
      
      return playerBioResponse;
    } catch (error) {
      throw new Error(`Failed to get player bio: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 32: Get Player Comparison
export const getPlayerComparison: MCPTool = {
  name: 'get_player_comparison',
  description: 'Compare multiple players across various statistics and metrics',
  inputSchema: z.object({
    player_ids: z.array(z.string().min(1)).min(2).max(10),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
    season: z.string().optional(),
    season_type: z.enum(['regular', 'playoff', 'career']).optional().default('regular'),
    metrics: z.array(z.string()).optional(),
    stat_type: z.enum(['season', 'game', 'career']).optional().default('season'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        player_ids: z.array(z.string().min(1)).min(2).max(10),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
        season: z.string().optional(),
        season_type: z.enum(['regular', 'playoff', 'career']).optional().default('regular'),
        metrics: z.array(z.string()).optional(),
        stat_type: z.enum(['season', 'game', 'career']).optional().default('season'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'player_comparison')) {
        throw new Error('Rate limit exceeded for player comparison requests');
      }

      // Check cache first
      const cacheKey = `player_comparison:${validatedArgs.player_ids.join(',')}:${validatedArgs.sport}:${validatedArgs.season || 'current'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `/${validatedArgs.sport}/players/compare`;

      const params = new URLSearchParams();
      params.append('playerIds', validatedArgs.player_ids.join(','));
      if (validatedArgs.season) {
        params.append('season', validatedArgs.season);
      }
      if (validatedArgs.season_type) {
        params.append('seasonType', validatedArgs.season_type);
      }
      if (validatedArgs.metrics) {
        params.append('metrics', validatedArgs.metrics.join(','));
      }
      if (validatedArgs.stat_type) {
        params.append('statType', validatedArgs.stat_type);
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const comparisonResponse = {
        sport: validatedArgs.sport,
        season: validatedArgs.season,
        season_type: validatedArgs.season_type,
        stat_type: validatedArgs.stat_type,
        players: response.players?.map((player: any) => ({
          player_id: player.id,
          name: player.name,
          position: player.position,
          team: player.team?.name,
          stats: player.stats || {},
          comparison_rank: player.comparisonRank || 0,
        })) || [],
        metrics: response.metrics || [],
        comparison_summary: response.summary || {},
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('sports', cacheKey, comparisonResponse, 300000); // 5 minute cache
      
      return comparisonResponse;
    } catch (error) {
      throw new Error(`Failed to get player comparison: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 33: Get Team Analytics
export const getTeamAnalytics: MCPTool = {
  name: 'get_team_analytics',
  description: 'Get advanced team analytics including performance metrics, trends, and statistical insights',
  inputSchema: z.object({
    team_id: z.string().min(1),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
    season: z.string().optional(),
    season_type: z.enum(['regular', 'playoff', 'all']).optional().default('regular'),
    analytics_type: z.enum(['offensive', 'defensive', 'special_teams', 'overall']).optional().default('overall'),
    time_period: z.enum(['season', 'month', 'week', 'last_10_games']).optional().default('season'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        team_id: z.string().min(1),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
        season: z.string().optional(),
        season_type: z.enum(['regular', 'playoff', 'all']).optional().default('regular'),
        analytics_type: z.enum(['offensive', 'defensive', 'special_teams', 'overall']).optional().default('overall'),
        time_period: z.enum(['season', 'month', 'week', 'last_10_games']).optional().default('season'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'team_analytics')) {
        throw new Error('Rate limit exceeded for team analytics requests');
      }

      // Check cache first
      const cacheKey = `team_analytics:${validatedArgs.team_id}:${validatedArgs.sport}:${validatedArgs.season || 'current'}:${validatedArgs.analytics_type}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `/${validatedArgs.sport}/teams/${validatedArgs.team_id}/analytics`;

      const params = new URLSearchParams();
      if (validatedArgs.season) {
        params.append('season', validatedArgs.season);
      }
      if (validatedArgs.season_type) {
        params.append('seasonType', validatedArgs.season_type);
      }
      if (validatedArgs.analytics_type) {
        params.append('analyticsType', validatedArgs.analytics_type);
      }
      if (validatedArgs.time_period) {
        params.append('timePeriod', validatedArgs.time_period);
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const analyticsResponse = {
        team_id: validatedArgs.team_id,
        sport: validatedArgs.sport,
        season: validatedArgs.season,
        season_type: validatedArgs.season_type,
        analytics_type: validatedArgs.analytics_type,
        time_period: validatedArgs.time_period,
        team_name: response.team?.name || 'Unknown Team',
        analytics: {
          offensive: response.analytics?.offensive || {},
          defensive: response.analytics?.defensive || {},
          special_teams: response.analytics?.specialTeams || {},
          overall: response.analytics?.overall || {},
        },
        trends: response.trends || [],
        rankings: response.rankings || {},
        insights: response.insights || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('sports', cacheKey, analyticsResponse, 300000); // 5 minute cache
      
      return analyticsResponse;
    } catch (error) {
      throw new Error(`Failed to get team analytics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 34: Get Performance Predictions
export const getPerformancePredictions: MCPTool = {
  name: 'get_performance_predictions',
  description: 'Get AI-powered performance predictions for players and teams based on historical data and trends',
  inputSchema: z.object({
    entity_id: z.string().min(1),
    entity_type: z.enum(['player', 'team']),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
    prediction_type: z.enum(['next_game', 'season', 'career']).optional().default('next_game'),
    metrics: z.array(z.string()).optional(),
    confidence_threshold: z.number().min(0).max(1).optional().default(0.7),
    include_factors: z.boolean().optional().default(true),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        entity_id: z.string().min(1),
        entity_type: z.enum(['player', 'team']),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']),
        prediction_type: z.enum(['next_game', 'season', 'career']).optional().default('next_game'),
        metrics: z.array(z.string()).optional(),
        confidence_threshold: z.number().min(0).max(1).optional().default(0.7),
        include_factors: z.boolean().optional().default(true),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'predictions')) {
        throw new Error('Rate limit exceeded for performance predictions requests');
      }

      // Check cache first
      const cacheKey = `performance_predictions:${validatedArgs.entity_id}:${validatedArgs.entity_type}:${validatedArgs.sport}:${validatedArgs.prediction_type}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `/${validatedArgs.sport}/${validatedArgs.entity_type}s/${validatedArgs.entity_id}/predictions`;

      const params = new URLSearchParams();
      params.append('predictionType', validatedArgs.prediction_type);
      if (validatedArgs.metrics) {
        params.append('metrics', validatedArgs.metrics.join(','));
      }
      params.append('confidenceThreshold', validatedArgs.confidence_threshold.toString());
      if (validatedArgs.include_factors) {
        params.append('includeFactors', 'true');
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const predictionsResponse = {
        entity_id: validatedArgs.entity_id,
        entity_type: validatedArgs.entity_type,
        sport: validatedArgs.sport,
        prediction_type: validatedArgs.prediction_type,
        entity_name: response.entity?.name || 'Unknown',
        predictions: response.predictions?.map((prediction: any) => ({
          metric: prediction.metric,
          predicted_value: prediction.predictedValue,
          confidence_score: prediction.confidenceScore,
          range: {
            min: prediction.range?.min || 0,
            max: prediction.range?.max || 0,
          },
          factors: prediction.factors || [],
          historical_comparison: prediction.historicalComparison || {},
        })) || [],
        model_info: {
          version: response.modelInfo?.version || '1.0',
          accuracy: response.modelInfo?.accuracy || 0,
          last_trained: response.modelInfo?.lastTrained || '',
        },
        factors: validatedArgs.include_factors ? response.factors || [] : [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('sports', cacheKey, predictionsResponse, 600000); // 10 minute cache
      
      return predictionsResponse;
    } catch (error) {
      throw new Error(`Failed to get performance predictions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export all advanced analytics tools
export const advancedAnalyticsTools: MCPTool[] = [
  getPlayerBio,
  getPlayerComparison,
  getTeamAnalytics,
  getPerformancePredictions,
];
