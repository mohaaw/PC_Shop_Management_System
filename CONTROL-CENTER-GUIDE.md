# PC Shop Management System - Control Center Guide

## 📋 Table of Contents

1. [Overview](#overview)
2. [Quick Start](#quick-start)
3. [Shell Scripts](#shell-scripts)
   - [run.sh](#runsh)
   - [stop.sh](#stopsh)
   - [restart.sh](#restartsh)
   - [status.sh](#statussh)
4. [Python Control Center](#python-control-center)
5. [Features](#features)
6. [Configuration](#configuration)
7. [Troubleshooting](#troubleshooting)

---

## Overview

The PC Shop Management System Control Center provides comprehensive management tools for your development environment:

- **4 Enhanced Shell Scripts**: `run.sh`, `stop.sh`, `restart.sh`, `status.sh`
- **Python TUI Control Center**: `pcshop-control.py` with beautiful terminal interface

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Control Center                            │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   run.sh    │  │  stop.sh    │  │   restart.sh        │  │
│  │  (Start)    │  │  (Stop)     │  │   (Restart)         │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│  ┌─────────────┐  ┌─────────────────────────────────────┐   │
│  │  status.sh  │  │      pcshop-control.py (TUI)        │   │
│  │  (Monitor)  │  │      - Dashboard                    │   │
│  │             │  │      - Log Viewer                   │   │
│  │             │  │      - Database Management          │   │
│  │             │  │      - System Info                  │   │
│  └─────────────┘  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Quick Start

### Prerequisites

```bash
# Install Python dependencies
pip install rich blessed

# Or use pip3
pip3 install rich blessed
```

### Using Shell Scripts

```bash
# Start servers
./run.sh

# Check status
./status.sh

# Stop servers
./stop.sh

# Restart servers
./restart.sh
```

### Using Python Control Center

```bash
# Launch the control center
python3 pcshop-control.py
```

---

## Shell Scripts

### run.sh

Starts both API and Web servers with comprehensive features.

#### Features

- ✅ Auto-dependency check
- ✅ Auto-database migration
- ✅ Auto-seeding if database empty
- ✅ Progress bars
- ✅ Sound notifications (optional)
- ✅ Auto-open browser
- ✅ QR code generation for mobile access
- ✅ System resource monitoring
- ✅ Health checks
- ✅ Graceful process management

#### Usage

```bash
# Basic usage
./run.sh

# With options
./run.sh --no-browser      # Don't open browser
./run.sh --sound           # Enable sound notifications
./run.sh --skip-deps       # Skip dependency check
./run.sh --skip-migration  # Skip database migration
./run.sh --skip-seeding    # Skip database seeding
./run.sh --verbose         # Show verbose output
./run.sh --help            # Show help
```

#### Output Example

```
╔══════════════════════════════════════════════════════════╗
║  PC Shop Management System - Quick Start                 ║
╚══════════════════════════════════════════════════════════╝

▶ Checking system dependencies...
✓ All system dependencies found
ℹ Node.js: v20.11.0
ℹ npm: 10.2.4

▶ Checking system resources...
✓ Memory available: 8192MB
✓ Disk space available: 51200MB

▶ Stopping existing servers...
✓ Cleaned up existing processes

▶ Running database migration...
✓ Database migration completed

▶ Seeding database...
✓ Database seeding completed

▶ Starting API Server...
✓ API Server started (PID: 12345)
ℹ Waiting for API to start (up to 60 seconds)...
✓ API Server is ready at http://localhost:3001

▶ Starting Web Server...
✓ Web Server started (PID: 12346)
✓ Web Server is ready at http://localhost:3000

╔══════════════════════════════════════════════════════════╗
║  ✅ All Servers Started Successfully!                    ║
╚══════════════════════════════════════════════════════════╝

📋 Access Points:
   Web App:     http://localhost:3000
   API:         http://localhost:3001
   API Docs:    http://localhost:3001/api/docs

🔐 Default Login:
   Email:    admin@pcshop.com
   Password: admin123

📱 Mobile Access:
   Scan QR code in: /home/thedevil/PC_Shop_Management_System/logs/qr/
```

---

### stop.sh

Gracefully stops all servers with state preservation.

#### Features

- ✅ Graceful shutdown with configurable timeout
- ✅ State preservation
- ✅ Cleanup of temporary files
- ✅ Verification of stopped processes
- ✅ Shutdown time reporting
- ✅ Force kill option

#### Usage

```bash
# Basic usage
./stop.sh

# With options
./stop.sh --force          # Force kill without graceful shutdown
./stop.sh --no-state       # Don't save state
./stop.sh --no-cleanup     # Don't cleanup temp files
./stop.sh --timeout 15     # Set timeout to 15 seconds
./stop.sh --verbose        # Show verbose output
./stop.sh --help           # Show help
```

#### State Files

State is saved to `.state/` directory:
- `last-state.json` - Last known server state
- `process-list.txt` - Process list at shutdown
- `network-state.txt` - Network connections at shutdown

---

### restart.sh

Performs a clean restart with backup and health checks.

#### Features

- ✅ Graceful shutdown
- ✅ Automatic backup before restart
- ✅ Health checks after restart
- ✅ Auto-recovery if restart fails
- ✅ Progress indicators
- ✅ Quick restart mode

#### Usage

```bash
# Basic usage
./restart.sh

# With options
./restart.sh --skip-backup   # Skip backup
./restart.sh --quick         # Quick restart (no backup, shorter timeout)
./restart.sh --timeout 15    # Set timeout to 15 seconds
./restart.sh --verbose       # Show verbose output
./restart.sh --help          # Show help
```

#### Backup

Backups are stored in `backups/` directory:
- Automatic cleanup (keeps last 5 backups)
- Contains: database, configuration, recent logs
- Manifest file with restore instructions

---

### status.sh

Comprehensive status monitoring with export options.

#### Features

- ✅ Server status (running/stopped)
- ✅ Port usage monitoring
- ✅ PID information
- ✅ Memory usage per process
- ✅ CPU usage per process
- ✅ Process uptime
- ✅ System resource usage
- ✅ Database status
- ✅ Project information
- ✅ Log file status
- ✅ Color-coded output
- ✅ JSON/HTML export

#### Usage

```bash
# Basic usage
./status.sh

# Export options
./status.sh --json           # Export as JSON
./status.sh --html           # Export as HTML
./status.sh --output file    # Specify output file
./status.sh --help           # Show help
```

#### Output Example

```
╔══════════════════════════════════════════════════════════╗
║  PC Shop Management System - Status                      ║
╚══════════════════════════════════════════════════════════╝

─────────────────────────────────────────────────────────────
 API Server (Port 3001)
─────────────────────────────────────────────────────────────
  ✓ Process: RUNNING - PID: 12345
  ✓ Memory: 256 MB
  ✓ CPU: 2.5%
  ✓ Uptime: 01:23:45
  ✓ Port 3001: RUNNING - PID: 12345
  ✓ Health Endpoint: OK - http://localhost:3001/health
  ✓ Products API: OK - http://localhost:3001/api/products

─────────────────────────────────────────────────────────────
 Web Server (Port 3000)
─────────────────────────────────────────────────────────────
  ✓ Process: RUNNING - PID: 12346
  ✓ Memory: 128 MB
  ✓ CPU: 1.2%
  ✓ Uptime: 01:23:40
  ✓ Port 3000: RUNNING - PID: 12346
  ✓ Web Frontend: OK - http://localhost:3000

─────────────────────────────────────────────────────────────
 System Resources
─────────────────────────────────────────────────────────────
  ✓ CPU Usage: 15.3%
  ✓ Memory: 4096MB / 16384MB (25%)
  ✓ Disk: 50GB / 500GB (10%)
  ℹ Load Average: 0.52 0.48 0.45

─────────────────────────────────────────────────────────────
 Summary
─────────────────────────────────────────────────────────────
  ╭────────────────────────────────────────────────────────────╮
  │  ✓ ALL SYSTEMS OPERATIONAL                                 │
  ╰────────────────────────────────────────────────────────────╯

Quick Actions:
  Start:  ./run.sh
  Stop:   ./stop.sh
  Restart:./restart.sh
  Control:python3 pcshop-control.py
```

---

## Python Control Center

### Overview

A beautiful Terminal UI for managing all aspects of the PC Shop Management System.

### Installation

```bash
# Install required packages
pip install rich blessed

# Or with pip3
pip3 install rich blessed
```

### Launch

```bash
python3 pcshop-control.py
```

### Main Menu

```
╔══════════════════════════════════════════════════╗
║     PC SHOP MANAGEMENT SYSTEM - CONTROL CENTER   ║
╠══════════════════════════════════════════════════╣
║  [1] 🚀 Start Servers                            ║
║  [2] 🛑 Stop Servers                             ║
║  [3] 🔄 Restart Servers                          ║
║  [4] 📋 View Status                              ║
║  [5] 📜 View Logs                                ║
║  [6] 🗄️  Database                               ║
║  [7] ℹ️  System Info                            ║
║  [8] ⚙️  Settings                               ║
║  [0] 🚪 Exit                                    ║
╚══════════════════════════════════════════════════╝
```

### Features

#### 1. Dashboard View

Real-time monitoring of:
- Server status (API/Web)
- Port status
- Process information (PID, Memory, CPU)
- System resources (CPU, RAM, Disk, Load)
- Quick action buttons

#### 2. Log Viewer

- View API logs
- View Web logs
- Live tail mode (real-time updates)
- Search functionality
- Syntax highlighting

#### 3. Database Management

- Check database status
- Run migrations
- Seed database
- Create backups
- View backup history

#### 4. System Information

- Project paths
- Environment versions (Node.js, npm, Python)
- System details
- Access URLs

#### 5. Settings

- Configure refresh interval
- Toggle auto-refresh
- Customize behavior

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| 0-8 | Menu selection |
| Enter | Confirm action |
| Ctrl+C | Exit/Cancel |
| Q | Quick exit (confirmation required) |

---

## Features

### Process Management

- **Graceful Shutdown**: Servers are stopped gracefully with SIGTERM
- **Force Kill**: Option to force kill with SIGKILL
- **PID Tracking**: Processes tracked via PID files
- **Port Monitoring**: Automatic port conflict detection
- **Auto-Recovery**: Failed restarts trigger recovery procedures

### Database Management

- **Auto-Migration**: Database schema updates on startup
- **Auto-Seeding**: Sample data if database is empty
- **Backup System**: Automatic backups before restart
- **Backup Cleanup**: Keeps only last 5 backups

### Monitoring

- **Real-time Status**: Live updates of server status
- **Resource Tracking**: CPU, Memory, Disk monitoring
- **Health Checks**: Endpoint verification
- **Log Aggregation**: Centralized log management

### Security

- **Lock Files**: Prevents multiple instances
- **State Preservation**: Saves state before operations
- **Cleanup**: Removes temporary files on exit

---

## Configuration

### Environment Variables

Create `.env` file in project root:

```bash
# Server Configuration
API_PORT=3001
WEB_PORT=3000

# Database Configuration
DB_PATH=./apps/api/data

# Log Configuration
LOG_LEVEL=info
LOG_DIR=./logs
```

### Python Control Center Settings

Settings are configurable through the UI:
- Refresh interval (0.5 - 10 seconds)
- Auto-refresh toggle
- Log file paths
- Backup retention

---

## Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Check what's using the port
lsof -ti:3000
lsof -ti:3001

# Kill the process
kill -9 $(lsof -ti:3000)
kill -9 $(lsof -ti:3001)

# Or use stop.sh with force
./stop.sh --force
```

#### Servers Won't Start

1. Check logs:
   ```bash
   tail -f logs/api.log
   tail -f logs/web.log
   ```

2. Verify dependencies:
   ```bash
   ./run.sh --verbose
   ```

3. Clean restart:
   ```bash
   ./restart.sh --quick
   ```

#### Database Issues

1. Check database status:
   ```bash
   ./status.sh
   ```

2. Run migration manually:
   ```bash
   cd apps/api && npm run migrate
   ```

3. Seed database:
   ```bash
   cd apps/api && npm run seed
   ```

#### Python Control Center Issues

1. Missing dependencies:
   ```bash
   pip install rich blessed
   ```

2. Permission issues:
   ```bash
   chmod +x pcshop-control.py
   ```

3. Terminal compatibility:
   - Use a modern terminal (kitty, alacritty, gnome-terminal)
   - Ensure UTF-8 encoding

### Log Locations

| Log Type | Location |
|----------|----------|
| API Server | `logs/api.log` |
| Web Server | `logs/web.log` |
| Control Center | Console output |
| System State | `.state/` |
| Backups | `backups/` |

### Getting Help

```bash
# Script help
./run.sh --help
./stop.sh --help
./restart.sh --help
./status.sh --help

# Check status
./status.sh

# View recent errors
grep -i error logs/api.log | tail -20
```

---

## Quick Reference

### Daily Operations

```bash
# Morning: Start everything
./run.sh

# Check status during day
./status.sh

# Evening: Stop servers
./stop.sh

# Or use the control center
python3 pcshop-control.py
```

### Emergency Commands

```bash
# Force stop everything
./stop.sh --force

# Quick restart
./restart.sh --quick

# Check what's running
lsof -ti:3000,3001

# View live logs
tail -f logs/api.log logs/web.log
```

---

## Version Information

| Component | Version |
|-----------|---------|
| run.sh | 2.0 (Enhanced) |
| stop.sh | 2.0 (Enhanced) |
| restart.sh | 2.0 (Enhanced) |
| status.sh | 1.0 (New) |
| pcshop-control.py | 1.0 (New) |

---

## Support

For issues or questions:
1. Check this documentation
2. Review logs in `logs/` directory
3. Run `./status.sh` for diagnostics
4. Use the Python Control Center for interactive troubleshooting

---

**Happy Coding! 🚀**
