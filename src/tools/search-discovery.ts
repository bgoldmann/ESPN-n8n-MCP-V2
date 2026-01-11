// ESPN MCP Server v2.0 - Search & Discovery Tools

import { z } from 'zod';
import { HttpClient } from '../lib/http';
import { cacheManager } from '../lib/cache';
import { rateLimiter } from '../lib/rate-limiter';
import { validateInput } from '../lib/validation';
import { MCPTool, SearchResponse } from '../types';

const httpClient = new HttpClient({
  baseUrl: 'https://site.web.api.espn.com/apis/site/v2/sports',
  timeout: 15000,
  retries: 3,
});

// Tool 27: Search Content
export const searchContent: MCPTool = {
  name: 'search_content',
  description: 'Search across ESPN content including athletes, teams, articles, videos, and games',
  inputSchema: z.object({
    query: z.string().min(1).max(100),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
    league: z.string().optional(),
    type: z.enum(['athlete', 'team', 'article', 'video', 'game']).optional(),
    limit: z.number().min(1).max(50).optional().default(20),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        query: z.string().min(1).max(100),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
        league: z.string().optional(),
        type: z.enum(['athlete', 'team', 'article', 'video', 'game']).optional(),
        limit: z.number().min(1).max(50).optional().default(20),
        date_from: z.string().optional(),
        date_to: z.string().optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('search', 'content')) {
        throw new Error('Rate limit exceeded for search requests');
      }

      // Check cache first
      const cacheKey = `search_content:${validatedArgs.query}:${validatedArgs.sport || 'all'}:${validatedArgs.type || 'all'}`;
      const cached = cacheManager.get('search', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '/search';
      
      const params = new URLSearchParams();
      params.append('q', validatedArgs.query);
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      if (validatedArgs.league) {
        params.append('league', validatedArgs.league);
      }
      if (validatedArgs.type) {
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

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response to our SearchResponse format
      const searchResponse: SearchResponse = {
        query: validatedArgs.query,
        results: response.results?.map((result: any) => ({
          type: result.type || 'unknown',
          title: result.title || 'Untitled',
          url: result.url || '',
          summary: result.summary || result.description || '',
          sport: result.sport || validatedArgs.sport,
          league: result.league || validatedArgs.league,
        })) || [],
        total_results: response.totalResults || 0,
        search_time: response.searchTime || 0,
      };

      // Cache response
      cacheManager.set('search', cacheKey, searchResponse, 300000); // 5 minute cache
      
      return searchResponse;
    } catch (error) {
      throw new Error(`Failed to search content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 28: Get Trending Topics
export const getTrendingTopics: MCPTool = {
  name: 'get_trending_topics',
  description: 'Get trending sports topics, stories, and viral content across ESPN platforms',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
    time_period: z.enum(['hour', 'day', 'week', 'month']).optional().default('day'),
    limit: z.number().min(1).max(50).optional().default(20),
    content_type: z.enum(['articles', 'videos', 'social', 'all']).optional().default('all'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
        time_period: z.enum(['hour', 'day', 'week', 'month']).optional().default('day'),
        limit: z.number().min(1).max(50).optional().default(20),
        content_type: z.enum(['articles', 'videos', 'social', 'all']).optional().default('all'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('search', 'trending')) {
        throw new Error('Rate limit exceeded for trending topics requests');
      }

      // Check cache first
      const cacheKey = `trending_topics:${validatedArgs.sport || 'all'}:${validatedArgs.time_period}:${validatedArgs.content_type}`;
      const cached = cacheManager.get('search', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '/trending';
      
      const params = new URLSearchParams();
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      params.append('timePeriod', validatedArgs.time_period);
      if (validatedArgs.content_type && validatedArgs.content_type !== 'all') {
        params.append('contentType', validatedArgs.content_type);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const trendingResponse = {
        sport: validatedArgs.sport,
        time_period: validatedArgs.time_period,
        content_type: validatedArgs.content_type,
        trending_topics: response.topics?.map((topic: any) => ({
          title: topic.title,
          description: topic.description,
          url: topic.url,
          engagement_score: topic.engagementScore || 0,
          content_type: topic.contentType,
          sport: topic.sport,
          timestamp: topic.timestamp,
          social_metrics: {
            shares: topic.socialMetrics?.shares || 0,
            likes: topic.socialMetrics?.likes || 0,
            comments: topic.socialMetrics?.comments || 0,
          },
        })) || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('search', cacheKey, trendingResponse, 300000); // 5 minute cache
      
      return trendingResponse;
    } catch (error) {
      throw new Error(`Failed to get trending topics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 29: Get Related Content
export const getRelatedContent: MCPTool = {
  name: 'get_related_content',
  description: 'Get related articles, videos, and content based on a specific topic or entity',
  inputSchema: z.object({
    entity_id: z.string().min(1),
    entity_type: z.enum(['athlete', 'team', 'game', 'article', 'video']),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
    content_type: z.enum(['articles', 'videos', 'all']).optional().default('all'),
    limit: z.number().min(1).max(50).optional().default(20),
    recency: z.enum(['hour', 'day', 'week', 'month']).optional().default('week'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        entity_id: z.string().min(1),
        entity_type: z.enum(['athlete', 'team', 'game', 'article', 'video']),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
        content_type: z.enum(['articles', 'videos', 'all']).optional().default('all'),
        limit: z.number().min(1).max(50).optional().default(20),
        recency: z.enum(['hour', 'day', 'week', 'month']).optional().default('week'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('search', 'related')) {
        throw new Error('Rate limit exceeded for related content requests');
      }

      // Check cache first
      const cacheKey = `related_content:${validatedArgs.entity_id}:${validatedArgs.entity_type}:${validatedArgs.content_type}`;
      const cached = cacheManager.get('search', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `/related/${validatedArgs.entity_type}/${validatedArgs.entity_id}`;
      
      const params = new URLSearchParams();
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      if (validatedArgs.content_type && validatedArgs.content_type !== 'all') {
        params.append('contentType', validatedArgs.content_type);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }
      if (validatedArgs.recency) {
        params.append('recency', validatedArgs.recency);
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const relatedResponse = {
        entity_id: validatedArgs.entity_id,
        entity_type: validatedArgs.entity_type,
        sport: validatedArgs.sport,
        content_type: validatedArgs.content_type,
        related_content: response.related?.map((content: any) => ({
          id: content.id,
          title: content.title,
          url: content.url,
          summary: content.summary || content.description,
          content_type: content.contentType,
          sport: content.sport,
          publish_date: content.publishDate,
          relevance_score: content.relevanceScore || 0,
          engagement_metrics: {
            views: content.engagementMetrics?.views || 0,
            shares: content.engagementMetrics?.shares || 0,
            likes: content.engagementMetrics?.likes || 0,
          },
        })) || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('search', cacheKey, relatedResponse, 300000); // 5 minute cache
      
      return relatedResponse;
    } catch (error) {
      throw new Error(`Failed to get related content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 30: Get Content Recommendations
export const getContentRecommendations: MCPTool = {
  name: 'get_content_recommendations',
  description: 'Get personalized content recommendations based on user preferences and viewing history',
  inputSchema: z.object({
    user_id: z.string().optional(),
    preferences: z.object({
      sports: z.array(z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf'])).optional(),
      teams: z.array(z.string()).optional(),
      athletes: z.array(z.string()).optional(),
      content_types: z.array(z.enum(['articles', 'videos', 'podcasts'])).optional(),
    }).optional(),
    limit: z.number().min(1).max(50).optional().default(20),
    algorithm: z.enum(['popularity', 'recency', 'personalized', 'trending']).optional().default('personalized'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        user_id: z.string().optional(),
        preferences: z.object({
          sports: z.array(z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf'])).optional(),
          teams: z.array(z.string()).optional(),
          athletes: z.array(z.string()).optional(),
          content_types: z.array(z.enum(['articles', 'videos', 'podcasts'])).optional(),
        }).optional(),
        limit: z.number().min(1).max(50).optional().default(20),
        algorithm: z.enum(['popularity', 'recency', 'personalized', 'trending']).optional().default('personalized'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('search', 'recommendations')) {
        throw new Error('Rate limit exceeded for content recommendations requests');
      }

      // Check cache first
      const cacheKey = `content_recommendations:${validatedArgs.user_id || 'anonymous'}:${validatedArgs.algorithm}`;
      const cached = cacheManager.get('search', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = '/recommendations';
      
      const params = new URLSearchParams();
      if (validatedArgs.user_id) {
        params.append('userId', validatedArgs.user_id);
      }
      if (validatedArgs.preferences?.sports) {
        params.append('sports', validatedArgs.preferences.sports.join(','));
      }
      if (validatedArgs.preferences?.teams) {
        params.append('teams', validatedArgs.preferences.teams.join(','));
      }
      if (validatedArgs.preferences?.athletes) {
        params.append('athletes', validatedArgs.preferences.athletes.join(','));
      }
      if (validatedArgs.preferences?.content_types) {
        params.append('contentTypes', validatedArgs.preferences.content_types.join(','));
      }
      params.append('algorithm', validatedArgs.algorithm);
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const recommendationsResponse = {
        user_id: validatedArgs.user_id,
        algorithm: validatedArgs.algorithm,
        preferences: validatedArgs.preferences,
        recommendations: response.recommendations?.map((rec: any) => ({
          id: rec.id,
          title: rec.title,
          url: rec.url,
          summary: rec.summary || rec.description,
          content_type: rec.contentType,
          sport: rec.sport,
          league: rec.league,
          publish_date: rec.publishDate,
          recommendation_score: rec.score || 0,
          reason: rec.reason || 'Personalized recommendation',
          engagement_metrics: {
            views: rec.engagementMetrics?.views || 0,
            shares: rec.engagementMetrics?.shares || 0,
            likes: rec.engagementMetrics?.likes || 0,
          },
        })) || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('search', cacheKey, recommendationsResponse, 600000); // 10 minute cache
      
      return recommendationsResponse;
    } catch (error) {
      throw new Error(`Failed to get content recommendations: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export all search and discovery tools
export const searchDiscoveryTools: MCPTool[] = [
  searchContent,
  getTrendingTopics,
  getRelatedContent,
  getContentRecommendations,
];
