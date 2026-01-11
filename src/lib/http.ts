// ESPN MCP Server v2.0 - HTTP Client Library

import fetch, { RequestInit, Response } from 'node-fetch';
import { LRUCache } from 'lru-cache';
import { ErrorResponse, HttpClientConfig, CacheEntry } from '../types';

export class HttpClient {
  private cache: LRUCache<string, CacheEntry<any>>;
  private rateLimitQueue: Map<string, Promise<any>> = new Map();

  constructor(private config: HttpClientConfig = {}) {
    this.cache = new LRUCache<string, CacheEntry<any>>({
      max: parseInt(process.env.ESPN_MCP_CACHE_MAX || '500'),
      ttl: parseInt(process.env.ESPN_MCP_CACHE_TTL || '30') * 1000,
    });
  }

  async request<T>(url: string, options: RequestInit = {}): Promise<T> {
    const cacheKey = this.generateCacheKey(url, options);
    
    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && !this.isExpired(cached)) {
      return cached.value;
    }

    // Check rate limit queue
    if (this.rateLimitQueue.has(cacheKey)) {
      return this.rateLimitQueue.get(cacheKey)!;
    }

    // Make request with rate limiting
    const requestPromise = this.makeRequest<T>(url, options);
    this.rateLimitQueue.set(cacheKey, requestPromise);

    try {
      const result = await requestPromise;
      
      // Cache successful response
      this.cache.set(cacheKey, {
        value: result,
        timestamp: Date.now(),
        ttl: 30000,
      });

      return result;
    } finally {
      this.rateLimitQueue.delete(cacheKey);
    }
  }

  private async makeRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
    const requestOptions: RequestInit = {
      headers: {
        'User-Agent': this.config.userAgent || 'ESPN-MCP-Server/2.0',
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const maxRetries = this.config.retries || 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response: Response = await fetch(url, requestOptions);
        
        if (!response.ok) {
          if (response.status === 429 || response.status === 403) {
            // Rate limit hit, wait and retry
            const waitTime = Math.pow(2, attempt) * 1000;
            await this.sleep(waitTime);
            continue;
          }
          
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return data as T;
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < maxRetries) {
          const waitTime = Math.pow(2, attempt) * 1000;
          await this.sleep(waitTime);
        }
      }
    }

    throw lastError || new Error('Request failed after all retries');
  }

  private generateCacheKey(url: string, options: RequestInit): string {
    const method = options.method || 'GET';
    const body = options.body ? JSON.stringify(options.body) : '';
    return `${method}:${url}:${body}`;
  }

  private isExpired(entry: CacheEntry<any>): boolean {
    return Date.now() - entry.timestamp > entry.ttl;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheStats(): { size: number; maxSize: number } {
    return {
      size: this.cache.size,
      maxSize: this.cache.max,
    };
  }
}

export function createErrorResponse(code: string, message: string, hint?: string, cause?: Error): ErrorResponse {
  return {
    code,
    message,
    hint,
    cause,
  };
}

export function isRetryableError(error: Error): boolean {
  const retryableMessages = [
    'ECONNRESET',
    'ETIMEDOUT',
    'ENOTFOUND',
    'ECONNREFUSED',
    'HTTP 429',
    'HTTP 403',
  ];

  return retryableMessages.some(msg => error.message.includes(msg));
}
