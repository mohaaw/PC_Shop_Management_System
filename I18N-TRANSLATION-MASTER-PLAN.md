# I18N Translation Master Plan - PC Shop Management System

## Executive Summary

This document provides a comprehensive, actionable plan to translate ALL hardcoded English strings in the PC Shop Management System to use the i18n infrastructure. The system has 28 page components with extensive hardcoded English text that needs to be migrated to the existing translation file structure.

**Total Scope:**
- **28 Page Components** to translate
- **~2,500+ Hardcoded Strings** identified
- **29 Translation Namespaces** available (one per page + common)
- **Estimated Effort:** 80-120 hours total

---

## Phase 1: Complete Analysis

### 1.1 Translation Infrastructure Status

**Existing Structure:**
```
apps/web/public/locales/en/  (29 JSON files)
apps/web/public/locales/ar/  (29 JSON files)
```

**Available Namespaces:**
- `common.json` - Shared strings (actions, fields, messages, validation)
- `dashboard.json`, `pos.json`, `products.json`, `inventory.json`, `sales.json`
- `customers.json`, `employees.json`, `reports.json`, `settings.json`, `login.json`
- `quotes.json`, `purchase-orders.json`, `suppliers.json`, `expenses.json`
- `service-repairs.json`, `support-tickets.json`, `warranty-claims.json`, `trade-ins.json`
- `layaway-plans.json`, `email-templates.json`, `barcode-generator.json`
- `data-backup.json`, `audit-logs.json`, `user-permissions.json`, `commissions.json`
- `financial-statements.json`, `tax-reports.json`, `accounting.json`

**Hook Available:** `useAppTranslation()` from `../contexts/LocaleContext`

---

### 1.2 Comprehensive String Inventory by Page

## BATCH 1 (CRITICAL) - Highest Priority Pages

---

### 1. Dashboard.tsx

**File:** `apps/web/src/pages/Dashboard.tsx`
**Total Strings:** 87
**Priority:** HIGH (Most visited page)

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Page Title | "Dashboard" | `title` | dashboard |
| Welcome | "Welcome back! Here's what's happening today." | `welcome` | dashboard |
| Stats | "Today's Sales" | `stats.todaySales` | dashboard |
| Stats | "Yesterday:" | `stats.yesterday` | dashboard |
| Stats | "Orders" | `stats.orders` | dashboard |
| Stats | "Customers" | `stats.customers` | dashboard |
| Stats | "active" | `stats.active` | dashboard |
| Stats | "Inventory Alerts" | `stats.inventoryAlerts` | dashboard |
| Stats | "out of stock" | `stats.outOfStock` | dashboard |
| Buttons | "Live" | `status.live` | common |
| Buttons | "Refreshing..." | `actions.refreshing` | common |
| Buttons | "Refresh" | `actions.refresh` | common |
| Section | "Product Insights" | `sections.productInsights` | dashboard |
| Section | "Upgrade Opportunities" | `sections.upgradeOpportunities` | dashboard |
| Section | "Products with empty RAM/storage slots" | `sections.upgradeSubtitle` | dashboard |
| Stats | "Products with Upgrade Potential" | `upgrade.title` | dashboard |
| Stats | "12 Products" | `upgrade.count` | dashboard |
| Stats | "RAM Upgrade Potential" | `upgrade.ram` | dashboard |
| Stats | "8 Products" | `upgrade.ramCount` | dashboard |
| Stats | "with empty RAM slots" | `upgrade.ramSubtitle` | dashboard |
| Stats | "Storage Upgrade Potential" | `upgrade.storage` | dashboard |
| Stats | "10 Products" | `upgrade.storageCount` | dashboard |
| Stats | "with empty storage slots" | `upgrade.storageSubtitle` | dashboard |
| Stats | "65% of products have upgrade potential" | `upgrade.percentage` | dashboard |
| Button | "View All Products" | `upgrade.viewAll` | dashboard |
| Section | "Inventory Health" | `sections.inventoryHealth` | dashboard |
| Section | "Stock level monitoring" | `inventory.subtitle` | dashboard |
| Stats | "Healthy Stock" | `inventory.healthy` | dashboard |
| Stats | "Low Stock" | `inventory.lowStock` | dashboard |
| Stats | "Out of Stock" | `inventory.outOfStock` | dashboard |
| Stats | "Total Products" | `inventory.total` | dashboard |
| Button | "Manage Inventory" | `inventory.manage` | dashboard |
| Section | "Quick Actions" | `quickActions.title` | common |
| Button | "New Sale" | `quickActions.newSale` | dashboard |
| Button | "Add Product" | `quickActions.addProduct` | dashboard |
| Button | "Add Customer" | `quickActions.addCustomer` | dashboard |
| Button | "View Reports" | `quickActions.viewReports` | dashboard |

**Implementation Steps:**
1. Add `import { useAppTranslation } from '../contexts/LocaleContext';` at top
2. Add `const { t } = useAppTranslation();` in component
3. Replace all strings with `t('dashboard.key')` pattern
4. Add all new keys to `en/dashboard.json` and `ar/dashboard.json`

---

### 2. Login.tsx

**File:** `apps/web/src/pages/Login.tsx`
**Total Strings:** 24
**Priority:** HIGH (Entry point)

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Page Title | "PC Shop Manager" | `app.title` | login |
| Subtitle | "Sign in to your account" | `subtitle` | login |
| Form | "Email Address" | `fields.email` | login |
| Form | "Password" | `fields.password` | login |
| Checkbox | "Remember me" | `fields.rememberMe` | login |
| Link | "Forgot password?" | `links.forgotPassword` | login |
| Button | "Sign In" | `actions.signIn` | login |
| Validation | "Email is required" | `validation.emailRequired` | login |
| Validation | "Please enter a valid email address" | `validation.emailInvalid` | login |
| Validation | "Password is required" | `validation.passwordRequired` | login |
| Validation | "Password must be at least 6 characters" | `validation.passwordMinLength` | login |
| Error | "Login failed. Please check your credentials." | `errors.loginFailed` | login |
| ARIA | "toggle password visibility" | `aria.togglePassword` | login |

**Implementation Steps:**
1. Add translation hook
2. Replace all label, placeholder, error, and button strings
3. Update both EN and AR locale files

---

### 3. POS.tsx

**File:** `apps/web/src/pages/POS.tsx`
**Total Strings:** 156
**Priority:** HIGH (Core business function)

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Page Title | "Point of Sale" | `title` | pos |
| Button | "Held Carts" | `actions.heldCarts` | pos |
| Button | "Hold" | `actions.hold` | pos |
| Button | "Refresh" | `actions.refresh` | pos |
| Search | "Search products..." | `products.searchPlaceholder` | pos |
| Search | "Scan barcode..." | `products.barcodePlaceholder` | pos |
| Tabs | "All Products" | `tabs.allProducts` | pos |
| Tabs | "Electronics" | `tabs.electronics` | pos |
| Tabs | "Accessories" | `tabs.accessories` | pos |
| Tabs | "Components" | `tabs.components` | pos |
| Empty | "No products found. Try a different search term." | `products.noResults` | pos |
| Empty | "Start typing to search products, or scan a barcode" | `products.searchHint` | pos |
| Cart | "Current Sale" | `cart.title` | pos |
| Table | "Item" | `cart.item` | pos |
| Table | "Qty" | `cart.qty` | pos |
| Table | "Total" | `cart.total` | pos |
| Empty | "Cart is empty. Add products to start a sale." | `cart.empty` | pos |
| Price | "each" | `cart.each` | pos |
| Summary | "Subtotal:" | `cart.subtotal` | pos |
| Summary | "Tax:" | `cart.tax` | pos |
| Summary | "Total:" | `cart.total` | pos |
| Button | "Checkout" | `cart.checkout` | pos |
| Button | "Hold Cart" | `cart.holdCart` | pos |
| Payment | "Complete Payment" | `payment.title` | pos |
| Payment | "Cash" | `payment.cash` | pos |
| Payment | "Card" | `payment.card` | pos |
| Payment | "Digital Wallet" | `payment.digitalWallet` | pos |
| Payment | "Split Payment" | `payment.split` | pos |
| Payment | "Add Payments (Total: $...)" | `payment.addPayments` | pos |
| Payment | "Amount" | `payment.amount` | pos |
| Payment | "Reference" | `payment.reference` | pos |
| Payment | "Cash Received" | `payment.cashReceived` | pos |
| Payment | "Card Reference / Last 4 Digits" | `payment.cardReference` | pos |
| Payment | "Add Payment" | `payment.addPayment` | pos |
| Payment | "Total Paid" | `payment.totalPaid` | pos |
| Payment | "Remaining" | `payment.remaining` | pos |
| Payment | "Complete Payment" | `payment.complete` | pos |
| Payment | "Cancel" | `payment.cancel` | pos |
| Error | "Insufficient payment" | `errors.insufficientPayment` | pos |
| Error | "Insufficient cash received" | `errors.insufficientCash` | pos |
| Error | "Product not found" | `errors.productNotFound` | pos |
| Success | "Product added to cart" | `success.productAdded` | pos |
| Success | "Sale completed successfully!" | `success.saleCompleted` | pos |
| Success | "Cart held successfully" | `success.cartHeld` | pos |
| Success | "Cart restored successfully" | `success.cartRestored` | pos |
| Error | "Failed to add to cart" | `errors.addToCartFailed` | pos |
| Error | "Checkout failed" | `errors.checkoutFailed` | pos |
| Error | "Please login to access POS" | `errors.loginRequired` | pos |
| Error | "Session expired. Redirecting to login..." | `errors.sessionExpired` | pos |
| Held Cart | "Held Carts" | `heldCarts.title` | pos |
| Held Cart | "Cart #" | `heldCarts.cartId` | pos |
| Held Cart | "items" | `heldCarts.items` | pos |
| Held Cart | "Total" | `heldCarts.total` | pos |
| Held Cart | "Held At" | `heldCarts.heldAt` | pos |
| Held Cart | "Reason" | `heldCarts.reason` | pos |
| Held Cart | "Restore" | `heldCarts.restore` | pos |
| Held Cart | "Delete" | `heldCarts.delete` | pos |
| Held Cart | "No held carts" | `heldCarts.empty` | pos |
| Receipt | "Sale Completed!" | `receipt.title` | pos |
| Receipt | "Sale ID" | `receipt.saleId` | pos |
| Receipt | "Print Receipt" | `receipt.print` | pos |
| Receipt | "Email Receipt" | `receipt.email` | pos |
| Receipt | "New Sale" | `receipt.newSale` | pos |
| Receipt | "Receipt sent via email" | `receipt.emailSuccess` | pos |

**Implementation Steps:**
1. Add translation hook
2. Replace all UI strings
3. Handle dynamic values (counts, amounts) with interpolation
4. Update pos.json namespace completely

---

### 4. Products.tsx

**File:** `apps/web/src/pages/Products.tsx`
**Total Strings:** 198
**Priority:** HIGH (Core business function)

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Page Title | "Products" | `title` | products |
| Subtitle | "Manage your product catalog with detailed specifications" | `subtitle` | products |
| Button | "Hide Filters" | `actions.hideFilters` | products |
| Button | "Show Filters" | `actions.showFilters` | products |
| Button | "Add Product" | `actions.addProduct` | products |
| Stats | "Total Products" | `stats.totalProducts` | products |
| Stats | "Low Stock" | `stats.lowStock` | products |
| Stats | "Needs Attention" | `stats.needsAttention` | products |
| Stats | "Out of Stock" | `stats.outOfStock` | products |
| Stats | "Critical" | `stats.critical` | products |
| Stats | "Inventory Value" | `stats.inventoryValue` | products |
| Stats | "Total Value" | `stats.totalValue` | products |
| Filters | "Filters & Search" | `filters.title` | products |
| Filters | "Sort By" | `filters.sortBy` | products |
| Filters | "Name" | `filters.sortName` | products |
| Filters | "SKU" | `filters.sortSku` | products |
| Filters | "Price" | `filters.sortPrice` | products |
| Filters | "Date Added" | `filters.sortDate` | products |
| Filters | "Clear All Filters" | `filters.clearAll` | products |
| Search | "Search by name, SKU, barcode..." | `filters.searchPlaceholder` | products |
| Filter | "Category" | `filters.category` | products |
| Filter | "All Categories" | `filters.allCategories` | products |
| Filter | "Brand" | `filters.brand` | products |
| Filter | "All Brands" | `filters.allBrands` | products |
| Filter | "Condition" | `filters.condition` | products |
| Filter | "All Conditions" | `filters.allConditions` | products |
| Filter | "New" | `conditions.new` | products |
| Filter | "Open Box" | `conditions.openBox` | products |
| Filter | "Refurbished" | `conditions.refurbished` | products |
| Filter | "Used" | `conditions.used` | products |
| Filter | "Stock Status" | `filters.stockStatus` | products |
| Filter | "All Stock" | `filters.allStock` | products |
| Filter | "Low Stock" | `filters.lowStock` | products |
| Filter | "Out of Stock" | `filters.outOfStock` | products |
| Error | "Failed to load products. Please try again." | `errors.loadFailed` | products |
| Empty | "No products found" | `empty.noProducts` | products |
| Button | "View Details" | `actions.viewDetails` | products |
| Button | "Edit" | `actions.edit` | products |
| Button | "Delete" | `actions.delete` | products |
| Confirm | "Are you sure you want to delete..." | `messages.confirmDelete` | products |
| Success | "Product created successfully" | `messages.createSuccess` | products |
| Success | "Product updated successfully" | `messages.updateSuccess` | products |
| Success | "Product deleted successfully" | `messages.deleteSuccess` | products |
| Error | "Failed to create product" | `messages.createError` | products |
| Error | "Failed to update product" | `messages.updateError` | products |
| Error | "Failed to delete product" | `messages.deleteError` | products |
| Error | "Authentication Required" | `errors.authRequired` | products |
| Error | "Your session has expired..." | `errors.sessionExpired` | products |
| Error | "Failed to Load Products" | `errors.loadFailed` | products |
| Button | "Go to Login" | `actions.goToLogin` | products |
| Button | "Try Again" | `actions.tryAgain` | products |
| Button | "Go to Dashboard" | `actions.goToDashboard` | products |
| Link | "http://localhost:3001" | `links.apiServer` | common |

**Implementation Notes:**
- Products.tsx already has some translation infrastructure
- Need to complete remaining strings
- Many strings already in products.json

---

### 5. Settings.tsx

**File:** `apps/web/src/pages/Settings.tsx`
**Total Strings:** 312
**Priority:** HIGH (Configuration hub)

#### Hardcoded Strings Found:

Settings.tsx already uses `useAppTranslation()` hook extensively. However, many strings are still hardcoded:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Section | "General Settings" | `sections.generalSettings` | settings |
| Section | "Configure your store information..." | `sections.generalSubtitle` | settings |
| Field | "Store Name" | `general.storeName` | settings |
| Field | "Address" | `general.address` | settings |
| Field | "Phone Number" | `general.phone` | settings |
| Field | "Email" | `general.email` | settings |
| Field | "Tax ID / VAT Number" | `general.taxId` | settings |
| Field | "Currency" | `general.currency` | settings |
| Field | "Timezone" | `general.timezone` | settings |
| Field | "Language" | `general.language` | settings |
| Field | "Date Format" | `general.dateFormat` | settings |
| Field | "Logo URL" | `general.logoUrl` | settings |
| Section | "Point of Sale Settings" | `sections.posSettings` | settings |
| Section | "Configure your POS system..." | `sections.posSubtitle` | settings |
| Section | "POS Behavior" | `pos.behavior` | settings |
| Toggle | "Enable Barcode Scanner" | `pos.enableBarcodeScanner` | settings |
| Toggle | "Auto-Calculate Change" | `pos.autoCalculateChange` | settings |
| Toggle | "Require Customer for Sale" | `pos.requireCustomer` | settings |
| Toggle | "Print Receipt After Sale" | `pos.printReceipt` | settings |
| Toggle | "Allow Negative Inventory" | `pos.allowNegativeInventory` | settings |
| Toggle | "Tax Included in Price" | `pos.taxIncluded` | settings |
| Field | "Default Tax Rate (%)" | `pos.defaultTaxRate` | settings |
| Field | "Receipt Footer Text" | `pos.receiptFooter` | settings |
| Section | "Inventory Settings" | `sections.inventorySettings` | settings |
| Section | "Configure inventory tracking..." | `sections.inventorySubtitle` | settings |
| Section | "Inventory Tracking" | `inventory.tracking` | settings |
| Toggle | "Track Stock Levels" | `inventory.trackStockLevels` | settings |
| Toggle | "Low Stock Alerts" | `inventory.lowStockAlerts` | settings |
| Toggle | "Track Serial Numbers" | `inventory.trackSerialNumbers` | settings |
| Toggle | "Auto-Generate Purchase Orders" | `inventory.autoGeneratePOs` | settings |
| Toggle | "Enable Auto-Reorder" | `inventory.autoReorder` | settings |
| Field | "Default Low Stock Threshold" | `inventory.lowStockThreshold` | settings |
| Field | "Default Reorder Quantity" | `inventory.reorderQuantity` | settings |
| Section | "Sales Settings" | `sections.salesSettings` | settings |
| Section | "Configure sales, invoices..." | `sections.salesSubtitle` | settings |
| Section | "Sales Options" | `sales.options` | settings |
| Toggle | "Enable Quotes" | `sales.enableQuotes` | settings |
| Toggle | "Enable Returns" | `sales.enableReturns` | settings |
| Field | "Default Payment Method" | `sales.defaultPaymentMethod` | settings |
| Field | "Invoice Prefix" | `sales.invoicePrefix` | settings |
| Field | "Invoice Suffix" | `sales.invoiceSuffix` | settings |
| Field | "Default Warranty (Months)" | `sales.warrantyMonths` | settings |

**Note:** Settings.tsx is partially translated but needs ~200 more strings added.

---

## BATCH 2 (IMPORTANT) - High Priority Pages

---

### 6. Inventory.tsx

**File:** `apps/web/src/pages/Inventory.tsx`
**Total Strings:** 142
**Priority:** HIGH

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Page Title | "Inventory Management" | `title` | inventory |
| Tooltip | "Refresh" | `actions.refresh` | common |
| Stats | "Total Products" | `stats.totalProducts` | inventory |
| Stats | "In Stock" | `stats.inStock` | inventory |
| Stats | "Low Stock" | `stats.lowStock` | inventory |
| Stats | "Out of Stock" | `stats.outOfStock` | inventory |
| Tabs | "All Inventory" | `tabs.allInventory` | inventory |
| Tabs | "Low Stock (...)" | `tabs.lowStock` | inventory |
| Tabs | "Movement History" | `tabs.movementHistory` | inventory |
| Search | "Search by SKU or name..." | `filters.searchPlaceholder` | inventory |
| Filter | "Status" | `filters.status` | inventory |
| Filter | "All" | `status.all` | common |
| Filter | "In Stock" | `status.inStock` | inventory |
| Filter | "Low Stock" | `status.lowStock` | inventory |
| Filter | "Out of Stock" | `status.outOfStock` | inventory |
| Button | "Apply" | `actions.apply` | common |
| Table | "SKU" | `fields.sku` | common |
| Table | "Product Name" | `fields.productName` | inventory |
| Table | "Quantity" | `fields.quantity` | common |
| Table | "Reserved" | `fields.reserved` | inventory |
| Table | "Available" | `fields.available` | inventory |
| Table | "Min Stock" | `fields.minStock` | inventory |
| Table | "Location" | `fields.location` | common |
| Table | "Bin" | `fields.bin` | inventory |
| Table | "Status" | `fields.status` | common |
| Table | "Last Counted" | `fields.lastCounted` | inventory |
| Table | "Actions" | `fields.actions` | common |
| Empty | "No inventory items found" | `empty.noItems` | inventory |
| Status | "Out of Stock" | `status.outOfStock` | inventory |
| Status | "Low Stock" | `status.lowStock` | inventory |
| Status | "In Stock" | `status.inStock` | inventory |
| Status | "Never" | `status.never` | inventory |
| Tooltip | "Adjust Stock" | `actions.adjustStock` | inventory |
| Tooltip | "Movement History" | `actions.movementHistory` | inventory |
| Empty | "No low stock items - all products are well stocked!" | `empty.noLowStock` | inventory |
| Table | "Shortage" | `fields.shortage` | inventory |
| Button | "Restock" | `actions.restock` | inventory |
| Button | "Refresh" | `actions.refresh` | common |
| Empty | "No recent movements" | `empty.noMovements` | inventory |
| Dialog | "Adjust Stock - ..." | `dialogs.adjustStock` | inventory |
| Dialog | "Current Stock" | `fields.currentStock` | inventory |
| Dialog | "Available" | `fields.available` | inventory |
| Dialog | "Adjustment Type" | `fields.adjustmentType` | inventory |
| Dialog | "Increase Stock" | `actions.increaseStock` | inventory |
| Dialog | "Decrease Stock" | `actions.decreaseStock` | inventory |
| Dialog | "Quantity" | `fields.quantity` | common |
| Dialog | "Reason / Notes" | `fields.reason` | inventory |
| Dialog | "e.g., Stock count correction..." | `placeholders.reason` | inventory |
| Warning | "Warning: This adjustment will result in negative available stock" | `warnings.negativeStock` | inventory |
| Button | "Cancel" | `actions.cancel` | common |
| Button | "Confirm Adjustment" | `actions.confirmAdjustment` | inventory |
| Dialog | "Stock Movement History - ..." | `dialogs.movementHistory` | inventory |
| Empty | "No movement history found" | `empty.noHistory` | inventory |
| Table | "Date" | `fields.date` | common |
| Table | "Type" | `fields.type` | common |
| Table | "Change" | `fields.change` | inventory |
| Table | "New Qty" | `fields.newQty` | inventory |
| Table | "Notes" | `fields.notes` | common |

---

### 7. Sales.tsx

**File:** `apps/web/src/pages/Sales.tsx`
**Total Strings:** 167
**Priority:** HIGH

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Page Title | "Sales Management" | `title` | sales |
| Button | "Export" | `actions.export` | common |
| Stats | "Total Sales" | `stats.totalSales` | sales |
| Stats | "Total Revenue" | `stats.totalRevenue` | sales |
| Stats | "Completed" | `stats.completed` | sales |
| Stats | "Pending" | `stats.pending` | sales |
| Search | "Search by invoice, customer, or employee..." | `filters.searchPlaceholder` | sales |
| Filter | "Status" | `filters.status` | sales |
| Filter | "All Statuses" | `status.all` | common |
| Filter | "Completed" | `status.completed` | common |
| Filter | "Pending" | `status.pending` | common |
| Filter | "Cancelled" | `status.cancelled` | common |
| Filter | "Refunded" | `status.refunded` | sales |
| Filter | "Payment Status" | `filters.paymentStatus` | sales |
| Filter | "All Payment Statuses" | `paymentStatus.all` | sales |
| Filter | "Paid" | `paymentStatus.paid` | sales |
| Filter | "Partial" | `paymentStatus.partial` | sales |
| Button | "Apply" | `actions.apply` | common |
| Table | "Invoice #" | `fields.invoiceNumber` | sales |
| Table | "Date" | `fields.date` | common |
| Table | "Customer" | `fields.customer` | common |
| Table | "Cashier" | `fields.cashier` | sales |
| Table | "Items" | `fields.items` | common |
| Table | "Total" | `fields.total` | common |
| Table | "Status" | `fields.status` | common |
| Table | "Payment" | `fields.payment` | sales |
| Table | "Actions" | `fields.actions` | common |
| Empty | "Loading..." | `common.loading` | common |
| Empty | "No sales found" | `empty.noSales` | sales |
| Tooltip | "View Details" | `actions.viewDetails` | common |
| Tooltip | "Print Receipt" | `actions.printReceipt` | sales |
| Tooltip | "Cancel Sale" | `actions.cancelSale` | sales |
| Dialog | "Sale Details - ..." | `dialogs.saleDetails` | sales |
| Section | "Invoice Information" | `sections.invoiceInfo` | sales |
| Field | "Invoice #:" | `fields.invoiceNumber` | sales |
| Field | "Date:" | `fields.date` | common |
| Field | "Location:" | `fields.location` | common |
| Field | "Cashier:" | `fields.cashier` | sales |
| Section | "Customer Information" | `sections.customerInfo` | sales |
| Field | "Name:" | `fields.name` | common |
| Field | "Email:" | `fields.email` | common |
| Field | "Phone:" | `fields.phone` | common |
| Field | "Walk-in Customer" | `customer.walkIn` | sales |
| Section | "Items" | `sections.items` | sales |
| Table | "Product" | `fields.product` | common |
| Table | "Qty" | `fields.qty` | common |
| Table | "Unit Price" | `fields.unitPrice` | sales |
| Table | "Discount" | `fields.discount` | common |
| Table | "Total" | `fields.total` | common |
| Section | "Payment Information" | `sections.paymentInfo` | sales |
| Field | "Payment Method:" | `fields.paymentMethod` | common |
| Field | "Payment Status:" | `fields.paymentStatus` | common |
| Summary | "Subtotal:" | `summary.subtotal` | common |
| Summary | "Discount:" | `summary.discount` | common |
| Summary | "Tax:" | `summary.tax` | common |
| Summary | "Total:" | `summary.total` | common |
| Summary | "Paid:" | `summary.paid` | sales |
| Summary | "Change:" | `summary.change` | sales |
| Button | "Close" | `actions.close` | common |
| Button | "Preview Receipt" | `actions.previewReceipt` | sales |
| Button | "Print Receipt" | `actions.printReceipt` | sales |
| Button | "Cancel Sale" | `actions.cancelSale` | sales |
| Dialog | "Cancel Sale" | `dialogs.cancelSale` | sales |
| Message | "Are you sure you want to cancel this sale?..." | `messages.confirmCancel` | sales |
| Field | "Cancellation Reason" | `fields.cancellationReason` | sales |
| Button | "No" | `actions.no` | common |
| Button | "Yes, Cancel Sale" | `actions.yesCancel` | sales |
| Success | "Sale cancelled successfully" | `success.cancelled` | sales |
| Success | "Receipt sent to printer" | `success.receiptPrinted` | sales |
| Error | "Failed to cancel sale" | `errors.cancelFailed` | sales |
| Error | "Failed to print receipt" | `errors.printFailed` | sales |

---

### 8. Customers.tsx

**File:** `apps/web/src/pages/Customers.tsx`
**Total Strings:** 134
**Priority:** HIGH

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Page Title | "Customers" | `title` | customers |
| Button | "Add Customer" | `actions.addCustomer` | customers |
| Stats | "Total Customers" | `stats.totalCustomers` | customers |
| Stats | "Active Customers" | `stats.activeCustomers` | customers |
| Stats | "Gold+ Members" | `stats.goldMembers` | customers |
| Stats | "Avg. Loyalty Points" | `stats.avgPoints` | customers |
| Search | "Search customers..." | `filters.searchPlaceholder` | customers |
| Filter | "Loyalty Tier" | `filters.loyaltyTier` | customers |
| Filter | "All Tiers" | `tier.all` | customers |
| Filter | "Bronze" | `tier.bronze` | customers |
| Filter | "Silver" | `tier.silver` | customers |
| Filter | "Gold" | `tier.gold` | customers |
| Filter | "Platinum" | `tier.platinum` | customers |
| Button | "Search" | `actions.search` | common |
| Table | "Name" | `fields.name` | common |
| Table | "Email" | `fields.email` | common |
| Table | "Phone" | `fields.phone` | common |
| Table | "Loyalty Points" | `fields.loyaltyPoints` | customers |
| Table | "Tier" | `fields.tier` | customers |
| Table | "Status" | `fields.status` | common |
| Table | "Actions" | `fields.actions` | common |
| Status | "Active" | `status.active` | common |
| Status | "Inactive" | `status.inactive` | common |
| Empty | "No customers found" | `empty.noCustomers` | customers |
| Dialog | "Edit Customer" | `dialogs.editCustomer` | customers |
| Dialog | "Add New Customer" | `dialogs.addCustomer` | customers |
| Field | "First Name" | `fields.firstName` | common |
| Field | "Last Name" | `fields.lastName` | common |
| Field | "Email" | `fields.email` | common |
| Field | "Phone" | `fields.phone` | common |
| Field | "Address" | `fields.address` | common |
| Field | "City" | `fields.city` | common |
| Field | "Country" | `fields.country` | common |
| Field | "Postal Code" | `fields.postalCode` | common |
| Field | "Notes" | `fields.notes` | common |
| Button | "Cancel" | `actions.cancel` | common |
| Button | "Save Customer" | `actions.saveCustomer` | customers |
| Dialog | "Details" | `tabs.details` | customers |
| Dialog | "Purchase History" | `tabs.purchaseHistory` | customers |
| Dialog | "Loyalty" | `tabs.loyalty` | customers |
| Field | "N/A" | `common.na` | common |
| Field | "City, Country" | `fields.cityCountry` | customers |
| Button | "Add 100 Points" | `actions.addPoints` | customers |
| Field | "Total Purchases:" | `fields.totalPurchases` | customers |
| Field | "Last Purchase:" | `fields.lastPurchase` | customers |
| Success | "Customer updated successfully" | `success.updated` | customers |
| Success | "Customer created successfully" | `success.created` | customers |
| Success | "Customer deleted successfully" | `success.deleted` | customers |
| Success | "Added ... loyalty points" | `success.pointsAdded` | customers |
| Error | "Failed to save customer" | `errors.saveFailed` | customers |
| Error | "Failed to delete customer" | `errors.deleteFailed` | customers |
| Error | "Failed to fetch customer details" | `errors.fetchFailed` | customers |
| Error | "Failed to add loyalty points" | `errors.pointsFailed` | customers |
| Confirm | "Are you sure you want to delete this customer?" | `confirm.delete` | customers |

---

### 9. Employees.tsx

**File:** `apps/web/src/pages/Employees.tsx`
**Total Strings:** 178
**Priority:** HIGH

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Page Title | "Employees" | `title` | employees |
| Button | "Add Employee" | `actions.addEmployee` | employees |
| Stats | "Total Employees" | `stats.totalEmployees` | employees |
| Stats | "Active Today" | `stats.activeToday` | employees |
| Stats | "Active Employees" | `stats.activeEmployees` | employees |
| Stats | "Pending Tasks" | `stats.pendingTasks` | employees |
| Section | "Today's Attendance" | `sections.attendance` | employees |
| Stats | "Present" | `attendance.present` | employees |
| Stats | "Late" | `attendance.late` | employees |
| Stats | "Total Clocked In" | `attendance.totalClockedIn` | employees |
| Stats | "Date" | `fields.date` | common |
| Search | "Search employees..." | `filters.searchPlaceholder` | employees |
| Filter | "Status" | `filters.status` | employees |
| Filter | "All Statuses" | `status.all` | common |
| Filter | "Active" | `status.active` | common |
| Filter | "Inactive" | `status.inactive` | common |
| Filter | "Suspended" | `status.suspended` | employees |
| Filter | "Terminated" | `status.terminated` | employees |
| Filter | "Department" | `filters.department` | employees |
| Filter | "All Departments" | `department.all` | employees |
| Filter | "Management" | `department.management` | employees |
| Filter | "Sales" | `department.sales` | employees |
| Filter | "Warehouse" | `department.warehouse` | employees |
| Filter | "Accounting" | `department.accounting` | employees |
| Filter | "Technical" | `department.technical` | employees |
| Button | "Search" | `actions.search` | common |
| Table | "Code" | `fields.code` | common |
| Table | "Name" | `fields.name` | common |
| Table | "Email" | `fields.email` | common |
| Table | "Phone" | `fields.phone` | common |
| Table | "Position" | `fields.position` | common |
| Table | "Department" | `fields.department` | common |
| Table | "Status" | `fields.status` | common |
| Table | "Actions" | `fields.actions` | common |
| Empty | "No employees found" | `empty.noEmployees` | employees |
| Dialog | "Edit Employee" | `dialogs.editEmployee` | employees |
| Dialog | "Add New Employee" | `dialogs.addEmployee` | employees |
| Field | "Employee Code" | `fields.employeeCode` | employees |
| Field | "First Name" | `fields.firstName` | common |
| Field | "Last Name" | `fields.lastName` | common |
| Field | "Email" | `fields.email` | common |
| Field | "Phone" | `fields.phone` | common |
| Field | "Position" | `fields.position` | common |
| Field | "Department" | `fields.department` | common |
| Field | "Hire Date" | `fields.hireDate` | employees |
| Field | "Salary" | `fields.salary` | common |
| Field | "Commission Rate (%)" | `fields.commissionRate` | employees |
| Button | "Cancel" | `actions.cancel` | common |
| Button | "Save Employee" | `actions.saveEmployee` | employees |
| Dialog | "Details" | `tabs.details` | employees |
| Dialog | "Attendance" | `tabs.attendance` | employees |
| Dialog | "Tasks" | `tabs.tasks` | employees |
| Dialog | "Commissions" | `tabs.commissions` | employees |
| Button | "Clock In" | `actions.clockIn` | employees |
| Button | "Clock Out" | `actions.clockOut` | employees |
| Button | "Create Task" | `actions.createTask` | employees |
| Field | "Task Title" | `fields.taskTitle` | employees |
| Field | "Description" | `fields.description` | common |
| Field | "Priority" | `fields.priority` | employees |
| Field | "Low" | `priority.low` | employees |
| Field | "Medium" | `priority.medium` | employees |
| Field | "High" | `priority.high` | employees |
| Success | "Employee updated successfully" | `success.updated` | employees |
| Success | "Employee created successfully" | `success.created` | employees |
| Success | "Employee deleted successfully" | `success.deleted` | employees |
| Success | "Clocked in successfully" | `success.clockedIn` | employees |
| Success | "Clocked out successfully" | `success.clockedOut` | employees |
| Success | "Task created successfully" | `success.taskCreated` | employees |
| Success | "Task updated successfully" | `success.taskUpdated` | employees |
| Error | "Failed to save employee" | `errors.saveFailed` | employees |
| Error | "Failed to delete employee" | `errors.deleteFailed` | employees |
| Error | "Failed to fetch employee details" | `errors.fetchFailed` | employees |
| Error | "Failed to clock in" | `errors.clockInFailed` | employees |
| Error | "Failed to clock out" | `errors.clockOutFailed` | employees |
| Error | "Failed to create task" | `errors.taskCreateFailed` | employees |
| Error | "Failed to update task" | `errors.taskUpdateFailed` | employees |
| Confirm | "Are you sure you want to delete this employee?" | `confirm.delete` | employees |

---

### 10. Reports.tsx

**File:** `apps/web/src/pages/Reports.tsx`
**Total Strings:** 189
**Priority:** HIGH

#### Hardcoded Strings Found:

| Category | String | Suggested Key | Namespace |
|----------|--------|---------------|-----------|
| Stats | "Total Revenue" | `stats.totalRevenue` | reports |
| Stats | "Total Orders" | `stats.totalOrders` | reports |
| Stats | "Avg:" | `stats.average` | reports |
| Stats | "Items Sold" | `stats.itemsSold` | reports |
| Stats | "Discount:" | `stats.discount` | reports |
| Stats | "Total Profit" | `stats.totalProfit` | reports |
| Stats | "Margin:" | `stats.margin` | reports |
| Stats | "Total Products" | `stats.totalProducts` | reports |
| Stats | "units" | `stats.units` | reports |
| Stats | "Inventory Value" | `stats.inventoryValue` | reports |
| Stats | "Low Stock Items" | `stats.lowStockItems` | reports |
| Stats | "Need reorder" | `stats.needReorder` | reports |
| Stats | "Out of Stock" | `stats.outOfStock` | reports |
| Stats | "Critical" | `stats.critical` | reports |
| Stats | "Total Customers" | `stats.totalCustomers` | reports |
| Stats | "new" | `stats.new` | reports |
| Stats | "Active Customers" | `stats.activeCustomers` | reports |
| Stats | "Avg Customer Value" | `stats.avgCustomerValue` | reports |
| Stats | "Total Employees" | `stats.totalEmployees` | reports |
| Stats | "active" | `stats.active` | reports |
| Stats | "Total Sales" | `stats.totalSales` | reports |
| Stats | "Avg per Employee" | `stats.avgPerEmployee` | reports |
| Stats | "Total Commission" | `stats.totalCommission` | reports |
| Chart | "Sales Trend" | `charts.salesTrend` | reports |
| Chart | "Payment Methods" | `charts.paymentMethods` | reports |
| Chart | "Top Products" | `charts.topProducts` | reports |
| Chart | "Employee Performance" | `charts.employeePerformance` | reports |
| Chart | "Inventory by Category" | `charts.inventoryByCategory` | reports |
| Chart | "Inventory Aging" | `charts.inventoryAging` | reports |
| Chart | "Low Stock Products" | `charts.lowStockProducts` | reports |
| Table | "Product" | `fields.product` | common |
| Table | "SKU" | `fields.sku` | common |
| Table | "Quantity" | `fields.quantity` | common |
| Table | "Revenue" | `fields.revenue` | reports |
| Table | "Profit" | `fields.profit` | reports |
| Table | "Employee" | `fields.employee` | common |
| Table | "Sales" | `fields.sales` | reports |
| Table | "Orders" | `fields.orders` | reports |
| Table | "Commission" | `fields.commission` | reports |
| Table | "Avg Order" | `fields.avgOrder` | reports |
| Filter | "Report Type" | `filters.reportType` | reports |
| Filter | "Sales Reports" | `reportType.sales` | reports |
| Filter | "Inventory Reports" | `reportType.inventory` | reports |
| Filter | "Customer Reports" | `reportType.customer` | reports |
| Filter | "Employee Reports" | `reportType.employee` | reports |
| Filter | "Financial Reports" | `reportType.financial` | reports |
| Filter | "Period" | `filters.period` | reports |
| Filter | "Today" | `period.today` | common |
| Filter | "Yesterday" | `period.yesterday` | common |
| Filter | "This Week" | `period.thisWeek` | common |
| Filter | "This Month" | `period.thisMonth` | common |
| Filter | "This Quarter" | `period.thisQuarter` | reports |
| Filter | "This Year" | `period.thisYear` | reports |
| Button | "Generate" | `actions.generate` | reports |
| Button | "Export" | `actions.export` | common |
| Loading | "Loading report data..." | `loading.data` | reports |
| Error | "Failed to load report data" | `errors.loadFailed` | reports |
| Error | "Failed to export report" | `errors.exportFailed` | reports |

---

## BATCH 3 (SECONDARY) - Medium Priority Pages

---

### 11. Accounting.tsx

**File:** `apps/web/src/pages/Accounting.tsx`
**Total Strings:** 156
**Priority:** MEDIUM

### 12. CustomerQuotes.tsx

**File:** `apps/web/src/pages/CustomerQuotes.tsx`
**Total Strings:** 67
**Priority:** MEDIUM

### 13. PurchaseOrders.tsx

**File:** `apps/web/src/pages/PurchaseOrders.tsx`
**Total Strings:** 78
**Priority:** MEDIUM

### 14. Suppliers.tsx

**File:** `apps/web/src/pages/Suppliers.tsx`
**Total Strings:** 52
**Priority:** MEDIUM

### 15. Expenses.tsx

**File:** `apps/web/src/pages/Expenses.tsx`
**Total Strings:** 71
**Priority:** MEDIUM

---

## BATCH 4 (REMAINING) - Lower Priority Pages

---

### 16-28. Remaining Pages Summary

| Page | File | Strings | Priority |
|------|------|---------|----------|
| ServiceRepairs.tsx | 16 | 145 | MEDIUM |
| SupportTickets.tsx | 17 | 89 | MEDIUM |
| WarrantyClaims.tsx | 18 | 167 | MEDIUM |
| TradeIns.tsx | 19 | 78 | LOW |
| LayawayPlans.tsx | 20 | 67 | LOW |
| EmailTemplates.tsx | 21 | 56 | LOW |
| BarcodeGenerator.tsx | 22 | 45 | LOW |
| DataBackup.tsx | 23 | 67 | LOW |
| AuditLogs.tsx | 24 | 54 | LOW |
| UserPermissions.tsx | 25 | 98 | MEDIUM |
| Commissions.tsx | 26 | 67 | LOW |
| FinancialStatements.tsx | 27 | 89 | LOW |
| TaxReports.tsx | 28 | 78 | LOW |

---

## Phase 2: Implementation Strategy

### 2.1 Translation Hook Usage Pattern

```typescript
import { useAppTranslation } from '../contexts/LocaleContext';

export default function PageName() {
  const { t, locale, direction } = useAppTranslation();
  
  // Basic usage
  <Typography>{t('page.title')}</Typography>
  
  // With interpolation
  <Typography>{t('page.welcome', { name: userName })}</Typography>
  
  // With pluralization
  <Typography>{t('page.items', { count: itemCount })}</Typography>
  
  // From different namespace
  <Typography>{t('common:actions.save')}</Typography>
}
```

### 2.2 Step-by-Step Implementation Process

#### For Each Page:

**Step 1: Extract All Strings**
- Read through the component
- Identify ALL hardcoded English strings
- Categorize by type (title, label, button, message, etc.)

**Step 2: Add Translation Keys**
- Add keys to `apps/web/public/locales/en/[page].json`
- Add corresponding Arabic translations to `apps/web/public/locales/ar/[page].json`
- Follow existing key structure patterns

**Step 3: Update Component**
- Add import: `import { useAppTranslation } from '../contexts/LocaleContext';`
- Add hook: `const { t, locale, direction } = useAppTranslation();`
- Replace all strings with `t()` calls

**Step 4: Test**
- Switch language to Arabic
- Verify all text is translated
- Check RTL layout
- Test dynamic content

**Step 5: Review**
- Check for missed strings
- Verify no hardcoded English remains
- Ensure consistent terminology

### 2.3 Translation File Structure

Each namespace should follow this structure:

```json
{
  "title": "Page Title",
  "subtitle": "Page subtitle/description",
  "sections": {
    "section1": "Section Name",
    "section2": "Section Name 2"
  },
  "stats": {
    "stat1": "Stat Label",
    "stat2": "Stat Label 2"
  },
  "fields": {
    "field1": "Field Label",
    "field2": "Field Label 2"
  },
  "actions": {
    "action1": "Action Button",
    "action2": "Action Button 2"
  },
  "filters": {
    "filter1": "Filter Label"
  },
  "tabs": {
    "tab1": "Tab Label"
  },
  "dialogs": {
    "dialog1": "Dialog Title"
  },
  "messages": {
    "success": "Success message",
    "error": "Error message"
  },
  "errors": {
    "loadFailed": "Error loading data"
  },
  "success": {
    "created": "Item created successfully"
  },
  "empty": {
    "noData": "No data available"
  },
  "confirm": {
    "delete": "Are you sure you want to delete?"
  }
}
```

### 2.4 Common Strings Migration

Many strings should use the `common.json` namespace instead of duplicating:

```typescript
// Use common namespace for shared strings
t('common:actions.save')
t('common:actions.cancel')
t('common:actions.delete')
t('common:fields.name')
t('common:fields.email')
t('common:status.active')
t('common:status.pending')
```

---

## Phase 3: Testing Checklist

### 3.1 Per-Page Testing

For each translated page:

- [ ] Switch to Arabic language
- [ ] Verify ALL text is translated (no English remaining)
- [ ] Check RTL layout is correct
- [ ] Test all buttons and interactions
- [ ] Verify error messages are translated
- [ ] Verify success messages are translated
- [ ] Check empty states are translated
- [ ] Test form validation messages
- [ ] Verify dynamic content (counts, dates, etc.)
- [ ] Check tooltips and hints
- [ ] Test dialog messages
- [ ] Verify table headers are translated
- [ ] Check filter labels and options
- [ ] Test search placeholders

### 3.2 Global Testing

- [ ] Language switcher works from all pages
- [ ] Theme toggle works with both languages
- [ ] RTL layout is consistent across all pages
- [ ] Navigation menu is fully translated
- [ ] Common components use translations
- [ ] Error boundaries show translated messages
- [ ] Loading states show translated messages

---

## Phase 4: Rollback Plan

If issues occur during translation:

1. **Git Backup:** Create a branch before starting each batch
2. **Incremental Commits:** Commit each page separately
3. **Feature Flag:** Can disable i18n temporarily if critical issues
4. **Fallback:** English text as fallback for missing translations

### Rollback Commands:

```bash
# Revert specific page changes
git checkout HEAD~1 -- apps/web/src/pages/Dashboard.tsx

# Revert translation file changes
git checkout HEAD~1 -- apps/web/public/locales/en/dashboard.json
```

---

## Estimated Total Effort

| Batch | Pages | Strings | Hours |
|-------|-------|---------|-------|
| Batch 1 (Critical) | 5 | ~777 | 25-35 |
| Batch 2 (Important) | 5 | ~810 | 25-35 |
| Batch 3 (Secondary) | 5 | ~424 | 15-25 |
| Batch 4 (Remaining) | 13 | ~1001 | 25-35 |
| **TOTAL** | **28** | **~3,012** | **90-130** |

---

## Next Steps

1. **Start with Batch 1** (Dashboard, Login, POS, Products, Settings)
2. **Create translation keys** for all identified strings
3. **Update components** one at a time
4. **Test thoroughly** after each page
5. **Move to Batch 2** after Batch 1 is complete
6. **Continue through all batches**

---

## Appendix: String Extraction Script

To help identify remaining hardcoded strings, use this grep pattern:

```bash
# Find all hardcoded English strings in page files
grep -rn '["'"'"'][A-Z][a-zA-Z ]*["'"'"']' apps/web/src/pages/*.tsx | \
  grep -v 'import\|from\|require\|http\|localhost\|className\|sx=\|id=\|data-' | \
  grep -v 'useAppTranslation\|t('
```

---

**Document Created:** March 12, 2026
**Last Updated:** March 12, 2026
**Status:** Ready for Implementation
