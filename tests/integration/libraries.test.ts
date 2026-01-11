// ESPN MCP Server v2.0 - Core Libraries Integration Tests

import { HttpClient } from '../../src/lib/http';
import { CacheManager } from '../../src/lib/cache';
import { RateLimiter } from '../../src/lib/rate-limiter';
import { validateInput } from '../../src/lib/validation';
import { z } from 'zod';

// Mock fetch for HTTP client tests
const mockFetch = jest.fn();
jest.mock('node-fetch', () => mockFetch);

describe('Core Libraries Integration Tests', () => {
  describe('HttpClient', () => {
    let httpClient: HttpClient;
    
    beforeEach(() => {
      httpClient = new HttpClient({
        baseUrl: 'https://api.test.com',
        timeout: 5000,
        retries: 2
      });
      mockFetch.mockClear();
    });
    
    it('should make successful GET request', async () => {
      const mockResponse = {
        ok: true,
        status: 200,
        json: jest.fn().mockResolvedValue({ data: 'test' }),
        headers: new Map([['content-type', 'application/json']])
      };
      mockFetch.mockResolvedValue(mockResponse);
      
      const result = await httpClient.request('/test');
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.test.com/test',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
      expect(result).toEqual({ data: 'test' });
    });
    
    it('should handle request errors with retries', async () => {
      const error = new Error('Network error');
      mockFetch.mockRejectedValue(error);
      
      await expect(httpClient.request('/test')).rejects.toThrow('Network error');
      expect(mockFetch).toHaveBeenCalledTimes(3); // 1 initial + 2 retries
    });
    
    it('should cache successful responses', async () => {
      const mockResponse = {
        ok: true,
        status: 200,
        json: jest.fn().mockResolvedValue({ data: 'cached' }),
        headers: new Map()
      };
      mockFetch.mockResolvedValue(mockResponse);
      
      // First request
      const result1 = await httpClient.request('/cache-test');
      expect(mockFetch).toHaveBeenCalledTimes(1);
      
      // Second request should use cache
      const result2 = await httpClient.request('/cache-test');
      expect(mockFetch).toHaveBeenCalledTimes(1); // Still only 1 call
      expect(result1).toEqual(result2);
    });
  });
  
  describe('CacheManager', () => {
    let cacheManager: CacheManager;
    
    beforeEach(() => {
      cacheManager = new CacheManager();
    });
    
    it('should create and manage caches', () => {
      const cache = cacheManager.createCache('test', {
        ttl: 1000,
        maxSize: 10
      });
      
      expect(cache).toBeDefined();
      expect(cacheManager.getCache('test')).toBe(cache);
    });
    
    it('should store and retrieve cached data', () => {
      const cache = cacheManager.getCache('general');
      expect(cache).toBeDefined();
      
      const testData = { key: 'value', timestamp: Date.now() };
      cacheManager.set('general', 'test-key', testData, 1000);
      
      const retrieved = cacheManager.get('general', 'test-key');
      expect(retrieved).toEqual(testData);
    });
    
    it('should return undefined for non-existent cache entries', () => {
      const retrieved = cacheManager.get('general', 'non-existent');
      expect(retrieved).toBeUndefined();
    });
    
    it('should clear cache entries', () => {
      const cache = cacheManager.getCache('general');
      cacheManager.set('general', 'test-key', { data: 'test' }, 1000);
      
      expect(cacheManager.get('general', 'test-key')).toBeDefined();
      
      cacheManager.clear('general', 'test-key');
      expect(cacheManager.get('general', 'test-key')).toBeUndefined();
    });
  });
  
  describe('RateLimiter', () => {
    let rateLimiter: RateLimiter;
    
    beforeEach(() => {
      rateLimiter = new RateLimiter();
    });
    
    it('should allow requests within rate limit', () => {
      expect(rateLimiter.isAllowed('sports', 'scoreboard')).toBe(true);
      expect(rateLimiter.isAllowed('sports', 'scoreboard')).toBe(true);
    });
    
    it('should track request counts per category', () => {
      rateLimiter.isAllowed('sports', 'scoreboard');
      rateLimiter.isAllowed('odds', 'odds');
      
      expect(rateLimiter.getRequestCount('sports')).toBe(1);
      expect(rateLimiter.getRequestCount('odds')).toBe(1);
    });
    
    it('should reset request counts', () => {
      rateLimiter.isAllowed('sports', 'scoreboard');
      expect(rateLimiter.getRequestCount('sports')).toBe(1);
      
      rateLimiter.reset();
      expect(rateLimiter.getRequestCount('sports')).toBe(0);
    });
  });
  
  describe('Input Validation', () => {
    it('should validate valid input', () => {
      const schema = z.object({
        sport: z.string(),
        league: z.string().optional()
      });
      
      const validInput = { sport: 'football', league: 'nfl' };
      const result = validateInput(schema, validInput);
      
      expect(result).toEqual(validInput);
    });
    
    it('should throw error for invalid input', () => {
      const schema = z.object({
        sport: z.string(),
        league: z.string().optional()
      });
      
      const invalidInput = { sport: 123 }; // Should be string
      
      expect(() => {
        validateInput(schema, invalidInput);
      }).toThrow();
    });
    
    it('should handle optional fields', () => {
      const schema = z.object({
        sport: z.string(),
        league: z.string().optional()
      });
      
      const inputWithOptional = { sport: 'football' };
      const result = validateInput(schema, inputWithOptional);
      
      expect(result).toEqual(inputWithOptional);
    });
    
    it('should apply default values', () => {
      const schema = z.object({
        sport: z.string(),
        league: z.string().default('nfl')
      });
      
      const inputWithoutDefault = { sport: 'football' };
      const result = validateInput(schema, inputWithoutDefault);
      
      expect(result).toEqual({ sport: 'football', league: 'nfl' });
    });
  });
});
