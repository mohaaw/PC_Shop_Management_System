# 🐛 DEBUG MODE - How to Find the Crash

## 🚀 ENABLE DEBUG MODE

Add `?debug=true` to your URL:
```
http://localhost:5173/?debug=true
```

---

## 📋 STEP-BY-STEP TESTING

### Step 1: Clear Everything
```javascript
// Open browser console (F12)
// Application → Storage → Clear site data
// OR run this command:
localStorage.clear();
sessionStorage.clear();
```

### Step 2: Enable Debug Mode
```
Go to: http://localhost:5173/?debug=true
```

### Step 3: Login
```
Email: admin@pcshop.com
Password: admin123
```

### Step 4: Watch Console Logs

You should see this sequence:

```javascript
========================================
[main.tsx] App mounting...
[main.tsx] Debug mode: ENABLED
[main.tsx] ErrorBoundary wrapping App
========================================
[ProtectedRoute] ProtectedRoute checking auth
[ProtectedRoute] Auth status: true
[ProtectedRoute] Rendering children or redirect
========================================
[Dashboard] Component rendering...
[Dashboard] Debug mode: ENABLED
[Dashboard] Before useQuery hook...
[Dashboard] queryFn executing...
[Dashboard] Calling API: /reports/dashboard
```

---

## ❌ IF IT CRASHES

### Check Console for THIS:

```javascript
// Look for logs starting with:
[ErrorBoundary] componentDidCatch - ErrorBoundary triggered
[ErrorBoundary] FULL ERROR MESSAGE:
[ErrorBoundary] ERROR STACK TRACE:
[Dashboard] ERROR fetching dashboard:
```

### Copy the FULL Error

The error will look like:
```
Error: Failed to fetch
    at Dashboard.tsx:45
    at ...
```

### Check Network Tab

```
F12 → Network → Filter: "dashboard"
Click on the failed request
Check:
- Status code (404? 500? Connection refused?)
- Request URL (is it correct?)
- Response (what did API return?)
```

---

## 🔍 COMMON ERRORS & SOLUTIONS

### Error: "Failed to fetch" or "NetworkError"
**Cause:** API not running
**Solution:**
```bash
cd apps/api && npm run dev
```

### Error: "Cannot GET /reports/dashboard"
**Cause:** API missing the endpoint
**Solution:** Check if reports module exists in API

### Error: "CORS policy"
**Cause:** API CORS not configured
**Solution:** API should allow localhost:3000 or localhost:5173

### Error: White page with NO console logs
**Cause:** React crashed before rendering
**Solution:** Check `window.lastError` in console

---

## 🧪 DEBUG COMMANDS

In browser console, type:

```javascript
// Check if debug mode is on
window.debugMode.isDebugMode()

// Enable debug mode
window.debugMode.enable()

// See last error
window.lastError

// See all errors
window.allErrors

// Check auth status
localStorage.getItem('token')
localStorage.getItem('user')

// Manually call dashboard API
fetch('http://localhost:3001/api/reports/dashboard')
  .then(r => r.json())
  .then(console.log)
```

---

## 📊 WHAT TO LOOK FOR

### ✅ Success Pattern:
```
[Dashboard] queryFn executing...
[Dashboard] Calling API: /reports/dashboard
[Dashboard] onSuccess called with data: {sales: {...}, ...}
[Dashboard] Data validation: PASSED
[Dashboard] Dashboard data loaded successfully
```

### ❌ Error Pattern:
```
[Dashboard] queryFn executing...
[Dashboard] Calling API: /reports/dashboard
[Dashboard] onError called with: Error: Failed to fetch
[ErrorBoundary] componentDidCatch - ErrorBoundary triggered
```

---

## 🎯 NEXT STEPS

### If you see the error in console:

1. **Copy the FULL error message**
2. **Check which component failed** (Dashboard? ProtectedRoute? App?)
3. **Check the stack trace** (which line number?)
4. **Check Network tab** (what did API return?)

### Then report:

```
ERROR REPORT:
- URL: http://localhost:5173/?debug=true
- Error Message: [copy from console]
- Stack Trace: [copy from console]
- Component: [Dashboard/ProtectedRoute/App]
- Network Status: [Online/Offline]
- API Response: [copy from Network tab]
- Browser: [Chrome/Firefox/etc]
```

---

## 🚀 QUICK FIX COMMANDS

### Restart Everything:
```bash
# Kill all Node processes
pkill -f node

# Start API
cd /home/thedevil/PC_Shop_Management_System/apps/api
npm run dev

# In another terminal, start Web
cd /home/thedevil/PC_Shop_Management_System/apps/web
npm run dev
```

### Clear and Rebuild:
```bash
cd apps/web
rm -rf dist
npm run build  # or: npx vite build
```

---

## 📝 TESTING CHECKLIST

- [ ] Debug mode enabled (`?debug=true`)
- [ ] Browser console open (F12)
- [ ] Cleared storage
- [ ] Login attempted
- [ ] Checked console logs
- [ ] Checked Network tab
- [ ] Copied error message
- [ ] Checked `window.lastError`
- [ ] Verified API is running

---

**Status:** READY FOR DEBUGGING  
**Debug URL:** http://localhost:5173/?debug=true  
**Login:** admin@pcshop.com / admin123
