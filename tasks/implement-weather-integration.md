---
description: Implement OpenWeatherMap weather integration tool for ESPN MCP Server v2.0
globs:
alwaysApply: false
---

id: "implement-weather-integration"
title: "Implement OpenWeatherMap weather integration tool for sports events"
status: "planned"
priority: "P1"
labels: ["feature", "weather", "openweathermap", "external-api", "environmental"]
dependencies: ["setup-project-structure.md"]
created: "2025-01-27"

# 1) High-Level Objective

Implement the OpenWeatherMap weather integration tool that provides weather conditions and forecasts for sports events and venues, enabling weather-enhanced sports analytics and outdoor event planning.

# 2) Background / Context

The OpenWeatherMap integration enhances the ESPN MCP Server v2.0 with comprehensive weather data services including current conditions, forecasts, and historical data. This tool supports weather impact analysis on player performance, outdoor event planning, venue conditions, and fan experience for sports applications.

# 3) Assumptions & Constraints

- ASSUMPTION: OpenWeatherMap API requires API key authentication and has rate limits based on subscription plan
- ASSUMPTION: API provides global weather coverage with high accuracy
- Constraint: Rate limiting varies by subscription plan; implement proper error handling
- Constraint: Use Zod schemas for input validation and output normalization
- Constraint: Cache current weather for 10 minutes, forecasts for 1 hour, historical data for 24 hours
- Constraint: Handle different location input formats (city names, coordinates, ZIP codes)

# 4) Dependencies (Other Tasks or Artifacts)

- setup-project-structure.md
- PRD_ESPN_MCP_Server_v2.0.md (OpenWeatherMap tool specification)

# 5) Context Plan

**Beginning (add to model context):**

- src/lib/http.ts
- src/lib/cache.ts
- src/lib/rateLimit.ts
- src/lib/schemas.ts
- src/server.ts

**End state (must exist after completion):**

- src/tools/openweathermap_weather.ts
- src/lib/openweathermap-client.ts
- tests/tools/openweathermap.test.ts

# 6) Low-Level Steps (Ordered, information-dense)

1. **Create OpenWeatherMap API client module**

   - File: `src/lib/openweathermap-client.ts`
   - Exported API:
     ```ts
     export interface OpenWeatherMapConfig {
       apiKey: string;
       baseUrl?: string;
       defaultUnits?: 'imperial' | 'metric' | 'standard';
       defaultLang?: string;
     }
     
     export class OpenWeatherMapClient {
       constructor(config: OpenWeatherMapConfig);
       async getCurrentWeather(location: string | LocationCoords): Promise<CurrentWeatherResponse>;
       async getForecast(location: string | LocationCoords, type: 'hourly' | 'daily'): Promise<ForecastResponse>;
       async getHistoricalWeather(location: string | LocationCoords, date: Date): Promise<HistoricalWeatherResponse>;
       async getWeatherAlerts(location: string | LocationCoords): Promise<WeatherAlertsResponse>;
     }
     ```
   - Details:
     - Handle API key authentication
     - Implement rate limiting based on subscription plan
     - Support multiple location input formats
     - Handle different units (imperial, metric, standard)
     - Support multiple languages for weather descriptions

2. **Implement OpenWeatherMap Weather Tool**

   - File: `src/tools/openweathermap_weather.ts`
   - Function signature:
     ```ts
     export async function openweathermap_weather(args: {
       location: string | LocationCoords;
       data_type?: 'current' | 'hourly' | 'daily' | 'historical' | 'alerts';
       units?: 'imperial' | 'metric' | 'standard';
       lang?: string;
       date?: string; // For historical data
     }): Promise<WeatherResponse>
     ```
   - Endpoints:
     - Current weather: `https://api.openweathermap.org/data/2.5/weather`
     - One Call API: `https://api.openweathermap.org/data/3.0/onecall`
     - Forecast: `https://api.openweathermap.org/data/2.5/forecast`
     - Historical: `https://api.openweathermap.org/data/2.5/onecall/timemachine`
   - Cache key: `weather:{location}:{data_type}:{units}`
   - Details:
     - Parse weather conditions and forecasts for sports events
     - Include current weather, hourly/daily forecasts, historical data
     - Handle different weather data types and formats
     - Support weather alerts and warnings
     - Cache for 10 minutes for current weather, 1 hour for forecasts, 24 hours for historical data

3. **Implement location input handling**

   - File: `src/lib/weather-location-parser.ts`
   - Exported functions:
     ```ts
     export interface LocationCoords {
       lat: number;
       lon: number;
     }
     
     export function parseLocationInput(location: string | LocationCoords): {
       type: 'city' | 'coords' | 'zip' | 'city_id';
       value: string | LocationCoords;
     };
     
     export function validateLocationInput(location: string | LocationCoords): boolean;
     ```
   - Details:
     - Support city names ("Kansas City, MO", "London, UK")
     - Support coordinates ({ lat: 39.0997, lon: -94.5786 })
     - Support ZIP codes ("64106" for US)
     - Support city IDs (numeric identifiers)
     - Validate location input formats

4. **Implement weather data normalization**

   - File: `src/lib/weather-data-normalizer.ts`
   - Exported functions:
     ```ts
     export function normalizeCurrentWeather(data: any): CurrentWeatherData;
     export function normalizeForecastData(data: any): ForecastData;
     export function normalizeHistoricalData(data: any): HistoricalWeatherData;
     export function normalizeWeatherAlerts(data: any): WeatherAlertsData;
     ```
   - Details:
     - Normalize temperature, humidity, pressure, wind data
     - Convert units based on user preference
     - Parse weather conditions and descriptions
     - Handle precipitation probability and amounts
     - Format timestamps and dates consistently

5. **Implement sports-specific weather applications**

   - File: `src/lib/weather-sports-applications.ts`
   - Exported functions:
     ```ts
     export interface WeatherImpactAnalysis {
       sport: string;
       venue: string;
       conditions: WeatherConditions;
       impact: {
         player_performance: 'positive' | 'negative' | 'neutral';
         fan_experience: 'good' | 'moderate' | 'poor';
         safety_concerns: string[];
         recommendations: string[];
       };
     }
     
     export function analyzeWeatherImpact(
       sport: string,
       weather: WeatherData,
       venue?: string
     ): WeatherImpactAnalysis;
     ```
   - Details:
     - Analyze weather impact on outdoor sports
     - Provide recommendations for event planning
     - Assess safety concerns for outdoor events
     - Evaluate fan experience based on weather conditions

6. **Create comprehensive test suite**

   - File: `tests/tools/openweathermap.test.ts`
   - Test cases:
     - API client initialization with valid API key
     - Current weather retrieval for different locations
     - Forecast data retrieval (hourly and daily)
     - Historical weather data retrieval
     - Weather alerts and warnings
     - Error handling for invalid API key and rate limits
     - Cache functionality with different TTL values
     - Rate limiting behavior
     - Schema validation for weather data structures
     - Integration tests with real OpenWeatherMap API endpoints
     - Location input parsing and validation

# 7) Types & Interfaces

```ts
// src/types/weather.ts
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
      temperature: {
        min: number;
        max: number;
      };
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
    start_time: string;
    end_time: string;
  }>;
}

export interface LocationCoords {
  lat: number;
  lon: number;
}

export interface CurrentWeatherData {
  temperature: number;
  feels_like: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  wind_direction: number;
  visibility: number;
  uv_index: number;
  weather_condition: string;
  weather_description: string;
  timestamp: number;
}
```

# 8) Acceptance Criteria

- OpenWeatherMap weather integration tool implemented with exact function signature specified
- API client properly handles authentication and rate limiting
- Tool supports multiple location input formats (city names, coordinates, ZIP codes, city IDs)
- Input validation using Zod schemas for all weather API requests
- Proper caching implementation with 10-minute TTL for current weather, 1-hour TTL for forecasts, 24-hour TTL for historical data
- Rate limiting enforced with proper error handling for API limits
- Comprehensive test suite covering all weather API functionality with real endpoint integration
- Tool returns normalized, structured responses as specified in PRD schemas
- Support for different weather data types (current, hourly, daily, historical, alerts)
- Handle weather impact analysis for sports events and venues

# 9) Testing Strategy

- Integration tests calling real OpenWeatherMap API with valid API key
- Test error scenarios (invalid API key, rate limits, 404, 429, 403) and verify fallback behavior
- Verify cache functionality with different TTL values for different weather data types
- Test rate limiting with concurrent requests
- Validate input/output schemas with Zod for weather data structures
- Test different location input formats and parsing
- Performance testing to ensure API rate limits are respected
- Test weather impact analysis for different sports and venues

# 10) Notes / Links

- Reference PRD sections: 3.23 (Weather & Environmental Tools), 4.20 (OpenWeatherMap Weather Schema)
- OpenWeatherMap API documentation and rate limiting specifications
- API key authentication requirements and subscription plans
- Weather data integration details in PRD section 3.23.2
- Sports-specific weather applications in PRD section 3.23.2
- Weather-enhanced sports analytics requirements in PRD section 7.1
