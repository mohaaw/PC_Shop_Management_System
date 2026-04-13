# 🚀 How to Use run.sh

## Quick Start

```bash
# Run the script
./run.sh
```

That's it! The script will:
1. ✅ Start API server (port 3001)
2. ✅ Start Web server (port 3000)
3. ✅ Open browser automatically
4. ✅ Show all access information

---

## What run.sh Does

### 1. Checks Prerequisites
- Node.js installed
- npm installed
- Dependencies installed

### 2. Cleans Up
- Kills any existing processes on ports 3000/3001

### 3. Starts API Server
- Runs `npm run dev` in `apps/api`
- Waits for API to be ready
- Logs to `logs/api.log`

### 4. Starts Web Server
- Runs `npm run dev` in `apps/web`
- Waits for Web to be ready
- Logs to `logs/web.log`

### 5. Opens Browser
- Tries Chrome first
- Falls back to Chromium, Firefox, or default browser
- Opens http://localhost:3000

### 6. Shows Summary
- Access points
- Login credentials
- Process IDs
- Log file locations

---

## Output Example

```
╔══════════════════════════════════════════════════════════╗
║  PC Shop Management System - Quick Start              ║
╚══════════════════════════════════════════════════════════╝

▶ Checking prerequisites...
✓ Node.js found: v20.19.5
✓ npm found: 11.10.1
▶ Checking dependencies...
✓ Dependencies installed
▶ Cleaning up existing processes...
✓ Cleaned up existing processes
▶ Starting API Server...
✓ API Server started (PID: 12345)
ℹ Waiting for API to start (up to 15 seconds)...
✓ API Server is ready at http://localhost:3001
▶ Starting Web Server...
✓ Web Server started (PID: 12346)
ℹ Waiting for Web to start (up to 15 seconds)...
✓ Web Server is ready at http://localhost:3000
▶ Opening web browser...
✓ Opened Google Chrome

╔══════════════════════════════════════════════════════════╗
║  ✅ All Servers Started Successfully!                  ║
╚══════════════════════════════════════════════════════════╝

📋 Access Points:
   Web App:     http://localhost:3000
   API:         http://localhost:3001
   API Docs:    http://localhost:3001/api/docs

🔐 Default Login:
   Email:    admin@pcshop.com
   Password: admin123

📝 Process Info:
   API PID:   12345
   Web PID:   12346

📁 Log Files:
   API Logs:  /home/thedevil/PC_Shop_Management_System/logs/api.log
   Web Logs:  /home/thedevil/PC_Shop_Management_System/logs/web.log

ℹ To view logs:
   tail -f /home/thedevil/PC_Shop_Management_System/logs/api.log
   tail -f /home/thedevil/PC_Shop_Management_System/logs/web.log

ℹ To stop servers:
   kill 12345 12346
   or run: pkill -f 'node.*api' && pkill -f 'node.*web'

Happy coding! 🚀
```

---

## Commands

### Start Everything
```bash
./run.sh
```

### View Logs (Real-time)
```bash
# API logs
tail -f logs/api.log

# Web logs
tail -f logs/web.log

# Both (in separate terminals)
tail -f logs/api.log & tail -f logs/web.log
```

### Stop Servers
```bash
# Method 1: Kill by PID (from run.sh output)
kill 12345 12346

# Method 2: Kill by process name
pkill -f 'node.*api'
pkill -f 'node.*web'

# Method 3: Kill all Node processes (careful!)
pkill -f node
```

### Check if Running
```bash
# Check port 3001 (API)
lsof -i :3001

# Check port 3000 (Web)
lsof -i :3000

# Check processes
ps aux | grep node
```

---

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Then run again
./run.sh
```

### Browser Doesn't Open
```bash
# Manually open
google-chrome http://localhost:3000

# Or use system default
xdg-open http://localhost:3000
```

### Script Permission Denied
```bash
# Make executable
chmod +x run.sh

# Run again
./run.sh
```

### Dependencies Missing
```bash
# Install all dependencies
npm install

# Then run
./run.sh
```

---

## Options

### Run in Background
```bash
# Start in background
./run.sh &

# Or use nohup
nohup ./run.sh > run.log 2>&1 &
```

### Run Without Opening Browser
Edit `run.sh` and comment out line ~120:
```bash
# google-chrome "$WEB_URL" &
```

### Run Specific Server Only

**API Only:**
```bash
cd apps/api && npm run dev
```

**Web Only:**
```bash
cd apps/web && npm run dev
```

---

## File Locations

```
/home/thedevil/PC_Shop_Management_System/
├── run.sh              ← Quick start script
├── logs/
│   ├── api.log         ← API server logs
│   └── web.log         ← Web server logs
├── apps/
│   ├── api/
│   └── web/
└── ...
```

---

## Requirements

- Node.js v20.0.0+
- npm v9.0.0+
- Linux/Unix system
- Chrome/Chromium/Firefox browser (optional)

---

**Status:** ✅ Ready to use  
**Run:** `./run.sh`  
**Stop:** `pkill -f 'node.*api' && pkill -f 'node.*web'`
