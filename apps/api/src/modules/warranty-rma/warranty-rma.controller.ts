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
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { WarrantyRMAService } from './warranty-rma.service';
import {
  CreateWarrantyClaimDto,
  UpdateWarrantyClaimDto,
  UpdateWarrantyStatusDto,
  ApproveWarrantyClaimDto,
  RejectWarrantyClaimDto,
  InspectWarrantyClaimDto,
  AddWarrantyPartUsedDto,
  AddWarrantyLaborDto,
  ResolveWarrantyClaimDto,
  WarrantyQueryDto,
  CreateRMARequestDto,
  UpdateRMARequestDto,
  UpdateRMAStatusDto,
  ApproveRMARequestDto,
  RejectRMARequestDto,
  ReceiveRMARequestDto,
  ProcessRMARequestDto,
  RMAQueryDto,
} from './dto';

@Controller('api/warranty')
@UseGuards(JwtAuthGuard)
export class WarrantyRMAController {
  constructor(private readonly warrantyRMAService: WarrantyRMAService) {}

  // ========== WARRANTY CLAIMS ==========

  @Get('claims')
  async findAllWarrantyClaims(@Query() query: WarrantyQueryDto) {
    return this.warrantyRMAService.findAllWarrantyClaims(query);
  }

  @Get('claims/dashboard')
  async getWarrantyDashboard() {
    return this.warrantyRMAService.getWarrantyDashboard();
  }

  @Get('claims/:id')
  async findOneWarrantyClaim(@Param('id', ParseUUIDPipe) id: string) {
    return this.warrantyRMAService.findOneWarrantyClaim(id);
  }

  @Post('claims')
  async createWarrantyClaim(@Body() dto: CreateWarrantyClaimDto) {
    return this.warrantyRMAService.createWarrantyClaim(dto);
  }

  @Put('claims/:id')
  async updateWarrantyClaim(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateWarrantyClaimDto) {
    return this.warrantyRMAService.updateWarrantyClaim(id, dto);
  }

  @Put('claims/:id/status')
  async updateWarrantyStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateWarrantyStatusDto) {
    return this.warrantyRMAService.updateWarrantyStatus(id, dto);
  }

  @Post('claims/:id/approve')
  async approveWarrantyClaim(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ApproveWarrantyClaimDto) {
    return this.warrantyRMAService.approveWarrantyClaim(id, dto);
  }

  @Post('claims/:id/reject')
  async rejectWarrantyClaim(@Param('id', ParseUUIDPipe) id: string, @Body() dto: RejectWarrantyClaimDto) {
    return this.warrantyRMAService.rejectWarrantyClaim(id, dto);
  }

  @Post('claims/:id/inspect')
  async inspectWarrantyClaim(@Param('id', ParseUUIDPipe) id: string, @Body() dto: InspectWarrantyClaimDto) {
    return this.warrantyRMAService.inspectWarrantyClaim(id, dto);
  }

  @Post('claims/:id/parts')
  async addWarrantyPartUsed(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AddWarrantyPartUsedDto) {
    return this.warrantyRMAService.addWarrantyPartUsed(id, dto);
  }

  @Post('claims/:id/labor')
  async addWarrantyLabor(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AddWarrantyLaborDto) {
    return this.warrantyRMAService.addWarrantyLabor(id, dto);
  }

  @Post('claims/:id/resolve')
  async resolveWarrantyClaim(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ResolveWarrantyClaimDto) {
    return this.warrantyRMAService.resolveWarrantyClaim(id, dto);
  }

  @Delete('claims/:id')
  async deleteWarrantyClaim(@Param('id', ParseUUIDPipe) id: string) {
    return this.warrantyRMAService.deleteWarrantyClaim(id);
  }

  // ========== RMA REQUESTS ==========

  @Get('rma')
  async findAllRMARequests(@Query() query: RMAQueryDto) {
    return this.warrantyRMAService.findAllRMARequests(query);
  }

  @Get('rma/dashboard')
  async getRMADashboard() {
    return this.warrantyRMAService.getRMADashboard();
  }

  @Get('rma/:id')
  async findOneRMARequest(@Param('id', ParseUUIDPipe) id: string) {
    return this.warrantyRMAService.findOneRMARequest(id);
  }

  @Post('rma')
  async createRMARequest(@Body() dto: CreateRMARequestDto) {
    return this.warrantyRMAService.createRMARequest(dto);
  }

  @Put('rma/:id')
  async updateRMARequest(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateRMARequestDto) {
    return this.warrantyRMAService.updateRMARequest(id, dto);
  }

  @Put('rma/:id/status')
  async updateRMAStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateRMAStatusDto) {
    return this.warrantyRMAService.updateRMAStatus(id, dto);
  }

  @Post('rma/:id/approve')
  async approveRMARequest(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ApproveRMARequestDto) {
    return this.warrantyRMAService.approveRMARequest(id, dto);
  }

  @Post('rma/:id/reject')
  async rejectRMARequest(@Param('id', ParseUUIDPipe) id: string, @Body() dto: RejectRMARequestDto) {
    return this.warrantyRMAService.rejectRMARequest(id, dto);
  }

  @Post('rma/:id/receive')
  async receiveRMARequest(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReceiveRMARequestDto) {
    return this.warrantyRMAService.receiveRMARequest(id, dto);
  }

  @Post('rma/:id/process')
  async processRMARequest(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ProcessRMARequestDto) {
    return this.warrantyRMAService.processRMARequest(id, dto);
  }

  @Delete('rma/:id')
  async deleteRMARequest(@Param('id', ParseUUIDPipe) id: string) {
    return this.warrantyRMAService.deleteRMARequest(id);
  }
}
