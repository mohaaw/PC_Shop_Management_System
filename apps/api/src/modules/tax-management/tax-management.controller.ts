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
  ParseIntPipe,
  DefaultValuePipe,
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
import { TaxManagementService } from './tax-management.service';
import {
  CreateTaxRateDto,
  UpdateTaxRateDto,
  CreateTaxExemptionDto,
  UpdateTaxExemptionDto,
  CreateTaxReportDto,
  TaxReportQueryDto,
} from './dto';

@ApiTags('Tax Management')
@ApiBearerAuth()
@Controller('tax')
export class TaxManagementController {
  constructor(private readonly taxService: TaxManagementService) {}

  // ==========================================================================
  // TAX RATES
  // ==========================================================================

  @Get('rates')
  @ApiOperation({
    summary: 'Get all tax rates',
    description: 'Retrieve all tax rates.',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax rates retrieved successfully',
  })
  async findAllTaxRates() {
    return this.taxService.findAllTaxRates();
  }

  @Get('rates/active')
  @ApiOperation({
    summary: 'Get active tax rates',
    description: 'Retrieve all active tax rates.',
  })
  @ApiResponse({
    status: 200,
    description: 'Active tax rates retrieved successfully',
  })
  async getActiveTaxRates() {
    return this.taxService.getActiveTaxRates();
  }

  @Get('rates/:id')
  @ApiOperation({
    summary: 'Get tax rate by ID',
    description: 'Retrieve a single tax rate.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax rate UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax rate retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax rate not found',
  })
  async findTaxRateById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.taxService.findTaxRateById(id);
  }

  @Post('rates')
  @ApiOperation({
    summary: 'Create tax rate',
    description: 'Create a new tax rate.',
  })
  @ApiBody({
    type: CreateTaxRateDto,
    description: 'Tax rate creation data',
  })
  @ApiResponse({
    status: 201,
    description: 'Tax rate created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or duplicate code',
  })
  async createTaxRate(@Body() dto: CreateTaxRateDto) {
    return this.taxService.createTaxRate(dto);
  }

  @Put('rates/:id')
  @ApiOperation({
    summary: 'Update tax rate',
    description: 'Update an existing tax rate.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax rate UUID',
  })
  @ApiBody({
    type: UpdateTaxRateDto,
    description: 'Tax rate update data',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax rate updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax rate not found',
  })
  async updateTaxRate(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateTaxRateDto,
  ) {
    return this.taxService.updateTaxRate(id, dto);
  }

  @Delete('rates/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete tax rate',
    description: 'Delete a tax rate.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax rate UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Tax rate deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax rate not found',
  })
  async deleteTaxRate(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.taxService.deleteTaxRate(id);
  }

  // ==========================================================================
  // TAX EXEMPTIONS
  // ==========================================================================

  @Get('exemptions')
  @ApiOperation({
    summary: 'Get all tax exemptions',
    description: 'Retrieve all tax exemptions.',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax exemptions retrieved successfully',
  })
  async findAllTaxExemptions() {
    return this.taxService.findAllTaxExemptions();
  }

  @Get('exemptions/:id')
  @ApiOperation({
    summary: 'Get tax exemption by ID',
    description: 'Retrieve a single tax exemption.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax exemption UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax exemption retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax exemption not found',
  })
  async findTaxExemptionById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.taxService.findTaxExemptionById(id);
  }

  @Get('exemptions/customer/:customerId')
  @ApiOperation({
    summary: 'Get tax exemptions by customer',
    description: 'Retrieve tax exemptions for a customer.',
  })
  @ApiParam({
    name: 'customerId',
    required: true,
    type: String,
    description: 'Customer UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax exemptions retrieved successfully',
  })
  async findTaxExemptionByCustomer(@Param('customerId', new ParseUUIDPipe()) customerId: string) {
    return this.taxService.findTaxExemptionByCustomer(customerId);
  }

  @Post('exemptions')
  @ApiOperation({
    summary: 'Create tax exemption',
    description: 'Create a new tax exemption.',
  })
  @ApiBody({
    type: CreateTaxExemptionDto,
    description: 'Tax exemption creation data',
  })
  @ApiResponse({
    status: 201,
    description: 'Tax exemption created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or duplicate certificate',
  })
  async createTaxExemption(@Body() dto: CreateTaxExemptionDto) {
    return this.taxService.createTaxExemption(dto);
  }

  @Put('exemptions/:id')
  @ApiOperation({
    summary: 'Update tax exemption',
    description: 'Update an existing tax exemption.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax exemption UUID',
  })
  @ApiBody({
    type: UpdateTaxExemptionDto,
    description: 'Tax exemption update data',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax exemption updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax exemption not found',
  })
  async updateTaxExemption(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateTaxExemptionDto,
  ) {
    return this.taxService.updateTaxExemption(id, dto);
  }

  @Delete('exemptions/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete tax exemption',
    description: 'Delete a tax exemption.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax exemption UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Tax exemption deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax exemption not found',
  })
  async deleteTaxExemption(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.taxService.deleteTaxExemption(id);
  }

  // ==========================================================================
  // TAX REPORTS
  // ==========================================================================

  @Get('reports')
  @ApiOperation({
    summary: 'Get all tax reports',
    description: 'Retrieve a paginated list of tax reports.',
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
    description: 'Tax reports retrieved successfully',
  })
  async findAllTaxReports(@Query() query: TaxReportQueryDto) {
    return this.taxService.findAllTaxReports(query);
  }

  @Get('reports/:id')
  @ApiOperation({
    summary: 'Get tax report by ID',
    description: 'Retrieve a single tax report.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax report UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax report retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax report not found',
  })
  async findTaxReportById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.taxService.findTaxReportById(id);
  }

  @Get('reports/number/:reportNumber')
  @ApiOperation({
    summary: 'Get tax report by number',
    description: 'Retrieve a tax report by its report number.',
  })
  @ApiParam({
    name: 'reportNumber',
    required: true,
    type: String,
    description: 'Tax report number',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax report retrieved successfully',
  })
  async findTaxReportByNumber(@Param('reportNumber') reportNumber: string) {
    return this.taxService.findTaxReportByNumber(reportNumber);
  }

  @Post('reports')
  @ApiOperation({
    summary: 'Create tax report',
    description: 'Create a new tax report.',
  })
  @ApiBody({
    type: CreateTaxReportDto,
    description: 'Tax report creation data',
  })
  @ApiResponse({
    status: 201,
    description: 'Tax report created successfully',
  })
  async createTaxReport(@Body() dto: CreateTaxReportDto) {
    return this.taxService.createTaxReport(dto);
  }

  @Put('reports/:id')
  @ApiOperation({
    summary: 'Update tax report',
    description: 'Update an existing tax report.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax report UUID',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        totalSales: { type: 'number' },
        taxableSales: { type: 'number' },
        nonTaxableSales: { type: 'number' },
        taxCollected: { type: 'number' },
        exemptSales: { type: 'number' },
        taxByRate: { type: 'string' },
        notes: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Tax report updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tax report not found',
  })
  async updateTaxReport(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() data: any,
  ) {
    return this.taxService.updateTaxReport(id, data);
  }

  @Post('reports/:id/finalize')
  @ApiOperation({
    summary: 'Finalize tax report',
    description: 'Finalize a tax report.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax report UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax report finalized successfully',
  })
  async finalizeTaxReport(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.taxService.finalizeTaxReport(id);
  }

  @Post('reports/:id/file')
  @ApiOperation({
    summary: 'File tax report',
    description: 'File a tax report with tax authorities.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax report UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax report filed successfully',
  })
  async fileTaxReport(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.taxService.fileTaxReport(id);
  }

  @Delete('reports/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete tax report',
    description: 'Delete a draft tax report.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Tax report UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Tax report deleted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete filed report',
  })
  async deleteTaxReport(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.taxService.deleteTaxReport(id);
  }

  // ==========================================================================
  // TAX CALCULATION
  // ==========================================================================

  @Get('calculate')
  @ApiOperation({
    summary: 'Calculate tax',
    description: 'Calculate tax for a given amount.',
  })
  @ApiQuery({
    name: 'amount',
    required: true,
    type: Number,
    description: 'Amount to calculate tax on',
  })
  @ApiQuery({
    name: 'taxRateCode',
    required: false,
    type: String,
    description: 'Tax rate code to use',
  })
  @ApiQuery({
    name: 'customerId',
    required: false,
    type: String,
    description: 'Customer ID (for exemption check)',
  })
  @ApiResponse({
    status: 200,
    description: 'Tax calculated successfully',
  })
  async calculateTax(
    @Query('amount', new ParseIntPipe()) amount: number,
    @Query('taxRateCode') taxRateCode?: string,
    @Query('customerId') customerId?: string,
  ) {
    return this.taxService.calculateTax(amount, taxRateCode, customerId);
  }

  @Get('reports/generate/:periodStart/:periodEnd')
  @ApiOperation({
    summary: 'Generate report data',
    description: 'Generate tax report data for a period.',
  })
  @ApiParam({
    name: 'periodStart',
    required: true,
    type: String,
    description: 'Period start date (ISO format)',
  })
  @ApiParam({
    name: 'periodEnd',
    required: true,
    type: String,
    description: 'Period end date (ISO format)',
  })
  @ApiResponse({
    status: 200,
    description: 'Report data generated successfully',
  })
  async generateReportData(
    @Param('periodStart') periodStart: string,
    @Param('periodEnd') periodEnd: string,
  ) {
    return this.taxService.generateReportData(periodStart, periodEnd);
  }
}
