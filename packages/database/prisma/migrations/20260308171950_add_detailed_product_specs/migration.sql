-- CreateTable
CREATE TABLE "ProductRamSlot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "slotNumber" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "speed" INTEGER,
    "brand" TEXT,
    "model" TEXT,
    "isInstalled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductRamSlot_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductStorageSlot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "slotNumber" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "brand" TEXT,
    "model" TEXT,
    "speed" INTEGER,
    "interface" TEXT,
    "isInstalled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductStorageSlot_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductCpu" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "generation" TEXT,
    "cores" INTEGER,
    "threads" INTEGER,
    "baseClock" DECIMAL,
    "boostClock" DECIMAL,
    "cache" INTEGER,
    "tdp" INTEGER,
    "socket" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductCpu_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductDisplay" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "size" DECIMAL NOT NULL,
    "resolution" TEXT NOT NULL,
    "type" TEXT,
    "refreshRate" INTEGER,
    "brightness" INTEGER,
    "colorGamut" TEXT,
    "touchScreen" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductDisplay_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductGpu" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "vram" INTEGER,
    "vramType" TEXT,
    "busWidth" INTEGER,
    "baseClock" DECIMAL,
    "boostClock" DECIMAL,
    "cudaCores" INTEGER,
    "streamProc" INTEGER,
    "tdp" INTEGER,
    "outputs" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductGpu_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductConnectivity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "wifi" TEXT,
    "bluetooth" TEXT,
    "ethernet" TEXT,
    "usbPorts" TEXT,
    "hdmiPorts" INTEGER,
    "displayPorts" INTEGER,
    "audioJack" BOOLEAN NOT NULL DEFAULT true,
    "sdCardSlot" BOOLEAN NOT NULL DEFAULT false,
    "thunderbolt" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductConnectivity_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductBattery" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "type" TEXT,
    "cells" INTEGER,
    "voltage" DECIMAL,
    "removable" BOOLEAN NOT NULL DEFAULT false,
    "fastCharging" BOOLEAN NOT NULL DEFAULT false,
    "chargingWatts" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductBattery_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ProductRamSlot_productId_idx" ON "ProductRamSlot"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductRamSlot_productId_slotNumber_key" ON "ProductRamSlot"("productId", "slotNumber");

-- CreateIndex
CREATE INDEX "ProductStorageSlot_productId_idx" ON "ProductStorageSlot"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductStorageSlot_productId_slotNumber_key" ON "ProductStorageSlot"("productId", "slotNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ProductCpu_productId_key" ON "ProductCpu"("productId");

-- CreateIndex
CREATE INDEX "ProductCpu_productId_idx" ON "ProductCpu"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductDisplay_productId_key" ON "ProductDisplay"("productId");

-- CreateIndex
CREATE INDEX "ProductDisplay_productId_idx" ON "ProductDisplay"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductGpu_productId_key" ON "ProductGpu"("productId");

-- CreateIndex
CREATE INDEX "ProductGpu_productId_idx" ON "ProductGpu"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductConnectivity_productId_key" ON "ProductConnectivity"("productId");

-- CreateIndex
CREATE INDEX "ProductConnectivity_productId_idx" ON "ProductConnectivity"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductBattery_productId_key" ON "ProductBattery"("productId");

-- CreateIndex
CREATE INDEX "ProductBattery_productId_idx" ON "ProductBattery"("productId");
