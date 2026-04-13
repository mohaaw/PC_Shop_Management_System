import { Controller, Get, Param, Res, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReceiptService } from './receipts.service';
import { SalesService } from '../sales/sales.service';
import { Response } from 'express';

@ApiTags('Receipts')
@Controller('receipts')
export class ReceiptsController {
  constructor(
    private readonly receiptService: ReceiptService,
    private readonly salesService: SalesService,
  ) {}

  @Get('sale/:saleId/thermal')
  @ApiOperation({ summary: 'Get thermal receipt for sale' })
  async getThermalReceipt(@Param('saleId') saleId: string) {
    const data = await this.salesService.generateInvoiceData(saleId);
    const receipt = this.receiptService.generateThermalReceipt(data);
    return {
      type: 'thermal',
      content: receipt,
      base64: this.receiptService.generateReceiptBase64(data, 'thermal'),
    };
  }

  @Get('sale/:saleId/pdf')
  @ApiOperation({ summary: 'Get PDF-ready receipt HTML for sale' })
  async getPdfReceipt(@Param('saleId') saleId: string) {
    const data = await this.salesService.generateInvoiceData(saleId);
    const html = this.receiptService.generatePdfHtml(data);
    return {
      type: 'pdf',
      html,
      base64: this.receiptService.generateReceiptBase64(data, 'pdf'),
    };
  }

  @Get('sale/:saleId/print')
  @ApiOperation({ summary: 'Print receipt (thermal format)' })
  async printReceipt(@Param('saleId') saleId: string, @Res() res: Response) {
    const data = await this.salesService.generateInvoiceData(saleId);
    const receipt = this.receiptService.generateThermalReceipt(data);
    
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${data.invoiceNumber}.txt"`);
    res.send(receipt);
  }

  @Get('sale/:saleId/preview')
  @ApiOperation({ summary: 'Preview receipt as HTML' })
  async previewReceipt(@Param('saleId') saleId: string, @Res() res: Response) {
    const data = await this.salesService.generateInvoiceData(saleId);
    const html = this.receiptService.generatePdfHtml(data);
    
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  }
}
