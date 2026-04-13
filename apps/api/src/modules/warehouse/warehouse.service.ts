import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateWarehouseDto, UpdateWarehouseDto } from './dto/warehouse.dto';
import { CreateWarehouseZoneDto, UpdateWarehouseZoneDto } from './dto/zone.dto';
import { CreateWarehouseAisleDto, UpdateWarehouseAisleDto } from './dto/aisle.dto';
import { CreateWarehouseRackDto, UpdateWarehouseRackDto } from './dto/rack.dto';
import { CreateWarehouseShelfDto, UpdateWarehouseShelfDto } from './dto/shelf.dto';
import { CreateBinDto, UpdateBinDto } from './dto/bin.dto';
import {
  CreateStockTransferDto,
  UpdateStockTransferDto,
  ReceiveStockTransferDto,
  StockTransferStatus,
} from './dto/transfer.dto';
import { StockMovementType } from '../inventory/dto/stock-adjustment.dto';

@Injectable()
export class WarehouseService {
  constructor(private prisma: PrismaService) {}

  // ==================== WAREHOUSE ====================

  async findAllWarehouses(locationId?: string) {
    const where: any = {};
    if (locationId) {
      where.locationId = locationId;
    }

    return this.prisma.warehouse.findMany({
      where,
      include: {
        location: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        zones: {
          include: {
            aisles: {
              include: {
                racks: {
                  include: {
                    shelves: {
                      include: {
                        binLocations: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneWarehouse(id: string) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
      include: {
        location: true,
        zones: {
          include: {
            aisles: {
              include: {
                racks: {
                  include: {
                    shelves: {
                      include: {
                        binLocations: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!warehouse) {
      throw new NotFoundException(`Warehouse with ID ${id} not found`);
    }

    return warehouse;
  }

  async createWarehouse(data: CreateWarehouseDto) {
    const location = await this.prisma.location.findUnique({
      where: { id: data.locationId },
    });

    if (!location) {
      throw new NotFoundException(`Location with ID ${data.locationId} not found`);
    }

    const existing = await this.prisma.warehouse.findUnique({
      where: { code: data.code },
    });

    if (existing) {
      throw new BadRequestException(`Warehouse with code ${data.code} already exists`);
    }

    return this.prisma.warehouse.create({
      data: {
        locationId: data.locationId,
        name: data.name,
        code: data.code,
        address: data.address,
        isActive: data.isActive ?? true,
      },
      include: { location: true },
    });
  }

  async updateWarehouse(id: string, data: UpdateWarehouseDto) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id },
    });

    if (!warehouse) {
      throw new NotFoundException(`Warehouse with ID ${id} not found`);
    }

    if (data.code && data.code !== warehouse.code) {
      const existing = await this.prisma.warehouse.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new BadRequestException(`Warehouse with code ${data.code} already exists`);
      }
    }

    return this.prisma.warehouse.update({
      where: { id },
      data,
      include: { location: true },
    });
  }

  async deleteWarehouse(id: string) {
    await this.prisma.warehouse.delete({
      where: { id },
    });
    return { message: 'Warehouse deleted successfully' };
  }

  // ==================== ZONE ====================

  async findAllZones(warehouseId?: string) {
    const where: any = {};
    if (warehouseId) {
      where.warehouseId = warehouseId;
    }

    return this.prisma.warehouseZone.findMany({
      where,
      include: {
        warehouse: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        aisles: {
          include: {
            racks: {
              include: {
                shelves: {
                  include: {
                    binLocations: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { code: 'asc' },
    });
  }

  async findOneZone(id: string) {
    const zone = await this.prisma.warehouseZone.findUnique({
      where: { id },
      include: {
        warehouse: true,
        aisles: {
          include: {
            racks: {
              include: {
                shelves: {
                  include: {
                    binLocations: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!zone) {
      throw new NotFoundException(`Zone with ID ${id} not found`);
    }

    return zone;
  }

  async createZone(data: CreateWarehouseZoneDto) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id: data.warehouseId },
    });

    if (!warehouse) {
      throw new NotFoundException(`Warehouse with ID ${data.warehouseId} not found`);
    }

    const existing = await this.prisma.warehouseZone.findUnique({
      where: { code: data.code },
    });

    if (existing) {
      throw new BadRequestException(`Zone with code ${data.code} already exists`);
    }

    return this.prisma.warehouseZone.create({
      data,
      include: { warehouse: true },
    });
  }

  async updateZone(id: string, data: UpdateWarehouseZoneDto) {
    const zone = await this.prisma.warehouseZone.findUnique({
      where: { id },
    });

    if (!zone) {
      throw new NotFoundException(`Zone with ID ${id} not found`);
    }

    if (data.code && data.code !== zone.code) {
      const existing = await this.prisma.warehouseZone.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new BadRequestException(`Zone with code ${data.code} already exists`);
      }
    }

    return this.prisma.warehouseZone.update({
      where: { id },
      data,
      include: { warehouse: true },
    });
  }

  async deleteZone(id: string) {
    await this.prisma.warehouseZone.delete({
      where: { id },
    });
    return { message: 'Zone deleted successfully' };
  }

  // ==================== AISLE ====================

  async findAllAisles(zoneId?: string) {
    const where: any = {};
    if (zoneId) {
      where.zoneId = zoneId;
    }

    return this.prisma.warehouseAisle.findMany({
      where,
      include: {
        zone: {
          include: {
            warehouse: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        racks: {
          include: {
            shelves: {
              include: {
                binLocations: true,
              },
            },
          },
        },
      },
      orderBy: { code: 'asc' },
    });
  }

  async findOneAisle(id: string) {
    const aisle = await this.prisma.warehouseAisle.findUnique({
      where: { id },
      include: {
        zone: {
          include: {
            warehouse: true,
          },
        },
        racks: {
          include: {
            shelves: {
              include: {
                binLocations: true,
              },
            },
          },
        },
      },
    });

    if (!aisle) {
      throw new NotFoundException(`Aisle with ID ${id} not found`);
    }

    return aisle;
  }

  async createAisle(data: CreateWarehouseAisleDto) {
    const zone = await this.prisma.warehouseZone.findUnique({
      where: { id: data.zoneId },
    });

    if (!zone) {
      throw new NotFoundException(`Zone with ID ${data.zoneId} not found`);
    }

    const existing = await this.prisma.warehouseAisle.findUnique({
      where: { code: data.code },
    });

    if (existing) {
      throw new BadRequestException(`Aisle with code ${data.code} already exists`);
    }

    return this.prisma.warehouseAisle.create({
      data,
      include: { zone: true },
    });
  }

  async updateAisle(id: string, data: UpdateWarehouseAisleDto) {
    const aisle = await this.prisma.warehouseAisle.findUnique({
      where: { id },
    });

    if (!aisle) {
      throw new NotFoundException(`Aisle with ID ${id} not found`);
    }

    if (data.code && data.code !== aisle.code) {
      const existing = await this.prisma.warehouseAisle.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new BadRequestException(`Aisle with code ${data.code} already exists`);
      }
    }

    return this.prisma.warehouseAisle.update({
      where: { id },
      data,
      include: { zone: true },
    });
  }

  async deleteAisle(id: string) {
    await this.prisma.warehouseAisle.delete({
      where: { id },
    });
    return { message: 'Aisle deleted successfully' };
  }

  // ==================== RACK ====================

  async findAllRacks(aisleId?: string) {
    const where: any = {};
    if (aisleId) {
      where.aisleId = aisleId;
    }

    return this.prisma.warehouseRack.findMany({
      where,
      include: {
        aisle: {
          include: {
            zone: {
              include: {
                warehouse: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                  },
                },
              },
            },
          },
        },
        shelves: {
          include: {
            binLocations: true,
          },
        },
      },
      orderBy: { code: 'asc' },
    });
  }

  async findOneRack(id: string) {
    const rack = await this.prisma.warehouseRack.findUnique({
      where: { id },
      include: {
        aisle: {
          include: {
            zone: {
              include: {
                warehouse: true,
              },
            },
          },
        },
        shelves: {
          include: {
            binLocations: true,
          },
        },
      },
    });

    if (!rack) {
      throw new NotFoundException(`Rack with ID ${id} not found`);
    }

    return rack;
  }

  async createRack(data: CreateWarehouseRackDto) {
    const aisle = await this.prisma.warehouseAisle.findUnique({
      where: { id: data.aisleId },
    });

    if (!aisle) {
      throw new NotFoundException(`Aisle with ID ${data.aisleId} not found`);
    }

    const existing = await this.prisma.warehouseRack.findUnique({
      where: { code: data.code },
    });

    if (existing) {
      throw new BadRequestException(`Rack with code ${data.code} already exists`);
    }

    return this.prisma.warehouseRack.create({
      data,
      include: { aisle: true },
    });
  }

  async updateRack(id: string, data: UpdateWarehouseRackDto) {
    const rack = await this.prisma.warehouseRack.findUnique({
      where: { id },
    });

    if (!rack) {
      throw new NotFoundException(`Rack with ID ${id} not found`);
    }

    if (data.code && data.code !== rack.code) {
      const existing = await this.prisma.warehouseRack.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new BadRequestException(`Rack with code ${data.code} already exists`);
      }
    }

    return this.prisma.warehouseRack.update({
      where: { id },
      data,
      include: { aisle: true },
    });
  }

  async deleteRack(id: string) {
    await this.prisma.warehouseRack.delete({
      where: { id },
    });
    return { message: 'Rack deleted successfully' };
  }

  // ==================== SHELF ====================

  async findAllShelves(rackId?: string) {
    const where: any = {};
    if (rackId) {
      where.rackId = rackId;
    }

    return this.prisma.warehouseShelf.findMany({
      where,
      include: {
        rack: {
          include: {
            aisle: {
              include: {
                zone: {
                  include: {
                    warehouse: {
                      select: {
                        id: true,
                        name: true,
                        code: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        binLocations: true,
      },
      orderBy: { code: 'asc' },
    });
  }

  async findOneShelf(id: string) {
    const shelf = await this.prisma.warehouseShelf.findUnique({
      where: { id },
      include: {
        rack: {
          include: {
            aisle: {
              include: {
                zone: {
                  include: {
                    warehouse: true,
                  },
                },
              },
            },
          },
        },
        binLocations: true,
      },
    });

    if (!shelf) {
      throw new NotFoundException(`Shelf with ID ${id} not found`);
    }

    return shelf;
  }

  async createShelf(data: CreateWarehouseShelfDto) {
    const rack = await this.prisma.warehouseRack.findUnique({
      where: { id: data.rackId },
    });

    if (!rack) {
      throw new NotFoundException(`Rack with ID ${data.rackId} not found`);
    }

    const existing = await this.prisma.warehouseShelf.findUnique({
      where: { code: data.code },
    });

    if (existing) {
      throw new BadRequestException(`Shelf with code ${data.code} already exists`);
    }

    return this.prisma.warehouseShelf.create({
      data,
      include: { rack: true },
    });
  }

  async updateShelf(id: string, data: UpdateWarehouseShelfDto) {
    const shelf = await this.prisma.warehouseShelf.findUnique({
      where: { id },
    });

    if (!shelf) {
      throw new NotFoundException(`Shelf with ID ${id} not found`);
    }

    if (data.code && data.code !== shelf.code) {
      const existing = await this.prisma.warehouseShelf.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new BadRequestException(`Shelf with code ${data.code} already exists`);
      }
    }

    return this.prisma.warehouseShelf.update({
      where: { id },
      data,
      include: { rack: true },
    });
  }

  async deleteShelf(id: string) {
    await this.prisma.warehouseShelf.delete({
      where: { id },
    });
    return { message: 'Shelf deleted successfully' };
  }

  // ==================== BIN ====================

  async findAllBins(shelfId?: string) {
    const where: any = {};
    if (shelfId) {
      where.shelfId = shelfId;
    }

    return this.prisma.bin.findMany({
      where,
      include: {
        shelf: {
          include: {
            rack: {
              include: {
                aisle: {
                  include: {
                    zone: {
                      include: {
                        warehouse: {
                          select: {
                            id: true,
                            name: true,
                            code: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { code: 'asc' },
    });
  }

  async findOneBin(id: string) {
    const bin = await this.prisma.bin.findUnique({
      where: { id },
      include: {
        shelf: {
          include: {
            rack: {
              include: {
                aisle: {
                  include: {
                    zone: {
                      include: {
                        warehouse: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!bin) {
      throw new NotFoundException(`Bin with ID ${id} not found`);
    }

    return bin;
  }

  async createBin(data: CreateBinDto) {
    const shelf = await this.prisma.warehouseShelf.findUnique({
      where: { id: data.shelfId },
    });

    if (!shelf) {
      throw new NotFoundException(`Shelf with ID ${data.shelfId} not found`);
    }

    const existing = await this.prisma.bin.findUnique({
      where: { code: data.code },
    });

    if (existing) {
      throw new BadRequestException(`Bin with code ${data.code} already exists`);
    }

    return this.prisma.bin.create({
      data: {
        shelfId: data.shelfId,
        code: data.code,
        capacity: data.capacity,
        currentItems: 0,
      },
      include: { shelf: true },
    });
  }

  async updateBin(id: string, data: UpdateBinDto) {
    const bin = await this.prisma.bin.findUnique({
      where: { id },
    });

    if (!bin) {
      throw new NotFoundException(`Bin with ID ${id} not found`);
    }

    if (data.code && data.code !== bin.code) {
      const existing = await this.prisma.bin.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new BadRequestException(`Bin with code ${data.code} already exists`);
      }
    }

    return this.prisma.bin.update({
      where: { id },
      data,
      include: { shelf: true },
    });
  }

  async deleteBin(id: string) {
    await this.prisma.bin.delete({
      where: { id },
    });
    return { message: 'Bin deleted successfully' };
  }

  // ==================== STOCK TRANSFERS ====================

  async findAllTransfers(
    fromLocationId?: string,
    toLocationId?: string,
    status?: string
  ) {
    const where: any = {};

    if (fromLocationId) {
      where.fromLocationId = fromLocationId;
    }

    if (toLocationId) {
      where.toLocationId = toLocationId;
    }

    if (status) {
      where.status = status;
    }

    return this.prisma.stockTransfer.findMany({
      where,
      include: {
        fromLocation: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        toLocation: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        fromWarehouse: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        toWarehouse: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneTransfer(id: string) {
    const transfer = await this.prisma.stockTransfer.findUnique({
      where: { id },
      include: {
        fromLocation: true,
        toLocation: true,
        fromWarehouse: true,
        toWarehouse: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!transfer) {
      throw new NotFoundException(`Transfer with ID ${id} not found`);
    }

    return transfer;
  }

  async createTransfer(data: CreateStockTransferDto) {
    // Validate locations
    const fromLocation = await this.prisma.location.findUnique({
      where: { id: data.fromLocationId },
    });

    if (!fromLocation) {
      throw new NotFoundException(`From location with ID ${data.fromLocationId} not found`);
    }

    const toLocation = await this.prisma.location.findUnique({
      where: { id: data.toLocationId },
    });

    if (!toLocation) {
      throw new NotFoundException(`To location with ID ${data.toLocationId} not found`);
    }

    // Validate warehouses if provided
    if (data.fromWarehouseId) {
      const fromWarehouse = await this.prisma.warehouse.findUnique({
        where: { id: data.fromWarehouseId },
      });
      if (!fromWarehouse) {
        throw new NotFoundException(`From warehouse with ID ${data.fromWarehouseId} not found`);
      }
    }

    if (data.toWarehouseId) {
      const toWarehouse = await this.prisma.warehouse.findUnique({
        where: { id: data.toWarehouseId },
      });
      if (!toWarehouse) {
        throw new NotFoundException(`To warehouse with ID ${data.toWarehouseId} not found`);
      }
    }

    // Validate products and check inventory
    for (const item of data.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new NotFoundException(`Product with ID ${item.productId} not found`);
      }

      const inventory = await this.prisma.inventory.findUnique({
        where: {
          productId_locationId: {
            productId: item.productId,
            locationId: data.fromLocationId,
          },
        },
      });

      if (!inventory || inventory.quantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product ${product.name}. Available: ${inventory?.quantity || 0}`
        );
      }
    }

    // Generate transfer number
    const transferNumber = await this.generateTransferNumber();

    // Create transfer
    const transfer = await this.prisma.stockTransfer.create({
      data: {
        transferNumber,
        fromLocationId: data.fromLocationId,
        toLocationId: data.toLocationId,
        fromWarehouseId: data.fromWarehouseId,
        toWarehouseId: data.toWarehouseId,
        status: StockTransferStatus.PENDING,
        notes: data.notes,
        items: {
          create: data.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            receivedQty: 0,
          })),
        },
      },
      include: {
        fromLocation: true,
        toLocation: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return transfer;
  }

  async updateTransfer(id: string, data: UpdateStockTransferDto) {
    const transfer = await this.prisma.stockTransfer.findUnique({
      where: { id },
    });

    if (!transfer) {
      throw new NotFoundException(`Transfer with ID ${id} not found`);
    }

    if (transfer.status === StockTransferStatus.COMPLETED || transfer.status === StockTransferStatus.CANCELLED) {
      throw new BadRequestException('Cannot modify completed or cancelled transfers');
    }

    return this.prisma.stockTransfer.update({
      where: { id },
      data,
      include: {
        fromLocation: true,
        toLocation: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async receiveTransfer(id: string, data: ReceiveStockTransferDto) {
    const transfer = await this.prisma.stockTransfer.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        toLocation: true,
      },
    });

    if (!transfer) {
      throw new NotFoundException(`Transfer with ID ${id} not found`);
    }

    if (transfer.status === StockTransferStatus.COMPLETED) {
      throw new BadRequestException('Transfer already completed');
    }

    if (transfer.status === StockTransferStatus.CANCELLED) {
      throw new BadRequestException('Transfer was cancelled');
    }

    // Update received quantities
    for (const receiveItem of data.items) {
      const transferItem = transfer.items.find((item) => item.id === receiveItem.itemId);

      if (!transferItem) {
        throw new NotFoundException(`Transfer item with ID ${receiveItem.itemId} not found`);
      }

      if (receiveItem.receivedQty > transferItem.quantity - transferItem.receivedQty) {
        throw new BadRequestException(
          `Received quantity exceeds remaining quantity for item ${transferItem.product.name}`
        );
      }

      await this.prisma.stockTransferItem.update({
        where: { id: receiveItem.itemId },
        data: { receivedQty: transferItem.receivedQty + receiveItem.receivedQty },
      });

      // Update or create inventory at destination
      const existingInventory = await this.prisma.inventory.findUnique({
        where: {
          productId_locationId: {
            productId: transferItem.productId,
            locationId: transfer.toLocationId,
          },
        },
      });

      if (existingInventory) {
        await this.prisma.inventory.update({
          where: { id: existingInventory.id },
          data: { quantity: { increment: receiveItem.receivedQty } },
        });
      } else {
        await this.prisma.inventory.create({
          data: {
            productId: transferItem.productId,
            locationId: transfer.toLocationId,
            quantity: receiveItem.receivedQty,
            reservedQuantity: 0,
          },
        });
      }

      // Create stock movement for destination
      const destInventory = await this.prisma.inventory.findUnique({
        where: {
          productId_locationId: {
            productId: transferItem.productId,
            locationId: transfer.toLocationId,
          },
        },
      });

      if (destInventory) {
        await this.prisma.stockMovement.create({
          data: {
            inventoryId: destInventory.id,
            type: StockMovementType.TRANSFER,
            quantity: receiveItem.receivedQty,
            previousQty: destInventory.quantity - receiveItem.receivedQty,
            newQty: destInventory.quantity,
            referenceType: 'transfer',
            referenceId: id,
            notes: `Received from transfer ${transfer.transferNumber}`,
          },
        });
      }
    }

    // Check if all items are fully received
    const updatedItems = await this.prisma.stockTransferItem.findMany({
      where: { transferId: id },
    });

    const allReceived = updatedItems.every((item) => item.receivedQty >= item.quantity);

    // Update transfer status
    const updatedTransfer = await this.prisma.stockTransfer.update({
      where: { id },
      data: {
        status: allReceived ? StockTransferStatus.COMPLETED : StockTransferStatus.IN_TRANSIT,
        receivedAt: allReceived ? new Date() : undefined,
      },
      include: {
        fromLocation: true,
        toLocation: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return updatedTransfer;
  }

  async cancelTransfer(id: string) {
    const transfer = await this.prisma.stockTransfer.findUnique({
      where: { id },
    });

    if (!transfer) {
      throw new NotFoundException(`Transfer with ID ${id} not found`);
    }

    if (transfer.status === StockTransferStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed transfer');
    }

    return this.prisma.stockTransfer.update({
      where: { id },
      data: { status: StockTransferStatus.CANCELLED },
      include: {
        fromLocation: true,
        toLocation: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async deleteTransfer(id: string) {
    const transfer = await this.prisma.stockTransfer.findUnique({
      where: { id },
    });

    if (!transfer) {
      throw new NotFoundException(`Transfer with ID ${id} not found`);
    }

    if (transfer.status === StockTransferStatus.COMPLETED || transfer.status === StockTransferStatus.IN_TRANSIT) {
      throw new BadRequestException('Cannot delete in-progress or completed transfers');
    }

    await this.prisma.stockTransfer.delete({
      where: { id },
    });

    return { message: 'Transfer deleted successfully' };
  }

  /**
   * Get warehouse hierarchy for a specific warehouse
   */
  async getWarehouseHierarchy(warehouseId: string) {
    const warehouse = await this.prisma.warehouse.findUnique({
      where: { id: warehouseId },
      include: {
        zones: {
          include: {
            aisles: {
              include: {
                racks: {
                  include: {
                    shelves: {
                      include: {
                        binLocations: {
                          include: {
                            inventory: {
                              include: {
                                product: {
                                  select: {
                                    id: true,
                                    name: true,
                                    sku: true,
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!warehouse) {
      throw new NotFoundException(`Warehouse with ID ${warehouseId} not found`);
    }

    return warehouse;
  }

  /**
   * Generate unique transfer number
   */
  private async generateTransferNumber(): Promise<string> {
    const prefix = 'TRF';
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    
    const lastTransfer = await this.prisma.stockTransfer.findFirst({
      where: {
        transferNumber: {
          startsWith: `${prefix}-${date}`,
        },
      },
      orderBy: { transferNumber: 'desc' },
    });

    let sequence = 1;
    if (lastTransfer) {
      const lastSeq = parseInt(lastTransfer.transferNumber.split('-').pop() || '0', 10);
      sequence = lastSeq + 1;
    }

    return `${prefix}-${date}-${sequence.toString().padStart(4, '0')}`;
  }
}
