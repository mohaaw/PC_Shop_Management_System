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
  UseGuards,
} from '@nestjs/common';
import { PurchaseOrdersService } from './purchase-orders.service';
import {
  CreatePurchaseOrderDto,
  UpdatePurchaseOrderDto,
  ApprovePurchaseOrderDto,
  ReceivePurchaseOrderDto,
} from './dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';

@Controller('api/purchase-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrdersService: PurchaseOrdersService) {}

  @Get()
  async findAll(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('supplierId') supplierId?: string,
    @Query('locationId') locationId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.purchaseOrdersService.findAll({
      search,
      status,
      supplierId,
      locationId,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Get('statistics')
  @Roles('admin', 'manager')
  async getStatistics() {
    return this.purchaseOrdersService.getStatistics();
  }

  @Get('pending-approval')
  @Roles('admin', 'manager')
  async getPendingForApproval() {
    return this.purchaseOrdersService.getPendingForApproval();
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrdersService.findOne(id);
  }

  @Get('po-number/:poNumber')
  async findByPONumber(@Param('poNumber') poNumber: string) {
    return this.purchaseOrdersService.findByPONumber(poNumber);
  }

  @Post()
  @Roles('admin', 'manager', 'purchasing')
  async create(@Body() dto: CreatePurchaseOrderDto) {
    return this.purchaseOrdersService.create(dto);
  }

  @Put(':id')
  @Roles('admin', 'manager', 'purchasing')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePurchaseOrderDto) {
    return this.purchaseOrdersService.update(id, dto);
  }

  @Post(':id/submit-approval')
  @Roles('admin', 'manager', 'purchasing')
  async submitForApproval(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrdersService.submitForApproval(id);
  }

  @Post(':id/approve')
  @Roles('admin', 'manager')
  async approve(@Param('id', ParseUUIDPipe) id: string, @Body() dto?: ApprovePurchaseOrderDto) {
    return this.purchaseOrdersService.approve(id, dto);
  }

  @Post(':id/receive')
  @Roles('admin', 'manager', 'warehouse')
  async receive(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReceivePurchaseOrderDto) {
    return this.purchaseOrdersService.receive(id, dto);
  }

  @Post(':id/cancel')
  @Roles('admin', 'manager')
  async cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrdersService.cancel(id);
  }

  @Delete(':id')
  @Roles('admin', 'manager')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrdersService.delete(id);
  }
}
