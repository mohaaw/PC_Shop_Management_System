import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { StockAdjustmentDto } from './dto/stock-adjustment.dto';
import { InventoryQueryDto, StockStatus } from './dto/inventory-query.dto';
import { StockMovementQueryDto } from './dto/movement-query.dto';

@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'Get all inventory items with filtering' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'productId', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: StockStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Returns paginated inventory list' })
  findAll(@Query() query: InventoryQueryDto) {
    return this.inventoryService.findAll(query);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get inventory summary statistics' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns inventory summary' })
  getSummary(@Query('locationId') locationId?: string) {
    return this.inventoryService.getSummary(locationId);
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Get low stock items' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns items with low stock levels' })
  getLowStockItems(@Query('locationId') locationId?: string) {
    return this.inventoryService.getLowStockItems(locationId);
  }

  @Get('movements')
  @ApiOperation({ summary: 'Get stock movements' })
  @ApiQuery({ name: 'inventoryId', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'referenceType', required: false, type: String })
  @ApiQuery({ name: 'referenceId', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Returns paginated stock movements' })
  getStockMovements(@Query() query: StockMovementQueryDto) {
    return this.inventoryService.getStockMovements(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get inventory item by ID' })
  @ApiResponse({ status: 200, description: 'Returns inventory item details' })
  @ApiResponse({ status: 404, description: 'Inventory item not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findOne(id);
  }

  @Get('product/:productId/location/:locationId')
  @ApiOperation({ summary: 'Get inventory by product and location' })
  @ApiResponse({ status: 200, description: 'Returns inventory item or null' })
  findByProductAndLocation(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('locationId', ParseUUIDPipe) locationId: string
  ) {
    return this.inventoryService.findByProductAndLocation(productId, locationId);
  }

  @Post()
  @ApiOperation({ summary: 'Create new inventory record' })
  @ApiResponse({ status: 201, description: 'Inventory created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input or inventory already exists' })
  @ApiResponse({ status: 404, description: 'Product or location not found' })
  create(@Body() createInventoryDto: CreateInventoryDto) {
    return this.inventoryService.create(createInventoryDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update inventory' })
  @ApiResponse({ status: 200, description: 'Inventory updated successfully' })
  @ApiResponse({ status: 404, description: 'Inventory item not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateInventoryDto: UpdateInventoryDto
  ) {
    return this.inventoryService.update(id, updateInventoryDto);
  }

  @Post(':id/adjust')
  @ApiOperation({ summary: 'Adjust stock level' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Stock adjusted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid adjustment' })
  @ApiResponse({ status: 404, description: 'Inventory item not found' })
  adjustStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() stockAdjustmentDto: StockAdjustmentDto
  ) {
    return this.inventoryService.adjustStock(id, stockAdjustmentDto);
  }
}
