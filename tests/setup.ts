// ESPN MCP Server v2.0 - Test Setup

import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '.env.test' });

// Mock console methods to reduce noise in tests
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
  // Suppress console.error and console.warn during tests unless explicitly needed
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterAll(() => {
  // Restore original console methods
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

// Global test timeout
jest.setTimeout(10000);

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.ESPN_MCP_CACHE_TTL = '1';
process.env.ESPN_MCP_CACHE_MAX = '10';
process.env.ESPN_MCP_RATE_LIMIT_QPS = '10';
process.env.THE_ODDS_API_KEY = 'test_odds_api_key';
process.env.OPENWEATHERMAP_API_KEY = 'test_weather_api_key';
