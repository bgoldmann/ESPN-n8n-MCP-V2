# ESPN MCP Server v2.0

A comprehensive Model Context Protocol (MCP) server for ESPN sports data aggregation, featuring 44 tools across 7 categories with advanced caching, rate limiting, and Docker deployment support.

## 🚀 Features

### 44 Powerful Tools Across 7 Categories

- **18 Core Sports Data Tools**: Scoreboards, odds, teams, schedules, standings, player stats, game details, news, injuries, transactions, rankings, draft info, season info, awards, live updates, historical data, venues, and broadcasts
- **4 The Odds API Tools**: Enhanced betting odds from 250+ bookmakers with comprehensive market coverage
- **4 Fantasy Sports Tools**: League management, roster analysis, matchups, and player statistics
- **4 Search & Discovery Tools**: Content search, trending topics, related content, and personalized recommendations
- **4 Advanced Analytics Tools**: Player bios, comparisons, team analytics, and AI-powered performance predictions
- **5 Media & Content Tools**: Venue details, broadcast schedules, media content, social feeds, and content analytics
- **5 Weather Integration Tools**: Current conditions, forecasts, alerts, historical data, and sports event weather analysis

### Advanced Features

- **Intelligent Caching**: LRU cache with configurable TTL for optimal performance
- **Rate Limiting**: Token bucket algorithm with exponential backoff for API protection
- **Input Validation**: Zod schemas for robust data validation
- **Error Handling**: Comprehensive error management with normalized responses
- **Docker Support**: Multi-stage builds with production optimization
- **MCP Protocol**: Full Model Context Protocol compliance
- **Health Monitoring**: Built-in health checks and system metrics

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Docker Desktop (for containerized deployment)
- API Keys (optional):
  - The Odds API key for enhanced betting odds
  - OpenWeatherMap API key for weather data

## 🛠️ Installation

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ESPN-MCP-V2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys and configuration
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

### Docker Deployment

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up --build
   ```

2. **Or build and run with Docker**
   ```bash
   docker build -t espn-mcp-server-v2 .
   docker run -p 3000:3000 --env-file .env espn-mcp-server-v2
   ```

## 🔧 Configuration

### Environment Variables

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# ESPN MCP Configuration
ESPN_MCP_CACHE_TTL=30
ESPN_MCP_CACHE_MAX=500
ESPN_MCP_RATE_LIMIT_QPS=1

# The Odds API Configuration
THE_ODDS_API_KEY=your_the_odds_api_key_here
THE_ODDS_API_BASE_URL=https://api.the-odds-api.com/v4

# OpenWeatherMap Configuration
OPENWEATHERMAP_API_KEY=your_openweathermap_api_key_here
OPENWEATHERMAP_BASE_URL=https://api.openweathermap.org/data/2.5
```

### Cache Configuration

The server uses intelligent caching with different TTL values for different data types:

- **Sports Data**: 30 seconds (real-time data)
- **Fantasy Sports**: 60 seconds
- **News & Content**: 60 seconds
- **Search Results**: 5 minutes
- **Odds Data**: 30 seconds
- **Weather Data**: 10 minutes

## 📚 API Usage

### REST Endpoints

- `GET /` - Server information and tool categories
- `GET /health` - Health check and system metrics
- `GET /tools` - List all available tools
- `POST /tools/:toolName` - Execute a specific tool
- `POST /mcp` - MCP Protocol endpoint

### MCP Protocol

The server fully supports the Model Context Protocol:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_scoreboard",
    "arguments": {
      "sport": "football",
      "league": "nfl"
    }
  }
}
```

### Example Tool Usage

**Get NFL Scoreboard**
```bash
curl -X POST http://localhost:3000/tools/get_scoreboard \
  -H "Content-Type: application/json" \
  -d '{"sport": "football", "league": "nfl"}'
```

**Get Current Weather**
```bash
curl -X POST http://localhost:3000/tools/get_current_weather \
  -H "Content-Type: application/json" \
  -d '{"location": "New York, NY"}'
```

**Get Fantasy League**
```bash
curl -X POST http://localhost:3000/tools/get_fantasy_league \
  -H "Content-Type: application/json" \
  -d '{"league_id": "123456", "sport": "ffl"}'
```

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- tools.test.ts
```

### Test Categories

- **Unit Tests**: Individual tool functionality
- **Integration Tests**: Tool interactions and API responses
- **Validation Tests**: Input schema validation
- **Error Handling Tests**: Error scenarios and recovery
- **Performance Tests**: Response times and caching

## 🐳 Docker Deployment

### Docker Compose

The included `docker-compose.yml` provides:

- **Main Service**: ESPN MCP Server with health checks
- **Redis** (optional): Distributed caching
- **Nginx** (optional): Reverse proxy with SSL support

### Production Deployment

1. **Configure environment variables**
2. **Build production image**
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml up --build
   ```

3. **Scale services**
   ```bash
   docker-compose up --scale espn-mcp-server=3
   ```

## 📊 Monitoring & Health Checks

### Health Endpoint

```bash
curl http://localhost:3000/health
```

Returns:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "version": "2.0.0",
  "tools": {
    "get_scoreboard": true,
    "get_odds": true,
    // ... all 44 tools
  },
  "memory": {
    "used": 45,
    "total": 128
  }
}
```

### Metrics

- **Tool Availability**: Real-time tool status
- **Memory Usage**: Heap usage and limits
- **Cache Performance**: Hit rates and efficiency
- **Rate Limiting**: Request throttling status

## 🔒 Security

### Rate Limiting

- **Sports Data**: 1 request/second
- **Fantasy Sports**: 2 requests/second
- **News & Content**: 5 requests/second
- **External APIs**: Respects provider limits

### Error Handling

- **Validation Errors**: Clear input validation messages
- **API Errors**: Graceful external API failure handling
- **Rate Limit Errors**: Informative throttling responses
- **System Errors**: Secure error reporting

## 🚀 Performance

### Caching Strategy

- **LRU Cache**: Least Recently Used eviction
- **Configurable TTL**: Different cache times per data type
- **Memory Efficient**: Bounded cache sizes
- **Hit Rate Optimization**: Smart cache key generation

### Response Times

- **Cached Responses**: < 10ms
- **API Calls**: 100-500ms (depending on external API)
- **Complex Queries**: < 2 seconds
- **Error Responses**: < 50ms

## 📈 Scaling

### Horizontal Scaling

- **Stateless Design**: No server-side session storage
- **Load Balancing**: Multiple server instances
- **Cache Distribution**: Redis for shared caching
- **API Key Management**: Per-instance configuration

### Vertical Scaling

- **Memory Optimization**: Efficient data structures
- **CPU Optimization**: Async/await patterns
- **I/O Optimization**: Connection pooling
- **Resource Monitoring**: Built-in metrics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Development Guidelines

- **TypeScript**: Strict type checking enabled
- **ESLint**: Code quality enforcement
- **Prettier**: Consistent code formatting
- **Jest**: Comprehensive test coverage
- **Docker**: Containerized development

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation

- **API Reference**: Available at `/tools` endpoint
- **Tool Schemas**: Detailed input/output specifications
- **Error Codes**: Comprehensive error documentation
- **Examples**: Usage examples for all tools

### Troubleshooting

1. **Check Health Status**: `GET /health`
2. **Verify Tool Availability**: `GET /tools`
3. **Check Logs**: Docker logs or console output
4. **Validate Configuration**: Environment variables
5. **Test Individual Tools**: Direct tool execution

## 🔄 Changelog

### v2.0.0 (Current)

- **44 Tools**: Comprehensive sports data coverage
- **7 Categories**: Organized tool structure
- **Docker Support**: Production-ready containerization
- **MCP Protocol**: Full Model Context Protocol compliance
- **Advanced Caching**: Intelligent data caching
- **Rate Limiting**: API protection and throttling
- **Weather Integration**: Environmental data support
- **Fantasy Sports**: Complete fantasy management
- **Analytics**: Advanced player and team analytics

---

**ESPN MCP Server v2.0** - The ultimate sports data aggregation platform for AI applications.
