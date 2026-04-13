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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { WarehouseService } from './warehouse.service';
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

@ApiTags('Warehouse')
@Controller('warehouse')
export class WarehouseController {
  constructor(private readonly warehouseService: WarehouseService) {}

  // ==================== WAREHOUSE ====================

  @Get()
  @ApiOperation({ summary: 'Get all warehouses' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns list of warehouses' })
  findAllWarehouses(@Query('locationId') locationId?: string) {
    return this.warehouseService.findAllWarehouses(locationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get warehouse by ID' })
  @ApiResponse({ status: 200, description: 'Returns warehouse details' })
  @ApiResponse({ status: 404, description: 'Warehouse not found' })
  findOneWarehouse(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.findOneWarehouse(id);
  }

  @Get(':id/hierarchy')
  @ApiOperation({ summary: 'Get warehouse full hierarchy' })
  @ApiResponse({ status: 200, description: 'Returns warehouse with full hierarchy' })
  @ApiResponse({ status: 404, description: 'Warehouse not found' })
  getWarehouseHierarchy(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.getWarehouseHierarchy(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new warehouse' })
  @ApiResponse({ status: 201, description: 'Warehouse created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input or code already exists' })
  createWarehouse(@Body() createWarehouseDto: CreateWarehouseDto) {
    return this.warehouseService.createWarehouse(createWarehouseDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update warehouse' })
  @ApiResponse({ status: 200, description: 'Warehouse updated successfully' })
  @ApiResponse({ status: 404, description: 'Warehouse not found' })
  updateWarehouse(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateWarehouseDto: UpdateWarehouseDto
  ) {
    return this.warehouseService.updateWarehouse(id, updateWarehouseDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete warehouse' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Warehouse deleted successfully' })
  @ApiResponse({ status: 404, description: 'Warehouse not found' })
  deleteWarehouse(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.deleteWarehouse(id);
  }

  // ==================== ZONE ====================

  @Get('zones')
  @ApiOperation({ summary: 'Get all zones' })
  @ApiQuery({ name: 'warehouseId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns list of zones' })
  findAllZones(@Query('warehouseId') warehouseId?: string) {
    return this.warehouseService.findAllZones(warehouseId);
  }

  @Get('zones/:id')
  @ApiOperation({ summary: 'Get zone by ID' })
  @ApiResponse({ status: 200, description: 'Returns zone details' })
  @ApiResponse({ status: 404, description: 'Zone not found' })
  findOneZone(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.findOneZone(id);
  }

  @Post('zones')
  @ApiOperation({ summary: 'Create new zone' })
  @ApiResponse({ status: 201, description: 'Zone created successfully' })
  createZone(@Body() createZoneDto: CreateWarehouseZoneDto) {
    return this.warehouseService.createZone(createZoneDto);
  }

  @Put('zones/:id')
  @ApiOperation({ summary: 'Update zone' })
  @ApiResponse({ status: 200, description: 'Zone updated successfully' })
  updateZone(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateZoneDto: UpdateWarehouseZoneDto
  ) {
    return this.warehouseService.updateZone(id, updateZoneDto);
  }

  @Delete('zones/:id')
  @ApiOperation({ summary: 'Delete zone' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Zone deleted successfully' })
  deleteZone(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.deleteZone(id);
  }

  // ==================== AISLE ====================

  @Get('aisles')
  @ApiOperation({ summary: 'Get all aisles' })
  @ApiQuery({ name: 'zoneId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns list of aisles' })
  findAllAisles(@Query('zoneId') zoneId?: string) {
    return this.warehouseService.findAllAisles(zoneId);
  }

  @Get('aisles/:id')
  @ApiOperation({ summary: 'Get aisle by ID' })
  @ApiResponse({ status: 200, description: 'Returns aisle details' })
  findOneAisle(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.findOneAisle(id);
  }

  @Post('aisles')
  @ApiOperation({ summary: 'Create new aisle' })
  @ApiResponse({ status: 201, description: 'Aisle created successfully' })
  createAisle(@Body() createAisleDto: CreateWarehouseAisleDto) {
    return this.warehouseService.createAisle(createAisleDto);
  }

  @Put('aisles/:id')
  @ApiOperation({ summary: 'Update aisle' })
  @ApiResponse({ status: 200, description: 'Aisle updated successfully' })
  updateAisle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAisleDto: UpdateWarehouseAisleDto
  ) {
    return this.warehouseService.updateAisle(id, updateAisleDto);
  }

  @Delete('aisles/:id')
  @ApiOperation({ summary: 'Delete aisle' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Aisle deleted successfully' })
  deleteAisle(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.deleteAisle(id);
  }

  // ==================== RACK ====================

  @Get('racks')
  @ApiOperation({ summary: 'Get all racks' })
  @ApiQuery({ name: 'aisleId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns list of racks' })
  findAllRacks(@Query('aisleId') aisleId?: string) {
    return this.warehouseService.findAllRacks(aisleId);
  }

  @Get('racks/:id')
  @ApiOperation({ summary: 'Get rack by ID' })
  @ApiResponse({ status: 200, description: 'Returns rack details' })
  findOneRack(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.findOneRack(id);
  }

  @Post('racks')
  @ApiOperation({ summary: 'Create new rack' })
  @ApiResponse({ status: 201, description: 'Rack created successfully' })
  createRack(@Body() createRackDto: CreateWarehouseRackDto) {
    return this.warehouseService.createRack(createRackDto);
  }

  @Put('racks/:id')
  @ApiOperation({ summary: 'Update rack' })
  @ApiResponse({ status: 200, description: 'Rack updated successfully' })
  updateRack(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRackDto: UpdateWarehouseRackDto
  ) {
    return this.warehouseService.updateRack(id, updateRackDto);
  }

  @Delete('racks/:id')
  @ApiOperation({ summary: 'Delete rack' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Rack deleted successfully' })
  deleteRack(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.deleteRack(id);
  }

  // ==================== SHELF ====================

  @Get('shelves')
  @ApiOperation({ summary: 'Get all shelves' })
  @ApiQuery({ name: 'rackId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns list of shelves' })
  findAllShelves(@Query('rackId') rackId?: string) {
    return this.warehouseService.findAllShelves(rackId);
  }

  @Get('shelves/:id')
  @ApiOperation({ summary: 'Get shelf by ID' })
  @ApiResponse({ status: 200, description: 'Returns shelf details' })
  findOneShelf(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.findOneShelf(id);
  }

  @Post('shelves')
  @ApiOperation({ summary: 'Create new shelf' })
  @ApiResponse({ status: 201, description: 'Shelf created successfully' })
  createShelf(@Body() createShelfDto: CreateWarehouseShelfDto) {
    return this.warehouseService.createShelf(createShelfDto);
  }

  @Put('shelves/:id')
  @ApiOperation({ summary: 'Update shelf' })
  @ApiResponse({ status: 200, description: 'Shelf updated successfully' })
  updateShelf(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateShelfDto: UpdateWarehouseShelfDto
  ) {
    return this.warehouseService.updateShelf(id, updateShelfDto);
  }

  @Delete('shelves/:id')
  @ApiOperation({ summary: 'Delete shelf' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Shelf deleted successfully' })
  deleteShelf(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.deleteShelf(id);
  }

  // ==================== BIN ====================

  @Get('bins')
  @ApiOperation({ summary: 'Get all bins' })
  @ApiQuery({ name: 'shelfId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns list of bins' })
  findAllBins(@Query('shelfId') shelfId?: string) {
    return this.warehouseService.findAllBins(shelfId);
  }

  @Get('bins/:id')
  @ApiOperation({ summary: 'Get bin by ID' })
  @ApiResponse({ status: 200, description: 'Returns bin details' })
  findOneBin(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.findOneBin(id);
  }

  @Post('bins')
  @ApiOperation({ summary: 'Create new bin' })
  @ApiResponse({ status: 201, description: 'Bin created successfully' })
  createBin(@Body() createBinDto: CreateBinDto) {
    return this.warehouseService.createBin(createBinDto);
  }

  @Put('bins/:id')
  @ApiOperation({ summary: 'Update bin' })
  @ApiResponse({ status: 200, description: 'Bin updated successfully' })
  updateBin(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBinDto: UpdateBinDto
  ) {
    return this.warehouseService.updateBin(id, updateBinDto);
  }

  @Delete('bins/:id')
  @ApiOperation({ summary: 'Delete bin' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Bin deleted successfully' })
  deleteBin(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.deleteBin(id);
  }

  // ==================== STOCK TRANSFERS ====================

  @Get('transfers')
  @ApiOperation({ summary: 'Get all stock transfers' })
  @ApiQuery({ name: 'fromLocationId', required: false, type: String })
  @ApiQuery({ name: 'toLocationId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: StockTransferStatus })
  @ApiResponse({ status: 200, description: 'Returns list of stock transfers' })
  findAllTransfers(
    @Query('fromLocationId') fromLocationId?: string,
    @Query('toLocationId') toLocationId?: string,
    @Query('status') status?: string
  ) {
    return this.warehouseService.findAllTransfers(fromLocationId, toLocationId, status);
  }

  @Get('transfers/:id')
  @ApiOperation({ summary: 'Get transfer by ID' })
  @ApiResponse({ status: 200, description: 'Returns transfer details' })
  @ApiResponse({ status: 404, description: 'Transfer not found' })
  findOneTransfer(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.findOneTransfer(id);
  }

  @Post('transfers')
  @ApiOperation({ summary: 'Create new stock transfer' })
  @ApiResponse({ status: 201, description: 'Transfer created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input or insufficient stock' })
  @ApiResponse({ status: 404, description: 'Location or product not found' })
  createTransfer(@Body() createTransferDto: CreateStockTransferDto) {
    return this.warehouseService.createTransfer(createTransferDto);
  }

  @Put('transfers/:id')
  @ApiOperation({ summary: 'Update transfer' })
  @ApiResponse({ status: 200, description: 'Transfer updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot modify completed/cancelled transfer' })
  updateTransfer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTransferDto: UpdateStockTransferDto
  ) {
    return this.warehouseService.updateTransfer(id, updateTransferDto);
  }

  @Post('transfers/:id/receive')
  @ApiOperation({ summary: 'Receive stock transfer' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Transfer received successfully' })
  @ApiResponse({ status: 400, description: 'Invalid receive data' })
  receiveTransfer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() receiveTransferDto: ReceiveStockTransferDto
  ) {
    return this.warehouseService.receiveTransfer(id, receiveTransferDto);
  }

  @Post('transfers/:id/cancel')
  @ApiOperation({ summary: 'Cancel stock transfer' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Transfer cancelled successfully' })
  @ApiResponse({ status: 400, description: 'Cannot cancel completed transfer' })
  cancelTransfer(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.cancelTransfer(id);
  }

  @Delete('transfers/:id')
  @ApiOperation({ summary: 'Delete stock transfer' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Transfer deleted successfully' })
  @ApiResponse({ status: 400, description: 'Cannot delete in-progress transfer' })
  deleteTransfer(@Param('id', ParseUUIDPipe) id: string) {
    return this.warehouseService.deleteTransfer(id);
  }
}
