// ESPN MCP Server v2.0 - Media & Content Tools

import { z } from 'zod';
import { HttpClient } from '../lib/http';
import { cacheManager } from '../lib/cache';
import { rateLimiter } from '../lib/rate-limiter';
import { validateInput } from '../lib/validation';
import { MCPTool, VenueResponse } from '../types';

const httpClient = new HttpClient({
  baseUrl: 'https://site.api.espn.com/apis/site/v2/sports',
  timeout: 15000,
  retries: 3,
});

// Tool 35: Get Venue Details (Enhanced from core-sports)
export const getVenueDetails: MCPTool = {
  name: 'get_venue_details',
  description: 'Get comprehensive venue information including capacity, location, history, and facility details',
  inputSchema: z.object({
    venue_id: z.string().min(1),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    include_history: z.boolean().optional().default(true),
    include_events: z.boolean().optional().default(false),
    include_photos: z.boolean().optional().default(false),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        venue_id: z.string().min(1),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        include_history: z.boolean().optional().default(true),
        include_events: z.boolean().optional().default(false),
        include_photos: z.boolean().optional().default(false),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'venue_details')) {
        throw new Error('Rate limit exceeded for venue details requests');
      }

      // Check cache first
      const cacheKey = `venue_details:${validatedArgs.venue_id}:${validatedArgs.sport || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `/venues/${validatedArgs.venue_id}`;

      const params = new URLSearchParams();
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      if (validatedArgs.include_history) {
        params.append('includeHistory', 'true');
      }
      if (validatedArgs.include_events) {
        params.append('includeEvents', 'true');
      }
      if (validatedArgs.include_photos) {
        params.append('includePhotos', 'true');
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response to our VenueResponse format
      const venueResponse: VenueResponse = {
        venue_id: response.venue?.id || validatedArgs.venue_id,
        name: response.venue?.name || 'Unknown Venue',
        city: response.venue?.address?.city || 'Unknown',
        state: response.venue?.address?.state || 'Unknown',
        country: response.venue?.address?.country || 'Unknown',
        capacity: response.venue?.capacity || 0,
        surface: response.venue?.surface || 'Unknown',
        opened: response.venue?.opened || 0,
        team: response.venue?.team?.name || 'Unknown',
      };

      // Enhanced response with additional details
      const enhancedResponse = {
        ...venueResponse,
        address: response.venue?.address || {},
        coordinates: response.venue?.coordinates || {},
        facilities: response.venue?.facilities || [],
        history: validatedArgs.include_history ? response.venue?.history || [] : [],
        events: validatedArgs.include_events ? response.venue?.events || [] : [],
        photos: validatedArgs.include_photos ? response.venue?.photos || [] : [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('sports', cacheKey, enhancedResponse, 86400000); // 24 hour cache
      
      return enhancedResponse;
    } catch (error) {
      throw new Error(`Failed to get venue details: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 36: Get Broadcast Schedule
export const getBroadcastSchedule: MCPTool = {
  name: 'get_broadcast_schedule',
  description: 'Get comprehensive broadcast schedule including TV networks, streaming platforms, and commentators',
  inputSchema: z.object({
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
    league: z.string().optional(),
    date: z.string().optional(),
    network: z.string().optional(),
    type: z.enum(['tv', 'streaming', 'radio', 'all']).optional().default('all'),
    region: z.string().optional(),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer']).optional(),
        league: z.string().optional(),
        date: z.string().optional(),
        network: z.string().optional(),
        type: z.enum(['tv', 'streaming', 'radio', 'all']).optional().default('all'),
        region: z.string().optional(),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('sports', 'broadcast_schedule')) {
        throw new Error('Rate limit exceeded for broadcast schedule requests');
      }

      // Check cache first
      const cacheKey = `broadcast_schedule:${validatedArgs.sport || 'all'}:${validatedArgs.date || 'today'}:${validatedArgs.network || 'all'}`;
      const cached = cacheManager.get('sports', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      let url = '/broadcast/schedule';
      
      const params = new URLSearchParams();
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      if (validatedArgs.league) {
        params.append('league', validatedArgs.league);
      }
      if (validatedArgs.date) {
        params.append('date', validatedArgs.date);
      }
      if (validatedArgs.network) {
        params.append('network', validatedArgs.network);
      }
      if (validatedArgs.type && validatedArgs.type !== 'all') {
        params.append('type', validatedArgs.type);
      }
      if (validatedArgs.region) {
        params.append('region', validatedArgs.region);
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const broadcastResponse = {
        sport: validatedArgs.sport,
        league: validatedArgs.league,
        date: validatedArgs.date,
        network: validatedArgs.network,
        type: validatedArgs.type,
        region: validatedArgs.region,
        broadcasts: response.broadcasts?.map((broadcast: any) => ({
          event_id: broadcast.eventId,
          event_name: broadcast.eventName,
          sport: broadcast.sport,
          league: broadcast.league,
          date: broadcast.date,
          time: broadcast.time,
          network: broadcast.network,
          type: broadcast.type,
          commentators: broadcast.commentators || [],
          streaming_platforms: broadcast.streamingPlatforms || [],
          region: broadcast.region,
          language: broadcast.language || 'en',
        })) || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('sports', cacheKey, broadcastResponse, 300000); // 5 minute cache
      
      return broadcastResponse;
    } catch (error) {
      throw new Error(`Failed to get broadcast schedule: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 37: Get Media Content
export const getMediaContent: MCPTool = {
  name: 'get_media_content',
  description: 'Get media content including articles, videos, podcasts, and social media posts',
  inputSchema: z.object({
    content_type: z.enum(['articles', 'videos', 'podcasts', 'social', 'all']).optional().default('all'),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
    team: z.string().optional(),
    athlete: z.string().optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    limit: z.number().min(1).max(100).optional().default(50),
    sort_by: z.enum(['date', 'popularity', 'relevance']).optional().default('date'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        content_type: z.enum(['articles', 'videos', 'podcasts', 'social', 'all']).optional().default('all'),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
        team: z.string().optional(),
        athlete: z.string().optional(),
        date_from: z.string().optional(),
        date_to: z.string().optional(),
        limit: z.number().min(1).max(100).optional().default(50),
        sort_by: z.enum(['date', 'popularity', 'relevance']).optional().default('date'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('news', 'media_content')) {
        throw new Error('Rate limit exceeded for media content requests');
      }

      // Check cache first
      const cacheKey = `media_content:${validatedArgs.content_type}:${validatedArgs.sport || 'all'}:${validatedArgs.team || 'all'}`;
      const cached = cacheManager.get('news', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = '/media/content';
      
      const params = new URLSearchParams();
      if (validatedArgs.content_type && validatedArgs.content_type !== 'all') {
        params.append('contentType', validatedArgs.content_type);
      }
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      if (validatedArgs.team) {
        params.append('team', validatedArgs.team);
      }
      if (validatedArgs.athlete) {
        params.append('athlete', validatedArgs.athlete);
      }
      if (validatedArgs.date_from) {
        params.append('dateFrom', validatedArgs.date_from);
      }
      if (validatedArgs.date_to) {
        params.append('dateTo', validatedArgs.date_to);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }
      if (validatedArgs.sort_by) {
        params.append('sortBy', validatedArgs.sort_by);
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const mediaResponse = {
        content_type: validatedArgs.content_type,
        sport: validatedArgs.sport,
        team: validatedArgs.team,
        athlete: validatedArgs.athlete,
        date_from: validatedArgs.date_from,
        date_to: validatedArgs.date_to,
        sort_by: validatedArgs.sort_by,
        content: response.content?.map((item: any) => ({
          id: item.id,
          title: item.title,
          url: item.url,
          summary: item.summary || item.description,
          content_type: item.contentType,
          sport: item.sport,
          team: item.team,
          athlete: item.athlete,
          publish_date: item.publishDate,
          author: item.author,
          duration: item.duration,
          thumbnail: item.thumbnail,
          engagement_metrics: {
            views: item.engagementMetrics?.views || 0,
            shares: item.engagementMetrics?.shares || 0,
            likes: item.engagementMetrics?.likes || 0,
            comments: item.engagementMetrics?.comments || 0,
          },
        })) || [],
        total_results: response.totalResults || 0,
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('news', cacheKey, mediaResponse, 300000); // 5 minute cache
      
      return mediaResponse;
    } catch (error) {
      throw new Error(`Failed to get media content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 38: Get Social Media Feed
export const getSocialMediaFeed: MCPTool = {
  name: 'get_social_media_feed',
  description: 'Get social media content from athletes, teams, and leagues across various platforms',
  inputSchema: z.object({
    platform: z.enum(['twitter', 'instagram', 'facebook', 'tiktok', 'all']).optional().default('all'),
    entity_type: z.enum(['athlete', 'team', 'league', 'all']).optional().default('all'),
    entity_id: z.string().optional(),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    limit: z.number().min(1).max(100).optional().default(50),
    include_metrics: z.boolean().optional().default(true),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        platform: z.enum(['twitter', 'instagram', 'facebook', 'tiktok', 'all']).optional().default('all'),
        entity_type: z.enum(['athlete', 'team', 'league', 'all']).optional().default('all'),
        entity_id: z.string().optional(),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
        date_from: z.string().optional(),
        date_to: z.string().optional(),
        limit: z.number().min(1).max(100).optional().default(50),
        include_metrics: z.boolean().optional().default(true),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('news', 'social_media')) {
        throw new Error('Rate limit exceeded for social media requests');
      }

      // Check cache first
      const cacheKey = `social_media_feed:${validatedArgs.platform}:${validatedArgs.entity_type}:${validatedArgs.entity_id || 'all'}`;
      const cached = cacheManager.get('news', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = '/social/media/feed';
      
      const params = new URLSearchParams();
      if (validatedArgs.platform && validatedArgs.platform !== 'all') {
        params.append('platform', validatedArgs.platform);
      }
      if (validatedArgs.entity_type && validatedArgs.entity_type !== 'all') {
        params.append('entityType', validatedArgs.entity_type);
      }
      if (validatedArgs.entity_id) {
        params.append('entityId', validatedArgs.entity_id);
      }
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      if (validatedArgs.date_from) {
        params.append('dateFrom', validatedArgs.date_from);
      }
      if (validatedArgs.date_to) {
        params.append('dateTo', validatedArgs.date_to);
      }
      if (validatedArgs.limit) {
        params.append('limit', validatedArgs.limit.toString());
      }
      if (validatedArgs.include_metrics) {
        params.append('includeMetrics', 'true');
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const socialResponse = {
        platform: validatedArgs.platform,
        entity_type: validatedArgs.entity_type,
        entity_id: validatedArgs.entity_id,
        sport: validatedArgs.sport,
        date_from: validatedArgs.date_from,
        date_to: validatedArgs.date_to,
        include_metrics: validatedArgs.include_metrics,
        posts: response.posts?.map((post: any) => ({
          id: post.id,
          platform: post.platform,
          entity_type: post.entityType,
          entity_id: post.entityId,
          entity_name: post.entityName,
          content: post.content,
          media_urls: post.mediaUrls || [],
          publish_date: post.publishDate,
          engagement_metrics: validatedArgs.include_metrics ? {
            likes: post.engagementMetrics?.likes || 0,
            shares: post.engagementMetrics?.shares || 0,
            comments: post.engagementMetrics?.comments || 0,
            views: post.engagementMetrics?.views || 0,
          } : {},
          hashtags: post.hashtags || [],
          mentions: post.mentions || [],
        })) || [],
        total_results: response.totalResults || 0,
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('news', cacheKey, socialResponse, 180000); // 3 minute cache
      
      return socialResponse;
    } catch (error) {
      throw new Error(`Failed to get social media feed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 39: Get Content Analytics
export const getContentAnalytics: MCPTool = {
  name: 'get_content_analytics',
  description: 'Get analytics and insights for content performance including engagement metrics and trends',
  inputSchema: z.object({
    content_id: z.string().optional(),
    content_type: z.enum(['articles', 'videos', 'podcasts', 'social', 'all']).optional().default('all'),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    metrics: z.array(z.enum(['views', 'shares', 'likes', 'comments', 'engagement_rate', 'reach'])).optional(),
    aggregation: z.enum(['daily', 'weekly', 'monthly']).optional().default('daily'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        content_id: z.string().optional(),
        content_type: z.enum(['articles', 'videos', 'podcasts', 'social', 'all']).optional().default('all'),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
        date_from: z.string().optional(),
        date_to: z.string().optional(),
        metrics: z.array(z.enum(['views', 'shares', 'likes', 'comments', 'engagement_rate', 'reach'])).optional(),
        aggregation: z.enum(['daily', 'weekly', 'monthly']).optional().default('daily'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('news', 'content_analytics')) {
        throw new Error('Rate limit exceeded for content analytics requests');
      }

      // Check cache first
      const cacheKey = `content_analytics:${validatedArgs.content_id || 'all'}:${validatedArgs.content_type}:${validatedArgs.sport || 'all'}`;
      const cached = cacheManager.get('news', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = '/analytics/content';
      
      const params = new URLSearchParams();
      if (validatedArgs.content_id) {
        params.append('contentId', validatedArgs.content_id);
      }
      if (validatedArgs.content_type && validatedArgs.content_type !== 'all') {
        params.append('contentType', validatedArgs.content_type);
      }
      if (validatedArgs.sport) {
        params.append('sport', validatedArgs.sport);
      }
      if (validatedArgs.date_from) {
        params.append('dateFrom', validatedArgs.date_from);
      }
      if (validatedArgs.date_to) {
        params.append('dateTo', validatedArgs.date_to);
      }
      if (validatedArgs.metrics) {
        params.append('metrics', validatedArgs.metrics.join(','));
      }
      if (validatedArgs.aggregation) {
        params.append('aggregation', validatedArgs.aggregation);
      }

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const analyticsResponse = {
        content_id: validatedArgs.content_id,
        content_type: validatedArgs.content_type,
        sport: validatedArgs.sport,
        date_from: validatedArgs.date_from,
        date_to: validatedArgs.date_to,
        metrics: validatedArgs.metrics,
        aggregation: validatedArgs.aggregation,
        analytics: {
          total_views: response.analytics?.totalViews || 0,
          total_shares: response.analytics?.totalShares || 0,
          total_likes: response.analytics?.totalLikes || 0,
          total_comments: response.analytics?.totalComments || 0,
          engagement_rate: response.analytics?.engagementRate || 0,
          reach: response.analytics?.reach || 0,
          trends: response.analytics?.trends || [],
          demographics: response.analytics?.demographics || {},
          top_performing_content: response.analytics?.topPerformingContent || [],
        },
        time_series: response.timeSeries || [],
        insights: response.insights || [],
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('news', cacheKey, analyticsResponse, 600000); // 10 minute cache
      
      return analyticsResponse;
    } catch (error) {
      throw new Error(`Failed to get content analytics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Export all media and content tools
export const mediaContentTools: MCPTool[] = [
  getVenueDetails,
  getBroadcastSchedule,
  getMediaContent,
  getSocialMediaFeed,
  getContentAnalytics,
];
