#!/usr/bin/env bash
set -e

echo "=== 🚀 Starting Deployment for GAP_VoicePilot ==="

# Navigate to project root
APP_DIR="/var/www/GAP_VoicePilot"
if [ -d "$APP_DIR" ]; then
    cd "$APP_DIR"
fi

# Pull latest changes
echo "Pulling latest code from Git..."
git pull origin main || git pull origin master

# Install dependencies across monorepo
echo "Installing dependencies..."
npm install

# Build frontend and backend
echo "Building applications..."
rm -rf .turbo/cache
npm run build

# Start or restart PM2 processes (fork mode requires restart, not reload)
echo "Restarting PM2 applications..."
pm2 startOrRestart ecosystem.config.js --env production --update-env

# Save PM2 state
pm2 save

echo "=== ✅ Deployment Complete Successfully ==="
