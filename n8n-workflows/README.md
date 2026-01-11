# ESPN MCP n8n Workflow Automation

This directory contains n8n workflow automation for the ESPN MCP Server v2.0, providing automated sports data analysis, AI-powered betting predictions, and comprehensive reporting.

## 🚀 Overview

The ESPN MCP n8n integration automates the complete workflow described in `ESPN_MCP_WORKFLOW_PROMPT.md`, providing:

- **Automated Data Collection**: Fetches live sports data from ESPN MCP Server
- **AI-Powered Analysis**: Performs comprehensive game analysis with confidence scoring
- **Betting Predictions**: Generates AI-driven betting recommendations
- **Automated Reporting**: Sends detailed analysis reports via Slack/Email
- **Health Monitoring**: Monitors ESPN MCP Server health and alerts on issues

## 📁 Files

- `espn-mcp-automation-workflow.json` - Main n8n workflow configuration
- `README.md` - This documentation file

## 🏗️ Architecture

The workflow consists of the following key components:

### 1. **Data Collection Layer**
- **Schedule Trigger**: Runs every 6 hours to fetch today's games
- **Scoreboard Data**: Retrieves games across all supported sports
- **Game Processing**: Splits games for individual analysis

### 2. **Data Analysis Layer**
- **Team Information**: Fetches detailed team data and statistics
- **Player Data**: Collects player stats and injury reports
- **Weather Data**: Gets weather conditions for outdoor sports
- **Odds Data**: Retrieves betting odds and market information
- **News & Sentiment**: Gathers latest news and social media trends

### 3. **AI Analysis Engine**
- **Confidence Scoring**: Calculates AI confidence levels (0-100%)
- **Prediction Algorithm**: Determines predicted winners and best bets
- **Risk Assessment**: Evaluates betting value and risk factors
- **Reasoning Generation**: Creates data-driven explanations

### 4. **Reporting Layer**
- **High-Confidence Filtering**: Focuses on games with 75%+ confidence
- **Global Summary**: Generates comprehensive analysis reports
- **Notification System**: Sends reports via Slack/Email
- **Health Monitoring**: Alerts on server issues

## 🛠️ Setup Instructions

### Prerequisites

1. **Docker & Docker Compose**: Ensure Docker is installed and running
2. **ESPN MCP Server**: Must be running on port 3000
3. **Redis**: Required for n8n queue management
4. **API Keys** (Optional):
   - The Odds API key for enhanced betting odds
   - OpenWeatherMap API key for weather data
   - Slack webhook URL for notifications

### Quick Setup

1. **Run the setup script**:
   ```bash
   ./scripts/setup_n8n.sh
   ```

2. **Or manually start services**:
   ```bash
   # Start ESPN MCP Server and n8n
   docker-compose up -d
   
   # Check services are running
   docker-compose ps
   ```

3. **Access n8n interface**:
   - URL: http://localhost:5678
   - Username: `admin`
   - Password: `espn_mcp_admin_2024!`

### Manual Setup

1. **Start ESPN MCP Server**:
   ```bash
   docker-compose up -d espn-mcp-server redis
   ```

2. **Start n8n**:
   ```bash
   docker-compose up -d n8n
   ```

3. **Import workflow**:
   - Open n8n interface
   - Go to Workflows → Import
   - Select `espn-mcp-automation-workflow.json`
   - Activate the workflow

## 🔧 Configuration

### Environment Variables

Key configuration options in `docker-compose.yml`:

```yaml
environment:
  # n8n Basic Settings
  - N8N_HOST=0.0.0.0
  - N8N_PORT=5678
  - N8N_BASIC_AUTH_USER=admin
  - N8N_BASIC_AUTH_PASSWORD=espn_mcp_admin_2024!
  
  # ESPN MCP Integration
  - ESPN_MCP_BASE_URL=http://espn-mcp-server-v2:3000
  - ESPN_MCP_TIMEOUT=30000
  
  # Sports Analysis Settings
  - SPORTS_ANALYSIS_CONFIDENCE_THRESHOLD=75
  - SPORTS_ANALYSIS_MAX_GAMES=50
  
  # Workflow Schedule (every 6 hours)
  - ESPN_MCP_WORKFLOW_SCHEDULE=0 */6 * * *
```

### Customization Options

1. **Schedule Frequency**: Modify `ESPN_MCP_WORKFLOW_SCHEDULE`
   - Every hour: `0 * * * *`
   - Every 4 hours: `0 */4 * * *`
   - Daily at 6 AM: `0 6 * * *`

2. **Confidence Threshold**: Adjust `SPORTS_ANALYSIS_CONFIDENCE_THRESHOLD`
   - Higher threshold (80+): More conservative predictions
   - Lower threshold (60+): More predictions but lower confidence

3. **Sports Coverage**: Modify the sports list in the workflow
   - Available: nfl, nba, mlb, nhl, soccer, ncaaf, ncaab

## 📊 Workflow Details

### Data Flow

```
Schedule Trigger → Get Scoreboard → Check Games → Split Games
                                                      ↓
Extract Game Data → Parallel Data Collection → AI Analysis
                                                      ↓
Format Results → High Confidence Filter → Global Summary
                                                      ↓
Health Check → Send Reports → Notifications
```

### AI Analysis Algorithm

The AI Analysis Engine uses a weighted scoring system:

1. **Team Strength (25%)**: Win rates, recent form, statistics
2. **Injury Impact (20%)**: Critical injuries, player availability
3. **Weather Impact (15%)**: Temperature, wind, precipitation
4. **Odds Value (20%)**: Market analysis, line movement
5. **Recent Form (20%)**: Last 5 games performance

**Confidence Score Calculation**:
```
AI_CONFIDENCE = (TeamStrength + PlayerForm + Context + OddsValue + WeatherAdj) / 5
```

### Output Format

The workflow generates comprehensive reports including:

- **Game Analysis**: Detailed breakdown of each game
- **AI Predictions**: Winner predictions with confidence levels
- **Best Bets**: Recommended betting opportunities
- **Risk Assessment**: Games to avoid and why
- **Weather Alerts**: Environmental factors affecting play
- **Injury Reports**: Player availability and impact

## 🔔 Notifications

### Slack Integration

To enable Slack notifications:

1. **Create Slack Webhook**:
   - Go to https://api.slack.com/messaging/webhooks
   - Create webhook for your channel

2. **Configure in n8n**:
   - Update `SLACK_WEBHOOK_URL` in environment variables
   - Or configure in n8n interface

3. **Notification Channels**:
   - `#sports-analysis`: Daily analysis reports
   - `#alerts`: Health check failures

### Email Integration

To enable email notifications:

1. **Configure SMTP settings**:
   ```yaml
   - SMTP_HOST=smtp.gmail.com
   - SMTP_PORT=587
   - SMTP_USER=your-email@gmail.com
   - SMTP_PASS=your-app-password
   ```

2. **Update email addresses** in the workflow nodes

## 📈 Monitoring & Maintenance

### Health Checks

The workflow includes comprehensive health monitoring:

- **ESPN MCP Server Health**: Checks `/health` endpoint
- **n8n Health**: Monitors workflow execution status
- **Data Quality**: Validates API responses
- **Performance Metrics**: Tracks execution times

### Logs & Debugging

View logs for troubleshooting:

```bash
# n8n logs
docker-compose logs -f n8n

# ESPN MCP Server logs
docker-compose logs -f espn-mcp-server

# All services
docker-compose logs -f
```

### Performance Optimization

1. **Memory Settings**: Adjust `NODE_OPTIONS` for memory allocation
2. **Timeout Settings**: Modify execution timeouts for large datasets
3. **Caching**: Leverage ESPN MCP Server's built-in caching
4. **Rate Limiting**: Respect API rate limits

## 🚨 Troubleshooting

### Common Issues

1. **n8n Not Starting**:
   - Check Docker logs: `docker-compose logs n8n`
   - Verify port 5678 is available
   - Check environment variables

2. **ESPN MCP Server Connection Failed**:
   - Verify ESPN MCP Server is running: `curl http://localhost:3000/health`
   - Check network connectivity between containers
   - Verify service names in docker-compose.yml

3. **Workflow Execution Errors**:
   - Check n8n execution logs
   - Verify API keys are configured
   - Check ESPN MCP Server tool availability

4. **No Games Found**:
   - Verify date format (YYYY-MM-DD)
   - Check sport codes are valid
   - Ensure ESPN MCP Server has current data

### Debug Mode

Enable debug logging:

```yaml
- N8N_LOG_LEVEL=debug
- ESPN_MCP_DEBUG=true
```

### Reset Workflow

To reset the workflow:

1. Stop n8n: `docker-compose stop n8n`
2. Clear data: `docker volume rm espn-mcp-n8n-data`
3. Restart: `docker-compose up -d n8n`
4. Re-import workflow

## 🔒 Security

### Authentication

- **n8n Basic Auth**: Username/password protection
- **API Keys**: Secure storage in environment variables
- **Network Isolation**: Services communicate via Docker network

### Data Protection

- **Encryption**: n8n data encrypted at rest
- **Secure Communication**: HTTPS for external APIs
- **Access Control**: Limited container access

## 📚 Advanced Usage

### Custom Workflows

Create additional workflows for:

1. **Specific Sports**: NBA-only analysis
2. **Custom Schedules**: Different timing for different sports
3. **Advanced Analytics**: Custom scoring algorithms
4. **Integration**: Connect to other data sources

### API Integration

The workflow can be extended with:

1. **Custom APIs**: Add new data sources
2. **Webhooks**: Trigger workflows from external systems
3. **Database Storage**: Store results in external databases
4. **Machine Learning**: Integrate ML models for predictions

## 🤝 Contributing

To contribute to the n8n workflows:

1. **Fork the repository**
2. **Create feature branch**
3. **Modify workflow files**
4. **Test thoroughly**
5. **Submit pull request**

### Development Guidelines

- **Test with small datasets** first
- **Validate all API calls** before production
- **Document new features** thoroughly
- **Follow n8n best practices**

## 📞 Support

### Documentation

- **n8n Docs**: https://docs.n8n.io/
- **ESPN MCP Docs**: README.md
- **Workflow Examples**: Check n8n community

### Community

- **n8n Community**: https://community.n8n.io/
- **ESPN MCP Issues**: GitHub issues
- **Discord/Slack**: Project channels

---

**ESPN MCP n8n Integration** - Automating sports analysis with AI-powered insights.

**Version**: 2.0.0  
**Last Updated**: October 2024  
**Maintainer**: Goldmann LLC
