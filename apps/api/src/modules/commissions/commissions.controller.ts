import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { CommissionsService } from './commissions.service';
import {
  CreateCommissionPayoutDto,
  UpdateCommissionPayoutDto,
  CreateCommissionAdvanceDto,
  UpdateCommissionAdvanceDto,
  CommissionQueryDto,
  PayoutStatus,
} from './dto';

@ApiTags('Commissions')
@ApiBearerAuth()
@Controller('commissions')
export class CommissionsController {
  constructor(private readonly commissionsService: CommissionsService) {}

  // ==========================================================================
  // COMMISSION PAYOUTS
  // ==========================================================================

  @Get('payouts')
  @ApiOperation({
    summary: 'Get all commission payouts',
    description: 'Retrieve a paginated list of commission payouts.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 20,
  })
  @ApiQuery({
    name: 'employeeId',
    required: false,
    type: String,
    description: 'Filter by employee ID',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: PayoutStatus,
    description: 'Filter by status',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission payouts retrieved successfully',
  })
  async findAllPayouts(@Query() query: CommissionQueryDto) {
    return this.commissionsService.findAllPayouts(query);
  }

  @Get('payouts/:id')
  @ApiOperation({
    summary: 'Get commission payout by ID',
    description: 'Retrieve a single commission payout.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Payout UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission payout retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Commission payout not found',
  })
  async findPayoutById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commissionsService.findPayoutById(id);
  }

  @Get('payouts/number/:payoutNumber')
  @ApiOperation({
    summary: 'Get commission payout by number',
    description: 'Retrieve a commission payout by its payout number.',
  })
  @ApiParam({
    name: 'payoutNumber',
    required: true,
    type: String,
    description: 'Payout number',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission payout retrieved successfully',
  })
  async findPayoutByNumber(@Param('payoutNumber') payoutNumber: string) {
    return this.commissionsService.findPayoutByNumber(payoutNumber);
  }

  @Post('payouts')
  @ApiOperation({
    summary: 'Create commission payout',
    description: 'Create a new commission payout.',
  })
  @ApiBody({
    type: CreateCommissionPayoutDto,
    description: 'Payout creation data',
    examples: {
      example: {
        summary: 'Monthly Commission Payout',
        value: {
          employeeId: 'employee-uuid',
          periodStart: '2026-03-01',
          periodEnd: '2026-03-31',
          totalCommission: 1500.0,
          adjustments: 0,
          advanceDeduction: 200.0,
          payoutMethod: 'bank_transfer',
          payoutReference: 'REF-12345',
          notes: 'March 2026 commission',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Commission payout created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async createPayout(@Body() dto: CreateCommissionPayoutDto) {
    return this.commissionsService.createPayout(dto);
  }

  @Put('payouts/:id')
  @ApiOperation({
    summary: 'Update commission payout',
    description: 'Update an existing commission payout.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Payout UUID',
  })
  @ApiBody({
    type: UpdateCommissionPayoutDto,
    description: 'Payout update data',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission payout updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Commission payout not found',
  })
  async updatePayout(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCommissionPayoutDto,
  ) {
    return this.commissionsService.updatePayout(id, dto);
  }

  @Post('payouts/:id/approve')
  @ApiOperation({
    summary: 'Approve commission payout',
    description: 'Approve a pending commission payout.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Payout UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission payout approved successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Only pending payouts can be approved',
  })
  async approvePayout(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commissionsService.approvePayout(id);
  }

  @Post('payouts/:id/process')
  @ApiOperation({
    summary: 'Process commission payout',
    description: 'Process an approved commission payout.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Payout UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission payout processed successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Only approved payouts can be processed',
  })
  async processPayout(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commissionsService.processPayout(id);
  }

  @Post('payouts/:id/cancel')
  @ApiOperation({
    summary: 'Cancel commission payout',
    description: 'Cancel a pending or approved commission payout.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Payout UUID',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reason: {
          type: 'string',
          description: 'Cancellation reason',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Commission payout cancelled successfully',
  })
  async cancelPayout(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body('reason') reason?: string,
  ) {
    return this.commissionsService.cancelPayout(id, reason);
  }

  @Delete('payouts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete commission payout',
    description: 'Delete a pending commission payout.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Payout UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Commission payout deleted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete processed payout',
  })
  async deletePayout(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commissionsService.deletePayout(id);
  }

  // ==========================================================================
  // COMMISSION ADVANCES
  // ==========================================================================

  @Get('advances')
  @ApiOperation({
    summary: 'Get all commission advances',
    description: 'Retrieve all commission advances.',
  })
  @ApiQuery({
    name: 'employeeId',
    required: false,
    type: String,
    description: 'Filter by employee ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission advances retrieved successfully',
  })
  async findAllAdvances(@Query('employeeId') employeeId?: string) {
    return this.commissionsService.findAllAdvances(employeeId);
  }

  @Get('advances/:id')
  @ApiOperation({
    summary: 'Get commission advance by ID',
    description: 'Retrieve a single commission advance.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Advance UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission advance retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Commission advance not found',
  })
  async findAdvanceById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commissionsService.findAdvanceById(id);
  }

  @Post('advances')
  @ApiOperation({
    summary: 'Create commission advance',
    description: 'Create a new commission advance request.',
  })
  @ApiBody({
    type: CreateCommissionAdvanceDto,
    description: 'Advance creation data',
  })
  @ApiResponse({
    status: 201,
    description: 'Commission advance created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async createAdvance(@Body() dto: CreateCommissionAdvanceDto) {
    return this.commissionsService.createAdvance(dto);
  }

  @Post('advances/:id/approve')
  @ApiOperation({
    summary: 'Approve commission advance',
    description: 'Approve a commission advance request.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Advance UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission advance approved successfully',
  })
  async approveAdvance(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commissionsService.approveAdvance(id);
  }

  @Post('advances/:id/reject')
  @ApiOperation({
    summary: 'Reject commission advance',
    description: 'Reject a commission advance request.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Advance UUID',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reason: {
          type: 'string',
          description: 'Rejection reason',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Commission advance rejected successfully',
  })
  async rejectAdvance(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body('reason') reason?: string,
  ) {
    return this.commissionsService.rejectAdvance(id, reason);
  }

  @Post('advances/:advanceId/deduct-from/:payoutId')
  @ApiOperation({
    summary: 'Deduct advance from payout',
    description: 'Deduct an approved advance from a commission payout.',
  })
  @ApiParam({
    name: 'advanceId',
    required: true,
    type: String,
    description: 'Advance UUID',
  })
  @ApiParam({
    name: 'payoutId',
    required: true,
    type: String,
    description: 'Payout UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Advance deducted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Advance and payout must belong to same employee',
  })
  async deductAdvanceFromPayout(
    @Param('advanceId', new ParseUUIDPipe()) advanceId: string,
    @Param('payoutId', new ParseUUIDPipe()) payoutId: string,
  ) {
    return this.commissionsService.deductAdvanceFromPayout(advanceId, payoutId);
  }

  // ==========================================================================
  // COMMISSION CALCULATION
  // ==========================================================================

  @Get('calculate')
  @ApiOperation({
    summary: 'Calculate commission',
    description: 'Calculate commission for an employee for a period.',
  })
  @ApiQuery({
    name: 'employeeId',
    required: true,
    type: String,
    description: 'Employee UUID',
  })
  @ApiQuery({
    name: 'periodStart',
    required: true,
    type: String,
    description: 'Period start date',
  })
  @ApiQuery({
    name: 'periodEnd',
    required: true,
    type: String,
    description: 'Period end date',
  })
  @ApiResponse({
    status: 200,
    description: 'Commission calculated successfully',
  })
  async calculateCommission(
    @Query('employeeId', new ParseUUIDPipe()) employeeId: string,
    @Query('periodStart') periodStart: string,
    @Query('periodEnd') periodEnd: string,
  ) {
    return this.commissionsService.calculateCommission(employeeId, periodStart, periodEnd);
  }

  @Get('pending')
  @ApiOperation({
    summary: 'Get pending commissions',
    description: 'Get all unpaid commissions.',
  })
  @ApiQuery({
    name: 'employeeId',
    required: false,
    type: String,
    description: 'Filter by employee ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Pending commissions retrieved successfully',
  })
  async getPendingCommissions(@Query('employeeId') employeeId?: string) {
    return this.commissionsService.getPendingCommissions(employeeId);
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get commission statistics',
    description: 'Get commission statistics and summaries.',
  })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getStatistics() {
    return this.commissionsService.getStatistics();
  }
}
