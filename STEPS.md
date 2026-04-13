# PC Shop Management System - Quick Start Guide

## Overview

This guide explains how to start, stop, and manage the PC Shop Management System using the provided scripts.

## Quick Start

### Starting the Application

```bash
./run.sh
```

This script will:
1. ✅ Check for existing instances and stop them
2. ✅ Verify prerequisites (Node.js, npm, curl, lsof)
3. ✅ Install dependencies if needed
4. ✅ Clean up any processes on ports 3000/3001
5. ✅ Start the API server (port 3001)
6. ✅ Wait for API health check
7. ✅ Start the Web server (port 3000)
8. ✅ Verify all endpoints are working
9. ✅ Open your default browser

**Expected startup time:** 15-30 seconds

### Stopping the Application

```bash
./stop.sh
```

Or manually:
```bash
pkill -f "node.*api" && pkill -f "node.*web"
```

## Access Points

| Service | URL | Description |
|---------|-----|-------------|
| Web App | http://localhost:3000 | Main application |
| API | http://localhost:3001 | REST API |
| API Docs | http://localhost:3001/api/docs | Swagger documentation |

## Default Login

- **Email:** `admin@pcshop.com`
- **Password:** `admin123`

## Troubleshooting

### Port Already in Use

If you see "Port already in use" errors:

```bash
# Find and kill processes on specific ports
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9

# Then run again
./run.sh
```

### API Not Starting

Check API logs:
```bash
tail -f logs/api.log
```

Common issues:
- Database not running (check docker-compose)
- Port 3001 blocked by firewall
- Missing environment variables

### Web Not Starting

Check Web logs:
```bash
tail -f logs/web.log
```

Common issues:
- Port 3000 blocked by firewall
- API not accessible
- Missing environment variables

### Dashboard Shows Error

The dashboard has built-in retry logic with exponential backoff. If it fails:

1. Wait a few seconds and refresh
2. Check if API is running: `curl http://localhost:3001/health`
3. Check API logs: `tail -f logs/api.log`

### Multiple Instances Running

The script uses a lock file mechanism to prevent multiple instances. If you suspect stale locks:

```bash
# Remove all lock files
rm -f /tmp/pcshop_*.lock

# Run the script again
./run.sh
```

## Log Files

| Log | Location |
|-----|----------|
| API | `logs/api.log` |
| Web | `logs/web.log` |

### Viewing Logs in Real-Time

```bash
# API logs
tail -f logs/api.log

# Web logs
tail -f logs/web.log

# Both (in separate terminals)
tail -f logs/api.log logs/web.log
```

## Health Checks

### Manual Health Check

```bash
# API health
curl http://localhost:3001/health

# Web frontend
curl http://localhost:3000

# Products endpoint
curl http://localhost:3001/api/products
```

### Expected Responses

**API Health:**
```json
{"status": "ok"}
```

**Web Frontend:**
HTML content with `<!DOCTYPE html>` or similar

## Process Management

### Finding Process IDs

```bash
# API process
cat /tmp/pcshop_api.pid

# Web process
cat /tmp/pcshop_web.pid

# Or find by port
lsof -i:3001  # API
lsof -i:3000  # Web
```

### Killing Specific Processes

```bash
# Kill API
kill $(cat /tmp/pcshop_api.pid)

# Kill Web
kill $(cat /tmp/pcshop_web.pid)
```

## Performance Optimization

### First Run vs Subsequent Runs

- **First run:** 20-30 seconds (includes dependency installation)
- **Subsequent runs:** 10-15 seconds (dependencies cached)

### Reducing Startup Time

1. Keep dependencies installed (don't delete node_modules)
2. Use production build for faster runtime:
   ```bash
   cd apps/web && npm run build
   ```

## Debug Mode

Add `?debug=true` to any URL for detailed logging:
```
http://localhost:3000?debug=true
```

This enables:
- Extended console logging
- Component state debugging
- API request/response logging

## Environment Variables

See `.env.example` for required environment variables:

```bash
# Copy and configure
cp .env.example .env.docker
```

## Docker Alternative

For Docker-based deployment, see:
- `docker-compose.yml` - Docker Compose configuration
- `DOCKER-DESKTOP.md` - Docker Desktop setup guide

```bash
# Start with Docker
docker compose up -d

# View logs
docker compose logs -f

# Stop
docker compose down
```

## Known Issues & Solutions

| Issue | Solution |
|-------|----------|
| Dashboard intermittent errors | Built-in retry logic handles this; wait and refresh |
| Slow startup | First run installs dependencies; subsequent runs are faster |
| Port conflicts | Script automatically kills existing processes |
| API not ready | Script waits up to 30 seconds with health checks |

## Support

For additional help:
1. Check logs in `logs/` directory
2. Review `README.md` for project overview
3. Check `DEBUG-INSTRUCTIONS.md` for debugging guide
