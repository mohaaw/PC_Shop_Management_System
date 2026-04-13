# I18N Translation Implementation Checklist

## How to Use This Document

1. Work through pages in priority order (Batch 1 → Batch 4)
2. For each page:
   - [ ] Add all translation keys to `en/[page].json`
   - [ ] Add all Arabic translations to `ar/[page].json`
   - [ ] Update the component to use `useAppTranslation()` hook
   - [ ] Replace all hardcoded strings with `t()` calls
   - [ ] Test in both English and Arabic
   - [ ] Mark page as complete

---

# BATCH 1 (CRITICAL) - Start Here

## 1. Dashboard.tsx ✅ PENDING

**File:** `apps/web/src/pages/Dashboard.tsx`
**Translation Keys:** 87
**Status:** ⬜ Not Started

### Strings to Translate:

```
Page & Welcome:
☐ "Dashboard" → dashboard.title
☐ "Welcome back! Here's what's happening today." → dashboard.welcome

Stats Grid:
☐ "Today's Sales" → dashboard.stats.todaySales
☐ "Orders" → dashboard.stats.orders
☐ "Customers" → dashboard.stats.customers
☐ "Inventory Alerts" → dashboard.stats.inventoryAlerts
☐ "Yesterday:" → dashboard.stats.yesterday
☐ "active" → dashboard.stats.active
☐ "out of stock" → dashboard.stats.outOfStock

Header Controls:
☐ "Live" → common.status.live
☐ "Refreshing..." → common.actions.refreshing
☐ "Refresh" → common.actions.refresh

Product Insights Section:
☐ "Product Insights" → dashboard.sections.productInsights
☐ "Upgrade Opportunities" → dashboard.sections.upgradeOpportunities
☐ "Products with empty RAM/storage slots" → dashboard.sections.upgradeSubtitle
☐ "Products with Upgrade Potential" → dashboard.upgrade.title
☐ "12 Products" → dashboard.upgrade.count (use interpolation)
☐ "RAM Upgrade Potential" → dashboard.upgrade.ram
☐ "8 Products" → dashboard.upgrade.ramCount
☐ "with empty RAM slots" → dashboard.upgrade.ramSubtitle
☐ "Storage Upgrade Potential" → dashboard.upgrade.storage
☐ "10 Products" → dashboard.upgrade.storageCount
☐ "with empty storage slots" → dashboard.upgrade.storageSubtitle
☐ "65% of products have upgrade potential" → dashboard.upgrade.percentage
☐ "View All Products" → dashboard.upgrade.viewAll

Inventory Health Section:
☐ "Inventory Health" → dashboard.sections.inventoryHealth
☐ "Stock level monitoring" → dashboard.inventory.subtitle
☐ "Healthy Stock" → dashboard.inventory.healthy
☐ "Low Stock" → dashboard.inventory.lowStock
☐ "Out of Stock" → dashboard.inventory.outOfStock
☐ "Total Products" → dashboard.inventory.total

Quick Actions:
☐ "Quick Actions" → common.quickActions.title
☐ "New Sale" → dashboard.quickActions.newSale
☐ "Add Product" → dashboard.quickActions.addProduct
☐ "Add Customer" → dashboard.quickActions.addCustomer
☐ "View Reports" → dashboard.quickActions.viewReports
```

### Translation Keys to Add (en/dashboard.json):

```json
{
  "welcome": "Welcome back! Here's what's happening today.",
  "stats": {
    "todaySales": "Today's Sales",
    "orders": "Orders",
    "customers": "Customers",
    "inventoryAlerts": "Inventory Alerts",
    "yesterday": "Yesterday:",
    "active": "active",
    "outOfStock": "out of stock"
  },
  "sections": {
    "productInsights": "Product Insights",
    "upgradeOpportunities": "Upgrade Opportunities",
    "upgradeSubtitle": "Products with empty RAM/storage slots",
    "inventoryHealth": "Inventory Health"
  },
  "upgrade": {
    "title": "Products with Upgrade Potential",
    "count": "{{count}} Products",
    "ram": "RAM Upgrade Potential",
    "ramCount": "{{count}} Products",
    "ramSubtitle": "with empty RAM slots",
    "storage": "Storage Upgrade Potential",
    "storageCount": "{{count}} Products",
    "storageSubtitle": "with empty storage slots",
    "percentage": "{{percent}}% of products have upgrade potential",
    "viewAll": "View All Products"
  },
  "inventory": {
    "subtitle": "Stock level monitoring",
    "healthy": "Healthy Stock",
    "lowStock": "Low Stock",
    "outOfStock": "Out of Stock",
    "total": "Total Products"
  },
  "quickActions": {
    "newSale": "New Sale",
    "addProduct": "Add Product",
    "addCustomer": "Add Customer",
    "viewReports": "View Reports"
  }
}
```

### Implementation Code Changes:

```typescript
// Add at top of file
import { useAppTranslation } from '../contexts/LocaleContext';

// Add in component
const { t } = useAppTranslation();

// Replace strings (examples)
<Typography variant="h4" fontWeight="bold">
  {t('dashboard.title')}
</Typography>
<Typography variant="body2" color="text.secondary">
  {t('dashboard.welcome')}
</Typography>
```

---

## 2. Login.tsx ✅ PENDING

**File:** `apps/web/src/pages/Login.tsx`
**Translation Keys:** 24
**Status:** ⬜ Not Started

### Strings to Translate:

```
Page Header:
☐ "PC Shop Manager" → login.app.title
☐ "Sign in to your account" → login.subtitle

Form Fields:
☐ "Email Address" → login.fields.email
☐ "Password" → login.fields.password
☐ "Remember me" → login.fields.rememberMe
☐ "Forgot password?" → login.links.forgotPassword

Button:
☐ "Sign In" → login.actions.signIn

Validation Messages:
☐ "Email is required" → login.validation.emailRequired
☐ "Please enter a valid email address" → login.validation.emailInvalid
☐ "Password is required" → login.validation.passwordRequired
☐ "Password must be at least 6 characters" → login.validation.passwordMinLength

Error Messages:
☐ "Login failed. Please check your credentials." → login.errors.loginFailed

ARIA:
☐ "toggle password visibility" → login.aria.togglePassword
```

### Translation Keys to Add (en/login.json):

```json
{
  "app": {
    "title": "PC Shop Manager"
  },
  "subtitle": "Sign in to your account",
  "fields": {
    "email": "Email Address",
    "password": "Password",
    "rememberMe": "Remember me"
  },
  "links": {
    "forgotPassword": "Forgot password?"
  },
  "actions": {
    "signIn": "Sign In"
  },
  "validation": {
    "emailRequired": "Email is required",
    "emailInvalid": "Please enter a valid email address",
    "passwordRequired": "Password is required",
    "passwordMinLength": "Password must be at least 6 characters"
  },
  "errors": {
    "loginFailed": "Login failed. Please check your credentials."
  },
  "aria": {
    "togglePassword": "toggle password visibility"
  }
}
```

---

## 3. POS.tsx ✅ PENDING

**File:** `apps/web/src/pages/POS.tsx`
**Translation Keys:** 156
**Status:** ⬜ Not Started

### Strings to Translate (Partial - Full list in master plan):

```
Page Header:
☐ "Point of Sale" → pos.title
☐ "Held Carts" → pos.actions.heldCarts
☐ "Hold" → pos.actions.hold
☐ "Refresh" → common.actions.refresh

Search & Filter:
☐ "Search products..." → pos.products.searchPlaceholder
☐ "Scan barcode..." → pos.products.barcodePlaceholder
☐ "All Products" → pos.tabs.allProducts
☐ "Electronics" → pos.tabs.electronics
☐ "Accessories" → pos.tabs.accessories
☐ "Components" → pos.tabs.components

Empty States:
☐ "No products found. Try a different search term." → pos.products.noResults
☐ "Start typing to search products, or scan a barcode" → pos.products.searchHint

Cart:
☐ "Current Sale" → pos.cart.title
☐ "Item" → pos.cart.item
☐ "Qty" → pos.cart.qty
☐ "Total" → common.fields.total
☐ "Cart is empty. Add products to start a sale." → pos.cart.empty
☐ "each" → pos.cart.each
☐ "Subtotal:" → common.fields.subtotal
☐ "Tax:" → common.fields.tax
☐ "Checkout" → pos.cart.checkout
☐ "Hold Cart" → pos.cart.holdCart
```

---

## 4. Products.tsx ✅ PENDING

**File:** `apps/web/src/pages/Products.tsx`
**Translation Keys:** 198
**Status:** ⬜ Not Started

**Note:** Products.tsx already has partial translation support. Need to complete remaining strings.

---

## 5. Settings.tsx ✅ PENDING

**File:** `apps/web/src/pages/Settings.tsx`
**Translation Keys:** 312
**Status:** ⬜ Not Started

**Note:** Settings.tsx already uses useAppTranslation() but has ~200 hardcoded strings remaining.

---

# BATCH 2 (IMPORTANT)

## 6. Inventory.tsx ✅ PENDING

**File:** `apps/web/src/pages/Inventory.tsx`
**Translation Keys:** 142
**Status:** ⬜ Not Started

---

## 7. Sales.tsx ✅ PENDING

**File:** `apps/web/src/pages/Sales.tsx`
**Translation Keys:** 167
**Status:** ⬜ Not Started

---

## 8. Customers.tsx ✅ PENDING

**File:** `apps/web/src/pages/Customers.tsx`
**Translation Keys:** 134
**Status:** ⬜ Not Started

---

## 9. Employees.tsx ✅ PENDING

**File:** `apps/web/src/pages/Employees.tsx`
**Translation Keys:** 178
**Status:** ⬜ Not Started

---

## 10. Reports.tsx ✅ PENDING

**File:** `apps/web/src/pages/Reports.tsx`
**Translation Keys:** 189
**Status:** ⬜ Not Started

---

# BATCH 3 (SECONDARY)

## 11. Accounting.tsx ✅ PENDING

**File:** `apps/web/src/pages/Accounting.tsx`
**Translation Keys:** 156
**Status:** ⬜ Not Started

---

## 12. CustomerQuotes.tsx ✅ PENDING

**File:** `apps/web/src/pages/CustomerQuotes.tsx`
**Translation Keys:** 67
**Status:** ⬜ Not Started

---

## 13. PurchaseOrders.tsx ✅ PENDING

**File:** `apps/web/src/pages/PurchaseOrders.tsx`
**Translation Keys:** 78
**Status:** ⬜ Not Started

---

## 14. Suppliers.tsx ✅ PENDING

**File:** `apps/web/src/pages/Suppliers.tsx`
**Translation Keys:** 52
**Status:** ⬜ Not Started

---

## 15. Expenses.tsx ✅ PENDING

**File:** `apps/web/src/pages/Expenses.tsx`
**Translation Keys:** 71
**Status:** ⬜ Not Started

---

# BATCH 4 (REMAINING)

## 16-28. Remaining Pages

| # | Page | Strings | Status |
|---|------|---------|--------|
| 16 | ServiceRepairs.tsx | 145 | ⬜ |
| 17 | SupportTickets.tsx | 89 | ⬜ |
| 18 | WarrantyClaims.tsx | 167 | ⬜ |
| 19 | TradeIns.tsx | 78 | ⬜ |
| 20 | LayawayPlans.tsx | 67 | ⬜ |
| 21 | EmailTemplates.tsx | 56 | ⬜ |
| 22 | BarcodeGenerator.tsx | 45 | ⬜ |
| 23 | DataBackup.tsx | 67 | ⬜ |
| 24 | AuditLogs.tsx | 54 | ⬜ |
| 25 | UserPermissions.tsx | 98 | ⬜ |
| 26 | Commissions.tsx | 67 | ⬜ |
| 27 | FinancialStatements.tsx | 89 | ⬜ |
| 28 | TaxReports.tsx | 78 | ⬜ |

---

# Translation Progress Tracker

## Overall Progress

```
Batch 1 (Critical):    0/5 pages   [          ] 0%
Batch 2 (Important):   0/5 pages   [          ] 0%
Batch 3 (Secondary):   0/5 pages   [          ] 0%
Batch 4 (Remaining):   0/13 pages  [          ] 0%
───────────────────────────────────────────────
TOTAL:                 0/28 pages  [          ] 0%
```

## Per-Page Progress

| Batch | Page | Strings | Keys Added | Component Updated | Tested EN | Tested AR | Complete |
|-------|------|---------|------------|-------------------|-----------|-----------|----------|
| 1 | Dashboard | 87 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 1 | Login | 24 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 1 | POS | 156 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 1 | Products | 198 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 1 | Settings | 312 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | Inventory | 142 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | Sales | 167 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | Customers | 134 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | Employees | 178 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | Reports | 189 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | Accounting | 156 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | CustomerQuotes | 67 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | PurchaseOrders | 78 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | Suppliers | 52 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | Expenses | 71 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | ServiceRepairs | 145 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | SupportTickets | 89 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | WarrantyClaims | 167 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | TradeIns | 78 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | LayawayPlans | 67 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | EmailTemplates | 56 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | BarcodeGenerator | 45 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | DataBackup | 67 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | AuditLogs | 54 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | UserPermissions | 98 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | Commissions | 67 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | FinancialStatements | 89 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 | TaxReports | 78 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

---

# Testing Checklist (Per Page)

After translating each page, verify:

- [ ] **English Display:** All text displays correctly in English
- [ ] **Arabic Display:** All text displays correctly in Arabic
- [ ] **RTL Layout:** Layout is correct in RTL mode
- [ ] **No English Remaining:** No hardcoded English strings visible
- [ ] **Buttons Work:** All buttons function correctly
- [ ] **Forms Work:** All form inputs and validations work
- [ ] **Error Messages:** Error messages are translated
- [ ] **Success Messages:** Success messages are translated
- [ ] **Empty States:** Empty state messages are translated
- [ ] **Dialogs:** All dialog text is translated
- [ ] **Tooltips:** All tooltips are translated
- [ ] **Table Headers:** All table headers are translated
- [ ] **Filters:** All filter labels and options are translated
- [ ] **Dynamic Content:** Counts, dates, and interpolated values work
- [ ] **Navigation:** Page navigation works in both languages

---

# Quick Reference: Translation Patterns

## Basic Usage

```typescript
// Import
import { useAppTranslation } from '../contexts/LocaleContext';

// In component
const { t, locale, direction } = useAppTranslation();

// Simple string
<h1>{t('page.title')}</h1>

// With interpolation
<p>{t('page.welcome', { name: userName })}</p>

// With count/pluralization
<span>{t('page.items', { count: itemCount })}</span>

// From common namespace
<button>{t('common:actions.save')}</button>
```

## Translation File Structure

```json
{
  "title": "Page Title",
  "subtitle": "Page subtitle",
  "actions": {
    "save": "Save",
    "cancel": "Cancel"
  },
  "fields": {
    "name": "Name",
    "email": "Email"
  },
  "messages": {
    "success": "Operation successful",
    "error": "Operation failed"
  }
}
```

---

**Last Updated:** March 12, 2026
**Total Strings:** ~3,012
**Completion:** 0%
