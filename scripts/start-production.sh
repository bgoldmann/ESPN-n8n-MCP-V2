#!/bin/bash

# ESPN MCP Server v2.0 - Production Start Script

# Set production environment
export NODE_ENV=production

# Memory optimization
export NODE_OPTIONS="--max-old-space-size=2048 --optimize-for-size"

# Performance optimization
export UV_THREADPOOL_SIZE=16

# Security optimization
export NODE_NO_WARNINGS=1

# Start the server
exec node dist/server.js "$@"
