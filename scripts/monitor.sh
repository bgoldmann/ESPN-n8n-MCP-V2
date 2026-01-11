#!/bin/bash

# ESPN MCP Server v2.0 - Monitoring Script

echo "📊 ESPN MCP Server v2.0 - System Monitoring"
echo "============================================="

# Check server health
echo "🏥 Health Check:"
curl -s http://localhost:3000/health | jq '.' || echo "❌ Server not responding"

echo ""

# Check tool availability
echo "🔧 Tool Status:"
curl -s http://localhost:3000/tools | jq '.total' || echo "❌ Tools endpoint not responding"

echo ""

# Check memory usage
echo "💾 Memory Usage:"
ps aux | grep "node dist/server.js" | grep -v grep | awk '{print "PID:", $2, "Memory:", $4"%", "CPU:", $3"%"}'

echo ""

# Check Docker container (if running)
if command -v docker &> /dev/null; then
    echo "🐳 Docker Container Status:"
    docker ps | grep espn-mcp-server || echo "❌ Container not running"
fi

echo ""

# Check logs
echo "📝 Recent Logs:"
if [ -f "logs/app.log" ]; then
    tail -n 10 logs/app.log
else
    echo "❌ No log file found"
fi
