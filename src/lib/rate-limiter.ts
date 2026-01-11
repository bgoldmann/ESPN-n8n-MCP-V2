// ESPN MCP Server v2.0 - Rate Limiting Library

interface RateLimitConfig {
  requestsPerSecond: number;
  burstSize?: number;
  windowMs?: number;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
  lastRequest: number;
}

export class RateLimiter {
  private limits: Map<string, RateLimitEntry> = new Map();
  private configs: Map<string, RateLimitConfig> = new Map();

  constructor() {
    this.initializeDefaultLimits();
  }

  private initializeDefaultLimits(): void {
    // Core sports data rate limits
    this.setLimit('sports', {
      requestsPerSecond: parseFloat(process.env.ESPN_MCP_RATE_LIMIT_QPS || '1'),
      burstSize: 5,
      windowMs: 60000, // 1 minute
    });

    // Fantasy sports rate limits
    this.setLimit('fantasy', {
      requestsPerSecond: parseFloat(process.env.ESPN_MCP_FANTASY_RATE_LIMIT || '2'),
      burstSize: 10,
      windowMs: 60000,
    });

    // News rate limits
    this.setLimit('news', {
      requestsPerSecond: parseFloat(process.env.ESPN_MCP_NEWS_RATE_LIMIT || '5'),
      burstSize: 20,
      windowMs: 60000,
    });

    // The Odds API rate limits
    this.setLimit('odds', {
      requestsPerSecond: parseFloat(process.env.THE_ODDS_API_RATE_LIMIT || '100') / 3600, // Convert per hour to per second
      burstSize: 50,
      windowMs: 3600000, // 1 hour
    });

    // OpenWeatherMap rate limits
    this.setLimit('weather', {
      requestsPerSecond: 0.1, // 6 requests per minute
      burstSize: 10,
      windowMs: 60000,
    });
  }

  setLimit(key: string, config: RateLimitConfig): void {
    this.configs.set(key, config);
  }

  isAllowed(key: string, identifier?: string): boolean {
    const config = this.configs.get(key);
    if (!config) {
      return true; // No limit configured
    }

    const limitKey = identifier ? `${key}:${identifier}` : key;
    const now = Date.now();
    const entry = this.limits.get(limitKey);

    if (!entry || now > entry.resetTime) {
      // Reset or create new entry
      this.limits.set(limitKey, {
        count: 1,
        resetTime: now + (config.windowMs || 60000),
        lastRequest: now,
      });
      return true;
    }

    // Check if we're within the rate limit
    const timeSinceLastRequest = now - entry.lastRequest;
    const minInterval = 1000 / config.requestsPerSecond;

    if (timeSinceLastRequest < minInterval) {
      return false; // Too soon since last request
    }

    // Check burst limit
    if (config.burstSize && entry.count >= config.burstSize) {
      return false; // Burst limit exceeded
    }

    // Update entry
    entry.count++;
    entry.lastRequest = now;
    this.limits.set(limitKey, entry);

    return true;
  }

  getRemainingRequests(key: string, identifier?: string): number {
    const config = this.configs.get(key);
    if (!config) {
      return Infinity;
    }

    const limitKey = identifier ? `${key}:${identifier}` : key;
    const entry = this.limits.get(limitKey);

    if (!entry || Date.now() > entry.resetTime) {
      return config.burstSize || config.requestsPerSecond;
    }

    const remaining = (config.burstSize || config.requestsPerSecond) - entry.count;
    return Math.max(0, remaining);
  }

  getResetTime(key: string, identifier?: string): number {
    const limitKey = identifier ? `${key}:${identifier}` : key;
    const entry = this.limits.get(limitKey);

    if (!entry) {
      return Date.now();
    }

    return entry.resetTime;
  }

  clearLimit(key: string, identifier?: string): void {
    const limitKey = identifier ? `${key}:${identifier}` : key;
    this.limits.delete(limitKey);
  }

  clearAllLimits(): void {
    this.limits.clear();
  }

  getStats(): Record<string, any> {
    const stats: Record<string, any> = {};
    
    this.configs.forEach((config, key) => {
      const entries = Array.from(this.limits.entries())
        .filter(([limitKey]) => limitKey.startsWith(key))
        .map(([limitKey, entry]) => ({
          identifier: limitKey.includes(':') ? limitKey.split(':')[1] : 'global',
          count: entry.count,
          resetTime: entry.resetTime,
          remaining: this.getRemainingRequests(key, limitKey.includes(':') ? limitKey.split(':')[1] : undefined),
        }));

      stats[key] = {
        config,
        entries,
        totalEntries: entries.length,
      };
    });

    return stats;
  }
}

// Singleton instance
export const rateLimiter = new RateLimiter();

// Utility function to create rate limit error
export function createRateLimitError(key: string, resetTime: number): Error {
  const error = new Error(`Rate limit exceeded for ${key}. Try again at ${new Date(resetTime).toISOString()}`);
  (error as any).code = 'RATE_LIMIT_EXCEEDED';
  (error as any).resetTime = resetTime;
  return error;
}

// Middleware function for Express
export function rateLimitMiddleware(key: string, identifier?: (req: any) => string) {
  return (req: any, res: any, next: any) => {
    const id = identifier ? identifier(req) : undefined;
    
    if (!rateLimiter.isAllowed(key, id)) {
      const resetTime = rateLimiter.getResetTime(key, id);
      const error = createRateLimitError(key, resetTime);
      return res.status(429).json({
        error: error.message,
        resetTime: new Date(resetTime).toISOString(),
        remaining: rateLimiter.getRemainingRequests(key, id),
      });
    }

    next();
  };
}
