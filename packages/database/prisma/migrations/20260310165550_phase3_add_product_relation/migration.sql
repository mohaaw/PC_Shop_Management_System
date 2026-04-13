-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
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
    CONSTRAINT "ServiceRequest_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ServiceRequest_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ServiceRequest" ("actualCost", "approvedAt", "approvedBy", "assignedTo", "assignedToName", "checkInDate", "completedAt", "createdAt", "customerApproved", "customerId", "customerNotes", "customerNotified", "deviceId", "deviceType", "diagnosis", "estimatedCost", "id", "internalNotes", "issue", "manufacturer", "model", "notificationMethod", "notificationSentAt", "partsNeeded", "pickedUpAt", "priority", "productId", "promisedDate", "readyForPickupAt", "recommendedAction", "requestNumber", "serialNumber", "serialNumberId", "source", "startedAt", "status", "updatedAt", "warrantyClaim", "warrantyMonths") SELECT "actualCost", "approvedAt", "approvedBy", "assignedTo", "assignedToName", "checkInDate", "completedAt", "createdAt", "customerApproved", "customerId", "customerNotes", "customerNotified", "deviceId", "deviceType", "diagnosis", "estimatedCost", "id", "internalNotes", "issue", "manufacturer", "model", "notificationMethod", "notificationSentAt", "partsNeeded", "pickedUpAt", "priority", "productId", "promisedDate", "readyForPickupAt", "recommendedAction", "requestNumber", "serialNumber", "serialNumberId", "source", "startedAt", "status", "updatedAt", "warrantyClaim", "warrantyMonths" FROM "ServiceRequest";
DROP TABLE "ServiceRequest";
ALTER TABLE "new_ServiceRequest" RENAME TO "ServiceRequest";
CREATE UNIQUE INDEX "ServiceRequest_requestNumber_key" ON "ServiceRequest"("requestNumber");
CREATE INDEX "ServiceRequest_requestNumber_idx" ON "ServiceRequest"("requestNumber");
CREATE INDEX "ServiceRequest_customerId_idx" ON "ServiceRequest"("customerId");
CREATE INDEX "ServiceRequest_status_idx" ON "ServiceRequest"("status");
CREATE INDEX "ServiceRequest_assignedTo_idx" ON "ServiceRequest"("assignedTo");
CREATE INDEX "ServiceRequest_priority_idx" ON "ServiceRequest"("priority");
CREATE INDEX "ServiceRequest_checkInDate_idx" ON "ServiceRequest"("checkInDate");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
