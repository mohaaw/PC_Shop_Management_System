# PC Shop Management API Documentation

## Overview

The PC Shop Management API is a RESTful API built with NestJS that provides complete backend functionality for the PC & Laptop Shop Management System.

**Base URL:** `http://localhost:3001/api`

**API Documentation (Swagger):** `http://localhost:3001/api/docs`

**WebSocket:** `ws://localhost:3001/ws`

---

## Authentication

All API endpoints (except login and health check) require JWT authentication.

### Obtaining a Token

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "cashier"
  }
}
```

### Using the Token

Include the token in the Authorization header:

```bash
Authorization: Bearer <access_token>
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login with email and password |
| POST | `/auth/register` | Register new user |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout and invalidate token |
| GET | `/auth/profile` | Get current user profile |
| PUT | `/auth/profile` | Update user profile |
| PUT | `/auth/password` | Change password |

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List all products (paginated) |
| GET | `/products/:id` | Get product by ID |
| POST | `/products` | Create new product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |
| GET | `/products/search` | Search products |
| GET | `/products/:id/specifications` | Get product specifications |
| PUT | `/products/:id/specifications` | Update specifications |
| GET | `/products/:id/images` | Get product images |
| POST | `/products/:id/images` | Add product image |
| DELETE | `/products/:id/images/:imageId` | Remove image |

### Inventory

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/inventory` | List inventory items |
| GET | `/inventory/:id` | Get inventory by ID |
| POST | `/inventory` | Create inventory record |
| PUT | `/inventory/:id` | Update inventory |
| POST | `/inventory/:id/adjust` | Adjust stock level |
| GET | `/inventory/low-stock` | Get low stock items |
| GET | `/inventory/summary` | Get inventory summary |
| GET | `/inventory/movements` | Get stock movements |
| GET | `/inventory/:productId/:locationId` | Get by product & location |

**Query Parameters for GET /inventory:**
- `locationId` - Filter by location
- `productId` - Filter by product
- `search` - Search by product name/SKU
- `status` - Filter by stock status (in_stock, low_stock, out_of_stock)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

### Sales

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/sales` | List all sales |
| GET | `/sales/:id` | Get sale by ID |
| GET | `/sales/invoice/:invoiceNumber` | Get by invoice number |
| POST | `/sales` | Create new sale |
| PUT | `/sales/:id` | Update sale |
| POST | `/sales/:id/cancel` | Cancel sale |
| POST | `/sales/:id/payment` | Add payment |
| GET | `/sales/today` | Get today's sales |
| GET | `/sales/statistics` | Get sales statistics |
| GET | `/sales/recent` | Get recent sales |
| GET | `/sales/:id/returns` | Get sale returns |
| GET | `/sales/:id/invoice` | Generate invoice data |

**Query Parameters for GET /sales:**
- `status` - Filter by status (pending, completed, cancelled, refunded)
- `paymentStatus` - Filter by payment status
- `locationId` - Filter by location
- `customerId` - Filter by customer
- `employeeId` - Filter by employee
- `startDate` - Filter from date
- `endDate` - Filter to date
- `search` - Search by invoice/customer name

### POS (Point of Sale)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/pos/products` | Get products for POS |
| GET | `/pos/products/search` | Search products for POS |
| GET | `/pos/customers` | Get customers for POS |
| POST | `/pos/checkout` | Complete POS checkout |
| GET | `/pos/receipt/:saleId` | Get receipt data |
| GET | `/pos/today-sales` | Get today's POS sales |
| POST | `/pos/returns` | Process return |
| GET | `/pos/returns/:id` | Get return details |

### Customers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers` | List customers |
| GET | `/customers/:id` | Get customer by ID |
| POST | `/customers` | Create customer |
| PUT | `/customers/:id` | Update customer |
| DELETE | `/customers/:id` | Delete customer |
| GET | `/customers/search` | Search customers |
| GET | `/customers/:id/sales` | Get customer sales history |
| PUT | `/customers/:id/loyalty` | Update loyalty points |

### Employees

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/employees` | List employees |
| GET | `/employees/:id` | Get employee by ID |
| POST | `/employees` | Create employee |
| PUT | `/employees/:id` | Update employee |
| DELETE | `/employees/:id` | Delete employee |
| GET | `/employees/:id/sales` | Get employee sales |
| GET | `/employees/:id/commissions` | Get commissions |
| GET | `/employees/:id/attendance` | Get attendance records |
| POST | `/employees/:id/attendance` | Record attendance |

### Warehouse

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/warehouse` | List warehouses |
| GET | `/warehouse/:id` | Get warehouse by ID |
| POST | `/warehouse` | Create warehouse |
| PUT | `/warehouse/:id` | Update warehouse |
| GET | `/warehouse/:id/zones` | Get warehouse zones |
| POST | `/warehouse/:id/zones` | Create zone |
| GET | `/warehouse/transfers` | List stock transfers |
| POST | `/warehouse/transfers` | Create transfer |
| PUT | `/warehouse/transfers/:id` | Update transfer |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reports/sales` | Sales report |
| GET | `/reports/inventory` | Inventory report |
| GET | `/reports/profit` | Profit report |
| GET | `/reports/employees` | Employee performance |
| GET | `/reports/customers` | Customer analytics |
| GET | `/reports/daily` | Daily summary |
| GET | `/reports/monthly` | Monthly summary |
| GET | `/reports/custom` | Custom date range report |

### Settings

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/settings` | Get all settings |
| GET | `/settings/:key` | Get setting by key |
| PUT | `/settings/:key` | Update setting |
| GET | `/settings/category/:category` | Get settings by category |

### Accounting

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/accounting/accounts` | List accounts |
| GET | `/accounting/accounts/:id` | Get account by ID |
| POST | `/accounting/accounts` | Create account |
| PUT | `/accounting/accounts/:id` | Update account |
| GET | `/accounting/entries` | List journal entries |
| POST | `/accounting/entries` | Create journal entry |
| GET | `/accounting/balance-sheet` | Generate balance sheet |
| GET | `/accounting/income-statement` | Generate income statement |

### Discounts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/discounts` | List discounts |
| GET | `/discounts/:id` | Get discount by ID |
| POST | `/discounts` | Create discount |
| PUT | `/discounts/:id` | Update discount |
| DELETE | `/discounts/:id` | Delete discount |
| GET | `/discounts/validate/:code` | Validate discount code |
| POST | `/discounts/:id/apply` | Apply discount to cart |

---

## WebSocket Events

### Connection

Connect to: `ws://localhost:3001/ws`

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `authenticate` | `{ token: string }` | Authenticate connection |
| `subscribe` | `{ channels: string[] }` | Subscribe to channels |
| `unsubscribe` | `{ channels: string[] }` | Unsubscribe from channels |
| `ping` | `{}` | Keep-alive ping |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `connection-success` | `{ userId, role, message }` | Connection authenticated |
| `connection-error` | `{ message, error }` | Connection error |
| `inventory-updated` | `InventoryUpdatedEvent` | Inventory changed |
| `sale-completed` | `SaleCompletedEvent` | Sale completed |
| `low-stock-alert` | `LowStockAlertEvent` | Low stock warning |
| `user-notification` | `UserNotificationEvent` | User notification |
| `broadcast` | `BroadcastEvent` | System broadcast |
| `subscribed` | `{ channels: string[] }` | Subscription confirmed |
| `pong` | `{ timestamp }` | Ping response |

### Available Channels

- `inventory` - Inventory updates
- `sales` - Sales notifications
- `products` - Product updates
- `role:cashier` - Cashier-specific notifications
- `role:manager` - Manager notifications
- `role:warehouse` - Warehouse notifications
- `role:accountant` - Accountant notifications
- `location:{id}` - Location-specific updates
- `user:{id}` - User-specific notifications

---

## Error Responses

### Standard Error Format

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Common Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 500 | Internal Server Error |

---

## Rate Limiting

- **General API:** 100 requests per minute
- **Auth endpoints:** 5 requests per minute
- **WebSocket:** Connection-based, no message limit

Rate limit headers:
- `X-RateLimit-Limit` - Maximum requests
- `X-RateLimit-Remaining` - Remaining requests
- `X-RateLimit-Reset` - Reset timestamp

---

## Pagination

All list endpoints support pagination:

```json
{
  "data": [...],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

---

## Filtering & Sorting

Most list endpoints support filtering:

```bash
GET /api/products?category=electronics&brand=dell&minPrice=100&maxPrice=1000&sort=name&order=asc
```

Common filter parameters:
- `search` - Full-text search
- `status` - Filter by status
- `minPrice`, `maxPrice` - Price range
- `startDate`, `endDate` - Date range
- `sort` - Sort field
- `order` - Sort order (asc/desc)

---

## Health Check

```bash
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Versioning

Current API version: **1.0.0**

API version is included in responses:
```json
{
  "data": {...},
  "meta": {
    "apiVersion": "1.0.0"
  }
}
```
