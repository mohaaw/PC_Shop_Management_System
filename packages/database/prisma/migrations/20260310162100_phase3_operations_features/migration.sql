/*
  Warnings:

  - You are about to drop the column `notes` on the `ServiceRequest` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "SupplierContact" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupplierContact_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupplierDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "validFrom" DATETIME,
    "validUntil" DATETIME,
    "uploadedBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupplierDocument_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupplierPerformance" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "periodStart" DATETIME NOT NULL,
    "periodEnd" DATETIME NOT NULL,
    "totalPOs" INTEGER NOT NULL DEFAULT 0,
    "onTimeDeliveries" INTEGER NOT NULL DEFAULT 0,
    "lateDeliveries" INTEGER NOT NULL DEFAULT 0,
    "defectiveItems" INTEGER NOT NULL DEFAULT 0,
    "totalItems" INTEGER NOT NULL DEFAULT 0,
    "score" DECIMAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupplierPerformance_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupplierProduct" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "supplierSku" TEXT NOT NULL,
    "costPrice" DECIMAL NOT NULL DEFAULT 0,
    "leadTimeDays" INTEGER NOT NULL DEFAULT 7,
    "minOrderQty" INTEGER NOT NULL DEFAULT 1,
    "isPreferred" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SupplierProduct_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SupplierProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ServiceDiagnostic" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceRequestId" TEXT NOT NULL,
    "technicianId" TEXT,
    "findings" TEXT NOT NULL,
    "recommendedAction" TEXT NOT NULL,
    "estimatedTime" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ServiceDiagnostic_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ServicePartUsed" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceRequestId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitCost" DECIMAL NOT NULL,
    "unitPrice" DECIMAL NOT NULL,
    "totalPrice" DECIMAL NOT NULL,
    "installed" BOOLEAN NOT NULL DEFAULT false,
    "installedAt" DATETIME,
    "technicianId" TEXT,
    "inventoryId" TEXT,
    "serialNumberId" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ServicePartUsed_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ServicePartUsed_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ServiceLabor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceRequestId" TEXT NOT NULL,
    "technicianId" TEXT,
    "technicianName" TEXT,
    "activity" TEXT NOT NULL,
    "description" TEXT,
    "timeSpent" INTEGER NOT NULL,
    "rate" DECIMAL NOT NULL,
    "totalCost" DECIMAL NOT NULL,
    "billable" BOOLEAN NOT NULL DEFAULT true,
    "completedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ServiceLabor_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ServiceStatusHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceRequestId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "changedBy" TEXT NOT NULL,
    "changedByRole" TEXT,
    "notes" TEXT,
    "customerNotified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ServiceStatusHistory_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ServiceCommunication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceRequestId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "sentBy" TEXT,
    "sentAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "delivered" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "ServiceCommunication_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WarrantyClaim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "claimNumber" TEXT NOT NULL,
    "serialNumberId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "saleId" TEXT,
    "issue" TEXT NOT NULL,
    "claimType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "claimDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedDate" DATETIME,
    "resolution" TEXT,
    "isManufacturer" BOOLEAN NOT NULL DEFAULT false,
    "manufacturerRMA" TEXT,
    "shippingLabel" TEXT,
    "trackingNumber" TEXT,
    "inspectionNotes" TEXT,
    "inspectedBy" TEXT,
    "inspectedAt" DATETIME,
    "refundAmount" DECIMAL,
    "replacementProductId" TEXT,
    "replacementSaleId" TEXT,
    "notes" TEXT,
    "fraudScore" INTEGER NOT NULL DEFAULT 0,
    "fraudFlags" TEXT,
    "isFraudulent" BOOLEAN NOT NULL DEFAULT false,
    "fraudReviewBy" TEXT,
    "fraudReviewAt" DATETIME,
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "approvalNotes" TEXT,
    "customerNotified" BOOLEAN NOT NULL DEFAULT false,
    "notificationSentAt" DATETIME,
    "purchaseDate" DATETIME,
    "warrantyStart" DATETIME,
    "warrantyEnd" DATETIME,
    "daysSincePurchase" INTEGER,
    "isWithinWarranty" BOOLEAN NOT NULL DEFAULT true,
    "warrantySource" TEXT,
    "claimHistory" TEXT,
    "priorClaims" INTEGER NOT NULL DEFAULT 0,
    "laborCost" DECIMAL NOT NULL DEFAULT 0,
    "partsCost" DECIMAL NOT NULL DEFAULT 0,
    "shippingCost" DECIMAL NOT NULL DEFAULT 0,
    "totalCost" DECIMAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "WarrantyClaim_serialNumberId_fkey" FOREIGN KEY ("serialNumberId") REFERENCES "SerialNumber" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WarrantyClaim_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WarrantyClaim_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WarrantyPartUsed" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "warrantyId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitCost" DECIMAL NOT NULL,
    "unitPrice" DECIMAL NOT NULL,
    "totalPrice" DECIMAL NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WarrantyPartUsed_warrantyId_fkey" FOREIGN KEY ("warrantyId") REFERENCES "WarrantyClaim" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WarrantyPartUsed_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WarrantyLabor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "warrantyId" TEXT NOT NULL,
    "technicianId" TEXT,
    "technicianName" TEXT,
    "activity" TEXT NOT NULL,
    "description" TEXT,
    "timeSpent" INTEGER NOT NULL,
    "rate" DECIMAL NOT NULL,
    "totalCost" DECIMAL NOT NULL,
    "billable" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WarrantyLabor_warrantyId_fkey" FOREIGN KEY ("warrantyId") REFERENCES "WarrantyClaim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WarrantyStatusHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "warrantyId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "changedBy" TEXT NOT NULL,
    "changedByRole" TEXT,
    "notes" TEXT,
    "customerNotified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WarrantyStatusHistory_warrantyId_fkey" FOREIGN KEY ("warrantyId") REFERENCES "WarrantyClaim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ExtendedWarranty" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "saleId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "serialNumberId" TEXT NOT NULL,
    "originalMonths" INTEGER NOT NULL,
    "extendedMonths" INTEGER NOT NULL,
    "totalMonths" INTEGER NOT NULL,
    "cost" DECIMAL NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "terms" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'store',
    "providerName" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "claimed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ExtendedWarranty_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExtendedWarranty_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExtendedWarranty_serialNumberId_fkey" FOREIGN KEY ("serialNumberId") REFERENCES "SerialNumber" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RMARequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rmaNumber" TEXT NOT NULL,
    "saleId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "requestedDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedDate" DATETIME,
    "approvedBy" TEXT,
    "approvalNotes" TEXT,
    "rejectedDate" DATETIME,
    "rejectedBy" TEXT,
    "rejectionReason" TEXT,
    "receivedDate" DATETIME,
    "receivedBy" TEXT,
    "processedDate" DATETIME,
    "processedBy" TEXT,
    "resolution" TEXT,
    "refundAmount" DECIMAL,
    "refundMethod" TEXT,
    "replacementSaleId" TEXT,
    "shippingLabel" TEXT,
    "trackingNumber" TEXT,
    "carrier" TEXT,
    "shippingCost" DECIMAL NOT NULL DEFAULT 0,
    "restockingFee" DECIMAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "customerNotes" TEXT,
    "internalNotes" TEXT,
    "fraudScore" INTEGER NOT NULL DEFAULT 0,
    "fraudFlags" TEXT,
    "isFraudulent" BOOLEAN NOT NULL DEFAULT false,
    "expectedBy" DATETIME,
    "slaDeadline" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "RMARequest_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RMARequest_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RMAItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rmaId" TEXT NOT NULL,
    "saleItemId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "condition" TEXT NOT NULL,
    "defectDescription" TEXT,
    "refundAmount" DECIMAL NOT NULL,
    "restocked" BOOLEAN NOT NULL DEFAULT false,
    "restockedAt" DATETIME,
    "restockedBy" TEXT,
    "disposition" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RMAItem_rmaId_fkey" FOREIGN KEY ("rmaId") REFERENCES "RMARequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RMAStatusHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rmaId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "changedBy" TEXT NOT NULL,
    "changedByRole" TEXT,
    "notes" TEXT,
    "customerNotified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RMAStatusHistory_rmaId_fkey" FOREIGN KEY ("rmaId") REFERENCES "RMARequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BarcodeTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "width" DECIMAL NOT NULL DEFAULT 4,
    "height" DECIMAL NOT NULL DEFAULT 3,
    "format" TEXT NOT NULL DEFAULT 'Code-128',
    "layout" TEXT NOT NULL,
    "showProductName" BOOLEAN NOT NULL DEFAULT true,
    "showPrice" BOOLEAN NOT NULL DEFAULT true,
    "showSku" BOOLEAN NOT NULL DEFAULT true,
    "fontSize" DECIMAL NOT NULL DEFAULT 12,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PrintedLabel" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "barcodeData" TEXT NOT NULL,
    "printedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "printedBy" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "printerName" TEXT,
    CONSTRAINT "PrintedLabel_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PrintedLabel_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "BarcodeTemplate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ExpenseCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "parentCategoryId" TEXT,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "budgetAmount" DECIMAL,
    "budgetPeriod" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ExpenseCategory_parentCategoryId_fkey" FOREIGN KEY ("parentCategoryId") REFERENCES "ExpenseCategory" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Expense" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "expenseNumber" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "vendor" TEXT,
    "amount" DECIMAL NOT NULL,
    "taxAmount" DECIMAL NOT NULL DEFAULT 0,
    "totalAmount" DECIMAL NOT NULL,
    "paymentMethod" TEXT,
    "expenseDate" DATETIME NOT NULL,
    "dueDate" DATETIME,
    "paidDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "description" TEXT NOT NULL,
    "receiptUrl" TEXT,
    "receiptData" TEXT,
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "rejectedBy" TEXT,
    "rejectedAt" DATETIME,
    "rejectionReason" TEXT,
    "recurring" BOOLEAN NOT NULL DEFAULT false,
    "recurringPattern" TEXT,
    "nextOccurrence" DATETIME,
    "tags" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Expense_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ExpenseCategory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ExpenseAttachment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "expenseId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ExpenseAttachment_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES "Expense" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TaxRate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "rate" DECIMAL NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'percentage',
    "fixedAmount" DECIMAL,
    "applicableTo" TEXT NOT NULL DEFAULT 'all',
    "categoryId" TEXT,
    "productId" TEXT,
    "region" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "effectiveFrom" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "effectiveUntil" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TaxExemption" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "customerId" TEXT NOT NULL,
    "certificateNumber" TEXT NOT NULL,
    "exemptionType" TEXT NOT NULL,
    "validFrom" DATETIME NOT NULL,
    "validUntil" DATETIME NOT NULL,
    "documentUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TaxExemption_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TaxReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reportNumber" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "periodStart" DATETIME NOT NULL,
    "periodEnd" DATETIME NOT NULL,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "generatedBy" TEXT NOT NULL,
    "totalSales" DECIMAL NOT NULL,
    "taxableSales" DECIMAL NOT NULL,
    "nonTaxableSales" DECIMAL NOT NULL,
    "taxCollected" DECIMAL NOT NULL,
    "taxByRate" TEXT NOT NULL,
    "exemptSales" DECIMAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "filedAt" DATETIME,
    "notes" TEXT
);

-- CreateTable
CREATE TABLE "ProfitLossReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reportNumber" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "periodStart" DATETIME NOT NULL,
    "periodEnd" DATETIME NOT NULL,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "generatedBy" TEXT NOT NULL,
    "productRevenue" DECIMAL NOT NULL DEFAULT 0,
    "serviceRevenue" DECIMAL NOT NULL DEFAULT 0,
    "otherRevenue" DECIMAL NOT NULL DEFAULT 0,
    "totalRevenue" DECIMAL NOT NULL DEFAULT 0,
    "openingInventory" DECIMAL NOT NULL DEFAULT 0,
    "purchases" DECIMAL NOT NULL DEFAULT 0,
    "closingInventory" DECIMAL NOT NULL DEFAULT 0,
    "costOfGoodsSold" DECIMAL NOT NULL DEFAULT 0,
    "grossProfit" DECIMAL NOT NULL DEFAULT 0,
    "grossMargin" DECIMAL NOT NULL DEFAULT 0,
    "operatingExpenses" TEXT NOT NULL,
    "totalOperatingExpenses" DECIMAL NOT NULL DEFAULT 0,
    "operatingProfit" DECIMAL NOT NULL DEFAULT 0,
    "operatingMargin" DECIMAL NOT NULL DEFAULT 0,
    "otherIncome" DECIMAL NOT NULL DEFAULT 0,
    "otherExpenses" DECIMAL NOT NULL DEFAULT 0,
    "netProfit" DECIMAL NOT NULL DEFAULT 0,
    "netMargin" DECIMAL NOT NULL DEFAULT 0,
    "priorPeriodRevenue" DECIMAL,
    "priorPeriodProfit" DECIMAL,
    "growthPercentage" DECIMAL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "notes" TEXT
);

-- CreateTable
CREATE TABLE "CommissionPayout" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "payoutNumber" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "periodStart" DATETIME NOT NULL,
    "periodEnd" DATETIME NOT NULL,
    "totalCommission" DECIMAL NOT NULL,
    "adjustments" DECIMAL NOT NULL DEFAULT 0,
    "advanceDeduction" DECIMAL NOT NULL DEFAULT 0,
    "netPayout" DECIMAL NOT NULL,
    "payoutMethod" TEXT NOT NULL,
    "payoutDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payoutReference" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "processedBy" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CommissionPayout_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommissionAdvance" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "amount" DECIMAL NOT NULL,
    "requestDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedDate" DATETIME,
    "deductedFrom" TEXT,
    "deductedAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'requested',
    "reason" TEXT,
    "approvedBy" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CommissionAdvance_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "permissions" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "module" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resource" TEXT,
    "conditions" TEXT,
    "description" TEXT,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "PermissionSet" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "permissions" TEXT NOT NULL,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "roleId" TEXT,
    CONSTRAINT "PermissionSet_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DataBackup" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "backupNumber" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "filePath" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL DEFAULT 0,
    "checksum" TEXT,
    "encrypted" BOOLEAN NOT NULL DEFAULT true,
    "encryptionKey" TEXT,
    "startedAt" DATETIME,
    "completedAt" DATETIME,
    "expiresAt" DATETIME,
    "restoredAt" DATETIME,
    "restoredBy" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "metadata" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "BackupSchedule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "dayOfWeek" INTEGER,
    "dayOfMonth" INTEGER,
    "time" TEXT NOT NULL,
    "retentionDays" INTEGER NOT NULL DEFAULT 30,
    "destination" TEXT NOT NULL,
    "cloudPath" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastRunAt" DATETIME,
    "nextRunAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TradeIn" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tradeInNumber" TEXT NOT NULL,
    "customerId" TEXT,
    "deviceId" TEXT NOT NULL,
    "deviceType" TEXT NOT NULL,
    "manufacturer" TEXT,
    "model" TEXT,
    "serialNumber" TEXT,
    "specifications" TEXT NOT NULL,
    "purchaseDate" DATETIME,
    "ageMonths" INTEGER,
    "condition" TEXT NOT NULL,
    "conditionNotes" TEXT,
    "cosmeticIssues" TEXT,
    "functionalIssues" TEXT,
    "accessories" TEXT,
    "appraisalValue" DECIMAL NOT NULL,
    "offeredValue" DECIMAL NOT NULL,
    "acceptedValue" DECIMAL,
    "paymentMethod" TEXT,
    "relatedSaleId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'evaluated',
    "evaluatedBy" TEXT NOT NULL,
    "inventoryAdded" BOOLEAN NOT NULL DEFAULT false,
    "inventoryProductId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    CONSTRAINT "TradeIn_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TradeInValuationRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deviceType" TEXT NOT NULL,
    "baseValue" DECIMAL NOT NULL,
    "ageDepreciation" TEXT NOT NULL,
    "conditionMultiplier" TEXT NOT NULL,
    "demandMultiplier" DECIMAL NOT NULL DEFAULT 1,
    "minValue" DECIMAL NOT NULL,
    "maxValue" DECIMAL NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PaymentPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "planNumber" TEXT NOT NULL,
    "saleId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "totalAmount" DECIMAL NOT NULL,
    "downPayment" DECIMAL NOT NULL,
    "downPaymentDate" DATETIME,
    "balance" DECIMAL NOT NULL,
    "termDays" INTEGER NOT NULL,
    "paymentFrequency" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "itemReleased" BOOLEAN NOT NULL DEFAULT false,
    "itemReleaseDate" DATETIME,
    "lateFeeRate" DECIMAL NOT NULL DEFAULT 0,
    "totalLateFees" DECIMAL NOT NULL DEFAULT 0,
    "nextPaymentDue" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PaymentPlan_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PaymentPlan_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PaymentPlanPayment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "planId" TEXT NOT NULL,
    "amount" DECIMAL NOT NULL,
    "paymentDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "method" TEXT NOT NULL,
    "reference" TEXT,
    "notes" TEXT,
    "receivedBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentPlanPayment_planId_fkey" FOREIGN KEY ("planId") REFERENCES "PaymentPlan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PaymentPlanSchedule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "planId" TEXT NOT NULL,
    "dueNumber" INTEGER NOT NULL,
    "dueDate" DATETIME NOT NULL,
    "dueAmount" DECIMAL NOT NULL,
    "paidAmount" DECIMAL NOT NULL DEFAULT 0,
    "paidAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "lateFee" DECIMAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentPlanSchedule_planId_fkey" FOREIGN KEY ("planId") REFERENCES "PaymentPlan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PaymentPlanReminder" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "planId" TEXT NOT NULL,
    "scheduleId" TEXT,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "sentAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "delivered" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "PaymentPlanReminder_planId_fkey" FOREIGN KEY ("planId") REFERENCES "PaymentPlan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EmailTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "variables" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "EmailLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "templateId" TEXT,
    "recipient" TEXT NOT NULL,
    "cc" TEXT,
    "bcc" TEXT,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "sentAt" DATETIME,
    "deliveredAt" DATETIME,
    "openedAt" DATETIME,
    "clickedAt" DATETIME,
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "EmailLog_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "EmailTemplate" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EmailSetting" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "smtpHost" TEXT NOT NULL,
    "smtpPort" INTEGER NOT NULL,
    "smtpSecure" BOOLEAN NOT NULL DEFAULT true,
    "smtpUser" TEXT NOT NULL,
    "smtpPass" TEXT NOT NULL,
    "fromEmail" TEXT NOT NULL,
    "fromName" TEXT NOT NULL,
    "replyTo" TEXT,
    "bccAdmin" BOOLEAN NOT NULL DEFAULT true,
    "adminEmail" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ticketNumber" TEXT NOT NULL,
    "customerId" TEXT,
    "saleId" TEXT,
    "serviceRequestId" TEXT,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'open',
    "assignedTo" TEXT,
    "source" TEXT NOT NULL DEFAULT 'in_person',
    "slaDeadline" DATETIME,
    "resolvedAt" DATETIME,
    "resolvedBy" TEXT,
    "resolution" TEXT,
    "satisfactionRating" INTEGER,
    "satisfactionNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SupportTicket_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SupportTicket_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SupportTicket_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupportTicketMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ticketId" TEXT NOT NULL,
    "senderType" TEXT NOT NULL,
    "senderId" TEXT,
    "content" TEXT NOT NULL,
    "isInternal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupportTicketMessage_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "SupportTicket" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupportTicketNote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ticketId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupportTicketNote_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "SupportTicket" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupportTicketStatusHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ticketId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "changedBy" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupportTicketStatusHistory_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "SupportTicket" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "oldValue" TEXT,
    "newValue" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_AuditLog" ("action", "createdAt", "entity", "entityId", "id", "ipAddress", "newValue", "oldValue", "userAgent", "userId") SELECT "action", "createdAt", "entity", "entityId", "id", "ipAddress", "newValue", "oldValue", "userAgent", "userId" FROM "AuditLog";
DROP TABLE "AuditLog";
ALTER TABLE "new_AuditLog" RENAME TO "AuditLog";
CREATE INDEX "AuditLog_userId_idx" ON "AuditLog"("userId");
CREATE INDEX "AuditLog_action_idx" ON "AuditLog"("action");
CREATE INDEX "AuditLog_entity_idx" ON "AuditLog"("entity");
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");
CREATE TABLE "new_Commission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "saleId" TEXT NOT NULL,
    "amount" DECIMAL NOT NULL,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "paidAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "commissionPayoutId" TEXT,
    CONSTRAINT "Commission_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Commission_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Commission_commissionPayoutId_fkey" FOREIGN KEY ("commissionPayoutId") REFERENCES "CommissionPayout" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Commission" ("amount", "createdAt", "employeeId", "id", "isPaid", "paidAt", "saleId") SELECT "amount", "createdAt", "employeeId", "id", "isPaid", "paidAt", "saleId" FROM "Commission";
DROP TABLE "Commission";
ALTER TABLE "new_Commission" RENAME TO "Commission";
CREATE INDEX "Commission_employeeId_idx" ON "Commission"("employeeId");
CREATE INDEX "Commission_saleId_idx" ON "Commission"("saleId");
CREATE INDEX "Commission_isPaid_idx" ON "Commission"("isPaid");
CREATE TABLE "new_ServiceRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestNumber" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "productId" TEXT,
    "serialNumberId" TEXT,
    "deviceId" TEXT,
    "deviceType" TEXT,
    "manufacturer" TEXT,
    "model" TEXT,
    "serialNumber" TEXT,
    "issue" TEXT NOT NULL,
    "diagnosis" TEXT,
    "recommendedAction" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "assignedTo" TEXT,
    "assignedToName" TEXT,
    "estimatedCost" DECIMAL,
    "actualCost" DECIMAL,
    "customerApproved" BOOLEAN NOT NULL DEFAULT false,
    "approvedAt" DATETIME,
    "approvedBy" TEXT,
    "startedAt" DATETIME,
    "completedAt" DATETIME,
    "readyForPickupAt" DATETIME,
    "pickedUpAt" DATETIME,
    "warrantyClaim" BOOLEAN NOT NULL DEFAULT false,
    "warrantyMonths" INTEGER NOT NULL DEFAULT 0,
    "partsNeeded" TEXT,
    "customerNotified" BOOLEAN NOT NULL DEFAULT false,
    "notificationSentAt" DATETIME,
    "notificationMethod" TEXT,
    "source" TEXT NOT NULL DEFAULT 'walk_in',
    "checkInDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "promisedDate" DATETIME,
    "internalNotes" TEXT,
    "customerNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ServiceRequest_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ServiceRequest" ("actualCost", "assignedTo", "createdAt", "customerId", "estimatedCost", "id", "issue", "priority", "productId", "requestNumber", "serialNumberId", "status", "updatedAt") SELECT "actualCost", "assignedTo", "createdAt", "customerId", "estimatedCost", "id", "issue", "priority", "productId", "requestNumber", "serialNumberId", "status", "updatedAt" FROM "ServiceRequest";
DROP TABLE "ServiceRequest";
ALTER TABLE "new_ServiceRequest" RENAME TO "ServiceRequest";
CREATE UNIQUE INDEX "ServiceRequest_requestNumber_key" ON "ServiceRequest"("requestNumber");
CREATE INDEX "ServiceRequest_requestNumber_idx" ON "ServiceRequest"("requestNumber");
CREATE INDEX "ServiceRequest_customerId_idx" ON "ServiceRequest"("customerId");
CREATE INDEX "ServiceRequest_status_idx" ON "ServiceRequest"("status");
CREATE INDEX "ServiceRequest_assignedTo_idx" ON "ServiceRequest"("assignedTo");
CREATE INDEX "ServiceRequest_priority_idx" ON "ServiceRequest"("priority");
CREATE INDEX "ServiceRequest_checkInDate_idx" ON "ServiceRequest"("checkInDate");
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'cashier',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "roleId" TEXT,
    CONSTRAINT "User_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_User" ("createdAt", "email", "id", "isActive", "lastLoginAt", "password", "role", "updatedAt") SELECT "createdAt", "email", "id", "isActive", "lastLoginAt", "password", "role", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_email_idx" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "SupplierContact_supplierId_idx" ON "SupplierContact"("supplierId");

-- CreateIndex
CREATE INDEX "SupplierDocument_supplierId_idx" ON "SupplierDocument"("supplierId");

-- CreateIndex
CREATE INDEX "SupplierDocument_type_idx" ON "SupplierDocument"("type");

-- CreateIndex
CREATE INDEX "SupplierPerformance_supplierId_idx" ON "SupplierPerformance"("supplierId");

-- CreateIndex
CREATE INDEX "SupplierPerformance_period_idx" ON "SupplierPerformance"("period");

-- CreateIndex
CREATE INDEX "SupplierProduct_supplierId_idx" ON "SupplierProduct"("supplierId");

-- CreateIndex
CREATE INDEX "SupplierProduct_productId_idx" ON "SupplierProduct"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "SupplierProduct_supplierId_productId_key" ON "SupplierProduct"("supplierId", "productId");

-- CreateIndex
CREATE INDEX "ServiceDiagnostic_serviceRequestId_idx" ON "ServiceDiagnostic"("serviceRequestId");

-- CreateIndex
CREATE INDEX "ServiceDiagnostic_technicianId_idx" ON "ServiceDiagnostic"("technicianId");

-- CreateIndex
CREATE INDEX "ServicePartUsed_serviceRequestId_idx" ON "ServicePartUsed"("serviceRequestId");

-- CreateIndex
CREATE INDEX "ServicePartUsed_productId_idx" ON "ServicePartUsed"("productId");

-- CreateIndex
CREATE INDEX "ServicePartUsed_technicianId_idx" ON "ServicePartUsed"("technicianId");

-- CreateIndex
CREATE INDEX "ServiceLabor_serviceRequestId_idx" ON "ServiceLabor"("serviceRequestId");

-- CreateIndex
CREATE INDEX "ServiceLabor_technicianId_idx" ON "ServiceLabor"("technicianId");

-- CreateIndex
CREATE INDEX "ServiceStatusHistory_serviceRequestId_idx" ON "ServiceStatusHistory"("serviceRequestId");

-- CreateIndex
CREATE INDEX "ServiceStatusHistory_toStatus_idx" ON "ServiceStatusHistory"("toStatus");

-- CreateIndex
CREATE INDEX "ServiceCommunication_serviceRequestId_idx" ON "ServiceCommunication"("serviceRequestId");

-- CreateIndex
CREATE INDEX "ServiceCommunication_type_idx" ON "ServiceCommunication"("type");

-- CreateIndex
CREATE UNIQUE INDEX "WarrantyClaim_claimNumber_key" ON "WarrantyClaim"("claimNumber");

-- CreateIndex
CREATE INDEX "WarrantyClaim_claimNumber_idx" ON "WarrantyClaim"("claimNumber");

-- CreateIndex
CREATE INDEX "WarrantyClaim_serialNumberId_idx" ON "WarrantyClaim"("serialNumberId");

-- CreateIndex
CREATE INDEX "WarrantyClaim_status_idx" ON "WarrantyClaim"("status");

-- CreateIndex
CREATE INDEX "WarrantyClaim_customerId_idx" ON "WarrantyClaim"("customerId");

-- CreateIndex
CREATE INDEX "WarrantyClaim_isFraudulent_idx" ON "WarrantyClaim"("isFraudulent");

-- CreateIndex
CREATE INDEX "WarrantyClaim_claimDate_idx" ON "WarrantyClaim"("claimDate");

-- CreateIndex
CREATE INDEX "WarrantyPartUsed_warrantyId_idx" ON "WarrantyPartUsed"("warrantyId");

-- CreateIndex
CREATE INDEX "WarrantyPartUsed_productId_idx" ON "WarrantyPartUsed"("productId");

-- CreateIndex
CREATE INDEX "WarrantyLabor_warrantyId_idx" ON "WarrantyLabor"("warrantyId");

-- CreateIndex
CREATE INDEX "WarrantyLabor_technicianId_idx" ON "WarrantyLabor"("technicianId");

-- CreateIndex
CREATE INDEX "WarrantyStatusHistory_warrantyId_idx" ON "WarrantyStatusHistory"("warrantyId");

-- CreateIndex
CREATE INDEX "WarrantyStatusHistory_toStatus_idx" ON "WarrantyStatusHistory"("toStatus");

-- CreateIndex
CREATE INDEX "ExtendedWarranty_saleId_idx" ON "ExtendedWarranty"("saleId");

-- CreateIndex
CREATE INDEX "ExtendedWarranty_serialNumberId_idx" ON "ExtendedWarranty"("serialNumberId");

-- CreateIndex
CREATE INDEX "ExtendedWarranty_endDate_idx" ON "ExtendedWarranty"("endDate");

-- CreateIndex
CREATE UNIQUE INDEX "RMARequest_rmaNumber_key" ON "RMARequest"("rmaNumber");

-- CreateIndex
CREATE INDEX "RMARequest_rmaNumber_idx" ON "RMARequest"("rmaNumber");

-- CreateIndex
CREATE INDEX "RMARequest_status_idx" ON "RMARequest"("status");

-- CreateIndex
CREATE INDEX "RMARequest_customerId_idx" ON "RMARequest"("customerId");

-- CreateIndex
CREATE INDEX "RMARequest_type_idx" ON "RMARequest"("type");

-- CreateIndex
CREATE INDEX "RMARequest_requestedDate_idx" ON "RMARequest"("requestedDate");

-- CreateIndex
CREATE INDEX "RMAItem_rmaId_idx" ON "RMAItem"("rmaId");

-- CreateIndex
CREATE INDEX "RMAItem_productId_idx" ON "RMAItem"("productId");

-- CreateIndex
CREATE INDEX "RMAStatusHistory_rmaId_idx" ON "RMAStatusHistory"("rmaId");

-- CreateIndex
CREATE INDEX "RMAStatusHistory_toStatus_idx" ON "RMAStatusHistory"("toStatus");

-- CreateIndex
CREATE UNIQUE INDEX "BarcodeTemplate_code_key" ON "BarcodeTemplate"("code");

-- CreateIndex
CREATE INDEX "BarcodeTemplate_code_idx" ON "BarcodeTemplate"("code");

-- CreateIndex
CREATE INDEX "BarcodeTemplate_isActive_idx" ON "BarcodeTemplate"("isActive");

-- CreateIndex
CREATE INDEX "PrintedLabel_productId_idx" ON "PrintedLabel"("productId");

-- CreateIndex
CREATE INDEX "PrintedLabel_templateId_idx" ON "PrintedLabel"("templateId");

-- CreateIndex
CREATE INDEX "PrintedLabel_printedAt_idx" ON "PrintedLabel"("printedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ExpenseCategory_code_key" ON "ExpenseCategory"("code");

-- CreateIndex
CREATE INDEX "ExpenseCategory_code_idx" ON "ExpenseCategory"("code");

-- CreateIndex
CREATE INDEX "ExpenseCategory_parentCategoryId_idx" ON "ExpenseCategory"("parentCategoryId");

-- CreateIndex
CREATE UNIQUE INDEX "Expense_expenseNumber_key" ON "Expense"("expenseNumber");

-- CreateIndex
CREATE INDEX "Expense_expenseNumber_idx" ON "Expense"("expenseNumber");

-- CreateIndex
CREATE INDEX "Expense_categoryId_idx" ON "Expense"("categoryId");

-- CreateIndex
CREATE INDEX "Expense_status_idx" ON "Expense"("status");

-- CreateIndex
CREATE INDEX "Expense_expenseDate_idx" ON "Expense"("expenseDate");

-- CreateIndex
CREATE INDEX "ExpenseAttachment_expenseId_idx" ON "ExpenseAttachment"("expenseId");

-- CreateIndex
CREATE UNIQUE INDEX "TaxRate_code_key" ON "TaxRate"("code");

-- CreateIndex
CREATE INDEX "TaxRate_code_idx" ON "TaxRate"("code");

-- CreateIndex
CREATE INDEX "TaxRate_isActive_idx" ON "TaxRate"("isActive");

-- CreateIndex
CREATE INDEX "TaxExemption_customerId_idx" ON "TaxExemption"("customerId");

-- CreateIndex
CREATE INDEX "TaxExemption_certificateNumber_idx" ON "TaxExemption"("certificateNumber");

-- CreateIndex
CREATE UNIQUE INDEX "TaxReport_reportNumber_key" ON "TaxReport"("reportNumber");

-- CreateIndex
CREATE INDEX "TaxReport_reportNumber_idx" ON "TaxReport"("reportNumber");

-- CreateIndex
CREATE INDEX "TaxReport_period_idx" ON "TaxReport"("period");

-- CreateIndex
CREATE UNIQUE INDEX "ProfitLossReport_reportNumber_key" ON "ProfitLossReport"("reportNumber");

-- CreateIndex
CREATE INDEX "ProfitLossReport_reportNumber_idx" ON "ProfitLossReport"("reportNumber");

-- CreateIndex
CREATE INDEX "ProfitLossReport_period_idx" ON "ProfitLossReport"("period");

-- CreateIndex
CREATE UNIQUE INDEX "CommissionPayout_payoutNumber_key" ON "CommissionPayout"("payoutNumber");

-- CreateIndex
CREATE INDEX "CommissionPayout_payoutNumber_idx" ON "CommissionPayout"("payoutNumber");

-- CreateIndex
CREATE INDEX "CommissionPayout_employeeId_idx" ON "CommissionPayout"("employeeId");

-- CreateIndex
CREATE INDEX "CommissionPayout_status_idx" ON "CommissionPayout"("status");

-- CreateIndex
CREATE INDEX "CommissionAdvance_employeeId_idx" ON "CommissionAdvance"("employeeId");

-- CreateIndex
CREATE INDEX "CommissionAdvance_status_idx" ON "CommissionAdvance"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Role_name_key" ON "Role"("name");

-- CreateIndex
CREATE INDEX "Role_name_idx" ON "Role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_code_key" ON "Permission"("code");

-- CreateIndex
CREATE INDEX "Permission_code_idx" ON "Permission"("code");

-- CreateIndex
CREATE INDEX "Permission_module_idx" ON "Permission"("module");

-- CreateIndex
CREATE INDEX "Permission_action_idx" ON "Permission"("action");

-- CreateIndex
CREATE UNIQUE INDEX "PermissionSet_name_key" ON "PermissionSet"("name");

-- CreateIndex
CREATE INDEX "PermissionSet_name_idx" ON "PermissionSet"("name");

-- CreateIndex
CREATE INDEX "RolePermission_roleId_idx" ON "RolePermission"("roleId");

-- CreateIndex
CREATE INDEX "RolePermission_permissionId_idx" ON "RolePermission"("permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "RolePermission_roleId_permissionId_key" ON "RolePermission"("roleId", "permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "DataBackup_backupNumber_key" ON "DataBackup"("backupNumber");

-- CreateIndex
CREATE INDEX "DataBackup_backupNumber_idx" ON "DataBackup"("backupNumber");

-- CreateIndex
CREATE INDEX "DataBackup_status_idx" ON "DataBackup"("status");

-- CreateIndex
CREATE INDEX "DataBackup_type_idx" ON "DataBackup"("type");

-- CreateIndex
CREATE INDEX "BackupSchedule_frequency_idx" ON "BackupSchedule"("frequency");

-- CreateIndex
CREATE INDEX "BackupSchedule_isActive_idx" ON "BackupSchedule"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "TradeIn_tradeInNumber_key" ON "TradeIn"("tradeInNumber");

-- CreateIndex
CREATE INDEX "TradeIn_tradeInNumber_idx" ON "TradeIn"("tradeInNumber");

-- CreateIndex
CREATE INDEX "TradeIn_status_idx" ON "TradeIn"("status");

-- CreateIndex
CREATE INDEX "TradeIn_customerId_idx" ON "TradeIn"("customerId");

-- CreateIndex
CREATE INDEX "TradeInValuationRule_deviceType_idx" ON "TradeInValuationRule"("deviceType");

-- CreateIndex
CREATE INDEX "TradeInValuationRule_isActive_idx" ON "TradeInValuationRule"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentPlan_planNumber_key" ON "PaymentPlan"("planNumber");

-- CreateIndex
CREATE INDEX "PaymentPlan_planNumber_idx" ON "PaymentPlan"("planNumber");

-- CreateIndex
CREATE INDEX "PaymentPlan_status_idx" ON "PaymentPlan"("status");

-- CreateIndex
CREATE INDEX "PaymentPlan_customerId_idx" ON "PaymentPlan"("customerId");

-- CreateIndex
CREATE INDEX "PaymentPlanPayment_planId_idx" ON "PaymentPlanPayment"("planId");

-- CreateIndex
CREATE INDEX "PaymentPlanPayment_paymentDate_idx" ON "PaymentPlanPayment"("paymentDate");

-- CreateIndex
CREATE INDEX "PaymentPlanSchedule_planId_idx" ON "PaymentPlanSchedule"("planId");

-- CreateIndex
CREATE INDEX "PaymentPlanSchedule_dueDate_idx" ON "PaymentPlanSchedule"("dueDate");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentPlanSchedule_planId_dueNumber_key" ON "PaymentPlanSchedule"("planId", "dueNumber");

-- CreateIndex
CREATE INDEX "PaymentPlanReminder_planId_idx" ON "PaymentPlanReminder"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "EmailTemplate_code_key" ON "EmailTemplate"("code");

-- CreateIndex
CREATE INDEX "EmailTemplate_code_idx" ON "EmailTemplate"("code");

-- CreateIndex
CREATE INDEX "EmailTemplate_isActive_idx" ON "EmailTemplate"("isActive");

-- CreateIndex
CREATE INDEX "EmailLog_recipient_idx" ON "EmailLog"("recipient");

-- CreateIndex
CREATE INDEX "EmailLog_status_idx" ON "EmailLog"("status");

-- CreateIndex
CREATE INDEX "EmailLog_createdAt_idx" ON "EmailLog"("createdAt");

-- CreateIndex
CREATE INDEX "EmailSetting_isActive_idx" ON "EmailSetting"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "SupportTicket_ticketNumber_key" ON "SupportTicket"("ticketNumber");

-- CreateIndex
CREATE UNIQUE INDEX "SupportTicket_serviceRequestId_key" ON "SupportTicket"("serviceRequestId");

-- CreateIndex
CREATE INDEX "SupportTicket_ticketNumber_idx" ON "SupportTicket"("ticketNumber");

-- CreateIndex
CREATE INDEX "SupportTicket_status_idx" ON "SupportTicket"("status");

-- CreateIndex
CREATE INDEX "SupportTicket_customerId_idx" ON "SupportTicket"("customerId");

-- CreateIndex
CREATE INDEX "SupportTicket_assignedTo_idx" ON "SupportTicket"("assignedTo");

-- CreateIndex
CREATE INDEX "SupportTicket_serviceRequestId_idx" ON "SupportTicket"("serviceRequestId");

-- CreateIndex
CREATE INDEX "SupportTicketMessage_ticketId_idx" ON "SupportTicketMessage"("ticketId");

-- CreateIndex
CREATE INDEX "SupportTicketMessage_createdAt_idx" ON "SupportTicketMessage"("createdAt");

-- CreateIndex
CREATE INDEX "SupportTicketNote_ticketId_idx" ON "SupportTicketNote"("ticketId");

-- CreateIndex
CREATE INDEX "SupportTicketStatusHistory_ticketId_idx" ON "SupportTicketStatusHistory"("ticketId");

-- CreateIndex
CREATE INDEX "SupportTicketStatusHistory_toStatus_idx" ON "SupportTicketStatusHistory"("toStatus");
