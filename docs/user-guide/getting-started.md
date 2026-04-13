# Getting Started Guide

## Welcome to PC Shop Management System

This guide will help you get up and running with the PC Shop Management System quickly.

---

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Quick Start](#quick-start)
3. [First Login](#first-login)
4. [Dashboard Overview](#dashboard-overview)
5. [Core Features](#core-features)
6. [User Roles](#user-roles)
7. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Requirements

| Component | Requirement |
|-----------|-------------|
| CPU | 2 cores |
| RAM | 4 GB |
| Storage | 10 GB |
| Network | Broadband connection |

### Recommended Requirements

| Component | Requirement |
|-----------|-------------|
| CPU | 4+ cores |
| RAM | 8+ GB |
| Storage | 50+ GB SSD |
| Network | High-speed connection |

### Browser Support

- Chrome 100+
- Firefox 90+
- Safari 15+
- Edge 100+

---

## Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd PC_Shop_Management_System

# Start all services
docker-compose up -d

# Wait for services to be ready (about 30 seconds)
docker-compose ps

# Run database migrations
npm run db:migrate

# Seed initial data
npm run db:seed

# Start the application
npm run dev
```

### Option 2: Local Development

```bash
# Install Node.js 20+ and npm 9+

# Install dependencies
npm install

# Start infrastructure (PostgreSQL, Redis, etc.)
docker-compose up -d postgres redis

# Run migrations
npm run db:migrate

# Seed initial data
npm run db:seed

# Start development servers
npm run dev
```

### Access Points

| Service | URL | Credentials |
|---------|-----|-------------|
| Web App | http://localhost:3000 | admin@pcshop.com / admin123 |
| API | http://localhost:3001 | - |
| API Docs | http://localhost:3001/api/docs | - |
| Adminer (DB) | http://localhost:8080 | pcshop / pcshop_password |

---

## First Login

### Default Admin Account

After initial setup, log in with:

- **Email:** `admin@pcshop.com`
- **Password:** `admin123`

### Change Default Password

**Important:** Change the default password immediately after first login!

1. Click on your profile icon (top right)
2. Select "Settings"
3. Go to "Security" tab
4. Enter current and new password
5. Click "Update Password"

---

## Dashboard Overview

### Main Dashboard

The dashboard provides an at-a-glance view of your business:

```
┌─────────────────────────────────────────────────────────────┐
│  PC Shop Management System                    [Profile] [⚙] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📊 Today's Summary                                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │  Sales   │ │ Revenue  │ │  Orders  │ │ Customers│      │
│  │    45    │ │  $12,450 │ │    38    │ │    12    │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                             │
│  📈 Sales Chart                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │              [Weekly Sales Graph]                   │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ⚠ Low Stock Alerts          🕐 Recent Sales              │
│  ┌────────────────────┐      ┌────────────────────┐       │
│  │ • Wireless Mouse   │      │ • INV-001 - $350   │       │
│  │ • USB-C Cable      │      │ • INV-002 - $125   │       │
│  │ • RAM 16GB         │      │ • INV-003 - $890   │       │
│  └────────────────────┘      └────────────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Navigation Menu

| Icon | Section | Description |
|------|---------|-------------|
| 📊 | Dashboard | Overview and analytics |
| 🛒 | POS | Point of Sale terminal |
| 📦 | Products | Product catalog management |
| 📋 | Inventory | Stock levels and movements |
| 💰 | Sales | Sales history and invoices |
| 👥 | Customers | Customer management |
| 👨‍💼 | Employees | Staff management |
| 📈 | Reports | Business reports |
| ⚙️ | Settings | System configuration |

---

## Core Features

### 1. Point of Sale (POS)

Process sales quickly and efficiently:

1. Click "POS" in the navigation
2. Search or browse products
3. Add items to cart
4. Select customer (optional)
5. Choose payment method
6. Complete sale and print receipt

**Keyboard Shortcuts:**
- `F2` - Search products
- `F4` - Complete sale
- `F5` - Hold cart
- `Esc` - Clear cart

### 2. Product Management

Add and manage products:

1. Go to "Products"
2. Click "Add Product"
3. Fill in product details:
   - Name, SKU, Barcode
   - Category, Brand
   - Cost price, Selling price
   - Tax rate
   - Stock thresholds
4. Add specifications
5. Upload images
6. Save

### 3. Inventory Management

Track and adjust stock levels:

1. Go to "Inventory"
2. View stock levels by location
3. Adjust stock:
   - Click on item
   - Select "Adjust Stock"
   - Enter quantity change
   - Select movement type
   - Add notes
4. View stock movement history

### 4. Sales Management

View and manage sales:

1. Go to "Sales"
2. Filter by date, status, customer
3. Click on sale to view details
4. Actions available:
   - View/Print invoice
   - Process return
   - Add payment
   - Cancel sale (if pending)

### 5. Customer Management

Build customer relationships:

1. Go to "Customers"
2. Add new customer:
   - Name, contact info
   - Address
   - Notes
3. View purchase history
4. Manage loyalty points
5. Send promotions

### 6. Employee Management

Manage your team:

1. Go to "Employees"
2. Add employee:
   - Personal details
   - Position, department
   - Commission rate
3. Track attendance
4. View sales performance
5. Calculate commissions

### 7. Reports

Analyze business performance:

1. Go to "Reports"
2. Select report type:
   - Sales Report
   - Inventory Report
   - Profit Report
   - Employee Performance
   - Customer Analytics
3. Set date range
4. Generate and export

---

## User Roles

### Owner

Full system access:
- All features unlocked
- System configuration
- User management
- Financial reports
- Audit logs

### Manager

Operational management:
- All features except system config
- Employee management
- Reports and analytics
- Inventory management
- Sales oversight

### Cashier

POS operations:
- Process sales
- Handle returns
- View product catalog
- Customer lookup
- Daily sales summary

### Warehouse Staff

Inventory focus:
- Stock management
- Receive purchases
- Process transfers
- Low stock alerts
- Bin management

### Accountant

Financial management:
- Sales reports
- Accounting entries
- Financial statements
- Tax reports
- Payment tracking

### Technician

Service management:
- Product service records
- Warranty tracking
- Repair status
- Parts inventory

---

## Common Tasks

### Processing a Sale

```
1. Open POS terminal
2. Search product (type name or scan barcode)
3. Adjust quantity if needed
4. Add more items
5. Select customer (optional)
6. Apply discount if authorized
7. Choose payment method:
   - Cash: Enter amount received
   - Card: Process payment
   - Split: Combine methods
8. Complete sale
9. Print/email receipt
```

### Receiving Stock

```
1. Go to Inventory
2. Click "Receive Stock"
3. Select Purchase Order or create new
4. Scan or select products
5. Enter quantities received
6. Verify against order
7. Confirm receipt
8. Stock levels updated automatically
```

### Creating a Report

```
1. Go to Reports
2. Select report type
3. Choose date range
4. Add filters (location, category, etc.)
5. Click "Generate"
6. View on screen or export:
   - PDF
   - Excel
   - CSV
```

---

## Troubleshooting

### Cannot Login

**Problem:** Login fails with "Invalid credentials"

**Solutions:**
1. Verify email and password
2. Check Caps Lock
3. Clear browser cache
4. Try incognito mode
5. Reset password if needed

### POS Not Loading Products

**Problem:** POS screen shows no products

**Solutions:**
1. Check internet connection
2. Refresh page (F5)
3. Verify products exist in catalog
4. Check inventory levels
5. Clear browser cache

### Sale Not Completing

**Problem:** Checkout fails

**Solutions:**
1. Verify all items have stock
2. Check payment amount covers total
3. Ensure customer data is valid
4. Try different payment method
5. Check API connection status

### Low Stock Alerts Not Showing

**Problem:** Not receiving low stock notifications

**Solutions:**
1. Check notification settings
2. Verify stock thresholds are set
3. Ensure WebSocket connection is active
4. Check browser notifications permission
5. Review alert configuration

### Reports Not Generating

**Problem:** Report generation fails or shows no data

**Solutions:**
1. Verify date range is valid
2. Check if data exists for period
3. Try shorter date range
4. Clear browser cache
5. Check server logs for errors

---

## Getting Help

### Documentation

- [API Documentation](/docs/api/README.md)
- [Architecture Overview](/docs/architecture/overview.md)
- [PLAN.md](/PLAN.md) - Project roadmap

### Support Channels

1. **Help Desk:** support@pcshop.com
2. **Documentation:** https://docs.pcshop.com
3. **Community Forum:** https://community.pcshop.com

### Reporting Issues

When reporting issues, include:
1. Steps to reproduce
2. Expected behavior
3. Actual behavior
4. Screenshots if applicable
5. Browser and version
6. Error messages

---

## Tips & Best Practices

### Daily Operations

1. **Start of Day:**
   - Check low stock alerts
   - Review pending orders
   - Verify cash drawer amount

2. **During Day:**
   - Process sales promptly
   - Update inventory as needed
   - Assist customers with inquiries

3. **End of Day:**
   - Run daily sales report
   - Reconcile cash drawer
   - Review tomorrow's schedule

### Data Entry Tips

1. Use barcode scanners for speed
2. Create product templates for similar items
3. Use categories consistently
4. Add detailed product descriptions
5. Upload clear product images

### Security Best Practices

1. Never share login credentials
2. Log out when leaving terminal
3. Use strong passwords
4. Enable two-factor authentication
5. Regular password changes

### Performance Tips

1. Close unused browser tabs
2. Clear cache weekly
3. Use wired connection for POS
4. Archive old data periodically
5. Keep browser updated

---

## Keyboard Shortcuts Reference

| Shortcut | Action | Location |
|----------|--------|----------|
| `Ctrl + K` | Quick search | Global |
| `F1` | Help | Global |
| `F2` | Search products | POS |
| `F4` | Complete sale | POS |
| `F5` | Refresh/Hold | POS |
| `F10` | Open menu | Global |
| `Esc` | Cancel/Close | Global |
| `Ctrl + S` | Save | Forms |
| `Ctrl + P` | Print | Reports |
| `Ctrl + E` | Export | Reports |

---

## Next Steps

Now that you're familiar with the basics:

1. ✅ Complete your profile setup
2. ✅ Add your product catalog
3. ✅ Configure tax rates
4. ✅ Set up payment methods
5. ✅ Add team members
6. ✅ Configure locations/warehouses
7. ✅ Customize settings
8. ✅ Process your first sale

Welcome to PC Shop Management System! 🎉
