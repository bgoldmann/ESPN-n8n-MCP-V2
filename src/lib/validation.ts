// ESPN MCP Server v2.0 - Input Validation Library

import { z } from 'zod';

// Common validation schemas
export const SportSchema = z.enum([
  'football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf',
  'boxing', 'mma', 'auto-racing', 'olympics', 'cricket', 'rugby', 'volleyball',
  'cycling', 'swimming', 'track-field', 'wrestling', 'lacrosse', 'softball'
]);

export const LeagueSchema = z.enum([
  'nfl', 'ncaaf', 'nba', 'ncaab', 'mlb', 'ncaa', 'nhl', 'mls', 'epl', 'serie-a',
  'bundesliga', 'ligue-1', 'champions-league', 'atp', 'wta', 'pga', 'lpga',
  'formula1', 'nascar', 'indycar', 'boxing', 'ufc', 'bellator', 'one'
]);

export const DateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format');
export const DateTimeSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, 'DateTime must be in ISO format');

// Core Sports Data Tool Schemas
export const GetScoreboardSchema = z.object({
  sport: SportSchema,
  league: LeagueSchema.optional(),
  date: DateSchema.optional(),
  limit: z.number().min(1).max(100).optional().default(50),
});

export const GetOddsSchema = z.object({
  sport: SportSchema,
  league: LeagueSchema.optional(),
  event_id: z.string().optional(),
  date: DateSchema.optional(),
  provider: z.string().optional(),
});

export const GetTeamSchema = z.object({
  team_id: z.string().min(1),
  sport: SportSchema.optional(),
});

export const GetScheduleSchema = z.object({
  sport: SportSchema,
  league: LeagueSchema.optional(),
  team_id: z.string().optional(),
  date: DateSchema.optional(),
  season: z.string().optional(),
});

// Fantasy Sports Tool Schemas
export const GetFantasyLeagueSchema = z.object({
  league_id: z.string().min(1),
  season: z.number().min(2000).max(2030).optional(),
});

export const GetFantasyRosterSchema = z.object({
  league_id: z.string().min(1),
  team_id: z.string().min(1),
  season: z.number().min(2000).max(2030).optional(),
});

// Search & Discovery Tool Schemas
export const SearchContentSchema = z.object({
  query: z.string().min(1).max(100),
  sport: SportSchema.optional(),
  league: LeagueSchema.optional(),
  type: z.enum(['athlete', 'team', 'article', 'video', 'game']).optional(),
  limit: z.number().min(1).max(50).optional().default(20),
});

// Advanced Analytics Tool Schemas
export const GetPlayerBioSchema = z.object({
  athlete_id: z.string().min(1),
  sport: SportSchema.optional(),
});

export const GetPlayerStatsSchema = z.object({
  athlete_id: z.string().min(1),
  sport: SportSchema,
  season: z.string().optional(),
  type: z.enum(['regular', 'playoff', 'career']).optional().default('regular'),
});

// Media & Content Tool Schemas
export const GetVenueSchema = z.object({
  venue_id: z.string().min(1),
});

export const GetBroadcastSchema = z.object({
  event_id: z.string().min(1),
});

// The Odds API Tool Schemas
export const GetTheOddsSchema = z.object({
  sport: z.enum(['americanfootball_nfl', 'americanfootball_ncaaf', 'basketball_nba', 'basketball_ncaab', 'baseball_mlb', 'hockey_nhl', 'soccer_epl', 'soccer_uefa_champs_league', 'tennis_atp', 'golf_pga']),
  regions: z.enum(['us', 'uk', 'eu', 'au']).optional().default('us'),
  markets: z.enum(['h2h', 'spreads', 'totals']).optional().default('h2h'),
  date_format: z.enum(['iso', 'unix']).optional().default('iso'),
  odds_format: z.enum(['american', 'decimal', 'fractional']).optional().default('american'),
});

// OpenWeatherMap Tool Schemas
export const GetWeatherSchema = z.object({
  location: z.string().min(1),
  units: z.enum(['metric', 'imperial', 'kelvin']).optional().default('imperial'),
  lang: z.string().length(2).optional().default('en'),
});

export const GetWeatherForecastSchema = z.object({
  location: z.string().min(1),
  days: z.number().min(1).max(16).optional().default(5),
  units: z.enum(['metric', 'imperial', 'kelvin']).optional().default('imperial'),
  lang: z.string().length(2).optional().default('en'),
});

export const GetWeatherAlertsSchema = z.object({
  location: z.string().min(1),
  country: z.string().length(2).optional(),
});

// Utility functions
export function validateInput<T>(schema: z.ZodSchema<T>, input: unknown): T {
  try {
    return schema.parse(input);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const message = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
      throw new Error(`Validation error: ${message}`);
    }
    throw error;
  }
}

export function createValidationError(message: string, details?: any): Error {
  const error = new Error(message);
  (error as any).details = details;
  return error;
}
