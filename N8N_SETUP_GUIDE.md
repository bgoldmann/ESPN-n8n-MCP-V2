# ESPN MCP n8n Integration Setup Guide

Complete guide for setting up n8n workflow automation with ESPN MCP Server v2.0.

## 🎯 Overview

This guide will help you set up n8n workflow automation that integrates with your ESPN MCP Server to provide automated sports analysis, AI-powered betting predictions, and comprehensive reporting.

## 📋 Prerequisites

### Required Software
- **Docker Desktop** (latest version)
- **Docker Compose** (latest version)
- **Git** (for cloning the repository)
- **Web Browser** (Chrome, Firefox, Safari, or Edge)

### Required Accounts (Optional)
- **The Odds API** account (for enhanced betting odds)
- **OpenWeatherMap** account (for weather data)
- **Slack** workspace (for notifications)

### System Requirements
- **RAM**: Minimum 4GB, Recommended 8GB+
- **CPU**: 2+ cores
- **Disk Space**: 2GB+ free space
- **Network**: Internet connection for API calls

## 🚀 Quick Start (Automated Setup)

### Step 1: Clone and Navigate
```bash
git clone <repository-url>
cd ESPN-MCP-V2
```

### Step 2: Run Setup Script
```bash
./scripts/setup_n8n.sh
```

The script will:
- Check system requirements
- Create necessary directories
- Start ESPN MCP Server
- Start n8n services
- Import the workflow
- Validate the setup

### Step 3: Access n8n Interface
1. Open browser: http://localhost:5678
2. Login with credentials:
   - Username: `admin`
   - Password: `espn_mcp_admin_2024!`
3. Import the workflow from the workflows section

## 🛠️ Manual Setup (Step-by-Step)

### Step 1: Environment Setup

1. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

2. **Edit environment variables**:
   ```bash
   # ESPN MCP Configuration
   PORT=3000
   NODE_ENV=production
   
   # API Keys (optional but recommended)
   THE_ODDS_API_KEY=your_the_odds_api_key_here
   OPENWEATHERMAP_API_KEY=your_openweathermap_api_key_here
   
   # n8n Configuration
   N8N_BASIC_AUTH_USER=admin
   N8N_BASIC_AUTH_PASSWORD=your_secure_password_here
   ```

### Step 2: Start ESPN MCP Server

1. **Build and start the server**:
   ```bash
   docker-compose up -d espn-mcp-server redis
   ```

2. **Verify server is running**:
   ```bash
   curl http://localhost:3000/health
   ```

3. **Check server logs**:
   ```bash
   docker-compose logs -f espn-mcp-server
   ```

### Step 3: Start n8n Services

1. **Start n8n**:
   ```bash
   docker-compose up -d n8n
   ```

2. **Verify n8n is running**:
   ```bash
   curl http://localhost:5678/healthz
   ```

3. **Check n8n logs**:
   ```bash
   docker-compose logs -f n8n
   ```

### Step 4: Import Workflow

1. **Open n8n interface**:
   - URL: http://localhost:5678
   - Login with admin credentials

2. **Import workflow**:
   - Click "Workflows" in the sidebar
   - Click "Import from file"
   - Select `n8n-workflows/espn-mcp-automation-workflow.json`
   - Click "Import"

3. **Activate workflow**:
   - Click the toggle switch in the top-right
   - Confirm activation

## 🔧 Configuration

### Basic Configuration

#### ESPN MCP Server Settings
```yaml
# In docker-compose.yml
environment:
  - PORT=3000
  - ESPN_MCP_CACHE_TTL=30
  - ESPN_MCP_RATE_LIMIT_QPS=1
```

#### n8n Settings
```yaml
# In docker-compose.yml
environment:
  - N8N_PORT=5678
  - N8N_BASIC_AUTH_USER=admin
  - N8N_BASIC_AUTH_PASSWORD=your_password
  - ESPN_MCP_WORKFLOW_SCHEDULE=0 */6 * * *
```

### Advanced Configuration

#### Workflow Schedule
Modify the schedule in the workflow or environment variables:

```bash
# Every hour
0 * * * *

# Every 4 hours
0 */4 * * *

# Daily at 6 AM
0 6 * * *

# Every 6 hours (default)
0 */6 * * *
```

#### Sports Configuration
Edit the sports list in the workflow:

```json
{
  "name": "sports",
  "value": "nfl,nba,mlb,nhl,soccer,ncaaf,ncaab"
}
```

#### Confidence Thresholds
Adjust analysis thresholds:

```yaml
- SPORTS_ANALYSIS_CONFIDENCE_THRESHOLD=75
- BETTING_ANALYSIS_MIN_CONFIDENCE=60
```

## 🔑 API Keys Setup

### The Odds API (Recommended)

1. **Sign up**: https://the-odds-api.com/
2. **Get API key**: Copy from dashboard
3. **Add to environment**:
   ```bash
   THE_ODDS_API_KEY=your_api_key_here
   ```

### OpenWeatherMap API (Recommended)

1. **Sign up**: https://openweathermap.org/api
2. **Get API key**: Copy from account settings
3. **Add to environment**:
   ```bash
   OPENWEATHERMAP_API_KEY=your_api_key_here
   ```

### Slack Integration (Optional)

1. **Create Slack App**: https://api.slack.com/apps
2. **Enable Incoming Webhooks**
3. **Create webhook URL**
4. **Add to environment**:
   ```bash
   SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
   ```

## 📊 Workflow Customization

### Customizing the AI Analysis

Edit the AI Analysis Engine node to modify:

1. **Confidence Calculation**:
   ```javascript
   // Modify weights for different factors
   const teamStrengthWeight = 0.25;
   const injuryImpactWeight = 0.20;
   const weatherImpactWeight = 0.15;
   ```

2. **Betting Logic**:
   ```javascript
   // Customize betting recommendations
   if (confidence > 80) {
     recommendation = "High Confidence Bet";
   } else if (confidence > 65) {
     recommendation = "Medium Confidence Bet";
   }
   ```

3. **Risk Assessment**:
   ```javascript
   // Add custom risk factors
   const riskFactors = {
     weatherRisk: weather.temperature < 32 || weather.temperature > 90,
     injuryRisk: criticalInjuries.length > 2,
     oddsRisk: impliedProbability < 0.4
   };
   ```

### Adding New Data Sources

1. **Create new HTTP Request nodes**
2. **Add data processing logic**
3. **Integrate with AI Analysis Engine**
4. **Update confidence calculations**

### Custom Notifications

1. **Email notifications**:
   - Configure SMTP settings
   - Add email nodes to workflow
   - Customize message templates

2. **Slack notifications**:
   - Configure webhook URLs
   - Add Slack nodes to workflow
   - Customize channel routing

3. **Webhook notifications**:
   - Add HTTP Request nodes
   - Configure external endpoints
   - Customize payload formats

## 🧪 Testing

### Test ESPN MCP Server

1. **Health check**:
   ```bash
   curl http://localhost:3000/health
   ```

2. **Test individual tools**:
   ```bash
   curl -X POST http://localhost:3000/tools/get_scoreboard \
     -H "Content-Type: application/json" \
     -d '{"sport": "nba"}'
   ```

### Test n8n Workflow

1. **Manual execution**:
   - Open n8n interface
   - Click "Execute Workflow"
   - Monitor execution logs

2. **Test individual nodes**:
   - Right-click nodes
   - Select "Execute Node"
   - Check output data

### Test Integration

1. **End-to-end test**:
   - Trigger workflow manually
   - Check ESPN MCP Server logs
   - Verify data flow
   - Check notification delivery

## 🔍 Monitoring

### Health Monitoring

1. **ESPN MCP Server health**:
   ```bash
   curl http://localhost:3000/health
   ```

2. **n8n health**:
   ```bash
   curl http://localhost:5678/healthz
   ```

3. **Container status**:
   ```bash
   docker-compose ps
   ```

### Performance Monitoring

1. **Resource usage**:
   ```bash
   docker stats
   ```

2. **Log monitoring**:
   ```bash
   docker-compose logs -f
   ```

3. **Workflow execution history**:
   - Check n8n interface
   - View execution logs
   - Monitor success/failure rates

## 🚨 Troubleshooting

### Common Issues

#### n8n Won't Start
**Symptoms**: n8n container fails to start
**Solutions**:
1. Check port 5678 is available
2. Verify environment variables
3. Check Docker logs: `docker-compose logs n8n`

#### ESPN MCP Server Connection Failed
**Symptoms**: n8n can't connect to ESPN MCP Server
**Solutions**:
1. Verify ESPN MCP Server is running
2. Check network connectivity
3. Verify service names in docker-compose.yml

#### Workflow Execution Errors
**Symptoms**: Workflow fails during execution
**Solutions**:
1. Check n8n execution logs
2. Verify API keys are configured
3. Check ESPN MCP Server tool availability

#### No Games Found
**Symptoms**: Workflow runs but finds no games
**Solutions**:
1. Verify date format (YYYY-MM-DD)
2. Check sport codes are valid
3. Ensure ESPN MCP Server has current data

### Debug Mode

Enable debug logging:

```yaml
environment:
  - N8N_LOG_LEVEL=debug
  - ESPN_MCP_DEBUG=true
```

### Reset Everything

To start fresh:

```bash
# Stop all services
docker-compose down

# Remove volumes
docker volume rm espn-mcp-n8n-data espn-mcp-redis-data

# Restart services
docker-compose up -d

# Re-import workflow
```

## 🔒 Security

### Production Security

1. **Change default passwords**:
   ```yaml
   - N8N_BASIC_AUTH_PASSWORD=your_secure_password
   ```

2. **Use environment files**:
   ```bash
   # Create .env file with secure values
   cp .env.example .env
   # Edit .env with secure passwords and API keys
   ```

3. **Enable HTTPS**:
   ```yaml
   - N8N_PROTOCOL=https
   - N8N_SSL_KEY=/path/to/ssl.key
   - N8N_SSL_CERT=/path/to/ssl.cert
   ```

4. **Network isolation**:
   ```yaml
   networks:
     espn-mcp-network:
       driver: bridge
       internal: true  # Prevent external access
   ```

### API Key Security

1. **Use environment variables**
2. **Never commit API keys to git**
3. **Rotate keys regularly**
4. **Use least privilege access**

## 📈 Scaling

### Horizontal Scaling

1. **Multiple n8n instances**:
   ```yaml
   services:
     n8n-1:
       # ... configuration
     n8n-2:
       # ... configuration
   ```

2. **Load balancer**:
   ```yaml
   nginx:
     # ... load balancer configuration
   ```

### Vertical Scaling

1. **Increase memory**:
   ```yaml
   - NODE_OPTIONS=--max-old-space-size=8192
   ```

2. **Increase timeouts**:
   ```yaml
   - N8N_MAX_EXECUTION_TIMEOUT=14400
   ```

## 📚 Additional Resources

### Documentation
- [n8n Documentation](https://docs.n8n.io/)
- [ESPN MCP Server README](README.md)
- [Docker Compose Documentation](https://docs.docker.com/compose/)

### Community
- [n8n Community](https://community.n8n.io/)
- [Docker Community](https://forums.docker.com/)

### Support
- [GitHub Issues](https://github.com/your-repo/issues)
- [Discord/Slack Channels](https://your-project-channels)

---

**ESPN MCP n8n Integration Setup Guide**  
**Version**: 2.0.0  
**Last Updated**: October 2024  
**Maintainer**: Goldmann LLC
