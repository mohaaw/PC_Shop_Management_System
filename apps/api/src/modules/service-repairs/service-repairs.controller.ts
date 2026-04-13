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
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { ServiceRepairsService } from './service-repairs.service';
import {
  CreateServiceRequestDto,
  UpdateServiceRequestDto,
  AddDiagnosticDto,
  AddPartsUsedDto,
  AddLaborDto,
  UpdateStatusDto,
  ApproveEstimateDto,
  CompleteServiceDto,
  ProcessPickupDto,
  AssignTechnicianDto,
  SendNotificationDto,
  ServiceQueryDto,
} from './dto';

@Controller('api/services')
@UseGuards(JwtAuthGuard)
export class ServiceRepairsController {
  constructor(private readonly serviceRepairsService: ServiceRepairsService) {}

  @Get()
  async findAll(@Query() query: ServiceQueryDto) {
    return this.serviceRepairsService.findAll(query);
  }

  @Get('dashboard')
  async getDashboard() {
    return this.serviceRepairsService.getDashboard();
  }

  @Get('kanban')
  async getKanban() {
    return this.serviceRepairsService.getKanban();
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceRepairsService.findOne(id);
  }

  @Post()
  async create(@Body() dto: CreateServiceRequestDto) {
    return this.serviceRepairsService.create(dto);
  }

  @Put(':id')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateServiceRequestDto) {
    return this.serviceRepairsService.update(id, dto);
  }

  @Put(':id/status')
  async updateStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStatusDto) {
    return this.serviceRepairsService.updateStatus(id, dto);
  }

  @Post(':id/diagnostic')
  async addDiagnostic(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AddDiagnosticDto) {
    return this.serviceRepairsService.addDiagnostic(id, dto);
  }

  @Post(':id/approve')
  async approve(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ApproveEstimateDto) {
    return this.serviceRepairsService.approve(id, dto);
  }

  @Post(':id/parts')
  async addPartsUsed(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AddPartsUsedDto) {
    return this.serviceRepairsService.addPartsUsed(id, dto);
  }

  @Post(':id/labor')
  async addLabor(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AddLaborDto) {
    return this.serviceRepairsService.addLabor(id, dto);
  }

  @Post(':id/complete')
  async complete(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CompleteServiceDto) {
    return this.serviceRepairsService.complete(id, dto);
  }

  @Post(':id/pickup')
  async processPickup(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ProcessPickupDto) {
    return this.serviceRepairsService.processPickup(id, dto);
  }

  @Post(':id/assign')
  async assignTechnician(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AssignTechnicianDto) {
    return this.serviceRepairsService.assignTechnician(id, dto);
  }

  @Post(':id/notify')
  async sendNotification(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SendNotificationDto) {
    return this.serviceRepairsService.sendNotification(id, dto);
  }

  @Get('technician/:id')
  async getTechnicianWorkload(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceRepairsService.getTechnicianWorkload(id);
  }

  @Get('customer/:customerId')
  async getCustomerServiceHistory(@Param('customerId', ParseUUIDPipe) customerId: string) {
    return this.serviceRepairsService.getCustomerServiceHistory(customerId);
  }

  @Get('reports/turnaround')
  async getTurnaroundReport(@Query('period') period?: string) {
    return this.serviceRepairsService.getTurnaroundReport(period);
  }

  @Get('reports/productivity')
  async getProductivityReport(@Query('period') period?: string) {
    return this.serviceRepairsService.getProductivityReport(period);
  }

  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceRepairsService.delete(id);
  }
}
