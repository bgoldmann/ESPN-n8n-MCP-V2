// ESPN MCP Server v2.0 - Caching Library

import { LRUCache } from 'lru-cache';
import { CacheEntry } from '../types';

export interface CacheConfig {
  ttl: number; // Time to live in milliseconds
  maxSize: number; // Maximum number of entries
}

export class CacheManager {
  private caches: Map<string, LRUCache<string, CacheEntry<any>>> = new Map();

  constructor() {
    this.initializeDefaultCaches();
  }

  private initializeDefaultCaches(): void {
    // Core sports data cache
    this.createCache('sports', {
      ttl: parseInt(process.env.ESPN_MCP_CACHE_TTL || '30') * 1000,
      maxSize: parseInt(process.env.ESPN_MCP_CACHE_MAX || '500'),
    });

    // Fantasy sports cache
    this.createCache('fantasy', {
      ttl: parseInt(process.env.ESPN_MCP_FANTASY_CACHE_TTL || '60') * 1000,
      maxSize: 200,
    });

    // News cache
    this.createCache('news', {
      ttl: parseInt(process.env.ESPN_MCP_NEWS_CACHE_TTL || '60') * 1000,
      maxSize: 300,
    });

    // Search cache
    this.createCache('search', {
      ttl: parseInt(process.env.ESPN_MCP_SEARCH_CACHE_TTL || '300') * 1000,
      maxSize: 100,
    });

    // Odds cache
    this.createCache('odds', {
      ttl: parseInt(process.env.ESPN_MCP_ODDS_CACHE_TTL || '30') * 1000,
      maxSize: 400,
    });

    // Weather cache
    this.createCache('weather', {
      ttl: parseInt(process.env.OPENWEATHERMAP_CACHE_TTL || '600') * 1000,
      maxSize: 150,
    });
  }

  createCache(name: string, config: CacheConfig): LRUCache<string, CacheEntry<any>> {
    const cache = new LRUCache<string, CacheEntry<any>>({
      max: config.maxSize,
      ttl: config.ttl,
      updateAgeOnGet: true,
      allowStale: false,
    });

    this.caches.set(name, cache);
    return cache;
  }

  getCache(name: string): LRUCache<string, CacheEntry<any>> | undefined {
    return this.caches.get(name);
  }

  set<T>(cacheName: string, key: string, value: T, ttl?: number): void {
    const cache = this.caches.get(cacheName);
    if (!cache) {
      throw new Error(`Cache '${cacheName}' not found`);
    }

    const entry: CacheEntry<T> = {
      value,
      timestamp: Date.now(),
      ttl: ttl || cache.ttl,
    };

    cache.set(key, entry);
  }

  get<T>(cacheName: string, key: string): T | null {
    const cache = this.caches.get(cacheName);
    if (!cache) {
      return null;
    }

    const entry = cache.get(key);
    if (!entry) {
      return null;
    }

    // Check if expired
    if (this.isExpired(entry)) {
      cache.delete(key);
      return null;
    }

    return entry.value;
  }

  delete(cacheName: string, key: string): boolean {
    const cache = this.caches.get(cacheName);
    if (!cache) {
      return false;
    }

    return cache.delete(key);
  }

  clear(cacheName?: string): void {
    if (cacheName) {
      const cache = this.caches.get(cacheName);
      if (cache) {
        cache.clear();
      }
    } else {
      this.caches.forEach(cache => cache.clear());
    }
  }

  private isExpired(entry: CacheEntry<any>): boolean {
    return Date.now() - entry.timestamp > entry.ttl;
  }

  getStats(cacheName?: string): Record<string, any> {
    if (cacheName) {
      const cache = this.caches.get(cacheName);
      if (!cache) {
        return {};
      }

      return {
        [cacheName]: {
          size: cache.size,
          maxSize: cache.max,
          ttl: cache.ttl,
        },
      };
    }

    const stats: Record<string, any> = {};
    this.caches.forEach((cache, name) => {
      stats[name] = {
        size: cache.size,
        maxSize: cache.max,
        ttl: cache.ttl,
      };
    });

    return stats;
  }

  getAllCacheNames(): string[] {
    return Array.from(this.caches.keys());
  }
}

// Singleton instance
export const cacheManager = new CacheManager();
