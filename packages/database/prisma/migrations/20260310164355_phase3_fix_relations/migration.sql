-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_RMAItem" (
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
    CONSTRAINT "RMAItem_rmaId_fkey" FOREIGN KEY ("rmaId") REFERENCES "RMARequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RMAItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_RMAItem" ("condition", "createdAt", "defectDescription", "disposition", "id", "notes", "productId", "quantity", "refundAmount", "restocked", "restockedAt", "restockedBy", "rmaId", "saleItemId") SELECT "condition", "createdAt", "defectDescription", "disposition", "id", "notes", "productId", "quantity", "refundAmount", "restocked", "restockedAt", "restockedBy", "rmaId", "saleItemId" FROM "RMAItem";
DROP TABLE "RMAItem";
ALTER TABLE "new_RMAItem" RENAME TO "RMAItem";
CREATE INDEX "RMAItem_rmaId_idx" ON "RMAItem"("rmaId");
CREATE INDEX "RMAItem_productId_idx" ON "RMAItem"("productId");
CREATE TABLE "new_ServiceDiagnostic" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceRequestId" TEXT NOT NULL,
    "technicianId" TEXT,
    "findings" TEXT NOT NULL,
    "recommendedAction" TEXT NOT NULL,
    "estimatedTime" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ServiceDiagnostic_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ServiceDiagnostic_technicianId_fkey" FOREIGN KEY ("technicianId") REFERENCES "Employee" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ServiceDiagnostic" ("createdAt", "estimatedTime", "findings", "id", "recommendedAction", "serviceRequestId", "technicianId") SELECT "createdAt", "estimatedTime", "findings", "id", "recommendedAction", "serviceRequestId", "technicianId" FROM "ServiceDiagnostic";
DROP TABLE "ServiceDiagnostic";
ALTER TABLE "new_ServiceDiagnostic" RENAME TO "ServiceDiagnostic";
CREATE INDEX "ServiceDiagnostic_serviceRequestId_idx" ON "ServiceDiagnostic"("serviceRequestId");
CREATE INDEX "ServiceDiagnostic_technicianId_idx" ON "ServiceDiagnostic"("technicianId");
CREATE TABLE "new_ServiceLabor" (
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
    CONSTRAINT "ServiceLabor_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ServiceLabor_technicianId_fkey" FOREIGN KEY ("technicianId") REFERENCES "Employee" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ServiceLabor" ("activity", "billable", "completedAt", "createdAt", "description", "id", "rate", "serviceRequestId", "technicianId", "technicianName", "timeSpent", "totalCost") SELECT "activity", "billable", "completedAt", "createdAt", "description", "id", "rate", "serviceRequestId", "technicianId", "technicianName", "timeSpent", "totalCost" FROM "ServiceLabor";
DROP TABLE "ServiceLabor";
ALTER TABLE "new_ServiceLabor" RENAME TO "ServiceLabor";
CREATE INDEX "ServiceLabor_serviceRequestId_idx" ON "ServiceLabor"("serviceRequestId");
CREATE INDEX "ServiceLabor_technicianId_idx" ON "ServiceLabor"("technicianId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
