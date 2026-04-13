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
import { SuppliersService } from './suppliers.service';
import {
  CreateSupplierDto,
  UpdateSupplierDto,
  SupplierContactDto,
  SupplierDocumentDto,
  SupplierProductDto,
} from './dto';

@Controller('api/suppliers')
@UseGuards(JwtAuthGuard)
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  async findAll(
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.suppliersService.findAll({
      search,
      isActive: isActive === 'true',
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.suppliersService.findOne(id);
  }

  @Post()
  async create(@Body() dto: CreateSupplierDto) {
    return this.suppliersService.create(dto);
  }

  @Put(':id')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSupplierDto) {
    return this.suppliersService.update(id, dto);
  }

  @Delete(':id')
  async deactivate(@Param('id', ParseUUIDPipe) id: string) {
    return this.suppliersService.deactivate(id);
  }

  // ============================================
  // CONTACTS
  // ============================================

  @Get(':id/contacts')
  async getContacts(@Param('id', ParseUUIDPipe) id: string) {
    return this.suppliersService.getContacts(id);
  }

  @Post(':id/contacts')
  async addContact(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SupplierContactDto) {
    return this.suppliersService.addContact(id, dto);
  }

  // ============================================
  // DOCUMENTS
  // ============================================

  @Get(':id/documents')
  async getDocuments(@Param('id', ParseUUIDPipe) id: string) {
    return this.suppliersService.getDocuments(id);
  }

  @Post(':id/documents')
  async addDocument(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SupplierDocumentDto) {
    return this.suppliersService.addDocument(id, dto);
  }

  // ============================================
  // PERFORMANCE
  // ============================================

  @Get(':id/performance')
  async getPerformance(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('period') period?: string,
  ) {
    return this.suppliersService.getPerformance(id, period);
  }

  @Post(':id/performance/calculate')
  async calculatePerformance(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('period') period: string = 'monthly',
  ) {
    return this.suppliersService.calculatePerformance(id, period);
  }

  // ============================================
  // PRODUCTS
  // ============================================

  @Get(':id/products')
  async getProducts(@Param('id', ParseUUIDPipe) id: string) {
    return this.suppliersService.getProducts(id);
  }

  @Post(':id/products')
  async addProduct(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SupplierProductDto) {
    return this.suppliersService.addProduct(id, dto);
  }

  // ============================================
  // REPORTS
  // ============================================

  @Get('reports/performance')
  async getPerformanceReport() {
    return this.suppliersService.getPerformanceReport();
  }
}
