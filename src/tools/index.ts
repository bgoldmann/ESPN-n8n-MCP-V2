// ESPN MCP Server v2.0 - Tools Index

// Core Sports Data Tools (18 tools)
import { coreSportsTools } from './core-sports';
import { extendedCoreSportsTools } from './core-sports-extended';
import { completeCoreSportsTools } from './core-sports-complete';
import { finalCoreSportsTools } from './core-sports-final';

// The Odds API Tools (4 tools)
import { oddsApiTools } from './odds-api';

// Fantasy Sports Tools (4 tools)
import { fantasySportsTools } from './fantasy-sports';

// Search & Discovery Tools (4 tools)
import { searchDiscoveryTools } from './search-discovery';

// Advanced Analytics Tools (4 tools)
import { advancedAnalyticsTools } from './advanced-analytics';

// Media & Content Tools (5 tools)
import { mediaContentTools } from './media-content';

// Weather Integration Tools (5 tools)
import { weatherIntegrationTools } from './weather-integration';

// Re-export all tool arrays
export { coreSportsTools } from './core-sports';
export { extendedCoreSportsTools } from './core-sports-extended';
export { completeCoreSportsTools } from './core-sports-complete';
export { finalCoreSportsTools } from './core-sports-final';
export { oddsApiTools } from './odds-api';
export { fantasySportsTools } from './fantasy-sports';
export { searchDiscoveryTools } from './search-discovery';
export { advancedAnalyticsTools } from './advanced-analytics';
export { mediaContentTools } from './media-content';
export { weatherIntegrationTools } from './weather-integration';

// Re-export individual tools for direct access
export {
  getScoreboard,
  getOdds,
  getTeam,
  getSchedule,
} from './core-sports';

export {
  getStandings,
  getPlayerStats,
  getGameDetails,
  getNews,
} from './core-sports-extended';

export {
  getInjuries,
  getTransactions,
  getRankings,
  getDraftInfo,
  getSeasonInfo,
  getAwards,
} from './core-sports-complete';

export {
  getLiveUpdates,
  getHistoricalData,
  getVenueInfo,
  getBroadcastInfo,
} from './core-sports-final';

export {
  getTheOddsSports,
  getTheOdds,
  getTheOddsHistory,
  getTheOddsEvent,
} from './odds-api';

export {
  getFantasyLeague,
  getFantasyRoster,
  getFantasyMatchups,
  getFantasyPlayerStats,
} from './fantasy-sports';

export {
  searchContent,
  getTrendingTopics,
  getRelatedContent,
  getContentRecommendations,
} from './search-discovery';

export {
  getPlayerBio,
  getPlayerComparison,
  getTeamAnalytics,
  getPerformancePredictions,
} from './advanced-analytics';

export {
  getVenueDetails,
  getBroadcastSchedule,
  getMediaContent,
  getSocialMediaFeed,
  getContentAnalytics,
} from './media-content';

export {
  getCurrentWeather,
  getWeatherForecast,
  getWeatherAlerts,
  getHistoricalWeather,
  getWeatherForSportsEvents,
} from './weather-integration';

// Combine all core sports tools
export const allCoreSportsTools = [
  ...coreSportsTools,
  ...extendedCoreSportsTools,
  ...completeCoreSportsTools,
  ...finalCoreSportsTools,
];

// Combine all tools (44 total)
export const allTools = [
  ...allCoreSportsTools,
  ...oddsApiTools,
  ...fantasySportsTools,
  ...searchDiscoveryTools,
  ...advancedAnalyticsTools,
  ...mediaContentTools,
  ...weatherIntegrationTools,
];

// Export types
export type { MCPTool } from '../types';
