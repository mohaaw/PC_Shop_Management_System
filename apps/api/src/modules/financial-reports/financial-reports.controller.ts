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
import { FinancialReportsService } from './financial-reports.service';
import { GenerateProfitLossDto, ProfitLossQueryDto, UpdateProfitLossDto } from './dto';

@ApiTags('Financial Reports')
@ApiBearerAuth()
@Controller('financial-reports')
export class FinancialReportsController {
  constructor(private readonly reportsService: FinancialReportsService) {}

  // ==========================================================================
  // PROFIT & LOSS REPORTS
  // ==========================================================================

  @Get('profit-loss')
  @ApiOperation({
    summary: 'Get all P&L reports',
    description: 'Retrieve a paginated list of Profit & Loss reports.',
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
    name: 'period',
    required: false,
    type: String,
    description: 'Filter by period',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by status',
  })
  @ApiResponse({
    status: 200,
    description: 'P&L reports retrieved successfully',
  })
  async findAllProfitLossReports(@Query() query: ProfitLossQueryDto) {
    return this.reportsService.findAllProfitLossReports(query);
  }

  @Get('profit-loss/:id')
  @ApiOperation({
    summary: 'Get P&L report by ID',
    description: 'Retrieve a single Profit & Loss report.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Report UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'P&L report retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'P&L report not found',
  })
  async findProfitLossReportById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.reportsService.findProfitLossReportById(id);
  }

  @Get('profit-loss/number/:reportNumber')
  @ApiOperation({
    summary: 'Get P&L report by number',
    description: 'Retrieve a P&L report by its report number.',
  })
  @ApiParam({
    name: 'reportNumber',
    required: true,
    type: String,
    description: 'Report number',
  })
  @ApiResponse({
    status: 200,
    description: 'P&L report retrieved successfully',
  })
  async findProfitLossReportByNumber(@Param('reportNumber') reportNumber: string) {
    return this.reportsService.findProfitLossReportByNumber(reportNumber);
  }

  @Post('profit-loss/generate')
  @ApiOperation({
    summary: 'Generate P&L report',
    description: 'Generate a new Profit & Loss report for a period.',
  })
  @ApiBody({
    type: GenerateProfitLossDto,
    description: 'Report generation parameters',
    examples: {
      example: {
        summary: 'Monthly P&L Report',
        value: {
          periodStart: '2026-03-01',
          periodEnd: '2026-03-31',
          generatedBy: 'user-uuid',
          notes: 'March 2026 monthly report',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'P&L report generated successfully',
  })
  async generateProfitLossReport(@Body() dto: GenerateProfitLossDto) {
    return this.reportsService.generateProfitLossReport(dto);
  }

  @Put('profit-loss/:id')
  @ApiOperation({
    summary: 'Update P&L report',
    description: 'Update an existing P&L report.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Report UUID',
  })
  @ApiBody({
    type: UpdateProfitLossDto,
    description: 'Report update data',
  })
  @ApiResponse({
    status: 200,
    description: 'P&L report updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'P&L report not found',
  })
  async updateProfitLossReport(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateProfitLossDto,
  ) {
    return this.reportsService.updateProfitLossReport(id, dto);
  }

  @Post('profit-loss/:id/finalize')
  @ApiOperation({
    summary: 'Finalize P&L report',
    description: 'Finalize a P&L report.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Report UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'P&L report finalized successfully',
  })
  async finalizeProfitLossReport(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.reportsService.finalizeProfitLossReport(id);
  }

  @Delete('profit-loss/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete P&L report',
    description: 'Delete a draft P&L report.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Report UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'P&L report deleted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete finalized report',
  })
  async deleteProfitLossReport(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.reportsService.deleteProfitLossReport(id);
  }

  // ==========================================================================
  // FINANCIAL SUMMARY
  // ==========================================================================

  @Get('summary')
  @ApiOperation({
    summary: 'Get financial summary',
    description: 'Get a summary of financial metrics.',
  })
  @ApiQuery({
    name: 'periodStart',
    required: false,
    type: String,
    description: 'Period start date',
  })
  @ApiQuery({
    name: 'periodEnd',
    required: false,
    type: String,
    description: 'Period end date',
  })
  @ApiResponse({
    status: 200,
    description: 'Financial summary retrieved successfully',
  })
  async getFinancialSummary(
    @Query('periodStart') periodStart?: string,
    @Query('periodEnd') periodEnd?: string,
  ) {
    return this.reportsService.getFinancialSummary(periodStart, periodEnd);
  }

  @Get('metrics')
  @ApiOperation({
    summary: 'Get financial metrics',
    description: 'Get detailed financial metrics for a period.',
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
    description: 'Financial metrics retrieved successfully',
  })
  async getFinancialMetrics(
    @Query('periodStart') periodStart: string,
    @Query('periodEnd') periodEnd: string,
  ) {
    const start = new Date(periodStart);
    const end = new Date(periodEnd);
    return this.reportsService.calculateProfitLossMetrics(start, end);
  }
}
