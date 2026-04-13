# 🐛 PRODUCTS PAGE - DEBUGGING GUIDE

## Current Status

**Both servers are RUNNING:**
- ✅ API: http://localhost:3001 (PID: 251362)
- ✅ Web: http://localhost:3000 (PID: 264612)

**API Health:** ✅ Working
```bash
curl http://localhost:3001/health
# Returns: {"status":"ok","timestamp":"..."}
```

---

## The Issue

Products page shows: "Network: Online | API: not configured"

This means the web app can't determine the API URL from environment variables.

---

## ROOT CAUSE

Vite reads `.env` files at **STARTUP ONLY**. If the `.env` file wasn't present when Vite started, or if Vite didn't reload it properly, the environment variables won't be available.

---

## ✅ SOLUTION - 3 Options

### Option 1: Hard Restart (RECOMMENDED)

```bash
# 1. Stop ALL servers
cd /home/thedevil/PC_Shop_Management_System
bash stop.sh

# 2. Kill any remaining processes
pkill -f vite
pkill -f nest

# 3. Wait 5 seconds
sleep 5

# 4. Verify ports are free
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true

# 5. Start fresh
bash start.sh

# 6. Wait for servers
sleep 15

# 7. Test
curl http://localhost:3000/products
```

### Option 2: Use Proxy (ALREADY CONFIGURED)

The vite.config.ts already has a proxy configured! The web app should work WITHOUT needing `.env` because:

```typescript
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true,
    }
  }
}
```

This means requests to `/api/*` are automatically proxied to `http://localhost:3001/api/*`

**The api.ts already has a fallback:**
```typescript
const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:3001/api';
```

So even if `.env` doesn't load, it should use the fallback!

### Option 3: Check Browser Console

1. Open http://localhost:3000/products
2. Press F12 (open DevTools)
3. Go to Console tab
4. Look for: `[API] Environment loaded:`

This will show you exactly what Vite loaded:
```javascript
[API] Environment loaded: {
  VITE_API_URL: "http://localhost:3001/api",  // or undefined
  FINAL_URL: "http://localhost:3001/api",
  HAS_IMPORT_META: true
}
```

---

## 🧪 TESTING

### Test 1: Check if API is reachable from browser
```javascript
// Open browser console at http://localhost:3000
fetch('/api/health')
  .then(r => r.json())
  .then(console.log)
```

Expected: `Cannot GET /api/health` (this is OK - means proxy works!)

### Test 2: Check if API health works directly
```bash
curl http://localhost:3001/health
```

Expected: `{"status":"ok","timestamp":"..."}`

### Test 3: Check Products endpoint
```bash
curl http://localhost:3001/api/products
```

Expected: `401 Unauthorized` (means endpoint exists, needs auth)

---

## 🔧 IF STILL NOT WORKING

### Check These:

1. **Browser Cache**
   - Hard refresh: Ctrl+F5 (or Cmd+Shift+R on Mac)
   - Clear cache: Ctrl+Shift+Delete

2. **Check Console for Errors**
   - F12 → Console
   - Look for red errors
   - Copy and share them

3. **Check Network Tab**
   - F12 → Network
   - Refresh page
   - Look for failed requests
   - Check status codes

4. **Verify .env File**
   ```bash
   cat /home/thedevil/PC_Shop_Management_System/apps/web/.env
   ```
   
   Should show:
   ```
   VITE_API_URL=http://localhost:3001/api
   ```

---

## 🎯 EXPECTED BEHAVIOR

### If Logged In:
- Products page loads
- Shows products list OR
- Shows "No products found"

### If NOT Logged In:
- Shows "Authentication Required" message
- Shows "Go to Login" button
- NO crash

### If API Down:
- Shows "API Unavailable" message
- Shows "Try Again" button
- NO crash

---

## 📝 CURRENT SERVER STATUS

```
API Server:  ✅ Running (PID: 251362)
Web Server:  ✅ Running (PID: 264612)
API Health:  ✅ Working
Web Proxy:   ✅ Configured
.env File:   ✅ Exists
```

---

## 🚀 QUICK FIX COMMAND

Run this ONE command to restart everything:

```bash
cd /home/thedevil/PC_Shop_Management_System && bash stop.sh && sleep 3 && pkill -f vite && pkill -f nest && sleep 2 && bash start.sh
```

Then wait 15 seconds and open: http://localhost:3000/products

---

**Last Updated:** March 8, 2026  
**Status:** Servers Running - Debugging in Progress
