// ESPN MCP Server v2.0 - OpenWeatherMap Weather Integration

import { z } from 'zod';
import { HttpClient } from '../lib/http';
import { cacheManager } from '../lib/cache';
import { rateLimiter } from '../lib/rate-limiter';
import { validateInput } from '../lib/validation';
import { MCPTool, WeatherResponse } from '../types';

const httpClient = new HttpClient({
  baseUrl: process.env.OPENWEATHERMAP_BASE_URL || 'https://api.openweathermap.org/data/2.5',
  timeout: 15000,
  retries: 3,
});

// Tool 40: Get Current Weather
export const getCurrentWeather: MCPTool = {
  name: 'get_current_weather',
  description: 'Get current weather conditions for a specific location including temperature, humidity, wind, and conditions',
  inputSchema: z.object({
    location: z.string().min(1),
    units: z.enum(['metric', 'imperial', 'kelvin']).optional().default('imperial'),
    lang: z.string().length(2).optional().default('en'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        location: z.string().min(1),
        units: z.enum(['metric', 'imperial', 'kelvin']).optional().default('imperial'),
        lang: z.string().length(2).optional().default('en'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('weather', 'current')) {
        throw new Error('Rate limit exceeded for current weather requests');
      }

      // Check cache first
      const cacheKey = `current_weather:${validatedArgs.location}:${validatedArgs.units}`;
      const cached = cacheManager.get('weather', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL
      const url = `${process.env.OPENWEATHERMAP_BASE_URL || 'https://api.openweathermap.org/data/2.5'}/weather`;
      
      const params = new URLSearchParams();
      params.append('q', validatedArgs.location);
      params.append('units', validatedArgs.units);
      params.append('lang', validatedArgs.lang);
      params.append('appid', process.env.OPENWEATHERMAP_API_KEY || '');

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response to our WeatherResponse format
      const weatherResponse: WeatherResponse = {
        location: {
          name: response.name,
          state: response.state,
          country: response.sys.country,
          lat: response.coord.lat,
          lon: response.coord.lon,
        },
        current: {
          timestamp: response.dt * 1000, // Convert to milliseconds
          temperature: response.main.temp,
          feels_like: response.main.feels_like,
          humidity: response.main.humidity,
          pressure: response.main.pressure,
          wind_speed: response.wind.speed,
          wind_direction: response.wind.deg,
          visibility: response.visibility,
          uv_index: response.uvi || 0,
          weather: {
            main: response.weather[0].main,
            description: response.weather[0].description,
            icon: response.weather[0].icon,
          },
        },
      };

      // Cache response
      cacheManager.set('weather', cacheKey, weatherResponse, 600000); // 10 minute cache
      
      return weatherResponse;
    } catch (error) {
      throw new Error(`Failed to get current weather: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 41: Get Weather Forecast
export const getWeatherForecast: MCPTool = {
  name: 'get_weather_forecast',
  description: 'Get weather forecast including hourly and daily predictions for upcoming days',
  inputSchema: z.object({
    location: z.string().min(1),
    days: z.number().min(1).max(16).optional().default(5),
    units: z.enum(['metric', 'imperial', 'kelvin']).optional().default('imperial'),
    lang: z.string().length(2).optional().default('en'),
    include_hourly: z.boolean().optional().default(true),
    include_daily: z.boolean().optional().default(true),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        location: z.string().min(1),
        days: z.number().min(1).max(16).optional().default(5),
        units: z.enum(['metric', 'imperial', 'kelvin']).optional().default('imperial'),
        lang: z.string().length(2).optional().default('en'),
        include_hourly: z.boolean().optional().default(true),
        include_daily: z.boolean().optional().default(true),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('weather', 'forecast')) {
        throw new Error('Rate limit exceeded for weather forecast requests');
      }

      // Check cache first
      const cacheKey = `weather_forecast:${validatedArgs.location}:${validatedArgs.days}:${validatedArgs.units}`;
      const cached = cacheManager.get('weather', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL for 5-day forecast
      const url = `${process.env.OPENWEATHERMAP_BASE_URL || 'https://api.openweathermap.org/data/2.5'}/forecast`;
      
      const params = new URLSearchParams();
      params.append('q', validatedArgs.location);
      params.append('units', validatedArgs.units);
      params.append('lang', validatedArgs.lang);
      params.append('appid', process.env.OPENWEATHERMAP_API_KEY || '');

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response to our WeatherResponse format
      const weatherResponse: WeatherResponse = {
        location: {
          name: response.city.name,
          state: response.city.state,
          country: response.city.country,
          lat: response.city.coord.lat,
          lon: response.city.coord.lon,
        },
        forecast: {
          hourly: validatedArgs.include_hourly ? response.list.slice(0, 24).map((item: any) => ({
            timestamp: item.dt * 1000,
            temperature: item.main.temp,
            precipitation_probability: item.pop * 100,
            weather: {
              main: item.weather[0].main,
              description: item.weather[0].description,
            },
          })) : undefined,
          daily: validatedArgs.include_daily ? response.list.filter((_: any, index: number) => index % 8 === 0).slice(0, validatedArgs.days).map((item: any) => ({
            date: new Date(item.dt * 1000).toISOString().split('T')[0],
            temperature: {
              min: item.main.temp_min,
              max: item.main.temp_max,
            },
            precipitation_probability: item.pop * 100,
            weather: {
              main: item.weather[0].main,
              description: item.weather[0].description,
            },
          })) : undefined,
        },
      };

      // Cache response
      cacheManager.set('weather', cacheKey, weatherResponse, 3600000); // 1 hour cache
      
      return weatherResponse;
    } catch (error) {
      throw new Error(`Failed to get weather forecast: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 42: Get Weather Alerts
export const getWeatherAlerts: MCPTool = {
  name: 'get_weather_alerts',
  description: 'Get weather alerts and warnings for a specific location including severe weather notifications',
  inputSchema: z.object({
    location: z.string().min(1),
    country: z.string().length(2).optional(),
    include_past: z.boolean().optional().default(false),
    alert_types: z.array(z.enum(['weather', 'wind', 'snow', 'rain', 'storm', 'all'])).optional().default(['all']),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        location: z.string().min(1),
        country: z.string().length(2).optional(),
        include_past: z.boolean().optional().default(false),
        alert_types: z.array(z.enum(['weather', 'wind', 'snow', 'rain', 'storm', 'all'])).optional().default(['all']),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('weather', 'alerts')) {
        throw new Error('Rate limit exceeded for weather alerts requests');
      }

      // Check cache first
      const cacheKey = `weather_alerts:${validatedArgs.location}:${validatedArgs.country || 'all'}`;
      const cached = cacheManager.get('weather', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL for weather alerts
      const url = `${process.env.OPENWEATHERMAP_BASE_URL || 'https://api.openweathermap.org/data/2.5'}/alerts`;
      
      const params = new URLSearchParams();
      params.append('q', validatedArgs.location);
      if (validatedArgs.country) {
        params.append('country', validatedArgs.country);
      }
      if (validatedArgs.include_past) {
        params.append('includePast', 'true');
      }
      if (validatedArgs.alert_types && !validatedArgs.alert_types.includes('all')) {
        params.append('alertTypes', validatedArgs.alert_types.join(','));
      }
      params.append('appid', process.env.OPENWEATHERMAP_API_KEY || '');

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response to our WeatherResponse format
      const weatherResponse: WeatherResponse = {
        location: {
          name: response.location?.name || validatedArgs.location,
          state: response.location?.state,
          country: response.location?.country || validatedArgs.country,
          lat: response.location?.lat || 0,
          lon: response.location?.lon || 0,
        },
        alerts: response.alerts?.map((alert: any) => ({
          type: alert.event,
          description: alert.description,
          severity: alert.severity || 'moderate',
        })) || [],
      };

      // Cache response
      cacheManager.set('weather', cacheKey, weatherResponse, 300000); // 5 minute cache
      
      return weatherResponse;
    } catch (error) {
      throw new Error(`Failed to get weather alerts: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 43: Get Historical Weather
export const getHistoricalWeather: MCPTool = {
  name: 'get_historical_weather',
  description: 'Get historical weather data for a specific location and date range',
  inputSchema: z.object({
    location: z.string().min(1),
    date_from: z.string(),
    date_to: z.string(),
    units: z.enum(['metric', 'imperial', 'kelvin']).optional().default('imperial'),
    include_hourly: z.boolean().optional().default(false),
    aggregation: z.enum(['daily', 'hourly']).optional().default('daily'),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        location: z.string().min(1),
        date_from: z.string(),
        date_to: z.string(),
        units: z.enum(['metric', 'imperial', 'kelvin']).optional().default('imperial'),
        include_hourly: z.boolean().optional().default(false),
        aggregation: z.enum(['daily', 'hourly']).optional().default('daily'),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('weather', 'historical')) {
        throw new Error('Rate limit exceeded for historical weather requests');
      }

      // Check cache first
      const cacheKey = `historical_weather:${validatedArgs.location}:${validatedArgs.date_from}:${validatedArgs.date_to}:${validatedArgs.units}`;
      const cached = cacheManager.get('weather', cacheKey);
      if (cached) {
        return cached;
      }

      // Build URL for historical weather
      const url = `${process.env.OPENWEATHERMAP_BASE_URL || 'https://api.openweathermap.org/data/2.5'}/history`;
      
      const params = new URLSearchParams();
      params.append('q', validatedArgs.location);
      params.append('start', validatedArgs.date_from);
      params.append('end', validatedArgs.date_to);
      params.append('units', validatedArgs.units);
      if (validatedArgs.include_hourly) {
        params.append('includeHourly', 'true');
      }
      params.append('aggregation', validatedArgs.aggregation);
      params.append('appid', process.env.OPENWEATHERMAP_API_KEY || '');

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const historicalResponse = {
        location: {
          name: response.location?.name || validatedArgs.location,
          state: response.location?.state,
          country: response.location?.country,
          lat: response.location?.lat || 0,
          lon: response.location?.lon || 0,
        },
        date_from: validatedArgs.date_from,
        date_to: validatedArgs.date_to,
        units: validatedArgs.units,
        aggregation: validatedArgs.aggregation,
        historical_data: response.historical?.map((item: any) => ({
          date: item.date,
          temperature: {
            min: item.temp_min,
            max: item.temp_max,
            avg: item.temp_avg,
          },
          humidity: item.humidity,
          pressure: item.pressure,
          wind_speed: item.wind_speed,
          precipitation: item.precipitation,
          weather: {
            main: item.weather_main,
            description: item.weather_description,
          },
        })) || [],
        summary: {
          avg_temperature: response.summary?.avgTemperature || 0,
          total_precipitation: response.summary?.totalPrecipitation || 0,
          max_wind_speed: response.summary?.maxWindSpeed || 0,
          weather_days: response.summary?.weatherDays || {},
        },
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('weather', cacheKey, historicalResponse, 86400000); // 24 hour cache
      
      return historicalResponse;
    } catch (error) {
      throw new Error(`Failed to get historical weather: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Tool 44: Get Weather for Sports Events
export const getWeatherForSportsEvents: MCPTool = {
  name: 'get_weather_for_sports_events',
  description: 'Get weather conditions for sports events including venue-specific forecasts and impact analysis',
  inputSchema: z.object({
    venue_id: z.string().optional(),
    venue_name: z.string().optional(),
    event_date: z.string(),
    sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
    include_impact_analysis: z.boolean().optional().default(true),
    forecast_hours: z.number().min(1).max(48).optional().default(24),
  }),
  handler: async (args) => {
    try {
      const validatedArgs = validateInput(z.object({
        venue_id: z.string().optional(),
        venue_name: z.string().optional(),
        event_date: z.string(),
        sport: z.enum(['football', 'basketball', 'baseball', 'hockey', 'soccer', 'tennis', 'golf']).optional(),
        include_impact_analysis: z.boolean().optional().default(true),
        forecast_hours: z.number().min(1).max(48).optional().default(24),
      }), args);
      
      // Check rate limit
      if (!rateLimiter.isAllowed('weather', 'sports_events')) {
        throw new Error('Rate limit exceeded for sports event weather requests');
      }

      // Check cache first
      const cacheKey = `sports_event_weather:${validatedArgs.venue_id || validatedArgs.venue_name || 'unknown'}:${validatedArgs.event_date}`;
      const cached = cacheManager.get('weather', cacheKey);
      if (cached) {
        return cached;
      }

      // First, get venue information if venue_id is provided
      let venueLocation = validatedArgs.venue_name || 'Unknown Venue';
      
      if (validatedArgs.venue_id) {
        try {
          const venueResponse = await httpClient.request<any>(`/venues/${validatedArgs.venue_id}`);
          venueLocation = `${venueResponse.venue?.name}, ${venueResponse.venue?.address?.city}, ${venueResponse.venue?.address?.state}`;
        } catch (error) {
          console.warn('Could not fetch venue details, using provided venue name');
        }
      }

      // Build URL for weather forecast
      const url = `${process.env.OPENWEATHERMAP_BASE_URL || 'https://api.openweathermap.org/data/2.5'}/forecast`;
      
      const params = new URLSearchParams();
      params.append('q', venueLocation);
      params.append('units', 'imperial');
      params.append('appid', process.env.OPENWEATHERMAP_API_KEY || '');

      const fullUrl = `${url}?${params.toString()}`;

      // Make request
      const response = await httpClient.request<any>(fullUrl);
      
      // Transform response
      const sportsWeatherResponse = {
        venue_id: validatedArgs.venue_id,
        venue_name: validatedArgs.venue_name,
        venue_location: venueLocation,
        event_date: validatedArgs.event_date,
        sport: validatedArgs.sport,
        forecast_hours: validatedArgs.forecast_hours,
        weather_forecast: response.list.slice(0, Math.ceil(validatedArgs.forecast_hours / 3)).map((item: any) => ({
          timestamp: item.dt * 1000,
          temperature: item.main.temp,
          feels_like: item.main.feels_like,
          humidity: item.main.humidity,
          wind_speed: item.wind.speed,
          wind_direction: item.wind.deg,
          precipitation_probability: item.pop * 100,
          weather: {
            main: item.weather[0].main,
            description: item.weather[0].description,
            icon: item.weather[0].icon,
          },
        })),
        impact_analysis: validatedArgs.include_impact_analysis ? {
          sport_impact: validatedArgs.sport ? analyzeSportImpact(validatedArgs.sport, response.list[0]) : null,
          recommendations: generateWeatherRecommendations(response.list[0]),
          risk_factors: identifyRiskFactors(response.list[0]),
        } : null,
        last_updated: new Date().toISOString(),
      };

      // Cache response
      cacheManager.set('weather', cacheKey, sportsWeatherResponse, 3600000); // 1 hour cache
      
      return sportsWeatherResponse;
    } catch (error) {
      throw new Error(`Failed to get weather for sports events: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Helper functions for sports weather analysis
function analyzeSportImpact(sport: string, weatherData: any) {
  const impact = {
    level: 'low',
    factors: [],
    description: '',
  };

  const conditions = weatherData.weather[0].main.toLowerCase();
  const windSpeed = weatherData.wind.speed;
  const temperature = weatherData.main.temp;
  const precipitation = weatherData.pop * 100;

  switch (sport) {
    case 'football':
      if (windSpeed > 15) {
        impact.level = 'high';
        impact.factors.push('High wind affecting passing game');
      }
      if (precipitation > 50) {
        impact.level = 'high';
        impact.factors.push('Wet conditions affecting ball handling');
      }
      if (temperature < 32) {
        impact.level = 'moderate';
        impact.factors.push('Cold weather affecting player performance');
      }
      break;
    case 'baseball':
      if (windSpeed > 10) {
        impact.level = 'moderate';
        impact.factors.push('Wind affecting ball flight');
      }
      if (precipitation > 30) {
        impact.level = 'high';
        impact.factors.push('Rain may delay or cancel game');
      }
      break;
    case 'soccer':
      if (precipitation > 40) {
        impact.level = 'moderate';
        impact.factors.push('Wet field conditions affecting ball control');
      }
      if (windSpeed > 12) {
        impact.level = 'moderate';
        impact.factors.push('Wind affecting long passes and crosses');
      }
      break;
    case 'tennis':
      if (windSpeed > 8) {
        impact.level = 'high';
        impact.factors.push('Wind significantly affecting ball trajectory');
      }
      if (precipitation > 20) {
        impact.level = 'high';
        impact.factors.push('Rain may suspend play');
      }
      break;
    case 'golf':
      if (windSpeed > 10) {
        impact.level = 'high';
        impact.factors.push('Wind affecting shot accuracy and distance');
      }
      if (precipitation > 30) {
        impact.level = 'moderate';
        impact.factors.push('Wet conditions affecting course playability');
      }
      break;
  }

  impact.description = impact.factors.length > 0 ? impact.factors.join('. ') : 'Weather conditions are favorable for play';
  return impact;
}

function generateWeatherRecommendations(weatherData: any) {
  const recommendations = [];
  
  if (weatherData.main.temp < 50) {
    recommendations.push('Consider warm-up clothing for players and spectators');
  }
  
  if (weatherData.pop * 100 > 30) {
    recommendations.push('Have rain gear available for players and staff');
  }
  
  if (weatherData.wind.speed > 10) {
    recommendations.push('Secure loose items and consider wind-resistant equipment');
  }
  
  if (weatherData.main.temp > 85) {
    recommendations.push('Ensure adequate hydration and cooling measures');
  }
  
  return recommendations;
}

function identifyRiskFactors(weatherData: any) {
  const risks = [];
  
  if (weatherData.wind.speed > 20) {
    risks.push('High wind risk');
  }
  
  if (weatherData.pop * 100 > 70) {
    risks.push('Heavy precipitation risk');
  }
  
  if (weatherData.main.temp < 20 || weatherData.main.temp > 100) {
    risks.push('Extreme temperature risk');
  }
  
  if (weatherData.visibility < 1000) {
    risks.push('Low visibility risk');
  }
  
  return risks;
}

// Export all weather integration tools
export const weatherIntegrationTools: MCPTool[] = [
  getCurrentWeather,
  getWeatherForecast,
  getWeatherAlerts,
  getHistoricalWeather,
  getWeatherForSportsEvents,
];
