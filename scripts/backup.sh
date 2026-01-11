#!/bin/bash

# ESPN MCP Server v2.0 - Backup Script

BACKUP_DIR="backups/$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

echo "💾 Creating backup in $BACKUP_DIR"

# Backup configuration
cp .env "$BACKUP_DIR/" 2>/dev/null || echo "⚠️  No .env file found"
cp docker-compose.yml "$BACKUP_DIR/" 2>/dev/null || echo "⚠️  No docker-compose.yml found"

# Backup logs
if [ -d "logs" ]; then
    cp -r logs "$BACKUP_DIR/"
    echo "✅ Logs backed up"
fi

# Backup data (if any)
if [ -d "data" ]; then
    cp -r data "$BACKUP_DIR/"
    echo "✅ Data backed up"
fi

# Create backup info
cat > "$BACKUP_DIR/backup_info.txt" << EOF
ESPN MCP Server v2.0 Backup
Created: $(date)
Version: 2.0.0
Backup Directory: $BACKUP_DIR
EOF

echo "✅ Backup completed: $BACKUP_DIR"
