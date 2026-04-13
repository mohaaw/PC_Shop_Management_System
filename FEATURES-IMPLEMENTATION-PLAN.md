# 🚀 17 CRITICAL FEATURES - MASTER IMPLEMENTATION PLAN

## PC Shop Management System - Enterprise Enhancement

**Document Version:** 1.0  
**Created:** March 9, 2026  
**Project Timeline:** 16 Weeks (4 Months)  
**Status:** Ready for Execution  

---

## 📋 TABLE OF CONTENTS

1. [Executive Summary](#executive-summary)
2. [Feature Specifications (All 17)](#feature-specifications)
3. [Database Schema Design](#database-schema-design)
4. [API Endpoint Architecture](#api-endpoint-architecture)
5. [Frontend Component Architecture](#frontend-component-architecture)
6. [Implementation Timeline](#implementation-timeline)
7. [Resource Requirements](#resource-requirements)
8. [Risk Assessment](#risk-assessment)
9. [Quality Gates](#quality-gates)
10. [POS Issue Resolution](#pos-issue-resolution)

---

## 📊 EXECUTIVE SUMMARY

### Project Overview

This document outlines the complete implementation plan for **17 critical enterprise features** to transform the PC Shop Management System from a functional retail POS into a **comprehensive, production-ready enterprise solution** for PC/laptop retail operations.

### Current State Assessment

| Area | Status | Completion |
|------|--------|------------|
| Core POS | ✅ Operational | 100% |
| Products & Inventory | ✅ Operational | 95% |
| Basic Sales | ✅ Operational | 90% |
| Customer Management | ✅ Operational | 85% |
| **Target Features** | 📋 Planned | 0% |

### Feature Categories

```
┌─────────────────────────────────────────────────────────────────────┐
│                    17 FEATURES BY CATEGORY                          │
├─────────────────────────────────────────────────────────────────────┤
│  OPERATIONS (5)          │  FINANCIAL (4)                           │
│  ├── 1. Purchase Orders  │  ├── 6. Expense Tracking                 │
│  ├── 2. Suppliers        │  ├── 7. Tax Management                   │
│  ├── 3. Service/Repair   │  ├── 8. P&L Statements                   │
│  ├── 4. Warranty & RMA   │  └── 9. Commission Payouts               │
│  └── 5. Barcode/Labels   │                                          │
├─────────────────────────────────────────────────────────────────────┤
│  SECURITY (3)            │  CUSTOMER EXPERIENCE (5)                 │
│  ├── 10. User Permissions│  ├── 13. Trade-In Management             │
│  ├── 11. Audit Logs      │  ├── 14. Layaway/Payment Plans           │
│  └── 12. Backup/Restore  │  ├── 15. Customer Quotes                 │
│                          │  ├── 16. Email Notifications             │
│                          │  └── 17. Support Tickets                 │
└─────────────────────────────────────────────────────────────────────┘
```

### Implementation Approach

**Phase-Based Delivery:**
- **Week 1:** Planning & Design (Complete specifications, schemas, wireframes)
- **Week 2:** Database Foundation (Migrations, seed data, validation)
- **Weeks 3-8:** Backend Development (Services, controllers, guards, tests)
- **Weeks 9-14:** Frontend Development (Pages, components, integration)
- **Weeks 15-16:** Testing & Polish (QA, security audit, documentation)

**Key Principles:**
1. ✅ **Zero Breaking Changes** - 100% backward compatibility
2. ✅ **Parallel Development** - Maximize concurrent work streams
3. ✅ **Quality First** - Definition of Done enforced at every stage
4. ✅ **Cross-Platform** - Linux (Arch) and Windows 11 support

---

## 📝 FEATURE SPECIFICATIONS

### CATEGORY 1: OPERATIONS (5 Features)

---

### Feature 1: Purchase Order Management

**Status:** ⚠️ Partially Implemented (needs enhancement)  
**Priority:** CRITICAL  
**Effort:** 5 days  

#### Current State
- `PurchaseOrder` model exists in schema
- Basic fields present (status, dates, amounts)
- No receiving workflow
- No approval process

#### Required Enhancements

**Functional Requirements:**
- [ ] Create purchase orders from low-stock alerts
- [ ] Multi-item PO with expected quantities
- [ ] Approval workflow (draft → pending → approved → received/cancelled)
- [ ] Partial receiving support
- [ ] Discrepancy tracking (received vs ordered)
- [ ] Return to vendor processing
- [ ] PO history and reordering

**Technical Specifications:**
```typescript
// Enhanced PurchaseOrder Model Additions
interface PurchaseOrderEnhancement {
  approvalWorkflow: {
    requestedBy: string;
    requestedAt: DateTime;
    approvedBy?: string;
    approvedAt?: DateTime;
    rejectedBy?: string;
    rejectedAt?: DateTime;
    rejectionReason?: string;
  };
  receiving: {
    partialReceivingAllowed: boolean;
    receivedItems: POReceivedItem[];
    discrepancies: PODiscrepancy[];
  };
  notifications: {
    lowStockTriggered: boolean;
    autoReorder: boolean;
    notifyOnReceipt: string[];
  };
}
```

**API Endpoints:**
```
POST   /api/purchase-orders              - Create PO
GET    /api/purchase-orders              - List POs (with filters)
GET    /api/purchase-orders/:id          - Get PO details
PUT    /api/purchase-orders/:id          - Update PO
DELETE /api/purchase-orders/:id          - Cancel PO
POST   /api/purchase-orders/:id/submit   - Submit for approval
POST   /api/purchase-orders/:id/approve  - Approve PO
POST   /api/purchase-orders/:id/reject   - Reject PO
POST   /api/purchase-orders/:id/receive  - Receive items
GET    /api/purchase-orders/low-stock    - Generate PO from low stock
GET    /api/purchase-orders/reports/*    - PO analytics
```

**UI Components:**
- Purchase Order List (with status filters)
- PO Creation Wizard
- PO Detail View with Timeline
- Receiving Interface
- Approval Dashboard
- Low Stock Auto-PO Generator

**Acceptance Criteria:**
- [ ] Can create PO from product list
- [ ] Can create PO from low-stock alert
- [ ] Approval workflow functions correctly
- [ ] Partial receiving updates inventory correctly
- [ ] Discrepancies are tracked and reported
- [ ] Stock movements created on receipt

---

### Feature 2: Supplier/Vendor Management

**Status:** ✅ Basic Implementation Exists  
**Priority:** CRITICAL  
**Effort:** 3 days  

#### Current State
- `Supplier` model exists with basic fields
- Linked to PurchaseOrders
- Missing: performance tracking, documents, contacts

#### Required Enhancements

**Functional Requirements:**
- [ ] Multiple contacts per supplier
- [ ] Supplier documents (contracts, certificates)
- [ ] Performance metrics (on-time delivery, defect rate)
- [ ] Product catalog per supplier
- [ ] Preferred supplier flagging
- [ ] Payment terms tracking
- [ ] Supplier communication log

**Database Additions:**
```prisma
model SupplierContact {
  id           String   @id @default(uuid())
  supplierId   String
  name         String
  position     String?
  email        String?
  phone        String?
  isPrimary    Boolean  @default(false)
  notes        String?
  createdAt    DateTime @default(now())
  supplier     Supplier @relation(fields: [supplierId], references: [id], onDelete: Cascade)
}

model SupplierDocument {
  id           String   @id @default(uuid())
  supplierId   String
  type         String   // "contract", "certificate", "price_list", "other"
  name         String
  url          String
  validFrom    DateTime?
  validUntil   DateTime?
  uploadedBy   String
  createdAt    DateTime @default(now())
  supplier     Supplier @relation(fields: [supplierId], references: [id], onDelete: Cascade)
}

model SupplierPerformance {
  id           String   @id @default(uuid())
  supplierId   String
  period       String   // "monthly", "quarterly", "yearly"
  periodStart  DateTime
  periodEnd    DateTime
  totalPOs     Int      @default(0)
  onTimeDeliveries Int  @default(0)
  lateDeliveries Int    @default(0)
  defectiveItems Int    @default(0)
  totalItems   Int      @default(0)
  score        Decimal  // Calculated performance score
  notes        String?
  createdAt    DateTime @default(now())
  supplier     Supplier @relation(fields: [supplierId], references: [id], onDelete: Cascade)
}

model SupplierProduct {
  id           String   @id @default(uuid())
  supplierId   String
  productId    String
  supplierSku  String
  costPrice    Decimal
  leadTimeDays Int      @default(7)
  minOrderQty  Int      @default(1)
  isPreferred  Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  supplier     Supplier @relation(fields: [supplierId], references: [id], onDelete: Cascade)
  product      Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([supplierId, productId])
}
```

**API Endpoints:**
```
GET    /api/suppliers                    - List suppliers
POST   /api/suppliers                    - Create supplier
GET    /api/suppliers/:id                - Get supplier details
PUT    /api/suppliers/:id                - Update supplier
DELETE /api/suppliers/:id                - Deactivate supplier
GET    /api/suppliers/:id/contacts       - Get contacts
POST   /api/suppliers/:id/contacts       - Add contact
GET    /api/suppliers/:id/documents      - Get documents
POST   /api/suppliers/:id/documents      - Upload document
GET    /api/suppliers/:id/performance    - Get performance metrics
GET    /api/suppliers/:id/products       - Get supplier products
POST   /api/suppliers/:id/products       - Add supplier product
GET    /api/suppliers/reports/performance - Supplier performance report
```

---

### Feature 3: Service/Repair Tracking

**Status:** ⚠️ Partially Implemented  
**Priority:** CRITICAL  
**Effort:** 10 days  

#### Current State
- `ServiceRequest` model exists
- `ServiceRecord` model exists
- Missing: full workflow, technician assignment, parts tracking, customer portal

#### Required Enhancements

**Functional Requirements:**
- [ ] Complete repair job workflow (Intake → Diagnosis → Approval → Repair → QC → Pickup)
- [ ] Technician assignment and workload management
- [ ] Parts used tracking (linked to inventory)
- [ ] Labor time tracking
- [ ] Customer approval workflow (SMS/Email)
- [ ] Status updates with customer notifications
- [ ] Repair warranty tracking
- [ ] Service history per customer/device
- [ ] Kanban board view
- [ ] Performance reports (turnaround time, technician productivity)

**Database Enhancements:**
```prisma
// Enhance existing ServiceRequest
model ServiceRequest {
  // ... existing fields ...
  deviceId        String?      // "Dell XPS 15 9520"
  deviceSerial    String?
  devicePassword  String?      // For testing
  accessories     String?      // "Charger, USB-C dongle"
  checkInPhotos   String?      // JSON array of photo URLs
  diagnosticFee   Decimal?
  estimatedCost   Decimal?
  actualCost      Decimal?
  approvedCost    Decimal?
  approvedAt      DateTime?
  approvedBy      String?      // Customer name
  promisedDate    DateTime?
  completedAt     DateTime?
  pickedUpAt      DateTime?
  repairType      String?      // "hardware", "software", "upgrade", "maintenance"
  warrantyDays    Int          @default(30)
  priority        String       @default("medium") // "low", "medium", "high", "urgent"
  source          String       @default("walk-in") // "walk-in", "phone", "email", "pickup_request"
  slaDeadline     DateTime?
  // Relations already exist: serviceRecords
  diagnostics     ServiceDiagnostic[]
  partsUsed       ServicePartUsed[]
  laborEntries    ServiceLabor[]
  statusHistory   ServiceStatusHistory[]
  communications  ServiceCommunication[]
}

model ServiceDiagnostic {
  id              String   @id @default(uuid())
  serviceRequestId String
  technicianId    String?
  findings        String   // Diagnostic findings
  recommendedAction String // Recommended repair action
  estimatedTime   Int?     // Estimated repair time in minutes
  estimatedParts  String?  // JSON of expected parts
  createdAt       DateTime @default(now())
  serviceRequest  ServiceRequest @relation(fields: [serviceRequestId], references: [id], onDelete: Cascade)
}

model ServicePartUsed {
  id              String   @id @default(uuid())
  serviceRequestId String
  productId       String
  quantity        Int      @default(1)
  unitCost        Decimal
  unitPrice       Decimal  // Price charged to customer
  installed       Boolean  @default(false)
  installedAt     DateTime?
  technicianId    String?
  createdAt       DateTime @default(now())
  serviceRequest  ServiceRequest @relation(fields: [serviceRequestId], references: [id], onDelete: Cascade)
  product         Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
}

model ServiceLabor {
  id              String   @id @default(uuid())
  serviceRequestId String
  technicianId    String?
  activity        String   // "Diagnosis", "Repair", "Testing", "Cleanup"
  description     String?
  timeSpent       Int      // Minutes
  rate            Decimal  // Hourly rate charged
  createdAt       DateTime @default(now())
  serviceRequest  ServiceRequest @relation(fields: [serviceRequestId], references: [id], onDelete: Cascade)
}

model ServiceStatusHistory {
  id              String   @id @default(uuid())
  serviceRequestId String
  fromStatus      String?
  toStatus        String
  changedBy       String   // User ID
  changedByRole   String?  // User role at time of change
  notes           String?
  customerNotified Boolean @default(false)
  createdAt       DateTime @default(now())
  serviceRequest  ServiceRequest @relation(fields: [serviceRequestId], references: [id], onDelete: Cascade)
}

model ServiceCommunication {
  id              String   @id @default(uuid())
  serviceRequestId String
  type            String   // "sms", "email", "call", "whatsapp", "note"
  direction       String   // "inbound", "outbound"
  content         String
  sentBy          String?  // User ID or "system"
  sentAt          DateTime @default(now())
  delivered       Boolean  @default(false)
  serviceRequest  ServiceRequest @relation(fields: [serviceRequestId], references: [id], onDelete: Cascade)
}
```

**API Endpoints:**
```
POST   /api/services                     - Create service request
GET    /api/services                     - List services (with filters)
GET    /api/services/:id                 - Get service details
PUT    /api/services/:id                 - Update service
PUT    /api/services/:id/status          - Update status
POST   /api/services/:id/diagnostic      - Add diagnostic
POST   /api/services/:id/approve         - Record customer approval
POST   /api/services/:id/parts           - Add parts used
POST   /api/services/:id/labor           - Add labor entry
POST   /api/services/:id/complete        - Mark as complete
POST   /api/services/:id/pickup          - Process pickup & payment
GET    /api/services/dashboard           - Service dashboard stats
GET    /api/services/kanban              - Kanban board data
GET    /api/services/technician/:id      - Technician workload
GET    /api/services/reports/turnaround  - Turnaround time report
GET    /api/services/reports/productivity - Technician productivity
GET    /api/services/customer/:customerId - Customer service history
```

**UI Components:**
- Service Intake Form (with photo upload)
- Service Kanban Board (drag-drop by status)
- Service Detail Page (timeline view)
- Technician Work Queue
- Customer Approval Portal (public link)
- Pickup & Payment Modal
- Service Reports Dashboard

---

### Feature 4: Warranty & RMA Management

**Status:** ❌ Not Implemented  
**Priority:** CRITICAL  
**Effort:** 5 days  

#### Functional Requirements
- [ ] Warranty status lookup by serial number
- [ ] Warranty claim creation and tracking
- [ ] RMA (Return Merchandise Authorization) workflow
- [ ] Manufacturer RMA tracking
- [ ] Extended warranty sales and tracking
- [ ] Warranty expiry alerts
- [ ] Defective product analysis

**Database Schema:**
```prisma
model WarrantyClaim {
  id              String   @id @default(uuid())
  claimNumber     String   @unique
  serialNumberId  String
  customerId      String
  productId       String
  saleId          String?
  issue           String
  claimType       String   // "repair", "replacement", "refund", "store_credit"
  status          String   // "open", "approved", "rejected", "in_progress", "resolved", "closed"
  claimDate       DateTime @default(now())
  resolvedDate    DateTime?
  resolution      String?
  isManufacturer  Boolean  @default(false)
  manufacturerRMA String?
  shippingLabel   String?
  inspectionNotes String?
  refundAmount    Decimal?
  replacementProductId String?
  notes           String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  serialNumber    SerialNumber @relation(fields: [serialNumberId], references: [id])
  customer        Customer @relation(fields: [customerId], references: [id])
  product         Product  @relation(fields: [productId], references: [id])
}

model ExtendedWarranty {
  id              String   @id @default(uuid())
  saleId          String
  productId       String
  serialNumberId  String
  originalMonths  Int
  extendedMonths  Int
  totalMonths     Int
  cost            Decimal
  startDate       DateTime
  endDate         DateTime
  terms           String   // JSON of terms and conditions
  provider        String   // "store", "third_party"
  providerName    String?
  isActive        Boolean  @default(true)
  claimed         Boolean  @default(false)
  createdAt       DateTime @default(now())
  sale            Sale     @relation(fields: [saleId], references: [id])
  product         Product  @relation(fields: [productId], references: [id])
  serialNumber    SerialNumber @relation(fields: [serialNumberId], references: [id])
}

model RMARequest {
  id              String   @id @default(uuid())
  rmaNumber       String   @unique
  saleId          String
  customerId      String
  type            String   // "warranty", "non_warranty", "doa"
  status          String   // "requested", "approved", "rejected", "received", "processed", "completed"
  reason          String
  requestedDate   DateTime @default(now())
  approvedDate    DateTime?
  receivedDate    DateTime?
  processedDate   DateTime?
  resolution      String?  // "refunded", "replaced", "repaired", "store_credit"
  refundAmount    Decimal?
  replacementSaleId String?
  shippingLabel   String?
  trackingNumber  String?
  notes           String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  sale            Sale     @relation(fields: [saleId], references: [id])
  customer        Customer @relation(fields: [customerId], references: [id])
  items           RMAItem[]
}

model RMAItem {
  id              String   @id @default(uuid())
  rmaId           String
  saleItemId      String
  productId       String
  quantity        Int
  condition       String   // "new", "opened", "defective", "damaged"
  defectDescription String?
  refundAmount    Decimal
  restocked       Boolean  @default(false)
  restockedAt     DateTime?
  rma             RMARequest @relation(fields: [rmaId], references: [id], onDelete: Cascade)
}
```

**API Endpoints:**
```
GET    /api/warranty/check/:serial       - Check warranty status
POST   /api/warranty/claims              - Create warranty claim
GET    /api/warranty/claims              - List claims
GET    /api/warranty/claims/:id          - Get claim details
PUT    /api/warranty/claims/:id          - Update claim
POST   /api/warranty/claims/:id/approve  - Approve claim
POST   /api/warranty/claims/:id/reject   - Reject claim
POST   /api/warranty/extended            - Sell extended warranty
GET    /api/warranty/extended/expiring   - Get expiring warranties
POST   /api/rma/requests                 - Create RMA request
GET    /api/rma/requests                 - List RMA requests
PUT    /api/rma/requests/:id             - Update RMA
POST   /api/rma/requests/:id/approve     - Approve RMA
POST   /api/rma/requests/:id/receive     - Receive returned item
GET    /api/warranty/reports/claims      - Warranty claims report
GET    /api/warranty/reports/defects     - Defective product analysis
```

---

### Feature 5: Barcode Generation & Label Printing

**Status:** ❌ Not Implemented  
**Priority:** CRITICAL  
**Effort:** 3 days  

#### Functional Requirements
- [ ] Generate barcodes for products without manufacturer barcode
- [ ] Support EAN-13, UPC-A, Code-128, QR formats
- [ ] Print barcode labels (various sizes)
- [ ] Batch label printing for new stock
- [ ] Label template designer
- [ ] Print preview with adjustment
- [ ] Thermal printer support (4x6, 4x3, 2x1 inches)

**Database Schema:**
```prisma
model BarcodeTemplate {
  id           String   @id @default(uuid())
  name         String   // "Standard Price Label", "Shelf Label"
  width        Decimal  // Width in inches (e.g., 4.0, 2.0)
  height       Decimal  // Height in inches (e.g., 6.0, 3.0, 1.0)
  format       String   // "EAN-13", "UPC-A", "Code-128", "QR"
  layout       String   // JSON layout configuration
  showProductName Boolean @default(true)
  showPrice    Boolean  @default(true)
  showSku      Boolean  @default(true)
  fontSize     Decimal  @default(12)
  isActive     Boolean  @default(true)
  isDefault    Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model PrintedLabel {
  id           String   @id @default(uuid())
  productId    String
  templateId   String
  barcodeData  String
  printedAt    DateTime @default(now())
  printedBy    String   // User ID
  quantity     Int      @default(1)
  printerName  String?
  product      Product  @relation(fields: [productId], references: [id])
  template     BarcodeTemplate @relation(fields: [templateId], references: [id])
}
```

**API Endpoints:**
```
POST   /api/barcodes/generate            - Generate barcode for product
POST   /api/barcodes/print               - Print labels (batch)
GET    /api/barcodes/templates           - List templates
POST   /api/barcodes/templates           - Create template
PUT    /api/barcodes/templates/:id       - Update template
DELETE /api/barcodes/templates/:id       - Delete template
GET    /api/barcodes/preview/:productId  - Preview label
GET    /api/barcodes/batch               - Generate batch labels
```

**UI Components:**
- Barcode Generator Modal
- Label Print Dialog with Preview
- Template Designer
- Batch Print Queue
- Printer Configuration

---

### CATEGORY 2: FINANCIAL (4 Features)

---

### Feature 6: Expense Tracking

**Status:** ❌ Not Implemented  
**Priority:** CRITICAL  
**Effort:** 5 days  

#### Functional Requirements
- [ ] Record expenses with categories
- [ ] Recurring expenses (rent, utilities)
- [ ] Receipt attachment (file upload)
- [ ] Approval workflow for expenses
- [ ] Payment tracking (paid/unpaid)
- [ ] Expense reports by category/period
- [ ] Budget vs actual comparison

**Database Schema:**
```prisma
model Expense {
  id              String   @id @default(uuid())
  expenseNumber   String   @unique
  categoryId      String
  vendor          String?
  amount          Decimal
  taxAmount       Decimal  @default(0)
  totalAmount     Decimal
  paymentMethod   String?  // "cash", "card", "bank_transfer", "credit_card", "pending"
  expenseDate     DateTime
  dueDate         DateTime?
  paidDate        DateTime?
  status          String   // "draft", "pending", "approved", "paid", "rejected"
  description     String
  receiptUrl      String?
  receiptData     String?  // Base64 encoded receipt image
  approvedBy      String?
  approvedAt      DateTime?
  rejectedBy      String?
  rejectedAt      DateTime?
  rejectionReason String?
  recurring       Boolean  @default(false)
  recurringPattern String? // "daily", "weekly", "monthly", "yearly"
  nextOccurrence  DateTime?
  tags            String?  // JSON array of tags
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  category        ExpenseCategory @relation(fields: [categoryId], references: [id])
  attachments     ExpenseAttachment[]
}

model ExpenseCategory {
  id              String   @id @default(uuid())
  name            String
  code            String   @unique
  parentCategoryId String?
  parent          ExpenseCategory? @relation("ExpenseCategoryHierarchy", fields: [parentCategoryId], references: [id])
  children        ExpenseCategory[] @relation("ExpenseCategoryHierarchy")
  description     String?
  isActive        Boolean  @default(true)
  budgetAmount    Decimal?
  budgetPeriod    String?  // "monthly", "quarterly", "yearly"
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  expenses        Expense[]
}

model ExpenseAttachment {
  id           String   @id @default(uuid())
  expenseId    String
  fileName     String
  fileType     String   // "receipt", "invoice", "contract", "other"
  fileUrl      String
  fileSize     Int      // In bytes
  uploadedBy   String
  uploadedAt   DateTime @default(now())
  expense      Expense  @relation(fields: [expenseId], references: [id], onDelete: Cascade)
}
```

**API Endpoints:**
```
GET    /api/expenses                     - List expenses
POST   /api/expenses                     - Create expense
GET    /api/expenses/:id                 - Get expense details
PUT    /api/expenses/:id                 - Update expense
DELETE /api/expenses/:id                 - Delete expense
POST   /api/expenses/:id/approve         - Approve expense
POST   /api/expenses/:id/reject          - Reject expense
POST   /api/expenses/:id/attachments     - Upload receipt
GET    /api/expenses/categories          - List categories
POST   /api/expenses/categories          - Create category
GET    /api/expenses/reports/summary     - Expense summary
GET    /api/expenses/reports/by-category - Category breakdown
GET    /api/expenses/reports/budget-variance - Budget vs actual
GET    /api/expenses/recurring           - Recurring expenses
```

---

### Feature 7: Tax Management & Reports

**Status:** ❌ Not Implemented  
**Priority:** CRITICAL  
**Effort:** 4 days  

#### Functional Requirements
- [ ] Multiple tax rate configuration
- [ ] Product/category-specific tax rates
- [ ] Customer tax exemptions
- [ ] Automatic tax calculation at POS
- [ ] Tax-inclusive pricing option
- [ ] Tax reports for filing
- [ ] Tax-exempt sales tracking

**Database Schema:**
```prisma
model TaxRate {
  id              String   @id @default(uuid())
  name            String   // "Standard VAT", "Reduced Rate", "Zero Rate"
  code            String   @unique
  rate            Decimal  // Percentage (e.g., 19.00 for 19%)
  type            String   // "percentage", "fixed"
  fixedAmount     Decimal? // For fixed amount taxes
  applicableTo    String   @default("all") // "all", "category", "product"
  categoryId      String?
  productId       String?
  region          String?  // For region-specific taxes
  isActive        Boolean  @default(true)
  effectiveFrom   DateTime @default(now())
  effectiveUntil  DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model TaxExemption {
  id              String   @id @default(uuid())
  customerId      String
  certificateNumber String
  exemptionType   String   // "resale", "nonprofit", "government", "other"
  validFrom       DateTime
  validUntil      DateTime
  documentUrl     String?
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  customer        Customer @relation(fields: [customerId], references: [id])
}

model TaxReport {
  id              String   @id @default(uuid())
  reportNumber    String   @unique
  period          String   // "monthly", "quarterly", "yearly"
  periodStart     DateTime
  periodEnd       DateTime
  generatedAt     DateTime @default(now())
  generatedBy     String
  totalSales      Decimal
  taxableSales    Decimal
  nonTaxableSales Decimal
  taxCollected    Decimal
  taxByRate       String   // JSON of tax rates and amounts
  exemptSales     Decimal
  status          String   // "draft", "finalized", "filed"
  filedAt         DateTime?
  notes           String?
}
```

**API Endpoints:**
```
GET    /api/tax/rates                    - List tax rates
POST   /api/tax/rates                    - Create tax rate
PUT    /api/tax/rates/:id                - Update tax rate
DELETE /api/tax/rates/:id                - Delete tax rate
GET    /api/tax/exemptions               - List exemptions
POST   /api/tax/exemptions               - Create exemption
PUT    /api/tax/exemptions/:id           - Update exemption
POST   /api/tax/calculate                - Calculate tax for cart
GET    /api/tax/reports/summary          - Tax summary report
GET    /api/tax/reports/by-rate          - Tax by rate report
GET    /api/tax/reports/exempt           - Exempt sales report
POST   /api/tax/reports/generate         - Generate tax report
```

---

### Feature 8: Profit & Loss Statements

**Status:** ❌ Not Implemented  
**Priority:** CRITICAL  
**Effort:** 3 days  

#### Functional Requirements
- [ ] Generate P&L by period (monthly, quarterly, yearly)
- [ ] Revenue breakdown (products, services, other)
- [ ] COGS calculation
- [ ] Operating expenses breakdown
- [ ] Gross profit and net profit calculation
- [ ] Comparison with prior periods
- [ ] Export to PDF/Excel
- [ ] Drill-down to transaction details

**Database Schema:**
```prisma
model ProfitLossReport {
  id              String   @id @default(uuid())
  reportNumber    String   @unique
  period          String   // "monthly", "quarterly", "yearly"
  periodStart     DateTime
  periodEnd       DateTime
  generatedAt     DateTime @default(now())
  generatedBy     String
  // Revenue
  productRevenue  Decimal
  serviceRevenue  Decimal
  otherRevenue    Decimal
  totalRevenue    Decimal
  // COGS
  openingInventory Decimal
  purchases       Decimal
  closingInventory Decimal
  costOfGoodsSold Decimal
  // Gross Profit
  grossProfit     Decimal
  grossMargin     Decimal  // Percentage
  // Operating Expenses
  operatingExpenses String  // JSON of expense categories and amounts
  totalOperatingExpenses Decimal
  // Operating Profit
  operatingProfit Decimal
  operatingMargin Decimal  // Percentage
  // Other Income/Expenses
  otherIncome     Decimal
  otherExpenses   Decimal
  // Net Profit
  netProfit       Decimal
  netMargin       Decimal  // Percentage
  // Comparison
  priorPeriodRevenue Decimal?
  priorPeriodProfit  Decimal?
  growthPercentage   Decimal?
  status            String  // "draft", "finalized"
  notes             String?
}
```

**API Endpoints:**
```
GET    /api/reports/profit-loss          - Generate P&L report
GET    /api/reports/profit-loss/:id      - Get saved report
POST   /api/reports/profit-loss/generate - Generate new report
GET    /api/reports/profit-loss/comparison - Period comparison
GET    /api/reports/profit-loss/export/:id - Export PDF/Excel
GET    /api/reports/income-statement     - Income statement (alias)
```

---

### Feature 9: Commission Payouts

**Status:** ⚠️ Partially Implemented  
**Priority:** HIGH  
**Effort:** 3 days  

#### Current State
- `Commission` model exists
- Linked to Employee and Sale
- Missing: payout processing, tracking, reports

#### Required Enhancements

**Functional Requirements:**
- [ ] Commission calculation rules (percentage, tiered, flat)
- [ ] Commission tracking per sale
- [ ] Payout processing (mark as paid)
- [ ] Payout history
- [ ] Commission reports by employee/period
- [ ] Advance commission (draw against commission)
- [ ] Commission adjustments

**Database Enhancements:**
```prisma
// Enhance existing Commission model
model Commission {
  // ... existing fields ...
  calculationMethod String @default("percentage") // "percentage", "tiered", "flat"
  rate              Decimal // Commission rate
  saleAmount        Decimal // Total sale amount
  commissionAmount  Decimal // Calculated commission
  isPaid            Boolean @default(false)
  paidAt            DateTime?
  paidVia           String? // "cash", "bank_transfer", "added_to_salary"
  payoutReference   String? // Bank reference, check number
  adjustedAmount    Decimal? // For manual adjustments
  adjustmentReason  String?
  adjustedBy        String?
  adjustedAt        DateTime?
  notes             String?
  // ... existing relations ...
  payout            CommissionPayout?
}

model CommissionPayout {
  id              String   @id @default(uuid())
  payoutNumber    String   @unique
  employeeId      String
  periodStart     DateTime
  periodEnd       DateTime
  totalCommission Decimal
  adjustments     Decimal  @default(0)
  advanceDeduction Decimal @default(0)
  netPayout       Decimal
  payoutMethod    String   // "cash", "bank_transfer", "added_to_salary"
  payoutDate      DateTime @default(now())
  payoutReference String?  // Bank reference, check number
  status          String   // "pending", "processed", "paid", "cancelled"
  approvedBy      String?
  approvedAt      DateTime?
  processedBy     String?
  notes           String?
  createdAt       DateTime @default(now())
  employee        Employee @relation(fields: [employeeId], references: [id])
  commissions     Commission[]
}

model CommissionAdvance {
  id              String   @id @default(uuid())
  employeeId      String
  amount          Decimal
  requestDate     DateTime @default(now())
  approvedDate    DateTime?
  deductedFrom    String?  // CommissionPayout ID
  deductedAt      DateTime?
  status          String   // "requested", "approved", "deducted", "cancelled"
  reason          String?
  approvedBy      String?
  notes           String?
  createdAt       DateTime @default(now())
  employee        Employee @relation(fields: [employeeId], references: [id])
}
```

**API Endpoints:**
```
GET    /api/commissions                  - List commissions
GET    /api/commissions/pending          - Pending commissions
POST   /api/commissions/calculate        - Calculate commission for sale
GET    /api/commissions/payouts          - List payouts
POST   /api/commissions/payouts          - Create payout
POST   /api/commissions/payouts/:id/process - Process payout
GET    /api/commissions/advances         - List advances
POST   /api/commissions/advances         - Request advance
POST   /api/commissions/advances/:id/approve - Approve advance
GET    /api/commissions/reports/by-employee - By employee report
GET    /api/commissions/reports/by-period  - By period report
```

---

### CATEGORY 3: SECURITY (3 Features)

---

### Feature 10: Advanced User Permissions

**Status:** ❌ Not Implemented (basic roles only)  
**Priority:** CRITICAL  
**Effort:** 5 days  

#### Functional Requirements
- [ ] Per-module CRUD permissions
- [ ] Per-field access control (hide cost price from cashiers)
- [ ] Per-location access
- [ ] Transaction limits (max discount, max refund)
- [ ] Custom role creation
- [ ] Role inheritance
- [ ] Permission audit trail

**Database Schema:**
```prisma
model Role {
  id              String   @id @default(uuid())
  name            String   @unique
  description     String?
  isSystem        Boolean  @default(false) // Cannot delete system roles
  isDefault       Boolean  @default(false) // Default role for new users
  permissions     String   // JSON permission matrix
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  users           User[]
}

model Permission {
  id              String   @id @default(uuid())
  module          String   // "products", "sales", "pos", "inventory", etc.
  action          String   // "create", "read", "update", "delete", "approve", "export"
  resource        String?  // Specific resource or "*" for all
  conditions      String?  // JSON conditional rules
  description     String?
  createdAt       DateTime @default(now())
  roles           Role[]   @relation("RolePermissions")
}

// Many-to-many relation
model RolePermission {
  id           String   @id @default(uuid())
  roleId       String
  permissionId String
  role         Role     @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@unique([roleId, permissionId])
}

// Enhance User model
model User {
  // ... existing fields ...
  roleId          String?
  role            Role?    @relation(fields: [roleId], references: [id])
  locationAccess  String?  // JSON array of location IDs or "*" for all
  transactionLimits String? // JSON of limits
  // ... existing relations ...
}
```

**Permission Matrix Structure:**
```json
{
  "products": {
    "create": true,
    "read": true,
    "update": true,
    "delete": false,
    "fields": {
      "costPrice": "admin_only",
      "sellingPrice": "all"
    }
  },
  "sales": {
    "create": true,
    "read": true,
    "update": false,
    "delete": false,
    "approve": false,
    "limits": {
      "maxDiscount": 10,
      "maxRefund": 100
    }
  },
  "pos": {
    "create": true,
    "read": true,
    "holdCart": true,
    "voidSale": false
  },
  "inventory": {
    "read": true,
    "adjust": false,
    "transfer": false
  }
}
```

**API Endpoints:**
```
GET    /api/permissions                  - List all permissions
GET    /api/permissions/modules          - List modules
POST   /api/permissions/create           - Create permission
GET    /api/roles                        - List roles
POST   /api/roles                        - Create role
PUT    /api/roles/:id                    - Update role
DELETE /api/roles/:id                    - Delete role
PUT    /api/roles/:id/permissions        - Update role permissions
GET    /api/users/:id/permissions        - Get user effective permissions
POST   /api/users/:id/permissions/check  - Check specific permission
```

**UI Components:**
- Role Management Page
- Permission Matrix Editor
- User Role Assignment
- Permission Check Utility

---

### Feature 11: Audit Logs

**Status:** ✅ Implemented  
**Priority:** CRITICAL (Enhancement)  
**Effort:** 1 day  

#### Current State
- `AuditLog` model exists
- Basic logging implemented
- Missing: enhanced filtering, export, retention policies

#### Required Enhancements

**Functional Requirements:**
- [ ] Enhanced filtering (date range, user, module, action)
- [ ] Export audit logs (CSV, PDF)
- [ ] Retention policy configuration
- [ ] Real-time audit feed
- [ ] Suspicious activity alerts
- [ ] Before/after value comparison view

**API Endpoints:**
```
GET    /api/audit-logs                   - List audit logs
GET    /api/audit-logs/:id               - Get log details
GET    /api/audit-logs/export            - Export logs
GET    /api/audit-logs/user/:userId      - User activity
GET    /api/audit-logs/entity/:entityType/:entityId - Entity history
GET    /api/audit-logs/suspicious        - Suspicious activity
POST   /api/audit-logs/retention         - Set retention policy
```

---

### Feature 12: Data Backup & Restore

**Status:** ❌ Not Implemented  
**Priority:** CRITICAL  
**Effort:** 4 days  

#### Functional Requirements
- [ ] Manual backup creation
- [ ] Scheduled automatic backups
- [ ] Backup to local storage
- [ ] Backup to cloud (optional)
- [ ] Backup encryption
- [ ] Restore from backup
- [ ] Backup verification
- [ ] Backup retention policy

**Database Schema:**
```prisma
model DataBackup {
  id              String   @id @default(uuid())
  backupNumber    String   @unique
  type            String   // "manual", "scheduled", "pre_update"
  status          String   // "pending", "in_progress", "completed", "failed", "restored"
  filePath        String
  fileSize        Int      // In bytes
  checksum        String   // SHA-256 for verification
  encrypted       Boolean  @default(true)
  encryptionKey   String?  // Encrypted key storage
  startedAt       DateTime?
  completedAt     DateTime?
  expiresAt       DateTime?
  restoredAt      DateTime?
  restoredBy      String?
  notes           String?
  createdAt       DateTime @default(now())
  createdBy       String
  metadata        String   // JSON of backup metadata
}

model BackupSchedule {
  id              String   @id @default(uuid())
  name            String
  frequency       String   // "daily", "weekly", "monthly"
  dayOfWeek       Int?     // 0-6 (Sunday-Saturday)
  dayOfMonth      Int?     // 1-31
  time            String   // "02:00" (24-hour format)
  retentionDays   Int      @default(30)
  destination     String   // "local", "cloud"
  cloudPath       String?
  isActive        Boolean  @default(true)
  lastRunAt       DateTime?
  nextRunAt       DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

**API Endpoints:**
```
POST   /api/backups                      - Create backup
GET    /api/backups                      - List backups
GET    /api/backups/:id                  - Get backup details
POST   /api/backups/:id/download         - Download backup
POST   /api/backups/:id/restore          - Restore from backup
DELETE /api/backups/:id                  - Delete backup
GET    /api/backups/schedules            - List schedules
POST   /api/backups/schedules            - Create schedule
PUT    /api/backups/schedules/:id        - Update schedule
DELETE /api/backups/schedules/:id        - Delete schedule
POST   /api/backups/verify/:id           - Verify backup integrity
```

**UI Components:**
- Backup Dashboard
- Create Backup Modal
- Restore Wizard
- Schedule Configuration
- Backup History

---

### CATEGORY 4: CUSTOMER EXPERIENCE (5 Features)

---

### Feature 13: Trade-In Management

**Status:** ❌ Not Implemented  
**Priority:** HIGH  
**Effort:** 5 days  

#### Functional Requirements
- [ ] Device evaluation form
- [ ] Condition grading (A/B/C/D/F)
- [ ] Automated valuation based on specs/condition
- [ ] Customer offer management
- [ ] Trade-in acceptance and payment
- [ ] Inventory addition for resale/parts
- [ ] Trade-in history per customer
- [ ] Profit analysis on resold trade-ins

**Database Schema:**
```prisma
model TradeIn {
  id              String   @id @default(uuid())
  tradeInNumber   String   @unique
  customerId      String?
  deviceId        String   // "Dell XPS 15 9520"
  deviceType      String   // "laptop", "desktop", "monitor", "tablet", "other"
  manufacturer    String?
  model           String?
  serialNumber    String?
  specifications  String   // JSON: CPU, RAM, Storage, GPU, etc.
  purchaseDate    DateTime?
  ageMonths       Int?
  condition       String   // "excellent", "good", "fair", "poor", "parts_only"
  conditionNotes  String?
  cosmeticIssues  String?  // "scratches", "dents", "cracks", "none"
  functionalIssues String? // "battery", "screen", "keyboard", "none"
  accessories     String?  // "charger", "box", "manual", "none"
  appraisalValue  Decimal
  offeredValue    Decimal
  acceptedValue   Decimal?
  paymentMethod   String?  // "cash", "store_credit", "discount_on_purchase"
  relatedSaleId   String?
  status          String   // "evaluated", "offer_made", "accepted", "rejected", "completed", "inventory_added"
  evaluatedBy     String
  inventoryAdded  Boolean  @default(false)
  inventoryProductId String?
  createdAt       DateTime @default(now())
  completedAt     DateTime?
  customer        Customer? @relation(fields: [customerId], references: [id])
}

model TradeInValuationRule {
  id              String   @id @default(uuid())
  deviceType      String
  baseValue       Decimal
  ageDepreciation String   // JSON: { "0-12": 0.8, "13-24": 0.6, "25-36": 0.4 }
  conditionMultiplier String // JSON: { "excellent": 1.0, "good": 0.8, "fair": 0.6, "poor": 0.4, "parts_only": 0.2 }
  demandMultiplier Decimal  @default(1.0)
  minValue        Decimal
  maxValue        Decimal
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

**API Endpoints:**
```
POST   /api/trade-ins/evaluate           - Evaluate device
GET    /api/trade-ins/valuation/:id      - Get valuation
POST   /api/trade-ins                    - Create trade-in
GET    /api/trade-ins                    - List trade-ins
GET    /api/trade-ins/:id                - Get trade-in details
PUT    /api/trade-ins/:id                - Update trade-in
POST   /api/trade-ins/:id/accept         - Accept trade-in
POST   /api/trade-ins/:id/reject         - Reject trade-in
POST   /api/trade-ins/:id/add-inventory  - Add to inventory
GET    /api/trade-ins/reports/profit     - Profit analysis
```

**UI Components:**
- Trade-In Evaluation Form
- Trade-In Dashboard
- Valuation Calculator
- Trade-In Detail Page

---

### Feature 14: Layaway/Payment Plans

**Status:** ❌ Not Implemented  
**Priority:** HIGH  
**Effort:** 6 days  

#### Functional Requirements
- [ ] Layaway plans (item held until paid)
- [ ] Installment plans (item delivered, pay over time)
- [ ] Custom plan configuration
- [ ] Down payment requirements
- [ ] Payment schedule generation
- [ ] Payment recording
- [ ] Late fee calculation
- [ ] Default handling
- [ ] Early payoff support
- [ ] Payment reminders

**Database Schema:**
```prisma
model PaymentPlan {
  id              String   @id @default(uuid())
  planNumber      String   @unique
  saleId          String
  customerId      String
  type            String   // "layaway", "installment"
  totalAmount     Decimal
  downPayment     Decimal
  downPaymentDate DateTime?
  balance         Decimal
  termDays        Int
  paymentFrequency String  // "weekly", "biweekly", "monthly"
  startDate       DateTime @default(now())
  endDate         DateTime
  status          String   // "active", "completed", "defaulted", "cancelled", "early_payoff"
  itemReleased    Boolean  @default(false) // For layaway
  itemReleaseDate DateTime?
  lateFeeRate     Decimal  @default(0) // Percentage
  totalLateFees   Decimal  @default(0)
  nextPaymentDue  DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  sale            Sale     @relation(fields: [saleId], references: [id])
  customer        Customer @relation(fields: [customerId], references: [id])
  payments        PaymentPlanPayment[]
  schedule        PaymentPlanSchedule[]
  reminders       PaymentPlanReminder[]
}

model PaymentPlanPayment {
  id              String   @id @default(uuid())
  planId          String
  amount          Decimal
  paymentDate     DateTime @default(now())
  method          String   // "cash", "card", "bank_transfer"
  reference       String?  // Transaction ID
  notes           String?
  receivedBy      String?  // User ID
  createdAt       DateTime @default(now())
  plan            PaymentPlan @relation(fields: [planId], references: [id], onDelete: Cascade)
}

model PaymentPlanSchedule {
  id              String   @id @default(uuid())
  planId          String
  dueNumber       Int      // Payment number (1, 2, 3...)
  dueDate         DateTime
  dueAmount       Decimal
  paidAmount      Decimal  @default(0)
  paidAt          DateTime?
  status          String   // "pending", "paid", "late", "partial", "waived"
  lateFee         Decimal  @default(0)
  notes           String?
  createdAt       DateTime @default(now())
  plan            PaymentPlan @relation(fields: [planId], references: [id], onDelete: Cascade)

  @@unique([planId, dueNumber])
}

model PaymentPlanReminder {
  id              String   @id @default(uuid())
  planId          String
  scheduleId      String?
  type            String   // "email", "sms", "whatsapp"
  content         String
  sentAt          DateTime @default(now())
  delivered       Boolean  @default(false)
  plan            PaymentPlan @relation(fields: [planId], references: [id], onDelete: Cascade)
}
```

**API Endpoints:**
```
POST   /api/payment-plans                - Create payment plan
GET    /api/payment-plans                - List payment plans
GET    /api/payment-plans/:id            - Get plan details
PUT    /api/payment-plans/:id            - Update plan
POST   /api/payment-plans/:id/payment    - Record payment
POST   /api/payment-plans/:id/release    - Release item (layaway)
POST   /api/payment-plans/:id/cancel     - Cancel plan
GET    /api/payment-plans/overdue        - Overdue payments
GET    /api/payment-plans/due-soon       - Payments due soon
POST   /api/payment-plans/:id/remind     - Send reminder
GET    /api/payment-plans/reports/outstanding - Outstanding balances
GET    /api/payment-plans/reports/defaulted - Defaulted plans
```

**UI Components:**
- Payment Plan Creation Wizard
- Payment Plan Dashboard
- Payment Recording Modal
- Payment Schedule View
- Overdue Payments Report

---

### Feature 15: Customer Quotes/Estimates

**Status:** ✅ Implemented  
**Priority:** HIGH (Enhancement)  
**Effort:** 2 days  

#### Current State
- `Quote` and `QuoteItem` models exist
- Basic CRUD functionality
- Missing: conversion to sale, email sending, follow-up

#### Required Enhancements

**Functional Requirements:**
- [ ] Convert quote to sale
- [ ] Email quote to customer
- [ ] Quote follow-up reminders
- [ ] Quote expiry handling
- [ ] Quote versioning
- [ ] Quote comparison

**API Endpoints:**
```
POST   /api/quotes/:id/convert           - Convert to sale
POST   /api/quotes/:id/email             - Email quote
POST   /api/quotes/:id/remind            - Send follow-up
GET    /api/quotes/expiring              - Expiring quotes
GET    /api/quotes/lost                  - Lost quotes analysis
```

---

### Feature 16: Email Receipts & Notifications

**Status:** ❌ Not Implemented  
**Priority:** CRITICAL  
**Effort:** 4 days  

#### Functional Requirements
- [ ] Email receipt on sale completion
- [ ] Email quote to customer
- [ ] Service status update emails
- [ ] Payment plan reminders
- [ ] Low stock alerts to managers
- [ ] Password reset emails
- [ ] Email template management
- [ ] SMTP configuration
- [ ] Email delivery tracking
- [ ] BCC to admin option

**Database Schema:**
```prisma
model EmailTemplate {
  id              String   @id @default(uuid())
  name            String   // "Receipt", "Quote", "Service Update"
  code            String   @unique // "RECEIPT", "QUOTE", "SERVICE_UPDATE"
  subject         String
  body            String   // HTML with placeholders
  variables       String   // JSON of available variables
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model EmailLog {
  id              String   @id @default(uuid())
  templateId      String?
  recipient       String
  cc              String?
  bcc             String?
  subject         String
  body            String
  status          String   // "pending", "sent", "delivered", "failed", "bounced"
  sentAt          DateTime?
  deliveredAt     DateTime?
  openedAt        DateTime?
  clickedAt       DateTime?
  errorMessage    String?
  retryCount      Int      @default(0)
  metadata        String?  // JSON of related entity info
  createdAt       DateTime @default(now())
  template        EmailTemplate? @relation(fields: [templateId], references: [id])
}

model EmailSetting {
  id              String   @id @default(uuid())
  smtpHost        String
  smtpPort        Int
  smtpSecure      Boolean  @default(true)
  smtpUser        String
  smtpPass        String   // Encrypted
  fromEmail       String
  fromName        String
  replyTo         String?
  bccAdmin        Boolean  @default(true)
  adminEmail      String?
  isActive        Boolean  @default(true)
  updatedAt       DateTime @updatedAt
}
```

**API Endpoints:**
```
GET    /api/email/templates              - List templates
PUT    /api/email/templates/:id          - Update template
GET    /api/email/settings               - Get email settings
PUT    /api/email/settings               - Update settings
POST   /api/email/test                   - Send test email
POST   /api/email/send                   - Send email
GET    /api/email/logs                   - List email logs
GET    /api/email/logs/:id               - Get log details
POST   /api/email/logs/:id/retry         - Retry failed email
```

**UI Components:**
- Email Template Editor
- Email Settings Configuration
- Email Log Viewer
- Test Email Dialog

---

### Feature 17: Customer Support Tickets

**Status:** ❌ Not Implemented  
**Priority:** HIGH  
**Effort:** 4 days  

#### Functional Requirements
- [ ] Create support tickets
- [ ] Ticket categorization
- [ ] Priority assignment
- [ ] Agent assignment
- [ ] Status workflow (Open → In Progress → Waiting Customer → Resolved → Closed)
- [ ] Internal notes
- [ ] Customer communication
- [ ] SLA tracking
- [ ] Ticket reports

**Database Schema:**
```prisma
model SupportTicket {
  id              String   @id @default(uuid())
  ticketNumber    String   @unique
  customerId      String?
  saleId          String?
  serviceRequestId String?
  category        String   // "general", "technical", "billing", "warranty", "complaint"
  priority        String   @default("medium") // "low", "medium", "high", "urgent"
  subject         String
  description     String
  status          String   @default("open") // "open", "in_progress", "waiting_customer", "resolved", "closed"
  assignedTo      String?  // User ID
  source          String   // "in_person", "phone", "email", "web"
  slaDeadline     DateTime?
  resolvedAt      DateTime?
  resolvedBy      String?
  resolution      String?
  satisfactionRating Int? // 1-5
  satisfactionNotes String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  customer        Customer? @relation(fields: [customerId], references: [id])
  sale            Sale?    @relation(fields: [saleId], references: [id])
  messages        SupportTicketMessage[]
  notes           SupportTicketNote[]
  statusHistory   SupportTicketStatusHistory[]
}

model SupportTicketMessage {
  id              String   @id @default(uuid())
  ticketId        String
  senderType      String   // "customer", "agent", "system"
  senderId        String?  // User ID or Customer ID
  content         String
  isInternal      Boolean  @default(false)
  createdAt       DateTime @default(now())
  ticket          SupportTicket @relation(fields: [ticketId], references: [id], onDelete: Cascade)
}

model SupportTicketNote {
  id              String   @id @default(uuid())
  ticketId        String
  userId          String
  content         String
  createdAt       DateTime @default(now())
  ticket          SupportTicket @relation(fields: [ticketId], references: [id], onDelete: Cascade)
}

model SupportTicketStatusHistory {
  id              String   @id @default(uuid())
  ticketId        String
  fromStatus      String?
  toStatus        String
  changedBy       String
  notes           String?
  createdAt       DateTime @default(now())
  ticket          SupportTicket @relation(fields: [ticketId], references: [id], onDelete: Cascade)
}
```

**API Endpoints:**
```
POST   /api/support/tickets              - Create ticket
GET    /api/support/tickets              - List tickets
GET    /api/support/tickets/:id          - Get ticket details
PUT    /api/support/tickets/:id          - Update ticket
POST   /api/support/tickets/:id/assign   - Assign to agent
POST   /api/support/tickets/:id/status   - Update status
POST   /api/support/tickets/:id/message  - Add message
POST   /api/support/tickets/:id/note     - Add internal note
POST   /api/support/tickets/:id/resolve  - Resolve ticket
GET    /api/support/tickets/my           - My assigned tickets
GET    /api/support/tickets/customer/:customerId - Customer tickets
GET    /api/support/reports/volume       - Ticket volume report
GET    /api/support/reports/sla          - SLA compliance report
GET    /api/support/reports/satisfaction - Satisfaction report
```

**UI Components:**
- Support Ticket Dashboard
- Ticket Detail Page
- Create Ticket Form
- Agent Work Queue
- Ticket Reports

---

## 🗄️ DATABASE SCHEMA DESIGN

### Summary of New Models

| Category | Models | Count |
|----------|--------|-------|
| Operations | SupplierContact, SupplierDocument, SupplierPerformance, SupplierProduct, ServiceDiagnostic, ServicePartUsed, ServiceLabor, ServiceStatusHistory, ServiceCommunication, WarrantyClaim, ExtendedWarranty, RMARequest, RMAItem, BarcodeTemplate, PrintedLabel | 15 |
| Financial | Expense, ExpenseCategory, ExpenseAttachment, TaxRate, TaxExemption, TaxReport, ProfitLossReport, CommissionPayout, CommissionAdvance | 9 |
| Security | Role, Permission, RolePermission, DataBackup, BackupSchedule | 5 |
| Customer | TradeIn, TradeInValuationRule, PaymentPlan, PaymentPlanPayment, PaymentPlanSchedule, PaymentPlanReminder, EmailTemplate, EmailLog, EmailSetting, SupportTicket, SupportTicketMessage, SupportTicketNote, SupportTicketStatusHistory | 13 |
| **Total** | | **42** |

### Schema Integration Strategy

**Approach:** Additive Only - No Breaking Changes

1. **New Models:** All 42 new models added to schema.prisma
2. **Enhanced Models:** Existing models extended with optional fields
3. **Relations:** All new relations use onDelete: Cascade
4. **Indexes:** Strategic indexes for performance
5. **Migrations:** Generated and tested incrementally

---

## 🔌 API ENDPOINT ARCHITECTURE

### Module Structure

```
/apps/api/src/modules/
├── suppliers/              # Feature 2
├── purchase-orders/        # Feature 1
├── service-repairs/        # Feature 3
├── warranty-rma/           # Feature 4
├── barcodes/               # Feature 5
├── expenses/               # Feature 6
├── tax-management/         # Feature 7
├── financial-reports/      # Feature 8
├── commissions/            # Feature 9 (enhancement)
├── permissions/            # Feature 10
├── audit-logs/             # Feature 11 (enhancement)
├── backups/                # Feature 12
├── trade-ins/              # Feature 13
├── layaway/                # Feature 14
├── quotes/                 # Feature 15 (enhancement)
├── email-notifications/    # Feature 16
└── support-tickets/        # Feature 17
```

### Module Structure Template

Each module follows this structure:
```
module-name/
├── module-name.module.ts
├── module-name.controller.ts
├── module-name.service.ts
├── dto/
│   ├── create-*.dto.ts
│   ├── update-*.dto.ts
│   └── response-*.dto.ts
├── entities/
│   └── *.entity.ts
├── guards/
│   └── *.guard.ts
└── tests/
    └── *.spec.ts
```

### Total API Endpoints: ~180

---

## 🎨 FRONTEND COMPONENT ARCHITECTURE

### New Pages

| Page | Component | Features |
|------|-----------|----------|
| Suppliers.tsx | Supplier management | List, CRUD, performance |
| PurchaseOrders.tsx | PO management | List, create, receive |
| ServiceRepairs.tsx | Service board | Kanban, detail, intake |
| WarrantyClaims.tsx | Warranty management | Claims, RMA |
| BarcodeGenerator.tsx | Barcode tools | Generate, print |
| Expenses.tsx | Expense tracking | List, CRUD, reports |
| TaxReports.tsx | Tax management | Rates, reports |
| FinancialStatements.tsx | P&L statements | Generate, export |
| Commissions.tsx | Commission mgmt | Payouts, advances |
| UserPermissions.tsx | Permission mgmt | Roles, matrix |
| AuditLogs.tsx | Audit viewer | Filter, export |
| DataBackup.tsx | Backup mgmt | Create, restore |
| TradeIns.tsx | Trade-in mgmt | Evaluate, track |
| LayawayPlans.tsx | Payment plans | Create, track |
| CustomerQuotes.tsx | Quote mgmt | Enhanced features |
| EmailTemplates.tsx | Email mgmt | Templates, logs |
| SupportTickets.tsx | Support desk | Tickets, reports |

### Component Library Additions

```
/apps/web/src/components/
├── common/
│   ├── DataTable.tsx
│   ├── SearchFilter.tsx
│   ├── StatusBadge.tsx
│   ├── DateRangePicker.tsx
│   └── ExportButton.tsx
├── forms/
│   ├── SupplierForm.tsx
│   ├── PurchaseOrderForm.tsx
│   ├── ServiceIntakeForm.tsx
│   ├── ExpenseForm.tsx
│   └── TradeInEvaluationForm.tsx
├── boards/
│   ├── ServiceKanban.tsx
│   └── TicketBoard.tsx
├── reports/
│   ├── FinancialReport.tsx
│   ├── TaxReport.tsx
│   └── PerformanceReport.tsx
└── modals/
    ├── BarcodePrintModal.tsx
    ├── PaymentPlanModal.tsx
    └── BackupRestoreModal.tsx
```

---

## 📅 IMPLEMENTATION TIMELINE

### Phase 1: Planning & Design (Week 1)

```
┌─────────────────────────────────────────────────────────────────┐
│  WEEK 1: PLANNING & DESIGN                                      │
├──────────────┬──────────────────────────────────────────────────┤
│  Day 1-2     │ Finalize specifications (this document)          │
│  Day 3       │ Database schema design complete                  │
│  Day 4       │ API endpoint design complete                     │
│  Day 5       │ UI wireframes complete                           │
└──────────────┴──────────────────────────────────────────────────┘
```

**Deliverables:**
- [x] This implementation plan
- [ ] Database schema finalized
- [ ] API endpoint documentation
- [ ] UI wireframes (Figma/Sketch)

---

### Phase 2: Database Foundation (Week 2)

```
┌─────────────────────────────────────────────────────────────────┐
│  WEEK 2: DATABASE FOUNDATION                                    │
├──────────────┬──────────────────────────────────────────────────┤
│  Day 1-2     │ Add new models to schema.prisma                  │
│  Day 3       │ Generate and test migrations                     │
│  Day 4       │ Seed initial data (templates, categories)        │
│  Day 5       │ Validate existing functionality                  │
└──────────────┴──────────────────────────────────────────────────┘
```

**Deliverables:**
- [ ] Updated schema.prisma
- [ ] Migration files
- [ ] Seed scripts
- [ ] Backward compatibility test results

---

### Phase 3: Backend Development (Weeks 3-8)

```
┌─────────────────────────────────────────────────────────────────┐
│  WEEKS 3-8: BACKEND DEVELOPMENT (6 weeks)                       │
├──────────────┬──────────────────────────────────────────────────┤
│  Week 3      │ Operations modules (1-5)                         │
│  Week 4      │ Operations modules continued + tests             │
│  Week 5      │ Financial modules (6-9)                          │
│  Week 6      │ Financial modules continued + tests              │
│  Week 7      │ Security modules (10-12)                         │
│  Week 8      │ Customer modules (13-17) + integration tests     │
└──────────────┴──────────────────────────────────────────────────┘
```

**Sprint Breakdown:**

| Sprint | Modules | Endpoints | Tests |
|--------|---------|-----------|-------|
| 3 | Suppliers, Purchase Orders | 25 | 50 |
| 4 | Service Repairs, Warranty, Barcodes | 35 | 70 |
| 5 | Expenses, Tax, Financial Reports | 25 | 50 |
| 6 | Commissions, Permissions, Audit | 20 | 40 |
| 7 | Backups, Trade-Ins, Layaway | 25 | 50 |
| 8 | Quotes, Email, Support + Integration | 30 | 60 |

**Deliverables:**
- [ ] 17 API modules
- [ ] ~180 endpoints
- [ ] ~320 unit/integration tests
- [ ] API documentation (Swagger)

---

### Phase 4: Frontend Development (Weeks 9-14)

```
┌─────────────────────────────────────────────────────────────────┐
│  WEEKS 9-14: FRONTEND DEVELOPMENT (6 weeks)                     │
├──────────────┬──────────────────────────────────────────────────┤
│  Week 9      │ Operations pages (1-5)                           │
│  Week 10     │ Operations pages continued + services            │
│  Week 11     │ Financial pages (6-9)                            │
│  Week 12     │ Security pages (10-12)                           │
│  Week 13     │ Customer pages (13-17)                           │
│  Week 14     │ Integration, polish, responsive design           │
└──────────────┴──────────────────────────────────────────────────┘
```

**Deliverables:**
- [ ] 17 new pages
- [ ] 30+ new components
- [ ] 17 service files
- [ ] Type definitions
- [ ] Responsive design

---

### Phase 5: Testing & Polish (Weeks 15-16)

```
┌─────────────────────────────────────────────────────────────────┐
│  WEEKS 15-16: TESTING & POLISH                                  │
├──────────────┬──────────────────────────────────────────────────┤
│  Week 15     │ Integration testing, performance testing         │
│  Week 16     │ Security audit, bug fixes, documentation         │
└──────────────┴──────────────────────────────────────────────────┘
```

**Testing Checklist:**
- [ ] Unit tests (all modules)
- [ ] Integration tests (API)
- [ ] E2E tests (critical paths)
- [ ] Performance tests (load testing)
- [ ] Security audit (OWASP)
- [ ] Cross-browser testing
- [ ] Cross-platform testing (Linux/Windows)
- [ ] User acceptance testing

**Deliverables:**
- [ ] Test reports
- [ ] Security audit report
- [ ] Performance benchmarks
- [ ] User documentation
- [ ] API documentation
- [ ] Deployment guide

---

## 👥 RESOURCE REQUIREMENTS

### Team Composition

| Role | Count | Allocation | Hours/Week | Total Hours |
|------|-------|------------|------------|-------------|
| Backend Developer | 2 | 100% | 80 | 960 |
| Frontend Developer | 2 | 100% | 80 | 960 |
| QA Engineer | 1 | 100% | 40 | 480 |
| DevOps Engineer | 1 | 50% | 20 | 240 |
| Technical Lead | 1 | 25% | 10 | 120 |
| **Total** | **7** | | **230** | **2,760** |

### Effort Distribution

```
┌─────────────────────────────────────────────────────────────────┐
│                    EFFORT DISTRIBUTION                          │
├─────────────────────────────────────────────────────────────────┤
│  Backend Development     ████████████████████░░░░  35% (960h)   │
│  Frontend Development    ████████████████████░░░░  35% (960h)   │
│  Testing & QA            ████████░░░░░░░░░░░░░░░░  17% (480h)   │
│  DevOps & Infrastructure ████░░░░░░░░░░░░░░░░░░░░   9% (240h)   │
│  Technical Leadership    ██░░░░░░░░░░░░░░░░░░░░░░   4% (120h)   │
└─────────────────────────────────────────────────────────────────┘
```

### Infrastructure Requirements

| Resource | Specification | Purpose |
|----------|---------------|---------|
| Development Servers | 4x VMs (4 CPU, 8GB RAM) | Dev environments |
| CI/CD Pipeline | GitHub Actions/GitLab CI | Automated testing |
| Test Database | Isolated SQLite/PostgreSQL | Integration tests |
| Staging Environment | 1x VM (4 CPU, 8GB RAM) | UAT testing |
| Code Repository | Git (GitHub/GitLab) | Version control |

---

## ⚠️ RISK ASSESSMENT

### Risk Matrix

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Breaking existing functionality | Medium | High | Comprehensive test suite, backward compatibility checks |
| Scope creep | High | Medium | Strict change control, phased delivery |
| Resource availability | Low | High | Cross-training, documentation |
| Integration complexity | Medium | Medium | API-first design, contract testing |
| Performance degradation | Low | High | Load testing, optimization sprints |
| Security vulnerabilities | Medium | High | Security audit, OWASP compliance |
| Timeline slippage | Medium | Medium | Buffer time, priority-based cuts |

### Mitigation Strategies

1. **Backward Compatibility:**
   - All existing tests must pass
   - No breaking changes to existing APIs
   - Database migrations must be reversible

2. **Quality Assurance:**
   - Definition of Done enforced
   - Code review required for all PRs
   - Automated testing in CI/CD

3. **Risk Monitoring:**
   - Weekly risk review meetings
   - Early warning indicators tracked
   - Contingency plans prepared

---

## ✅ QUALITY GATES

### Definition of Done

Every feature must meet these criteria before merge:

**Code Quality:**
- [ ] Linted (no warnings or errors)
- [ ] Formatted (Prettier)
- [ ] Type-safe (strict TypeScript)
- [ ] Documented (JSDoc, README)

**Testing:**
- [ ] Unit tests written and passing
- [ ] Integration tests written and passing
- [ ] Test coverage > 80%

**Security:**
- [ ] No hardcoded secrets
- [ ] Input validation implemented
- [ ] SQL injection prevention
- [ ] XSS prevention

**Performance:**
- [ ] Database queries optimized
- [ ] N+1 queries eliminated
- [ ] Response time < 500ms

**Documentation:**
- [ ] API documentation updated
- [ ] User guide updated
- [ ] Changelog updated

---

## 🔧 POS ISSUE RESOLUTION

### Issue: "Failed to Initialize Cart"

**Root Cause:** User must be logged in to access POS

**Status:** ✅ FIXED

**Solution Implemented:**
1. Added login check in POS.tsx
2. Better error handling for 401 responses
3. Auto-redirect to login on authentication failure
4. Clear error messages to users

**Files Modified:**
- `/apps/web/src/pages/POS.tsx`

**Verification:**
```bash
# Test POS when logged out
1. Clear browser cache
2. Navigate to /pos
3. Should see "Please login to access POS"
4. Auto-redirect to /login after 2 seconds

# Test POS when logged in
1. Login with admin@pcshop.com / admin123
2. Navigate to /pos
3. Cart should initialize successfully
4. Can add products and checkout
```

---

## 📊 SUCCESS METRICS

### Project Success Criteria

| Metric | Target | Measurement |
|--------|--------|-------------|
| Feature completion | 17/17 | Feature checklist |
| Backward compatibility | 100% | Existing test suite |
| Code coverage | > 80% | Coverage reports |
| API response time | < 500ms | Performance tests |
| Bug count at launch | < 10 critical | QA reports |
| User acceptance | > 90% | UAT feedback |

### Post-Launch Metrics

| Metric | Target | Timeline |
|--------|--------|----------|
| System uptime | > 99.5% | Monthly |
| User satisfaction | > 4.5/5 | Quarterly |
| Feature adoption | > 80% | 3 months |
| Support tickets | < 5/week | 1 month |

---

## 📝 APPENDICES

### Appendix A: Database Migration Strategy

```bash
# Step 1: Backup existing database
cp prisma/dev.db prisma/dev.db.backup

# Step 2: Add new models to schema.prisma

# Step 3: Generate migration
npx prisma migrate dev --name add_17_features

# Step 4: Test migration
npx prisma migrate status

# Step 5: Apply to production
npx prisma migrate deploy
```

### Appendix B: API Versioning

All new endpoints follow this pattern:
```
/api/v1/{module}/{resource}
```

Existing endpoints remain unchanged for backward compatibility.

### Appendix C: Environment Variables

```bash
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-password

# Backup Configuration
BACKUP_PATH=/backups
BACKUP_ENCRYPTION_KEY=your-key
BACKUP_RETENTION_DAYS=30

# Feature Flags
ENABLE_TRADE_INS=true
ENABLE_LAYAWAY=true
ENABLE_EMAIL_NOTIFICATIONS=true
```

---

## 🎯 APPROVAL & SIGN-OFF

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Project Sponsor | | | |
| Technical Lead | | | |
| Backend Lead | | | |
| Frontend Lead | | | |
| QA Lead | | | |

---

**Document Status:** ✅ READY FOR EXECUTION  
**Last Updated:** March 9, 2026  
**Next Review:** Week 1 Completion  

---

*This document is the authoritative implementation plan for the 17 critical features. Any changes must be approved by the Technical Lead and documented in the change log.*
