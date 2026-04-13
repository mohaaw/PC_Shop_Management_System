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
  Res,
  Headers,
} from '@nestjs/common';
import { BarcodesService } from './barcodes.service';
import {
  CreateBarcodeTemplateDto,
  UpdateBarcodeTemplateDto,
  GenerateBarcodeDto,
  PrintBarcodeDto,
} from './dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { Response } from 'express';

@Controller('api/barcodes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BarcodesController {
  constructor(private readonly barcodesService: BarcodesService) {}

  @Get('templates')
  async findAllTemplates(
    @Query('isActive') isActive?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.barcodesService.findAllTemplates({
      isActive: isActive ? isActive === 'true' : undefined,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Get('templates/default')
  async getDefaultTemplate() {
    return this.barcodesService.getDefaultTemplate();
  }

  @Get('templates/:id')
  async findTemplate(@Param('id', ParseUUIDPipe) id: string) {
    return this.barcodesService.findTemplate(id);
  }

  @Post('templates')
  @Roles('admin', 'manager')
  async createTemplate(@Body() dto: CreateBarcodeTemplateDto) {
    return this.barcodesService.createTemplate(dto);
  }

  @Put('templates/:id')
  @Roles('admin', 'manager')
  async updateTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBarcodeTemplateDto,
  ) {
    return this.barcodesService.updateTemplate(id, dto);
  }

  @Delete('templates/:id')
  @Roles('admin', 'manager')
  async deleteTemplate(@Param('id', ParseUUIDPipe) id: string) {
    return this.barcodesService.deleteTemplate(id);
  }

  @Post('generate')
  @Roles('admin', 'manager', 'warehouse', 'cashier')
  async generateBarcode(
    @Body() dto: GenerateBarcodeDto,
    @Headers('x-user-id') userId: string,
  ) {
    return this.barcodesService.generateBarcode(dto, userId || 'system');
  }

  @Post('print')
  @Roles('admin', 'manager', 'warehouse', 'cashier')
  async printBarcode(
    @Body() dto: PrintBarcodeDto,
    @Headers('x-user-id') userId: string,
  ) {
    return this.barcodesService.printBarcode(dto, userId || 'system');
  }

  @Get('history/:productId')
  async getPrintHistory(@Param('productId', ParseUUIDPipe) productId: string) {
    return this.barcodesService.getPrintHistory(productId);
  }

  @Get('statistics')
  @Roles('admin', 'manager')
  async getPrintStatistics() {
    return this.barcodesService.getPrintStatistics();
  }

  @Get('image/:productId')
  @Roles('admin', 'manager', 'warehouse', 'cashier')
  async getBarcodeImage(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query('templateId') templateId?: string,
    @Res() res?: Response,
  ) {
    const barcode = await this.barcodesService.generateBarcode(
      { productId, templateId, quantity: 1 },
      'system',
    );

    if (res) {
      res.setHeader('Content-Type', 'image/svg+xml');
      res.send(Buffer.from(barcode.imageData, 'base64'));
    }

    return barcode;
  }
}
