import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import * as bwipjs from 'bwip-js';
import {
  CreateBarcodeTemplateDto,
  UpdateBarcodeTemplateDto,
  GenerateBarcodeDto,
  PrintBarcodeDto,
  BarcodeTemplateResponseDto,
  PrintedLabelResponseDto,
  BarcodeDataDto,
} from './dto';

@Injectable()
export class BarcodesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generate barcode image using bwip-js
   */
  private generateBarcodeImage(data: string, format: string = 'code128'): string {
    try {
      // Map format names to bwip-js format names
      const bwipFormat = this.mapFormatToBwip(format);

      // Generate barcode as PNG buffer
      const pngData = bwipjs.toBuffer({
        bcid: bwipFormat,       // Barcode type
        text: data,             // Text to encode
        scale: 3,               // 3x scaling factor
        height: 10,             // Bar height, in millimeters
        includetext: true,      // Show human-readable text
        textxalign: 'center',   // Always good to set this
        textsize: 12,           // Text size in points
      } as any);

      // Convert to base64 for frontend display
      return (pngData as any).toString('base64');
    } catch (error) {
      console.error('[BARCODE] Generation failed:', error);
      // Fallback to simple SVG on error
      return this.generateFallbackBarcode(data);
    }
  }

  /**
   * Map format names to bwip-js format names
   */
  private mapFormatToBwip(format: string): string {
    const formatMap: Record<string, string> = {
      'Code-128': 'code128',
      'Code128': 'code128',
      'EAN-13': 'ean13',
      'EAN13': 'ean13',
      'EAN-8': 'ean8',
      'EAN8': 'ean8',
      'UPC-A': 'upca',
      'UPCA': 'upca',
      'UPC-E': 'upce',
      'UPCE': 'upce',
      'Code-39': 'code39',
      'Code39': 'code39',
      'Code-93': 'code93',
      'Code93': 'code93',
      'ITF': 'interleaved2of5',
      'ITF-14': 'itf14',
      'PDF417': 'pdf417',
      'QR Code': 'qrcode',
      'QR': 'qrcode',
      'DataMatrix': 'datamatrix',
      'Aztec': 'azteccode',
    };

    return formatMap[format] || 'code128';
  }

  /**
   * Generate fallback barcode as SVG
   */
  private generateFallbackBarcode(data: string): string {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="300" height="100" viewBox="0 0 300 100">
        <rect width="300" height="100" fill="white"/>
        <text x="150" y="50" text-anchor="middle" font-family="monospace" font-size="14">${data}</text>
        <text x="150" y="70" text-anchor="middle" font-family="sans-serif" font-size="10" fill="red">Barcode generation failed</text>
      </svg>
    `;
    return Buffer.from(svg).toString('base64');
  }

  /**
   * List all barcode templates
   */
  async findAllTemplates(query?: {
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: BarcodeTemplateResponseDto[]; total: number; page: number; limit: number }> {
    const { isActive, page = 1, limit = 20 } = query || {};

    const where: any = {};
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [templates, total] = await Promise.all([
      this.prisma.barcodeTemplate.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.barcodeTemplate.count({ where }),
    ]);

    return {
      data: templates.map(this.mapTemplateResponse),
      total,
      page,
      limit,
    };
  }

  /**
   * Get barcode template by ID
   */
  async findTemplate(id: string): Promise<BarcodeTemplateResponseDto> {
    const template = await this.prisma.barcodeTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Barcode template ${id} not found`);
    }

    return this.mapTemplateResponse(template);
  }

  /**
   * Get default barcode template
   */
  async getDefaultTemplate(): Promise<BarcodeTemplateResponseDto | null> {
    const template = await this.prisma.barcodeTemplate.findFirst({
      where: { isDefault: true, isActive: true },
    });

    if (!template) {
      // Return first active template if no default
      const firstTemplate = await this.prisma.barcodeTemplate.findFirst({
        where: { isActive: true },
      });
      return firstTemplate ? this.mapTemplateResponse(firstTemplate) : null;
    }

    return this.mapTemplateResponse(template);
  }

  /**
   * Create new barcode template
   */
  async createTemplate(dto: CreateBarcodeTemplateDto): Promise<BarcodeTemplateResponseDto> {
    // Check for duplicate code
    const existing = await this.prisma.barcodeTemplate.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new BadRequestException('Template code already exists');
    }

    // If setting as default, unset other defaults
    if (dto.isDefault) {
      await this.prisma.barcodeTemplate.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    const template = await this.prisma.barcodeTemplate.create({
      data: {
        name: dto.name,
        code: dto.code,
        width: dto.width ?? 4,
        height: dto.height ?? 3,
        format: dto.format ?? 'Code-128',
        layout: dto.layout ?? 'standard',
        showProductName: dto.showProductName ?? true,
        showPrice: dto.showPrice ?? true,
        showSku: dto.showSku ?? true,
        fontSize: dto.fontSize ?? 12,
        isActive: dto.isActive ?? true,
        isDefault: dto.isDefault ?? false,
      },
    });

    return this.mapTemplateResponse(template);
  }

  /**
   * Update barcode template
   */
  async updateTemplate(id: string, dto: UpdateBarcodeTemplateDto): Promise<BarcodeTemplateResponseDto> {
    // Check for duplicate code if changing
    if (dto.code) {
      const existing = await this.prisma.barcodeTemplate.findFirst({
        where: {
          code: dto.code,
          NOT: { id },
        },
      });

      if (existing) {
        throw new BadRequestException('Template code already exists');
      }
    }

    // If setting as default, unset other defaults
    if (dto.isDefault) {
      await this.prisma.barcodeTemplate.updateMany({
        where: { isDefault: true, NOT: { id } },
        data: { isDefault: false },
      });
    }

    const template = await this.prisma.barcodeTemplate.update({
      where: { id },
      data: {
        name: dto.name,
        code: dto.code,
        width: dto.width,
        height: dto.height,
        format: dto.format,
        layout: dto.layout,
        showProductName: dto.showProductName,
        showPrice: dto.showPrice,
        showSku: dto.showSku,
        fontSize: dto.fontSize,
        isActive: dto.isActive,
        isDefault: dto.isDefault,
      },
    });

    return this.mapTemplateResponse(template);
  }

  /**
   * Delete barcode template
   */
  async deleteTemplate(id: string): Promise<void> {
    const template = await this.prisma.barcodeTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Barcode template ${id} not found`);
    }

    if (template.isDefault) {
      throw new BadRequestException('Cannot delete default template');
    }

    await this.prisma.barcodeTemplate.delete({
      where: { id },
    });
  }

  /**
   * Generate barcode for product
   */
  async generateBarcode(dto: GenerateBarcodeDto, userId: string): Promise<BarcodeDataDto> {
    // Get product
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException(`Product ${dto.productId} not found`);
    }

    // Get template
    const template = dto.templateId
      ? await this.prisma.barcodeTemplate.findUnique({ where: { id: dto.templateId } })
      : await this.getDefaultTemplate();

    if (!template) {
      throw new BadRequestException('No barcode template available');
    }

    // Use product barcode or SKU as barcode data
    const barcodeData = product.barcode || product.sku;

    // Generate barcode image
    const imageData = this.generateBarcodeImage(barcodeData, template.format);

    // Record printed label
    await this.prisma.printedLabel.create({
      data: {
        productId: dto.productId,
        templateId: template.id,
        barcodeData,
        printedBy: userId,
        quantity: dto.quantity || 1,
      },
    });

    return {
      productId: dto.productId,
      barcode: barcodeData,
      format: template.format,
      imageData,
      productName: product.name,
      sku: product.sku,
      price: product.sellingPrice.toNumber(),
    };
  }

  /**
   * Print barcode labels
   */
  async printBarcode(dto: PrintBarcodeDto, userId: string): Promise<PrintedLabelResponseDto> {
    // Get product
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException(`Product ${dto.productId} not found`);
    }

    // Get template
    const template = dto.templateId
      ? await this.prisma.barcodeTemplate.findUnique({ where: { id: dto.templateId } })
      : await this.getDefaultTemplate();

    if (!template) {
      throw new BadRequestException('No barcode template available');
    }

    // Use product barcode or SKU as barcode data
    const barcodeData = product.barcode || product.sku;

    // Record printed label
    const printedLabel = await this.prisma.printedLabel.create({
      data: {
        productId: dto.productId,
        templateId: template.id,
        barcodeData,
        printedBy: userId,
        quantity: dto.quantity || 1,
        printerName: dto.printerName,
      },
    });

    return this.mapPrintedLabelResponse(printedLabel);
  }

  /**
   * Get print history for a product
   */
  async getPrintHistory(productId: string): Promise<PrintedLabelResponseDto[]> {
    const labels = await this.prisma.printedLabel.findMany({
      where: { productId },
      include: {
        template: true,
        product: true,
      },
      orderBy: { printedAt: 'desc' },
      take: 50,
    });

    return labels.map(this.mapPrintedLabelResponse);
  }

  /**
   * Get print statistics
   */
  async getPrintStatistics(): Promise<any> {
    const [totalLabels, labelsByTemplate, recentPrints] = await Promise.all([
      this.prisma.printedLabel.count(),
      this.prisma.printedLabel.groupBy({
        by: ['templateId'],
        _count: { id: true },
        _sum: { quantity: true },
      }),
      this.prisma.printedLabel.findMany({
        take: 10,
        orderBy: { printedAt: 'desc' },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
            },
          },
          template: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
    ]);

    return {
      totalLabels,
      byTemplate: labelsByTemplate.map((t) => ({
        templateId: t.templateId,
        count: t._count.id,
        totalQuantity: t._sum.quantity || 0,
      })),
      recentPrints: recentPrints.map((l) => ({
        id: l.id,
        productName: l.product.name,
        templateName: l.template.name,
        quantity: l.quantity,
        printedAt: l.printedAt,
      })),
    };
  }

  // ============================================
  // HELPERS
  // ============================================

  private mapTemplateResponse(template: any): BarcodeTemplateResponseDto {
    return {
      id: template.id,
      name: template.name,
      code: template.code,
      width: template.width.toNumber(),
      height: template.height.toNumber(),
      format: template.format,
      layout: template.layout,
      showProductName: template.showProductName,
      showPrice: template.showPrice,
      showSku: template.showSku,
      fontSize: template.fontSize.toNumber(),
      isActive: template.isActive,
      isDefault: template.isDefault,
      createdAt: template.createdAt,
      updatedAt: template.updatedAt,
    };
  }

  private mapPrintedLabelResponse(label: any): PrintedLabelResponseDto {
    return {
      id: label.id,
      productId: label.productId,
      templateId: label.templateId,
      barcodeData: label.barcodeData,
      printedAt: label.printedAt,
      printedBy: label.printedBy,
      quantity: label.quantity,
      printerName: label.printerName,
    };
  }
}
