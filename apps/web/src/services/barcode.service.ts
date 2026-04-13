import api from './api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface BarcodeTemplate {
  id: string;
  name: string;
  code: string;
  width: number;
  height: number;
  format: string;
  layout: string;
  showProductName: boolean;
  showPrice: boolean;
  showSku: boolean;
  fontSize: number;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BarcodeData {
  productId: string;
  barcode: string;
  format: string;
  imageData: string;
  productName?: string;
  sku?: string;
  price?: number;
}

export interface PrintedLabel {
  id: string;
  productId: string;
  templateId: string;
  barcodeData: string;
  printedAt: string;
  printedBy: string;
  quantity: number;
  printerName?: string;
}

export interface PrintStatistics {
  totalLabels: number;
  byTemplate: {
    templateId: string;
    count: number;
    totalQuantity: number;
  }[];
  recentPrints: {
    id: string;
    productName: string;
    templateName: string;
    quantity: number;
    printedAt: string;
  }[];
}

export interface GenerateBarcodeDto {
  productId: string;
  templateId?: string;
  quantity?: number;
}

export interface PrintBarcodeDto {
  productId: string;
  templateId?: string;
  quantity?: number;
  printerName?: string;
}

export interface CreateBarcodeTemplateDto {
  name: string;
  code: string;
  width?: number;
  height?: number;
  format?: string;
  layout?: string;
  showProductName?: boolean;
  showPrice?: boolean;
  showSku?: boolean;
  fontSize?: number;
  isActive?: boolean;
  isDefault?: boolean;
}

export interface UpdateBarcodeTemplateDto {
  name?: string;
  code?: string;
  width?: number;
  height?: number;
  format?: string;
  layout?: string;
  showProductName?: boolean;
  showPrice?: boolean;
  showSku?: boolean;
  fontSize?: number;
  isActive?: boolean;
  isDefault?: boolean;
}

// ============================================================================
// BARCODE SERVICE
// ============================================================================

export const barcodeService = {
  // ==========================================================================
  // TEMPLATES
  // ==========================================================================

  /**
   * Get all barcode templates
   */
  async getTemplates(params?: {
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: BarcodeTemplate[]; total: number; page: number; limit: number }> {
    const response = await api.get('/barcodes/templates', { params });
    return response.data;
  },

  /**
   * Get default barcode template
   */
  async getDefaultTemplate(): Promise<BarcodeTemplate | null> {
    const response = await api.get('/barcodes/templates/default');
    return response.data;
  },

  /**
   * Get barcode template by ID
   */
  async getTemplate(id: string): Promise<BarcodeTemplate> {
    const response = await api.get(`/barcodes/templates/${id}`);
    return response.data;
  },

  /**
   * Create new barcode template
   */
  async createTemplate(data: CreateBarcodeTemplateDto): Promise<BarcodeTemplate> {
    const response = await api.post('/barcodes/templates', data);
    return response.data;
  },

  /**
   * Update barcode template
   */
  async updateTemplate(id: string, data: UpdateBarcodeTemplateDto): Promise<BarcodeTemplate> {
    const response = await api.put(`/barcodes/templates/${id}`, data);
    return response.data;
  },

  /**
   * Delete barcode template
   */
  async deleteTemplate(id: string): Promise<void> {
    await api.delete(`/barcodes/templates/${id}`);
  },

  // ==========================================================================
  // BARCODE GENERATION & PRINTING
  // ==========================================================================

  /**
   * Generate barcode for product
   */
  async generateBarcode(data: GenerateBarcodeDto): Promise<BarcodeData> {
    const response = await api.post('/barcodes/generate', data);
    return response.data;
  },

  /**
   * Print barcode labels
   */
  async printBarcode(data: PrintBarcodeDto): Promise<PrintedLabel> {
    const response = await api.post('/barcodes/print', data);
    return response.data;
  },

  /**
   * Get barcode image for product
   */
  async getBarcodeImage(productId: string, templateId?: string): Promise<string> {
    const response = await api.get(`/barcodes/image/${productId}`, {
      params: { templateId },
      responseType: 'blob',
    });
    return URL.createObjectURL(response.data);
  },

  /**
   * Lookup product by SKU, barcode, or name
   */
  async lookup(type: 'sku' | 'barcode' | 'product', value: string): Promise<any> {
    const response = await api.get('/products', {
      params: {
        search: value,
        searchField: type,
        limit: 1,
      },
    });
    return response.data.data[0] || null;
  },

  /**
   * Get barcode preview for product
   */
  async getPreview(productId: string, templateId?: string): Promise<BarcodeData> {
    return this.generateBarcode({ productId, templateId, quantity: 1 });
  },

  // ==========================================================================
  // HISTORY & STATISTICS
  // ==========================================================================

  /**
   * Get print history for a product
   */
  async getPrintHistory(productId: string): Promise<PrintedLabel[]> {
    const response = await api.get(`/barcodes/history/${productId}`);
    return response.data;
  },

  /**
   * Get print statistics
   */
  async getStatistics(): Promise<PrintStatistics> {
    const response = await api.get('/barcodes/statistics');
    return response.data;
  },

  // ==========================================================================
  // CONVENIENCE METHODS FOR MODALS
  // ==========================================================================

  /**
   * Generate barcode (alias for generateBarcode)
   */
  async generate(productId: string, quantity: number = 1, templateId?: string): Promise<BarcodeData> {
    return this.generateBarcode({ productId, templateId, quantity });
  },

  /**
   * Print barcode (alias for printBarcode)
   */
  async print(productId: string, quantity: number = 1, templateId?: string, printerName?: string): Promise<PrintedLabel> {
    return this.printBarcode({ productId, templateId, quantity, printerName });
  },
};

export default barcodeService;
