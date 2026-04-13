# 🖥️ PC Shop Management System

**Complete Retail Management System for PC & Laptop Shops**

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com)
[![Status](https://img.shields.io/badge/status-production--ready-green.svg)](https://github.com)
[![Node](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

---

## 🎯 Overview

A comprehensive, production-ready retail management system designed for PC and laptop shops. Built with modern technologies to streamline your business operations.

### ✨ Key Features

- **🏪 Point of Sale (POS)** - Fast checkout with split payments, barcode scanning, receipt printing
- **📦 Product Management** - Full CRUD, categories, brands, specifications, images
- **📊 Inventory Control** - Real-time stock tracking, low-stock alerts, warehouse management
- **👥 CRM** - Customer management, loyalty program, purchase history
- **👨‍💼 Employee Management** - Attendance tracking, task management, commission calculation
- **💰 Accounting** - Double-entry bookkeeping, financial statements, general ledger
- **📈 Reports & Analytics** - Sales, inventory, customer, and financial reports
- **⚙️ Settings** - 7 categories with 54+ configurable options
- **🎟️ Discounts** - Coupons, promotions, BOGO, bundle deals
- **🔐 Authentication** - JWT-based auth with role-based access control

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v20.0.0+
- **npm** v9.0.0+
- **Docker Desktop** (optional, for PostgreSQL/Redis/etc.)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# For SQLite (no Docker required):
# DATABASE_URL=file:./prisma/dev.db

# For PostgreSQL (with Docker):
# DATABASE_URL=postgresql://pcshop:pcshop_password@localhost:5432/pcshop
```

### 3. Initialize Database

```bash
cd packages/database

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed sample data
npx ts-node prisma/seed.ts

cd ../..
```

### 4. Start Application

**Option A: Without Docker (SQLite)**
```bash
# Start API server
cd apps/api && npm run dev

# In another terminal, start web app
cd apps/web && npm run dev
```

**Option B: With Docker (PostgreSQL)**
```bash
# Start Docker services
docker compose up -d

# Wait for services (30 seconds)
sleep 30

# Start API and Web
npm run dev
```

---

## 🌐 Access Points

| Service | URL | Description |
|---------|-----|-------------|
| **Web App** | http://localhost:3000 | Main application |
| **API** | http://localhost:3001 | REST API server |
| **API Docs** | http://localhost:3001/api/docs | Swagger UI |
| **Adminer** | http://localhost:8080 | Database GUI (Docker only) |
| **Meilisearch** | http://localhost:7700 | Search engine (Docker only) |
| **MinIO** | http://localhost:9000 | File storage (Docker only) |

---

## 🔐 Default Credentials

```
Email: admin@pcshop.com
Password: admin123
Role: Owner
```

---

## 📦 Tech Stack

### Backend
- **NestJS** - Progressive Node.js framework
- **Prisma** - Next-generation ORM
- **PostgreSQL/SQLite** - Database
- **JWT** - Authentication
- **class-validator** - DTO validation
- **Swagger** - API documentation

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Material-UI** - Component library
- **React Query** - Data fetching
- **React Router** - Navigation
- **Recharts** - Charts & visualization

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Orchestration
- **Prisma Migrate** - Database migrations

---

## 🏗️ Project Structure

```
PC_Shop_Management_System/
├── apps/
│   ├── api/                    # NestJS backend
│   │   ├── src/
│   │   │   ├── modules/        # Feature modules (13 total)
│   │   │   ├── decorators/     # Custom decorators
│   │   │   ├── guards/         # Auth guards
│   │   │   ├── strategy/       # JWT strategy
│   │   │   ├── main.ts         # Entry point
│   │   │   └── app.module.ts   # Root module
│   │   └── package.json
│   ├── web/                    # React frontend
│   │   ├── src/
│   │   │   ├── pages/          # 11 pages
│   │   │   ├── components/     # Reusable components
│   │   │   ├── services/       # API clients
│   │   │   ├── hooks/          # Custom hooks
│   │   │   └── utils/          # Utilities
│   │   └── package.json
│   └── pos/                    # POS terminal (future)
├── packages/
│   └── database/               # Prisma ORM
│       ├── prisma/
│       │   ├── schema.prisma   # Database schema
│       │   ├── migrations/     # Migration files
│       │   └── seed.ts         # Seed data
│       └── src/
├── docker/                     # Docker configs
├── docs/                       # Documentation
├── tests/                      # Test suites
├── backups/                    # Database backups
└── package.json                # Root package
```

---

## 📚 Available Modules

### 1. Authentication Module
- JWT-based login/register
- Role-based access control
- Token refresh
- Password management

### 2. Products Module
- Full CRUD operations
- Categories & brands
- Product specifications
- Product images
- Search & filtering
- Stock tracking

### 3. POS Module
- Cart management
- Checkout process
- Split payments
- Barcode scanning
- Held carts
- Receipt generation

### 4. Sales Module
- Sales history
- Returns processing
- Payment tracking
- Invoice generation

### 5. Inventory Module
- Stock levels
- Stock adjustments
- Movement tracking
- Low-stock alerts
- Multi-location support

### 6. Warehouse Module
- Warehouse hierarchy (zone→aisle→rack→shelf→bin)
- Stock transfers
- Bin location management

### 7. Customers Module (CRM)
- Customer database
- Loyalty program (points & tiers)
- Purchase history
- Customer statistics

### 8. Employees Module
- Employee records
- Attendance tracking (clock in/out)
- Task management
- Commission calculation

### 9. Reports Module
- Sales reports
- Inventory reports
- Customer reports
- Employee performance
- Financial summaries

### 10. Accounting Module
- Chart of accounts
- Journal entries
- General ledger
- Financial statements (P&L, Balance Sheet, Cash Flow)
- Trial balance

### 11. Discounts Module
- Coupon codes
- Percentage/fixed discounts
- BOGO deals
- Bundle discounts
- Category/product/customer-specific

### 12. Settings Module
- General settings (store info, currency)
- POS settings
- Inventory settings
- Sales settings
- Accounting settings
- Notification settings
- System settings

### 13. Receipts Module
- Thermal receipt generation
- PDF receipt HTML
- Print functionality
- Email receipts

---

## 🛠️ Development

### Available Scripts

```bash
# Root level
npm run dev              # Start both API and Web
npm run build            # Build all workspaces
npm run test             # Run all tests
npm run lint             # Lint all code
npm run format           # Format with Prettier

# Docker
npm run docker:up        # Start Docker services
npm run docker:down      # Stop Docker services
npm run docker:logs      # View logs
npm run docker:ps        # Check status

# Database
npm run db:migrate       # Run migrations
npm run db:seed          # Seed database
npm run db:studio        # Open Prisma Studio
```

### API Scripts

```bash
npm run dev:api          # API development mode
npm run build:api        # Build API
npm run start:api        # Start API production
npm run test:api         # Run API tests
```

### Web Scripts

```bash
npm run dev:web          # Web development mode
npm run build:web        # Build Web
npm run preview:web      # Preview production build
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# With coverage
npm run test:cov
```

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [INSTRUCTIONS.md](./INSTRUCTIONS.md) | Complete setup & run guide |
| [DOCKER-DESKTOP-QUICKSTART.md](./DOCKER-DESKTOP-QUICKSTART.md) | Docker Desktop guide |
| [MAKE.md](./MAKE.md) | Build instructions |
| [PLAN.md](./PLAN.md) | Project plan |
| [docs/api/README.md](./docs/api/README.md) | API documentation |
| [docs/architecture/overview.md](./docs/architecture/overview.md) | Architecture overview |
| [docs/user-guide/getting-started.md](./docs/user-guide/getting-started.md) | User guide |

---

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :3001  # API
lsof -i :3000  # Web

# Kill process
kill -9 <PID>

# Or change port in .env
```

### Database Migration Fails

```bash
# Reset database (development only!)
cd packages/database
npx prisma migrate reset
npx prisma db seed
```

### Docker Issues

```bash
# Remove old containers
docker compose down -v

# Start fresh
docker compose up -d
```

See [INSTRUCTIONS.md](./INSTRUCTIONS.md) for complete troubleshooting guide.

---

## 📊 Database Schema

The system uses **40+ Prisma models** including:

- User, RefreshToken
- Employee, Attendance, Task, Commission
- Customer, Quote, ServiceRequest
- Product, Category, Brand, Specification, Image
- Inventory, StockMovement, StockTransfer
- Warehouse, Zone, Aisle, Rack, Shelf, Bin
- Sale, SaleItem, Payment, SaleReturn
- Discount, DiscountProduct
- Account, JournalEntry
- Setting, AuditLog
- And more...

---

## 🚀 Deployment

### Production Build

```bash
# Build everything
npm run build

# Start API
cd apps/api && npm run start:prod

# Start Web
cd apps/web && npm run preview
```

### Docker Deployment

```bash
# Build and start all services
docker compose -f docker-compose.prod.yml up -d --build

# View logs
docker compose logs -f
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Support

For issues, questions, or contributions:
- 📧 Email: support@pcshop.com
- 📚 Documentation: [INSTRUCTIONS.md](./INSTRUCTIONS.md)
- 🐛 Issues: Create an issue on GitHub

---

## 🎉 Acknowledgments

Built with:
- [NestJS](https://nestjs.com/)
- [React](https://react.dev/)
- [Prisma](https://www.prisma.io/)
- [Material-UI](https://mui.com/)
- [TypeScript](https://www.typescriptlang.org/)

---

**Made with ❤️ for PC & Laptop Retailers**

**Version:** 1.0.0  
**Status:** Production Ready ✅  
**Last Updated:** March 3, 2026
