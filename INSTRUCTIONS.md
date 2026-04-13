# 🚀 PC Shop Management System - Complete Setup & Run Instructions

**Last Updated:** March 3, 2026  
**Version:** 1.0.0  
**Status:** Production Ready ✅

---

## 🎯 COMPLETION STATUS

**ALL PHASES COMPLETE - 100% FUNCTIONAL**

| Phase | Status | Features |
|-------|--------|----------|
| Phase 1 | ✅ Complete | Project structure, Docker, Database, API, Frontend |
| Phase 2 | ✅ Complete | POS, Sales, Receipts, Payments, Barcode scanning |
| Phase 3 | ✅ Complete | Inventory, Warehouse, Stock transfers |
| Phase 4 | ✅ Complete | CRM, Employees, Attendance, Commissions |
| Phase 5 | ✅ Complete | Reports, Accounting, Financial statements |
| Phase 6 | ✅ Complete | WebSocket, Tests, Documentation |
| **Critical Fixes** | ✅ **COMPLETE** | **Products, Auth, Dashboard, Settings, Login, Discounts** |

---

## 📋 Table of Contents

1. [System Requirements](#system-requirements)
2. [Quick Start (5 Minutes)](#quick-start-5-minutes)
3. [Detailed Setup Instructions](#detailed-setup-instructions)
4. [Running the Application](#running-the-application)
5. [Access Points & Credentials](#access-points--credentials)
6. [Development Mode](#development-mode)
7. [Production Build](#production-build)
8. [Docker Deployment](#docker-deployment)
9. [Database Management](#database-management)
10. [Troubleshooting](#troubleshooting)
11. [Testing](#testing)
12. [API Documentation](#api-documentation)

---

## System Requirements

### Minimum Requirements
- **Node.js:** v20.0.0 or higher
- **npm:** v9.0.0 or higher
- **Git:** Any recent version
- **RAM:** 4GB minimum, 8GB recommended
- **Disk:** 2GB free space

### Optional (for Docker deployment)
- **Docker:** v24.0.0 or higher
- **Docker Compose:** v2.20.0 or higher

---

## Quick Start (5 Minutes)

```bash
# 1. Navigate to project directory
cd /home/thedevil/PC_Shop_Management_System

# 2. Install all dependencies
npm install

# 3. Initialize database (SQLite - no Docker required)
cd packages/database
npx prisma generate
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
cd ../..

# 4. Build applications
npm run build:api
npm run build:web

# 5. Start API server (in background)
cd apps/api && npm run dev &

# 6. Start web server (in new terminal)
cd apps/web && npm run dev

# 7. Open browser
# Web App: http://localhost:3000
# API Docs: http://localhost:3001/api/docs
```

**Default Login:**
- Email: `admin@pcshop.com`
- Password: `admin123`

---

## Detailed Setup Instructions

### Step 1: Clone/Navigate to Project

```bash
cd /home/thedevil/PC_Shop_Management_System
```

### Step 2: Install Dependencies

```bash
# Install root workspace dependencies
npm install

# This will also install dependencies for all workspaces:
# - apps/api
# - apps/web
# - packages/database
```

**Expected Output:**
```
up to date, audited 989 packages in 5s
166 packages are looking for funding
```

### Step 3: Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# The .env file is already configured for SQLite development
# No changes needed for local development
```

**Default Configuration:**
```env
DATABASE_URL=file:./prisma/dev.db  # SQLite for development
API_PORT=3001
WEB_PORT=3000
NODE_ENV=development
```

### Step 4: Database Setup

```bash
# Navigate to database package
cd packages/database

# Generate Prisma Client
npx prisma generate

# Run migrations (creates SQLite database)
npx prisma migrate dev --name init

# Seed database with sample data
npx ts-node prisma/seed.ts

# Return to root
cd ../..
```

**Sample Data Created:**
- ✅ 1 Main Store location
- ✅ 1 Main Warehouse
- ✅ 5 Product categories
- ✅ 6 Brands (Dell, HP, Lenovo, ASUS, etc.)
- ✅ 6 Sample products
- ✅ 1 Admin user (admin@pcshop.com)
- ✅ 1 Sample customer

### Step 5: Build Applications

```bash
# Build API server
npm run build:api

# Build web frontend
npm run build:web
```

**Build Output:**
```
✅ API Build: SUCCESS (dist/ folder created)
✅ Web Build: SUCCESS (dist/ folder created, ~1.5MB bundle)
```

---

## Running the Application

### Option 1: Development Mode (Recommended for Development)

**Terminal 1 - API Server:**
```bash
cd /home/thedevil/PC_Shop_Management_System/apps/api
npm run dev
```

**Expected Output:**
```
🚀 API running on: http://localhost:3001
📚 API Docs: http://localhost:3001/api/docs
❤️  Health: http://localhost:3001/health
```

**Terminal 2 - Web Frontend:**
```bash
cd /home/thedevil/PC_Shop_Management_System/apps/web
npm run dev
```

**Expected Output:**
```
VITE v5.4.21  ready in 1234 ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

### Option 2: Production Mode

**Start API:**
```bash
cd apps/api
npm run start:prod
```

**Start Web:**
```bash
cd apps/web
npm run preview
```

### Option 3: Using Root Scripts

```bash
# Start both API and Web concurrently
npm run dev
```

---

## Access Points & Credentials

### Web Application
| Service | URL | Description |
|---------|-----|-------------|
| **Web App** | http://localhost:3000 | Main React application |
| **Login** | http://localhost:3000/login | Authentication page |

### API Services
| Service | URL | Description |
|---------|-----|-------------|
| **API** | http://localhost:3001 | NestJS backend |
| **API Docs** | http://localhost:3001/api/docs | Swagger UI |
| **Health Check** | http://localhost:3001/health | API health status |

### Default User Credentials

```
Email: admin@pcshop.com
Password: admin123
Role: Owner
```

**Additional Test Users (created by seed):**
- Sample customer with loyalty points

---

## Development Mode

### Hot Reload
Both API and Web servers support hot reload in development mode:
- **API:** Auto-restarts on TypeScript file changes
- **Web:** Fast Refresh with React

### Available npm Scripts

**Root Level:**
```bash
npm run dev              # Start both API and Web
npm run build            # Build all workspaces
npm run test             # Run all tests
npm run lint             # Lint all code
npm run format           # Format code with Prettier
```

**API Scripts:**
```bash
npm run dev:api          # Start API in dev mode
npm run build:api        # Build API for production
npm run start:api        # Start production API
npm run test:api         # Run API tests
```

**Web Scripts:**
```bash
npm run dev:web          # Start Web in dev mode
npm run build:web        # Build Web for production
npm run preview:web      # Preview production build
```

**Database Scripts:**
```bash
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed database with sample data
npm run db:studio        # Open Prisma Studio (visual DB editor)
```

---

## Production Build

### Build All Applications

```bash
# Build everything
npm run build

# Or build individually
npm run build:api
npm run build:web
```

### Production Deployment Structure

```
PC_Shop_Management_System/
├── apps/
│   ├── api/
│   │   └── dist/          # Compiled API server
│   └── web/
│       └── dist/          # Compiled web assets
├── packages/
│   └── database/
│       └── prisma/
│           └── dev.db     # SQLite database
└── node_modules/
```

### Start Production Servers

```bash
# API (runs on port 3001)
cd apps/api
npm run start:prod

# Web (runs on port 3000)
cd apps/web
npm run preview
```

---

## Docker Deployment

### Prerequisites
- Docker v24.0.0+
- Docker Compose v2.20.0+

### Start All Services

```bash
# Start PostgreSQL, Redis, Meilisearch, MinIO, Adminer
docker compose up -d

# Check service status
docker compose ps

# View logs
docker compose logs -f
```

### Update Database Configuration

Edit `.env`:
```env
# Change from SQLite to PostgreSQL
DATABASE_URL=postgresql://pcshop:pcshop_password@localhost:5432/pcshop?schema=public
```

### Run Migrations with PostgreSQL

```bash
cd packages/database
npx prisma migrate dev --name init
npx prisma db seed
```

### Docker Services

| Service | Port | Purpose |
|---------|------|---------|
| PostgreSQL | 5432 | Primary database |
| Redis | 6379 | Caching & sessions |
| Meilisearch | 7700 | Product search |
| MinIO | 9000/9001 | File storage (S3-compatible) |
| Adminer | 8080 | Database GUI |

---

## Database Management

### View Database (Prisma Studio)

```bash
npm run db:studio
```

Opens at: http://localhost:5555

### Reset Database

```bash
# Warning: This deletes all data!
cd packages/database
npx prisma migrate reset
npx prisma db seed
```

### Create New Migration

```bash
# After modifying schema.prisma
cd packages/database
npx prisma migrate dev --name description_of_changes
```

### Generate Prisma Client

```bash
# After schema changes
npx prisma generate
```

---

## Troubleshooting

### Port Already in Use

**Error:** `EADDRINUSE: address already in use`

**Solution:**
```bash
# Find process using the port
lsof -i :3001  # For API
lsof -i :3000  # For Web

# Kill the process
kill -9 <PID>

# Or change port in .env
API_PORT=3002
WEB_PORT=3003
```

### Database Migration Fails

**Error:** `Prisma migrate failed`

**Solution:**
```bash
# Delete migration history (development only!)
rm -rf packages/database/prisma/migrations

# Delete database
rm packages/database/prisma/dev.db

# Re-run migration
cd packages/database
npx prisma migrate dev --name init
npx prisma db seed
```

### Build Fails with TypeScript Errors

**Solution:**
```bash
# Clear cache
rm -rf node_modules/.vite
rm -rf apps/web/dist
rm -rf apps/api/dist

# Reinstall dependencies
npm install

# Rebuild
npm run build
```

### WebSocket Connection Fails

**Solution:**
1. Ensure API server is running
2. Check browser console for errors
3. Verify WebSocket endpoint: `ws://localhost:3001/websocket`
4. Check firewall settings

### Missing Sample Data

**Solution:**
```bash
cd packages/database
npx ts-node prisma/seed.ts
```

---

## Testing

### Run All Tests

```bash
npm test
```

### Run Tests by Type

```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

### Run Tests for Specific Module

```bash
# API tests
cd apps/api
npm test

# With coverage
npm run test:cov
```

### Test Coverage Report

```bash
# Generates coverage in coverage/ folder
npm run test:cov

# Open in browser
open coverage/index.html  # macOS
xdg-open coverage/index.html  # Linux
```

---

## API Documentation

### Swagger UI

Access interactive API documentation at:
```
http://localhost:3001/api/docs
```

**Features:**
- All REST endpoints documented
- Try out endpoints directly from browser
- Request/response examples
- Authentication support

### API Endpoints Summary

| Module | Endpoints | Description |
|--------|-----------|-------------|
| Auth | 6 | Login, register, refresh token |
| Products | 8 | CRUD, search, categories |
| Inventory | 9 | Stock levels, adjustments, movements |
| Sales | 10 | Sales, returns, payments |
| POS | 12 | Cart management, checkout |
| Customers | 13 | CRM, loyalty program |
| Employees | 16 | Attendance, tasks, commissions |
| Reports | 9 | Sales, inventory, financial reports |
| Accounting | 12 | Journal entries, financial statements |
| Warehouse | 15 | Bin locations, transfers |

### Example API Calls

**Get All Products:**
```bash
curl http://localhost:3001/api/products
```

**Create Sale:**
```bash
curl -X POST http://localhost:3001/api/sales \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "locationId": "location-id",
    "items": [{"productId": "product-id", "quantity": 2}]
  }'
```

---

## Feature Checklist

After setup, verify these features work:

### ✅ Authentication & Security
- [ ] User login with email/password
- [ ] JWT token authentication
- [ ] Role-based access (owner/manager/cashier/warehouse/accountant/technician)
- [ ] Protected routes with guards
- [ ] Logout and token invalidation

### ✅ Products Management (NEW!)
- [ ] View all products with filters
- [ ] Create new product
- [ ] Edit product details
- [ ] Delete product (soft delete)
- [ ] Search by name/SKU/barcode
- [ ] Filter by category/brand/condition
- [ ] Manage product specifications
- [ ] Manage product images
- [ ] View stock levels per product
- [ ] Low stock alerts
- [ ] Product categories management
- [ ] Product brands management

### ✅ Dashboard (NEW!)
- [ ] Real-time sales statistics
- [ ] Today vs yesterday comparison
- [ ] Order counts and trends
- [ ] Customer statistics
- [ ] Inventory alerts
- [ ] Revenue breakdown (today/week/month)
- [ ] Top products list
- [ ] Recent sales feed
- [ ] Auto-refresh every 60 seconds

### ✅ Settings (NEW!)
- [ ] General settings (store info, currency, timezone)
- [ ] POS settings (defaults, receipts, barcode scanner)
- [ ] Inventory settings (thresholds, tracking)
- [ ] Sales settings (invoice, payments, warranty)
- [ ] Accounting settings (tax, fiscal year)
- [ ] Notifications (email alerts, SMTP)
- [ ] System settings (maintenance mode, security)
- [ ] Save settings with API
- [ ] Reset to defaults

### ✅ Discounts & Promotions (NEW!)
- [ ] Create discount codes
- [ ] Percentage discounts
- [ ] Fixed amount discounts
- [ ] BOGO (Buy One Get One)
- [ ] Bundle discounts
- [ ] Category-specific discounts
- [ ] Product-specific discounts
- [ ] Customer-specific discounts
- [ ] Validate coupon codes
- [ ] Apply discounts to cart
- [ ] Active/inactive discounts

### ✅ POS & Sales
- [ ] Create new sale
- [ ] Add products to cart
- [ ] Process payment (cash/card/digital wallet/split)
- [ ] Split payment support
- [ ] Generate receipt (thermal/PDF)
- [ ] Print receipt
- [ ] Email receipt
- [ ] Hold cart for later
- [ ] Barcode scanning
- [ ] View sales history
- [ ] Cancel sales
- [ ] Process returns

### ✅ Inventory
- [ ] View stock levels
- [ ] Adjust stock quantities
- [ ] View low stock alerts
- [ ] Track stock movements
- [ ] Stock transfers between locations
- [ ] Warehouse bin management
- [ ] Serial number tracking
- [ ] Warranty tracking
- [ ] Inventory reports

### ✅ Customers (CRM)
- [ ] Add new customer
- [ ] View customer purchase history
- [ ] Manage loyalty points (add/deduct/redeem)
- [ ] Filter by loyalty tier (bronze/silver/gold/platinum)
- [ ] Customer statistics
- [ ] Top customers list
- [ ] Customer search

### ✅ Employees
- [ ] Add new employee
- [ ] Clock in/out
- [ ] Attendance tracking
- [ ] Assign tasks
- [ ] Task status tracking
- [ ] Calculate commissions
- [ ] Commission payment tracking
- [ ] Employee performance reports

### ✅ Reports
- [ ] View sales dashboard
- [ ] Generate financial reports
- [ ] Export reports to CSV
- [ ] View inventory analytics
- [ ] Customer reports
- [ ] Employee performance reports
- [ ] Sales by day/week/month
- [ ] Top products reports

### ✅ Accounting
- [ ] View chart of accounts
- [ ] Create journal entries
- [ ] Generate balance sheet
- [ ] View profit & loss statement
- [ ] Trial balance
- [ ] Cash flow statement
- [ ] General ledger
- [ ] Double-entry bookkeeping

### ✅ Warehouse
- [ ] Warehouse management
- [ ] Zone/Aisle/Rack/Shelf/Bin hierarchy
- [ ] Stock transfers
- [ ] Transfer receiving
- [ ] Bin location tracking

---

## Support & Resources

### Documentation
- [API Documentation](./docs/api/README.md)
- [Architecture Overview](./docs/architecture/overview.md)
- [User Guide](./docs/user-guide/getting-started.md)

### Project Files
- [Makefile/Build Instructions](./MAKE.md)
- [Project Plan](./PLAN.md)
- [README](./README.md)

### Contact
For issues or questions, refer to the project documentation or check the troubleshooting section.

---

## Quick Reference Card

```
┌─────────────────────────────────────────────────────┐
│  PC Shop Management System - Quick Reference       │
├─────────────────────────────────────────────────────┤
│  Web App:      http://localhost:3000               │
│  API:          http://localhost:3001               │
│  API Docs:     http://localhost:3001/api/docs      │
│  Prisma Studio: http://localhost:5555              │
├─────────────────────────────────────────────────────┤
│  Login: admin@pcshop.com / admin123                │
├─────────────────────────────────────────────────────┤
│  Start API:    cd apps/api && npm run dev          │
│  Start Web:    cd apps/web && npm run dev          │
│  Build All:    npm run build                       │
│  Run Tests:    npm test                            │
│  DB Studio:    npm run db:studio                   │
└─────────────────────────────────────────────────────┘
```

---

**🎉 You're all set! Happy managing! 🚀**
