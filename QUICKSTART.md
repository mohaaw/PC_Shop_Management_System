# ⚡ QUICKSTART GUIDE - PC Shop Management System

**Get up and running in 5 minutes!**

**Version:** 1.0.0  
**Last Updated:** March 10, 2026

---

## 🏃 Ultra Quick Start (2 Minutes)

```bash
# 1. Navigate to project
cd /home/thedevil/PC_Shop_Management_System

# 2. Start everything
./run.sh

# 3. Open browser
# http://localhost:3000
```

**Login:**
- Email: `admin@pcshop.com`
- Password: `admin123`

**That's it!** 🎉

---

## 📋 5-Minute Setup

### Step 1: Verify Prerequisites (30 seconds)

```bash
# Check Node.js version (need v20+)
node --version

# Check npm version (need v9+)
npm --version
```

If versions are too low, update:
```bash
# Install Node.js v20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

### Step 2: Install Dependencies (2 minutes)

```bash
cd /home/thedevil/PC_Shop_Management_System
npm install
```

### Step 3: Initialize Database (1 minute)

```bash
cd packages/database
npx prisma generate
npx prisma migrate dev
cd ../..
```

### Step 4: Build Applications (1 minute)

```bash
npm run build:api
npm run build:web
```

### Step 5: Start Application (30 seconds)

```bash
./run.sh
```

**Done!** Open http://localhost:3000

---

## 🎯 What You Get

After setup, you have:

### ✅ Working Features
- Point of Sale (POS) system
- Product management
- Inventory tracking
- Sales management
- Customer CRM
- Employee management
- Accounting & reports
- Warehouse management
- Service repairs
- Warranty claims
- And 15+ more modules!

### ✅ Sample Data
- 1 Admin user
- 1 Store location
- 1 Warehouse
- 5 Product categories
- 6 Brands
- 6 Sample products
- 1 Customer

### ✅ Access Points

| Service | URL | Description |
|---------|-----|-------------|
| Web App | http://localhost:3000 | Main application |
| API | http://localhost:3001 | REST API |
| API Docs | http://localhost:3001/api/docs | Swagger UI |
| Health | http://localhost:3001/health | Health check |

---

## 🔧 Common Commands

### Start/Stop

```bash
# Start (foreground)
./run.sh

# Start (background)
./start.sh

# Stop
./stop.sh

# Check status
./status.sh
```

### Development

```bash
# Start both API and Web
npm run dev

# Start only API
cd apps/api && npm run dev

# Start only Web
cd apps/web && npm run dev
```

### Build

```bash
# Build everything
npm run build

# Build API only
npm run build:api

# Build Web only
npm run build:web
```

### Database

```bash
# Open database GUI
npm run db:studio

# Reset database (WARNING: deletes all data!)
cd packages/database
npx prisma migrate reset
npx prisma db seed
```

### Docker

```bash
# Start Docker services
docker compose up -d

# Stop Docker services
docker compose down

# View logs
docker compose logs -f
```

---

## 🐛 Quick Troubleshooting

### Port Already in Use

```bash
# Kill processes on ports 3000 and 3001
kill $(lsof -ti:3000) $(lsof -ti:3001)

# Or use the stop script
./stop.sh
```

### Database Issues

```bash
# Reset and reseed database
cd packages/database
npx prisma migrate reset
npx prisma db seed
cd ../..
```

### Build Errors

```bash
# Clear cache and rebuild
rm -rf node_modules/.vite
rm -rf apps/api/dist
rm -rf apps/web/dist
npm install
npm run build
```

### White Screen

1. Open browser console (F12)
2. Check for errors
3. Clear cache (Ctrl+Shift+R)
4. Check logs: `tail -f logs/web.log`

---

## 📚 Next Steps

### Learn More
- [README.md](./README.md) - Full project overview
- [INSTRUCTIONS.md](./INSTRUCTIONS.md) - Detailed setup guide
- [USER-GUIDE.md](./USER-GUIDE.md) - User documentation
- [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md) - Production deployment

### Explore Features
1. **Dashboard** - View sales statistics
2. **Products** - Add/edit products
3. **POS** - Create a sale
4. **Inventory** - Check stock levels
5. **Customers** - Add a customer
6. **Settings** - Configure system

### Customize
1. Update `.env` with your settings
2. Change default password
3. Add your logo
4. Configure email notifications
5. Set up payment methods

---

## 🎓 First Steps After Login

### 1. Change Admin Password
Go to Settings → Security → Change Password

### 2. Configure Store Info
Go to Settings → General → Store Information
- Add your store name
- Add address and contact
- Set currency and timezone

### 3. Add Your Products
Go to Products → Add New Product
- Enter product details
- Set prices
- Add images
- Configure stock levels

### 4. Create First Sale
Go to POS → Add items to cart → Checkout

---

## 💡 Pro Tips

### Keyboard Shortcuts
- `Ctrl+K` - Quick search (if implemented)
- `F12` - Browser DevTools
- `Ctrl+Shift+R` - Hard refresh

### Efficient Workflows
- Use barcode scanner for fast POS checkout
- Set up keyboard shortcuts for common actions
- Use bulk import for products
- Configure low-stock alerts

### Performance
- Keep database backed up
- Clear browser cache periodically
- Use PostgreSQL for production
- Enable Redis caching

---

## 📞 Need Help?

### Check Logs
```bash
# API logs
tail -f logs/api.log

# Web logs
tail -f logs/web.log

# Docker logs
docker compose logs -f
```

### Health Check
```bash
curl http://localhost:3001/health
```

### Documentation
- Browse `docs/` folder
- Check API docs at http://localhost:3001/api/docs
- Review troubleshooting in INSTRUCTIONS.md

---

## ✅ Setup Verification Checklist

After setup, verify:

- [ ] Web app loads at http://localhost:3000
- [ ] Login page appears
- [ ] Can login with admin credentials
- [ ] Dashboard shows data
- [ ] Products page loads
- [ ] Can create a new product
- [ ] POS page loads
- [ ] Can add items to cart
- [ ] API docs accessible
- [ ] Health check returns OK

---

## 🎉 You're Ready!

Your PC Shop Management System is now running!

**Default Login:**
- Email: `admin@pcshop.com`
- Password: `admin123`

**Start managing your shop!** 🚀

---

**Quick Reference:**

```
┌────────────────────────────────────────┐
│  PC Shop Manager - Quick Reference    │
├────────────────────────────────────────┤
│  Web:  http://localhost:3000           │
│  API:  http://localhost:3001           │
│  Docs: http://localhost:3001/api/docs  │
├────────────────────────────────────────┤
│  Start: ./run.sh                       │
│  Stop:  ./stop.sh                      │
│  Logs:  tail -f logs/*.log             │
└────────────────────────────────────────┘
```
