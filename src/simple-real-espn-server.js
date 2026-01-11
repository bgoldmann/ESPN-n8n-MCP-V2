#!/usr/bin/env node

// Simple Real ESPN MCP Server - Working version
// This server fetches real data from ESPN APIs

const https = require('https');

class SimpleRealESPNMCPServer {
  constructor() {
    this.tools = new Map();
    this.initializeTools();
  }

  // Helper function to make HTTP requests
  async makeRequest(url) {
    return new Promise((resolve, reject) => {
      https.get(url, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const jsonData = JSON.parse(data);
            resolve(jsonData);
          } catch (error) {
            reject(new Error(`Failed to parse JSON: ${error.message}`));
          }
        });
      }).on('error', (error) => {
        reject(new Error(`Request failed: ${error.message}`));
      });
    });
  }

  initializeTools() {
    this.tools.set('get_scoreboard', {
      name: 'get_scoreboard',
      description: 'Get live and upcoming games from ESPN API',
      inputSchema: {
        type: 'object',
        properties: {
          sport: { type: 'string', description: 'Sport to get games for', enum: ['nfl', 'nba', 'mlb', 'nhl', 'soccer', 'ncaaf', 'ncaab'] }
        }
      },
      handler: async (args) => {
        try {
          const sport = args.sport || 'nba';
          
          // ESPN API endpoints
          const sportMap = {
            'nba': 'basketball/nba',
            'nfl': 'football/nfl',
            'mlb': 'baseball/mlb',
            'nhl': 'hockey/nhl',
            'soccer': 'soccer',
            'ncaaf': 'football/college-football',
            'ncaab': 'basketball/mens-college-basketball'
          };
          
          const sportPath = sportMap[sport] || 'basketball/nba';
          const url = `https://site.api.espn.com/apis/site/v2/sports/${sportPath}/scoreboard`;
          
          console.error(`[DEBUG] Fetching from: ${url}`);
          const data = await this.makeRequest(url);
          console.error(`[DEBUG] Received ${data.events?.length || 0} events`);
          
          const games = data.events?.map(event => {
            const competition = event.competitions?.[0];
            const homeTeam = competition?.competitors?.find(c => c.homeAway === 'home')?.team;
            const awayTeam = competition?.competitors?.find(c => c.homeAway === 'away')?.team;
            const homeScore = competition?.competitors?.find(c => c.homeAway === 'home')?.score || '0';
            const awayScore = competition?.competitors?.find(c => c.homeAway === 'away')?.score || '0';
            
            return {
              id: event.id,
              home: homeTeam?.displayName || 'Unknown',
              away: awayTeam?.displayName || 'Unknown',
              score: `${homeScore}-${awayScore}`,
              status: event.status?.type?.name || 'Unknown',
              period: this.getPeriodInfo(event.status, sport)
            };
          }) || [];

          return {
            sport: sport,
            source: 'ESPN API',
            games: games,
            total_games: games.length,
            timestamp: new Date().toISOString()
          };
        } catch (error) {
          console.error(`[ERROR] ${error.message}`);
          return {
            error: `Failed to fetch scoreboard: ${error.message}`,
            sport: args.sport || 'nba',
            games: [],
            timestamp: new Date().toISOString()
          };
        }
      }
    });

    this.tools.set('get_current_weather', {
      name: 'get_current_weather',
      description: 'Get current weather conditions for a location',
      inputSchema: {
        type: 'object',
        properties: {
          location: { type: 'string', description: 'Location name or coordinates' }
        },
        required: ['location']
      },
      handler: async (args) => {
        try {
          const location = args.location;
          const apiKey = process.env.OPENWEATHERMAP_API_KEY;
          
          if (!apiKey) {
            return {
              error: 'OpenWeatherMap API key not configured',
              location: location,
              timestamp: new Date().toISOString()
            };
          }
          
          const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${apiKey}&units=imperial`;
          const data = await this.makeRequest(url);
          
          return {
            location: location,
            temperature: Math.round(data.main?.temp || 0),
            condition: data.weather?.[0]?.description || 'Unknown',
            humidity: data.main?.humidity || 0,
            wind_speed: data.wind?.speed || 0,
            source: 'OpenWeatherMap API',
            timestamp: new Date().toISOString()
          };
        } catch (error) {
          return {
            error: `Failed to fetch weather: ${error.message}`,
            location: args.location,
            timestamp: new Date().toISOString()
          };
        }
      }
    });
  }

  getPeriodInfo(status, sport) {
    if (!status) return 'Unknown';
    
    const periodMap = {
      'nba': 'quarter',
      'nfl': 'quarter', 
      'ncaaf': 'quarter',
      'ncaab': 'half',
      'mlb': 'inning',
      'nhl': 'period',
      'soccer': 'minute'
    };
    
    const periodType = periodMap[sport] || 'period';
    return `${status.displayClock || '0:00'} ${periodType} ${status.period || 1}`;
  }

  async handleRequest(request) {
    const { method, params, id } = request;

    switch (method) {
      case 'initialize':
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: {
              tools: {}
            },
            serverInfo: {
              name: 'espn-mcp-server-real-simple',
              version: '2.0.0'
            }
          }
        };

      case 'tools/list':
        return {
          jsonrpc: '2.0',
          id,
          result: {
            tools: Array.from(this.tools.values()).map(tool => ({
              name: tool.name,
              description: tool.description,
              inputSchema: tool.inputSchema
            }))
          }
        };

      case 'tools/call':
        const { name, arguments: args } = params;
        const tool = this.tools.get(name);
        
        if (!tool) {
          throw new Error(`Tool '${name}' not found`);
        }

        const result = await tool.handler(args || {});
        
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result, null, 2)
              }
            ]
          }
        };

      case 'notifications/initialized':
        return null;

      default:
        return {
          jsonrpc: '2.0',
          id,
          error: {
            code: -32601,
            message: `Method not found: ${method}`
          }
        };
    }
  }

  async start() {
    process.stdin.setEncoding('utf8');
    
    let buffer = '';
    
    process.stdin.on('data', async (chunk) => {
      buffer += chunk;
      
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine) {
          try {
            const request = JSON.parse(trimmedLine);
            const response = await this.handleRequest(request);
            
            if (response) {
              console.log(JSON.stringify(response));
            }
          } catch (error) {
            const errorResponse = {
              jsonrpc: '2.0',
              id: null,
              error: {
                code: -32700,
                message: 'Parse error'
              }
            };
            console.log(JSON.stringify(errorResponse));
          }
        }
      }
    });

    process.stdin.on('end', () => process.exit(0));
    process.stdin.on('error', () => process.exit(1));
  }
}

// Start the server
const server = new SimpleRealESPNMCPServer();
server.start().catch(() => process.exit(1));
