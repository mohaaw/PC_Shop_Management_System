# 🚀 PC Shop Management System - Build Instructions

**Purpose:** This file contains step-by-step instructions for AI agents and CLI terminal to create the complete PC Shop Management System accurately without errors or skips.

**Usage:** Execute each section sequentially. Do not skip any step.

---

## 📌 Pre-Execution Checklist

```bash
# Verify system requirements
node --version          # Must be >= 20.0.0
npm --version           # Must be >= 9.0.0
docker --version        # Must be >= 24.0.0
docker-compose --version # Must be >= 2.20.0
git --version           # Any version OK

# Create project directory
mkdir -p /home/thedevil/PC_Shop_Management_System
cd /home/thedevil/PC_Shop_Management_System
```

---

## 🏗️ PHASE 1: Project Initialization (Week 1-2)

### Step 1.1: Initialize Repository Structure

```bash
# Navigate to project root
cd /home/thedevil/PC_Shop_Management_System

# Initialize git repository
git init
git config user.name "Developer"
git config user.email "developer@pcshop.com"

# Create directory structure
mkdir -p apps/api/src/{modules,common,config,decorators,filters,guards,interceptors,pipes}
mkdir -p apps/api/src/modules/{auth,products,inventory,sales,customers,employees,reports,settings,warehouse,accounting,discounts}
mkdir -p apps/web/src/{components,pages,hooks,services,store,utils,types,styles}
mkdir -p apps/pos/src/{components,pages,hooks,services,store,utils}
mkdir -p apps/mobile/src/{components,screens,navigation,services,store,utils}
mkdir -p packages/database/{prisma,src}
mkdir -p packages/shared/{src,types,utils,constants}
mkdir -p packages/ui/{src,components,styles}
mkdir -p docker/{postgres,redis,nginx,app}
mkdir -p scripts
mkdir -p tests/{unit,integration,e2e}
mkdir -p docs/{api,architecture,user-guide}
mkdir -p backups
mkdir -p ssl
mkdir -p logs

# Create .gitignore
cat > .gitignore << 'EOF'
node_modules/
dist/
build/
.env
.env.local
*.log
.DS_Store
coverage/
.nyc_output/
*.tgz
.vscode/
.idea/
*.swp
*.swo
*~
.docker/
data/
backups/*.sql.gz
ssl/
EOF

# Create root package.json
cat > package.json << 'EOF'
{
  "name": "pc-shop-manager",
  "version": "1.0.0",
  "description": "Complete PC & Laptop Shop Management System",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "concurrently \"npm run dev:api\" \"npm run dev:web\"",
    "dev:api": "npm run dev --workspace=apps/api",
    "dev:web": "npm run dev --workspace=apps/web",
    "dev:pos": "npm run dev --workspace=apps/pos",
    "build": "npm run build --workspaces",
    "build:api": "npm run build --workspace=apps/api",
    "build:web": "npm run build --workspace=apps/web",
    "test": "npm run test --workspaces",
    "test:unit": "npm run test:unit --workspaces",
    "test:e2e": "npm run test:e2e --workspace=apps/api",
    "lint": "npm run lint --workspaces",
    "format": "prettier --write \"apps/**/src/**/*.{ts,tsx}\" \"packages/**/src/**/*.{ts,tsx}\"",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down",
    "docker:logs": "docker-compose logs -f",
    "db:migrate": "npm run migrate --workspace=packages/database",
    "db:seed": "npm run seed --workspace=packages/database",
    "db:studio": "npm run studio --workspace=packages/database"
  },
  "devDependencies": {
    "concurrently": "^8.2.2",
    "prettier": "^3.2.5",
    "eslint": "^8.57.0",
    "@typescript-eslint/eslint-plugin": "^7.1.0",
    "@typescript-eslint/parser": "^7.1.0"
  },
  "engines": {
    "node": ">=20.0.0",
    "npm": ">=9.0.0"
  }
}
EOF

# Create .env.example
cat > .env.example << 'EOF'
# Database
DATABASE_URL=postgresql://pcshop:pcshop_password@localhost:5432/pcshop?schema=public

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=7d

# API
API_PORT=3001
API_URL=http://localhost:3001

# Web
WEB_PORT=3000
WEB_URL=http://localhost:3000

# Meilisearch
MEILI_URL=http://localhost:7700
MEILI_MASTER_KEY=your-meili-master-key

# MinIO/S3
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=pcshop-files

# SMTP (Email)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Redis
REDIS_PASSWORD=

# Node Environment
NODE_ENV=development
EOF

# Copy .env.example to .env
cp .env.example .env
```

---

### Step 1.2: Create Docker Configuration

```bash
# Create docker-compose.yml
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: pcshop-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: pcshop
      POSTGRES_USER: pcshop
      POSTGRES_PASSWORD: pcshop_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./docker/postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U pcshop"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: pcshop-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  meilisearch:
    image: getmeili/meilisearch:v1.7
    container_name: pcshop-meilisearch
    restart: unless-stopped
    environment:
      MEILI_MASTER_KEY: ${MEILI_MASTER_KEY:-dev-master-key-change-in-production}
      MEILI_ENV: development
    ports:
      - "7700:7700"
    volumes:
      - meili_data:/meili_data

  minio:
    image: minio/minio:latest
    container_name: pcshop-minio
    restart: unless-stopped
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"

  adminer:
    image: adminer:latest
    container_name: pcshop-adminer
    restart: unless-stopped
    ports:
      - "8080:8080"
    depends_on:
      - postgres

volumes:
  postgres_data:
  redis_data:
  meili_data:
  minio_data:
EOF

# Create postgres init script
cat > docker/postgres/init.sql << 'EOF'
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enum types
CREATE TYPE user_role AS ENUM ('owner', 'manager', 'cashier', 'warehouse', 'accountant', 'technician');
CREATE TYPE sale_status AS ENUM ('pending', 'completed', 'cancelled', 'refunded');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'partial', 'refunded');
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'digital_wallet', 'credit', 'split');
CREATE TYPE stock_movement_type AS ENUM ('purchase', 'sale', 'return', 'transfer', 'adjustment', 'damage');
CREATE TYPE employee_status AS ENUM ('active', 'inactive', 'suspended', 'terminated');
CREATE TYPE customer_tier AS ENUM ('bronze', 'silver', 'gold', 'platinum');
CREATE TYPE discount_type AS ENUM ('percentage', 'fixed', 'bogo', 'bundle');
CREATE TYPE discount_applicable AS ENUM ('all', 'category', 'product', 'customer');
CREATE TYPE product_condition AS ENUM ('new', 'open_box', 'refurbished', 'used_a', 'used_b', 'used_c', 'display');
EOF

# Create nginx configuration template
cat > docker/nginx/nginx.conf << 'EOF'
worker_processes auto;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    sendfile on;
    keepalive_timeout 65;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml application/json application/javascript application/xml;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=auth_limit:10m rate=5r/m;

    # API upstream
    upstream api_server {
        server localhost:3001;
    }

    # Web upstream
    upstream web_server {
        server localhost:3000;
    }

    server {
        listen 80;
        server_name localhost;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        # API routes
        location /api/ {
            limit_req zone=api_limit burst=20 nodelay;
            proxy_pass http://api_server;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Auth routes (stricter rate limiting)
        location /api/auth/ {
            limit_req zone=auth_limit burst=5 nodelay;
            proxy_pass http://api_server;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }

        # WebSocket support
        location /ws/ {
            proxy_pass http://api_server;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_read_timeout 86400;
        }

        # Static files
        location / {
            root /usr/share/nginx/html;
            try_files $uri $uri/ /index.html;
        }

        # Health check endpoint
        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }
    }
}
EOF
```

---

### Step 1.3: Create Database Package (Prisma)

```bash
# Navigate to database package
cd /home/thedevil/PC_Shop_Management_System/packages/database

# Initialize package.json
cat > package.json << 'EOF'
{
  "name": "@pcshop/database",
  "version": "1.0.0",
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "generate": "prisma generate",
    "migrate": "prisma migrate dev",
    "migrate:prod": "prisma migrate deploy",
    "seed": "prisma db seed",
    "studio": "prisma studio",
    "reset": "prisma migrate reset",
    "format": "prisma format"
  },
  "dependencies": {
    "@prisma/client": "^5.10.0"
  },
  "devDependencies": {
    "prisma": "^5.10.0",
    "typescript": "^5.3.3"
  },
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
EOF

# Create Prisma schema
cat > prisma/schema.prisma << 'EOF'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// USER & AUTHENTICATION
// ============================================

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String
  role          user_role @default(cashier)
  isActive      Boolean   @default(true)
  lastLoginAt   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  employee      Employee?

  @@index([email])
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([token])
}

// ============================================
// EMPLOYEES
// ============================================

model Employee {
  id              String          @id @default(uuid())
  userId          String          @unique
  employeeCode    String          @unique
  firstName       String
  lastName        String
  email           String          @unique
  phone           String?
  position        String?
  department      String?
  hireDate        DateTime?
  salary          Decimal?        @db.Decimal(12, 2)
  commissionRate  Decimal         @default(0) @db.Decimal(5, 2)
  status          employee_status @default(active)
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
  user            User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  sales           Sale[]
  commissions     Commission[]
  attendances     Attendance[]
  tasks           Task[]

  @@index([employeeCode])
  @@index([email])
}

model Attendance {
  id          String   @id @default(uuid())
  employeeId  String
  date        DateTime @db.Date
  clockIn     DateTime
  clockOut    DateTime?
  status      String   @default("present") // present, absent, late, leave
  notes       String?
  createdAt   DateTime @default(now())
  employee    Employee @relation(fields: [employeeId], references: [id], onDelete: Cascade)

  @@unique([employeeId, date])
  @@index([employeeId])
  @@index([date])
}

model Task {
  id          String   @id @default(uuid())
  employeeId  String
  title       String
  description String?
  status      String   @default("pending") // pending, in_progress, completed, cancelled
  priority    String   @default("medium") // low, medium, high
  dueDate     DateTime?
  completedAt DateTime?
  createdAt   DateTime @default(now())
  employee    Employee @relation(fields: [employeeId], references: [id], onDelete: Cascade)

  @@index([employeeId])
  @@index([status])
}

model Commission {
  id         String   @id @default(uuid())
  employeeId String
  saleId     String
  amount     Decimal  @db.Decimal(12, 2)
  isPaid     Boolean  @default(false)
  paidAt     DateTime?
  createdAt  DateTime @default(now())
  employee   Employee @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  sale       Sale     @relation(fields: [saleId], references: [id], onDelete: Cascade)

  @@index([employeeId])
  @@index([saleId])
  @@index([isPaid])
}

// ============================================
// LOCATIONS & WAREHOUSES
// ============================================

model Location {
  id          String   @id @default(uuid())
  name        String
  code        String   @unique
  address     String?
  city        String?
  country     String?
  phone       String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  inventory   Inventory[]
  sales       Sale[]
  warehouses  Warehouse[]
  transfers   StockTransfer[]

  @@index([code])
}

model Warehouse {
  id          String   @id @default(uuid())
  locationId  String
  name        String
  code        String   @unique
  address     String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  location    Location @relation(fields: [locationId], references: [id], onDelete: Cascade)
  zones       WarehouseZone[]
  transfers   StockTransfer[]

  @@index([locationId])
  @@index([code])
}

model WarehouseZone {
  id          String   @id @default(uuid())
  warehouseId String
  name        String   // e.g., "Zone A", "Electronics"
  code        String   @unique
  aisles      WarehouseAisle[]
  warehouse   Warehouse @relation(fields: [warehouseId], references: [id], onDelete: Cascade)

  @@index([warehouseId])
}

model WarehouseAisle {
  id       String   @id @default(uuid())
  zoneId   String
  name     String   // e.g., "Aisle 1"
  code     String   @unique
  racks    WarehouseRack[]
  zone     WarehouseZone @relation(fields: [zoneId], references: [id], onDelete: Cascade)

  @@index([zoneId])
}

model WarehouseRack {
  id       String   @id @default(uuid())
  aisleId  String
  name     String   // e.g., "Rack A"
  code     String   @unique
  shelves  WarehouseShelf[]
  aisle    WarehouseAisle @relation(fields: [aisleId], references: [id], onDelete: Cascade)

  @@index([aisleId])
}

model WarehouseShelf {
  id          String   @id @default(uuid())
  rackId      String
  name        String   // e.g., "Shelf 1"
  code        String   @unique
  binLocations Bin[]
  rack        WarehouseRack @relation(fields: [rackId], references: [id], onDelete: Cascade)

  @@index([rackId])
}

model Bin {
  id          String   @id @default(uuid())
  shelfId     String
  code        String   @unique // e.g., "A-1-A-1"
  capacity    Int?
  currentItems Int     @default(0)
  inventory   Inventory[]
  shelf       WarehouseShelf @relation(fields: [shelfId], references: [id], onDelete: Cascade)

  @@index([shelfId])
}

// ============================================
// PRODUCTS & CATEGORIES
// ============================================

model Category {
  id          String     @id @default(uuid())
  name        String
  slug        String     @unique
  description String?
  parentId    String?
  parent      Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryHierarchy")
  products    Product[]
  imageUrl    String?
  isActive    Boolean    @default(true)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  @@index([slug])
  @@index([parentId])
}

model Brand {
  id          String    @id @default(uuid())
  name        String    @unique
  slug        String    @unique
  description String?
  logoUrl     String?
  website     String?
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  products    Product[]

  @@index([slug])
}

model Product {
  id                String            @id @default(uuid())
  sku               String            @unique
  barcode           String?           @unique
  name              String
  description       String?
  categoryId        String?
  brandId           String?
  costPrice         Decimal           @db.Decimal(12, 2)
  sellingPrice      Decimal           @db.Decimal(12, 2)
  taxRate           Decimal           @default(0) @db.Decimal(5, 2)
  trackSerial       Boolean           @default(false)
  trackWarranty     Boolean           @default(false)
  warrantyMonths    Int               @default(0)
  minStockLevel     Int               @default(0)
  reorderQuantity   Int               @default(0)
  condition         product_condition @default(new)
  isActive          Boolean           @default(true)
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt
  category          Category?         @relation(fields: [categoryId], references: [id])
  brand             Brand?            @relation(fields: [brandId], references: [id])
  specifications    ProductSpecification[]
  serialNumbers     SerialNumber[]
  inventory         Inventory[]
  saleItems         SaleItem[]
  purchaseOrderItems PurchaseOrderItem[]
  discountProducts  DiscountProduct[]
  images            ProductImage[]

  @@index([sku])
  @@index([barcode])
  @@index([categoryId])
  @@index([brandId])
}

model ProductSpecification {
  id        String  @id @default(uuid())
  productId String
  key       String  // e.g., "CPU", "RAM", "Storage"
  value     String  // e.g., "Intel i7-12700K", "16GB DDR4"
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([productId, key])
  @@index([productId])
}

model ProductImage {
  id        String  @id @default(uuid())
  productId String
  url       String
  altText   String?
  position  Int     @default(0)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
}

model SerialNumber {
  id            String    @id @default(uuid())
  productId     String
  serialNumber  String    @unique
  inventoryId   String?
  warrantyStart DateTime?
  warrantyEnd   DateTime?
  status        String    @default("in_stock") // in_stock, sold, returned, damaged
  soldAt        DateTime?
  customerId    String?
  product       Product   @relation(fields: [productId], references: [id], onDelete: Cascade)
  inventory     Inventory? @relation(fields: [inventoryId], references: [id])
  customer      Customer? @relation(fields: [customerId], references: [id])
  serviceRecords ServiceRecord[]

  @@index([productId])
  @@index([serialNumber])
  @@index([status])
}

// ============================================
// INVENTORY
// ============================================

model Inventory {
  id              String   @id @default(uuid())
  productId       String
  locationId      String
  binId           String?
  quantity        Int      @default(0)
  reservedQuantity Int     @default(0)
  lastCountedAt   DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  product         Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  location        Location @relation(fields: [locationId], references: [id], onDelete: Cascade)
  bin             Bin?     @relation(fields: [binId], references: [id])
  stockMovements  StockMovement[]
  serialNumbers   SerialNumber[]

  @@unique([productId, locationId])
  @@index([productId])
  @@index([locationId])
}

model StockMovement {
  id            String             @id @default(uuid())
  inventoryId   String
  type          stock_movement_type
  quantity      Int
  previousQty   Int
  newQty        Int
  referenceType String? // sale, purchase_order, transfer, adjustment
  referenceId   String?
  notes         String?
  createdAt     DateTime           @default(now())
  inventory     Inventory          @relation(fields: [inventoryId], references: [id], onDelete: Cascade)

  @@index([inventoryId])
  @@index([type])
  @@index([createdAt])
  @@index([referenceType, referenceId])
}

model StockTransfer {
  id              String   @id @default(uuid())
  transferNumber  String   @unique
  fromLocationId  String
  toLocationId    String
  fromWarehouseId String?
  toWarehouseId   String?
  status          String   @default("pending") // pending, in_transit, completed, cancelled
  notes           String?
  shippedAt       DateTime?
  receivedAt      DateTime?
  createdAt       DateTime @default(now())
  fromLocation    Location @relation("TransferFrom", fields: [fromLocationId], references: [id])
  toLocation      Location @relation("TransferTo", fields: [toLocationId], references: [id])
  items           StockTransferItem[]

  @@index([transferNumber])
  @@index([fromLocationId])
  @@index([toLocationId])
  @@index([status])
}

model StockTransferItem {
  id            String        @id @default(uuid())
  transferId    String
  productId     String
  quantity      Int
  receivedQty   Int           @default(0)
  transfer      StockTransfer @relation(fields: [transferId], references: [id], onDelete: Cascade)
  product       Product       @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([transferId])
  @@index([productId])
}

// ============================================
// SUPPLIERS & PURCHASE ORDERS
// ============================================

model Supplier {
  id          String   @id @default(uuid())
  name        String
  code        String   @unique
  contactName String?
  email       String?
  phone       String?
  address     String?
  city        String?
  country     String?
  taxId       String?
  paymentTerms String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  purchaseOrders PurchaseOrder[]

  @@index([code])
}

model PurchaseOrder {
  id            String   @id @default(uuid())
  poNumber      String   @unique
  supplierId    String
  locationId    String
  status        String   @default("draft") // draft, pending, approved, received, cancelled
  orderDate     DateTime @default(now())
  expectedDate  DateTime?
  receivedDate  DateTime?
  subtotal      Decimal  @db.Decimal(12, 2)
  taxAmount     Decimal  @db.Decimal(12, 2)
  totalAmount   Decimal  @db.Decimal(12, 2)
  notes         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  supplier      Supplier @relation(fields: [supplierId], references: [id], onDelete: Cascade)
  location      Location @relation(fields: [locationId], references: [id], onDelete: Cascade)
  items         PurchaseOrderItem[]

  @@index([poNumber])
  @@index([supplierId])
  @@index([status])
}

model PurchaseOrderItem {
  id            String         @id @default(uuid())
  purchaseOrderId String
  productId     String
  quantity      Int
  receivedQty   Int            @default(0)
  unitCost      Decimal        @db.Decimal(12, 2)
  taxRate       Decimal        @default(0) @db.Decimal(5, 2)
  totalAmount   Decimal        @db.Decimal(12, 2)
  purchaseOrder PurchaseOrder  @relation(fields: [purchaseOrderId], references: [id], onDelete: Cascade)
  product       Product        @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([purchaseOrderId])
  @@index([productId])
}

// ============================================
// CUSTOMERS & CRM
// ============================================

model Customer {
  id            String       @id @default(uuid())
  firstName     String
  lastName      String
  email         String?
  phone         String?
  address       String?
  city          String?
  country       String?
  postalCode    String?
  loyaltyPoints Int          @default(0)
  loyaltyTier   customer_tier @default(bronze)
  totalPurchases Decimal     @default(0) @db.Decimal(14, 2)
  lastPurchaseAt DateTime?
  notes         String?
  isActive      Boolean      @default(true)
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt
  sales         Sale[]
  quotes        Quote[]
  serviceRequests ServiceRequest[]
  serialNumbers SerialNumber[]

  @@index([email])
  @@index([phone])
}

model Quote {
  id          String   @id @default(uuid())
  quoteNumber String   @unique
  customerId  String
  status      String   @default("draft") // draft, sent, accepted, rejected, expired
  validUntil  DateTime
  subtotal    Decimal  @db.Decimal(12, 2)
  discountAmount Decimal @db.Decimal(12, 2)
  taxAmount   Decimal  @db.Decimal(12, 2)
  totalAmount Decimal  @db.Decimal(12, 2)
  notes       String?
  createdAt   DateTime @default(now())
  customer    Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  items       QuoteItem[]

  @@index([quoteNumber])
  @@index([customerId])
  @@index([status])
}

model QuoteItem {
  id        String  @id @default(uuid())
  quoteId   String
  productId String
  quantity  Int
  unitPrice Decimal @db.Decimal(12, 2)
  discount  Decimal @default(0) @db.Decimal(12, 2)
  total     Decimal @db.Decimal(12, 2)
  quote     Quote   @relation(fields: [quoteId], references: [id], onDelete: Cascade)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([quoteId])
}

model ServiceRequest {
  id            String   @id @default(uuid())
  requestNumber String   @unique
  customerId    String
  productId     String?
  serialNumberId String?
  issue         String
  status        String   @default("open") // open, in_progress, waiting_parts, completed, closed
  priority      String   @default("medium")
  assignedTo    String?
  estimatedCost Decimal? @db.Decimal(12, 2)
  actualCost    Decimal? @db.Decimal(12, 2)
  notes         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  customer      Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  serviceRecords ServiceRecord[]

  @@index([requestNumber])
  @@index([customerId])
  @@index([status])
}

model ServiceRecord {
  id             String   @id @default(uuid())
  serviceRequestId String
  serialNumberId String?
  technicianId   String?
  action         String
  description    String?
  partsUsed      String?
  timeSpent      Int?     // in minutes
  createdAt      DateTime @default(now())
  serviceRequest ServiceRequest @relation(fields: [serviceRequestId], references: [id], onDelete: Cascade)
  serialNumber   SerialNumber? @relation(fields: [serialNumberId], references: [id])

  @@index([serviceRequestId])
  @@index([serialNumberId])
}

// ============================================
// SALES & POS
// ============================================

model Sale {
  id            String        @id @default(uuid())
  invoiceNumber String        @unique
  locationId    String
  customerId    String?
  employeeId    String
  subtotal      Decimal       @db.Decimal(12, 2)
  discountAmount Decimal      @default(0) @db.Decimal(12, 2)
  taxAmount     Decimal       @default(0) @db.Decimal(12, 2)
  totalAmount   Decimal       @db.Decimal(12, 2)
  paidAmount    Decimal       @db.Decimal(12, 2)
  changeAmount  Decimal       @default(0) @db.Decimal(12, 2)
  status        sale_status   @default(completed)
  paymentStatus payment_status @default(paid)
  paymentMethod payment_method @default(cash)
  notes         String?
  createdAt     DateTime      @default(now())
  location      Location      @relation(fields: [locationId], references: [id], onDelete: Cascade)
  customer      Customer?     @relation(fields: [customerId], references: [id])
  employee      Employee      @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  items         SaleItem[]
  payments      Payment[]
  returns       SaleReturn[]

  @@index([invoiceNumber])
  @@index([locationId])
  @@index([customerId])
  @@index([employeeId])
  @@index([createdAt])
  @@index([status])
}

model SaleItem {
  id            String   @id @default(uuid())
  saleId        String
  productId     String
  quantity      Int
  unitPrice     Decimal  @db.Decimal(12, 2)
  discountAmount Decimal @default(0) @db.Decimal(12, 2)
  taxAmount     Decimal  @default(0) @db.Decimal(12, 2)
  totalAmount   Decimal  @db.Decimal(12, 2)
  serialNumberIds String[]
  sale          Sale     @relation(fields: [saleId], references: [id], onDelete: Cascade)
  product       Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([saleId])
  @@index([productId])
}

model Payment {
  id            String        @id @default(uuid())
  saleId        String
  amount        Decimal       @db.Decimal(12, 2)
  method        payment_method
  reference     String?       // Transaction ID, check number, etc.
  notes         String?
  createdAt     DateTime      @default(now())
  sale          Sale          @relation(fields: [saleId], references: [id], onDelete: Cascade)

  @@index([saleId])
}

model SaleReturn {
  id            String   @id @default(uuid())
  returnNumber  String   @unique
  saleId        String
  reason        String
  status        String   @default("pending") // pending, approved, completed, rejected
  refundAmount  Decimal  @db.Decimal(12, 2)
  refundMethod  String?  // cash, store_credit, original_payment
  notes         String?
  createdAt     DateTime @default(now())
  sale          Sale     @relation(fields: [saleId], references: [id], onDelete: Cascade)
  items         SaleReturnItem[]

  @@index([returnNumber])
  @@index([saleId])
  @@index([status])
}

model SaleReturnItem {
  id            String       @id @default(uuid())
  returnId      String
  saleItemId    String
  quantity      Int
  condition     String       // good, damaged, opened
  refundAmount  Decimal      @db.Decimal(12, 2)
  notes         String?
  return        SaleReturn   @relation(fields: [returnId], references: [id], onDelete: Cascade)

  @@index([returnId])
}

// ============================================
// DISCOUNTS & PROMOTIONS
// ============================================

model Discount {
  id            String             @id @default(uuid())
  name          String
  code          String?            @unique // For coupon codes
  type          discount_type
  value         Decimal            @db.Decimal(10, 2)
  applicableTo  discount_applicable @default(all)
  categoryId    String?
  productId     String?
  customerId    String?
  minimumPurchase Decimal          @default(0) @db.Decimal(12, 2)
  maximumUses   Int?
  currentUses   Int                @default(0)
  startDate     DateTime
  endDate       DateTime
  isActive      Boolean            @default(true)
  createdAt     DateTime           @default(now())
  category      Category?          @relation(fields: [categoryId], references: [id])
  product       Product?           @relation(fields: [productId], references: [id])
  customer      Customer?          @relation(fields: [customerId], references: [id])
  discountProducts DiscountProduct[]

  @@index([code])
  @@index([isActive])
  @@index([startDate, endDate])
}

model DiscountProduct {
  id         String   @id @default(uuid())
  discountId String
  productId  String
  discount   Discount @relation(fields: [discountId], references: [id], onDelete: Cascade)
  product    Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([discountId, productId])
}

// ============================================
// ACCOUNTING
// ============================================

model Account {
  id          String   @id @default(uuid())
  code        String   @unique
  name        String
  type        String   // asset, liability, equity, revenue, expense
  parentId    String?
  parent      Account? @relation("AccountHierarchy", fields: [parentId], references: [id])
  children    Account[] @relation("AccountHierarchy")
  balance     Decimal  @default(0) @db.Decimal(14, 2)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  journalEntries JournalEntry[]

  @@index([code])
}

model JournalEntry {
  id          String   @id @default(uuid())
  entryNumber String   @unique
  accountId   String
  debit       Decimal  @default(0) @db.Decimal(14, 2)
  credit      Decimal  @default(0) @db.Decimal(14, 2)
  description String?
  referenceType String?
  referenceId String?
  createdAt   DateTime @default(now())
  account     Account  @relation(fields: [accountId], references: [id], onDelete: Cascade)

  @@index([entryNumber])
  @@index([accountId])
  @@index([createdAt])
}

// ============================================
// SETTINGS & CONFIGURATION
// ============================================

model Setting {
  id        String   @id @default(uuid())
  key       String   @unique
  value     String
  type      String   @default("string") // string, number, boolean, json
  category  String?  // general, pos, inventory, accounting, etc.
  updatedAt DateTime @updatedAt

  @@index([category])
}

// ============================================
// AUDIT LOG
// ============================================

model AuditLog {
  id        String   @id @default(uuid())
  userId    String?
  action    String
  entity    String
  entityId  String?
  oldValue  String?  // JSON
  newValue  String?  // JSON
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([action])
  @@index([entity])
  @@index([createdAt])
}
EOF
```

---

### Step 1.4: Create Backend API (NestJS)

```bash
# Navigate to API app
cd /home/thedevil/PC_Shop_Management_System/apps/api

# Initialize package.json
cat > package.json << 'EOF'
{
  "name": "@pcshop/api",
  "version": "1.0.0",
  "description": "PC Shop Management API",
  "main": "dist/main.js",
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "start": "node dist/main",
    "start:prod": "node dist/main",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix"
  },
  "dependencies": {
    "@nestjs/common": "^10.3.3",
    "@nestjs/core": "^10.3.3",
    "@nestjs/platform-express": "^10.3.3",
    "@nestjs/platform-socket.io": "^10.3.3",
    "@nestjs/websockets": "^10.3.3",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.3",
    "@nestjs/config": "^3.2.0",
    "@nestjs/swagger": "^7.3.0",
    "@prisma/client": "^5.10.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "passport-local": "^1.0.0",
    "bcrypt": "^5.1.1",
    "class-validator": "^0.14.1",
    "class-transformer": "^0.5.1",
    "helmet": "^7.1.0",
    "compression": "^1.7.4",
    "socket.io": "^4.7.4",
    "bullmq": "^5.4.0",
    "ioredis": "^5.3.2",
    "meilisearch": "^0.37.0",
    "winston": "^3.11.0",
    "express-rate-limit": "^7.1.5",
    "reflect-metadata": "^0.2.1",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.3.2",
    "@nestjs/schematics": "^10.1.1",
    "@nestjs/testing": "^10.3.3",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.12",
    "@types/node": "^20.11.20",
    "@types/passport-jwt": "^4.0.1",
    "@types/passport-local": "^1.0.38",
    "@types/bcrypt": "^5.0.2",
    "@typescript-eslint/eslint-plugin": "^7.1.0",
    "@typescript-eslint/parser": "^7.1.0",
    "eslint": "^8.57.0",
    "jest": "^29.7.0",
    "supertest": "^6.3.4",
    "ts-jest": "^29.1.2",
    "ts-node": "^10.9.2",
    "typescript": "^5.3.3"
  }
}
EOF

# Create nest-cli.json
cat > nest-cli.json << 'EOF'
{
  "$schema": "https://json.schemastore.org/nest-cli.json",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
EOF

# Create tsconfig.json
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
EOF

# Create main.ts
cat > src/main.ts << 'EOF'
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // Security
  app.use(helmet());
  app.use(compression());

  // CORS
  app.enableCors({
    origin: configService.get('WEB_URL', 'http://localhost:3000'),
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // API Documentation
  const config = new DocumentBuilder()
    .setTitle('PC Shop Management API')
    .setDescription('Complete API for PC & Laptop Shop Management System')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const port = configService.get('API_PORT', 3001);
  await app.listen(port);
  
  console.log(`🚀 API running on: http://localhost:${port}`);
  console.log(`📚 API Docs: http://localhost:${port}/api/docs`);
  console.log(`❤️  Health: http://localhost:${port}/health`);
}

bootstrap();
EOF

# Create app.module.ts
cat > src/app.module.ts << 'EOF'
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { ProductsModule } from './modules/products/products.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { SalesModule } from './modules/sales/sales.module';
import { CustomersModule } from './modules/customers/customers.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { ReportsModule } from './modules/reports/reports.module';
import { WarehouseModule } from './modules/warehouse/warehouse.module';
import { AccountingModule } from './modules/accounting/accounting.module';
import { DiscountsModule } from './modules/discounts/discounts.module';
import { SettingsModule } from './modules/settings/settings.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    AuthModule,
    ProductsModule,
    InventoryModule,
    SalesModule,
    CustomersModule,
    EmployeesModule,
    ReportsModule,
    WarehouseModule,
    AccountingModule,
    DiscountsModule,
    SettingsModule,
  ],
})
export class AppModule {}
EOF

# Create environment config
cat > src/config/database.config.ts << 'EOF'
import { ConfigService } from '@nestjs/config';

export const databaseConfig = (configService: ConfigService) => ({
  url: configService.get('DATABASE_URL'),
});
EOF
```

---

### Step 1.5: Create Web Frontend (React)

```bash
# Navigate to web app
cd /home/thedevil/PC_Shop_Management_System/apps/web

# Initialize package.json
cat > package.json << 'EOF'
{
  "name": "@pcshop/web",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "format": "prettier --write \"src/**/*.{ts,tsx}\""
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.1",
    "@mui/material": "^5.15.11",
    "@mui/icons-material": "^5.15.11",
    "@emotion/react": "^11.11.3",
    "@emotion/styled": "^11.11.0",
    "zustand": "^4.5.1",
    "@tanstack/react-query": "^5.24.1",
    "react-hook-form": "^7.50.1",
    "zod": "^3.22.4",
    "@hookform/resolvers": "^3.3.4",
    "axios": "^1.6.7",
    "recharts": "^2.12.2",
    "@tanstack/react-table": "^8.13.2",
    "dayjs": "^1.11.10",
    "socket.io-client": "^4.7.4"
  },
  "devDependencies": {
    "@types/react": "^18.2.56",
    "@types/react-dom": "^18.2.19",
    "@typescript-eslint/eslint-plugin": "^7.0.2",
    "@typescript-eslint/parser": "^7.0.2",
    "@vitejs/plugin-react": "^4.2.1",
    "eslint": "^8.56.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.5",
    "typescript": "^5.3.3",
    "vite": "^5.1.4"
  }
}
EOF

# Create vite.config.ts
cat > vite.config.ts << 'EOF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
EOF

# Create tsconfig.json
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
EOF

cat > tsconfig.node.json << 'EOF'
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
EOF

# Create index.html
cat > index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PC Shop Manager</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
EOF

# Create main entry point
cat > src/main.tsx << 'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <App />
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
EOF

# Create App.tsx
cat > src/App.tsx << 'EOF'
import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import POS from './pages/POS';
import Products from './pages/Products';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import Customers from './pages/Customers';
import Employees from './pages/Employees';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="pos" element={<POS />} />
        <Route path="products" element={<Products />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="sales" element={<Sales />} />
        <Route path="customers" element={<Customers />} />
        <Route path="employees" element={<Employees />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
EOF
```

---

### Step 1.6: Create Root Configuration Files

```bash
# Navigate back to root
cd /home/thedevil/PC_Shop_Management_System

# Create .prettierrc
cat > .prettierrc << 'EOF'
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
EOF

# Create .eslintrc.json
cat > .eslintrc.json << 'EOF'
{
  "env": {
    "browser": true,
    "es2021": true,
    "node": true
  },
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module"
  },
  "plugins": ["@typescript-eslint"],
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }]
  }
}
EOF

# Create README.md
cat > README.md << 'EOF'
# 🖥️ PC Shop Management System

Complete retail management system for PC and laptop shops.

## Quick Start

```bash
# Install dependencies
npm install

# Start infrastructure
docker-compose up -d

# Run migrations
npm run db:migrate

# Start development
npm run dev
```

## Access Points

- **Web App:** http://localhost:3000
- **API:** http://localhost:3001
- **API Docs:** http://localhost:3001/api/docs
- **Adminer:** http://localhost:8080

## Documentation

See [PLAN.md](./PLAN.md) for complete project documentation.
EOF

# Create initial git commit
git add .
git commit -m "feat: Initialize PC Shop Management System project structure"
```

---

## ✅ PHASE 1 COMPLETION CHECKLIST

```bash
# Verify all components are created
echo "=== Phase 1 Verification ==="

# Check directories
[ -d "apps/api" ] && echo "✅ API directory exists" || echo "❌ API directory missing"
[ -d "apps/web" ] && echo "✅ Web directory exists" || echo "❌ Web directory missing"
[ -d "packages/database" ] && echo "✅ Database package exists" || echo "❌ Database package missing"

# Check Docker
[ -f "docker-compose.yml" ] && echo "✅ Docker Compose exists" || echo "❌ Docker Compose missing"

# Check configuration files
[ -f ".env" ] && echo "✅ Environment file exists" || echo "❌ Environment file missing"
[ -f "package.json" ] && echo "✅ Root package.json exists" || echo "❌ Root package.json missing"

# Start Docker services
docker-compose up -d

# Wait for services to be ready
echo "Waiting for services to start (30 seconds)..."
sleep 30

# Verify services
docker-compose ps
```

---

## 🏗️ PHASE 2-6: CONTINUATION INSTRUCTIONS

**For AI Agents:** Continue implementing each module following the same pattern:

1. **Create module folder** in `apps/api/src/modules/{module-name}`
2. **Create Prisma models** if new entities are needed
3. **Generate Prisma client** after schema changes
4. **Create NestJS module** with controller, service, DTOs
5. **Create React pages** in `apps/web/src/pages/{Module}`
6. **Create React components** in `apps/web/src/components/{Module}`
7. **Add API routes** to frontend services
8. **Write tests** for critical functionality
9. **Update documentation**

### Module Implementation Order

```
Phase 2 (Weeks 5-8): POS & Sales
├── apps/api/src/modules/pos/
├── apps/api/src/modules/sales/
├── apps/pos/ (separate POS terminal app)
└── apps/web/src/pages/POS.tsx

Phase 3 (Weeks 9-12): Inventory & Warehouse
├── apps/api/src/modules/inventory/
├── apps/api/src/modules/warehouse/
└── apps/web/src/pages/Inventory.tsx

Phase 4 (Weeks 13-16): CRM & Employees
├── apps/api/src/modules/customers/
├── apps/api/src/modules/employees/
└── apps/web/src/pages/{Customers,Employees}.tsx

Phase 5 (Weeks 17-20): Accounting & Reports
├── apps/api/src/modules/accounting/
├── apps/api/src/modules/reports/
└── apps/web/src/pages/Reports.tsx

Phase 6 (Weeks 21-24): Remote Access & Polish
├── apps/api/src/gateways/websocket.gateway.ts
├── docker/rustdesk/
└── Mobile app implementation
```

---

## 🧪 TESTING COMMANDS

```bash
# Run all tests
npm test

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Generate coverage report
npm run test:cov

# Test specific module
npm test -- products.service.spec.ts
```

---

## 📦 BUILD & DEPLOY

```bash
# Build all applications
npm run build

# Build specific app
npm run build:api
npm run build:web

# Create production Docker image
docker-compose -f docker-compose.prod.yml build

# Deploy to production
./scripts/deploy.sh

# Backup database
./scripts/backup.sh
```

---

## 🔧 TROUBLESHOOTING

```bash
# If Docker services fail to start
docker-compose down -v
docker-compose up -d

# If database migrations fail
npm run db:reset
npm run db:migrate
npm run db:seed

# If API won't start
cd apps/api
npm install
npm run build

# If web app has issues
cd apps/web
npm install
npm run build

# View logs
docker-compose logs -f postgres
docker-compose logs -f redis
docker-compose logs -f app

# Reset everything
docker-compose down -v
rm -rf node_modules
npm install
npm run db:migrate
```

---

## 📝 CRITICAL REMINDERS FOR AI AGENTS

1. **DO NOT SKIP** database migrations after schema changes
2. **ALWAYS** run `prisma generate` after schema changes
3. **TEST** each module before moving to the next
4. **COMMIT** changes frequently with descriptive messages
5. **DOCUMENT** all API endpoints and components
6. **VALIDATE** all user inputs with class-validator/zod
7. **HANDLE ERRORS** gracefully with proper error messages
8. **LOG** important operations for debugging
9. **SECURE** all endpoints with proper authentication
10. **OPTIMIZE** database queries with proper indexes

---

**END OF MAKE.md**

This file provides complete, step-by-step instructions for AI agents and CLI terminal to create the entire PC Shop Management System accurately without errors or skipped steps.
