// ESPN MCP Server v2.0 - Type Definitions

export interface ServerConfig {
  port?: number;
  cache?: {
    ttl: number;
    maxSize: number;
  };
  rateLimit?: {
    requestsPerSecond: number;
  };
  apiKeys?: {
    theOddsApi?: string;
    openWeatherMap?: string;
  };
}

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: any; // Zod schema
  handler: (args: any) => Promise<any>;
}

export interface ESPNResponse<T> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

export interface CacheEntry<T> {
  value: T;
  timestamp: number;
  ttl: number;
}

export interface RateLimitConfig {
  requestsPerSecond: number;
  burstSize?: number;
}

export interface HttpClientConfig {
  baseUrl?: string;
  timeout?: number;
  retries?: number;
  userAgent?: string;
}

export interface ErrorResponse {
  code: string;
  message: string;
  hint?: string;
  cause?: Error;
}

export interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  tools: Record<string, boolean>;
  memory: {
    used: number;
    total: number;
  };
}

// Core Sports Data Types
export interface ScoreboardResponse {
  date: string;
  games: Array<{
    event_id: string;
    sport: string;
    league: string;
    name: string;
    status: { type: string; detail: string };
    home_team: { name: string; score?: number };
    away_team: { name: string; score?: number };
  }>;
}

export interface OddsResponse {
  event_id: string;
  provider: { name: string; id: string; last_updated: string };
  moneyline: { home: number; away: number };
  spread: { line: number; home_odds: number; away_odds: number };
  total: { line: number; over_odds: number; under_odds: number };
  timestamps: { posted: string; last_updated: string };
}

export interface TeamResponse {
  team_id: string;
  name: string;
  logos: Array<{ href: string; width: number; height: number }>;
  record: { wins: number; losses: number; ties?: number };
  location: string;
  abbreviation: string;
}

// Fantasy Sports Types
export interface FantasyLeagueResponse {
  league_id: string;
  season: number;
  settings: {
    name: string;
    scoring_type: string;
    roster_size: number;
    bench_size: number;
  };
  teams: Array<{
    team_id: string;
    name: string;
    owner: string;
    record: { wins: number; losses: number; ties: number };
  }>;
}

// Search & Discovery Types
export interface SearchResponse {
  query: string;
  results: Array<{
    type: 'athlete' | 'team' | 'article' | 'video' | 'game';
    title: string;
    url: string;
    summary: string;
    sport?: string;
    league?: string;
  }>;
  total_results: number;
  search_time: number;
}

// Advanced Analytics Types
export interface PlayerBioResponse {
  athlete_id: string;
  name: string;
  position: string;
  team: string;
  personal_info: {
    height: string;
    weight: string;
    age: number;
    college: string;
    draft_year: number;
  };
  career_highlights: string[];
}

// Media & Content Types
export interface VenueResponse {
  venue_id: string;
  name: string;
  city: string;
  state: string;
  country: string;
  capacity: number;
  surface: string;
  opened: number;
  team: string;
}

// The Odds API Types
export interface TheOddsAPIResponse {
  sport: string;
  events: Array<{
    id: string;
    sport_key: string;
    sport_title: string;
    commence_time: string;
    home_team: string;
    away_team: string;
    bookmakers: Array<{
      key: string;
      title: string;
      last_update: string;
      markets: Array<{
        key: string;
        last_update: string;
        outcomes: Array<{
          name: string;
          price: number;
          point?: number;
        }>;
      }>;
    }>;
  }>;
}

// OpenWeatherMap Types
export interface WeatherResponse {
  location: {
    name: string;
    state?: string;
    country: string;
    lat: number;
    lon: number;
  };
  current?: {
    timestamp: number;
    temperature: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    wind_speed: number;
    wind_direction: number;
    visibility: number;
    uv_index: number;
    weather: {
      main: string;
      description: string;
      icon: string;
    };
  };
  forecast?: {
    hourly?: Array<{
      timestamp: number;
      temperature: number;
      precipitation_probability: number;
      weather: {
        main: string;
        description: string;
      };
    }>;
    daily?: Array<{
      date: string;
      temperature: { min: number; max: number };
      precipitation_probability: number;
      weather: {
        main: string;
        description: string;
      };
    }>;
  };
  alerts?: Array<{
    type: string;
    description: string;
    severity: 'low' | 'moderate' | 'high' | 'extreme';
  }>;
}
