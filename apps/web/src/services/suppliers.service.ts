import api from './api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface Supplier {
  id: string;
  name: string;
  code: string;
  contactName?: string;
  email?: string;
  phone?: string;
  city?: string;
  country?: string;
  isActive: boolean;
  totalPurchaseOrders: number;
  performanceScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierDetail extends Supplier {
  address?: string;
  state?: string;
  zipCode?: string;
  website?: string;
  taxId?: string;
  paymentTerms?: string;
  currency?: string;
  notes?: string;
  contacts?: SupplierContact[];
  documents?: SupplierDocument[];
  products?: SupplierProduct[];
}

export interface SupplierContact {
  id: string;
  supplierId: string;
  name: string;
  title?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  isPrimary?: boolean;
  createdAt: string;
}

export interface SupplierDocument {
  id: string;
  supplierId: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: string;
}

export interface SupplierProduct {
  id: string;
  supplierId: string;
  productId: string;
  productSku: string;
  productName: string;
  supplierPartNumber?: string;
  costPrice: number;
  leadTimeDays?: number;
  minimumOrderQuantity?: number;
  isActive: boolean;
}

export interface SupplierPerformance {
  supplierId: string;
  period: string;
  onTimeDeliveryRate: number;
  qualityScore: number;
  priceCompetitiveness: number;
  responsivenessScore: number;
  overallScore: number;
  totalOrders: number;
  totalValue: number;
  defectiveItems: number;
  lateDeliveries: number;
}

export interface CreateSupplierDto {
  name: string;
  code: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  website?: string;
  taxId?: string;
  paymentTerms?: string;
  currency?: string;
  notes?: string;
}

export interface UpdateSupplierDto {
  name?: string;
  code?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  website?: string;
  taxId?: string;
  paymentTerms?: string;
  currency?: string;
  notes?: string;
  isActive?: boolean;
}

export interface CreateSupplierContactDto {
  name: string;
  title?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  isPrimary?: boolean;
}

export interface CreateSupplierDocumentDto {
  name: string;
  type: string;
  url: string;
}

export interface CreateSupplierProductDto {
  productId: string;
  supplierPartNumber?: string;
  costPrice: number;
  leadTimeDays?: number;
  minimumOrderQuantity?: number;
}

// ============================================================================
// SUPPLIERS SERVICE
// ============================================================================

export const suppliersService = {
  // ==========================================================================
  // SUPPLIERS CRUD
  // ==========================================================================

  /**
   * Get all suppliers
   */
  async findAll(params?: {
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: Supplier[]; total: number; page: number; limit: number }> {
    const response = await api.get('/suppliers', { params });
    return response.data;
  },

  /**
   * Get supplier by ID
   */
  async findOne(id: string): Promise<SupplierDetail> {
    const response = await api.get(`/suppliers/${id}`);
    return response.data;
  },

  /**
   * Create new supplier
   */
  async create(data: CreateSupplierDto): Promise<Supplier> {
    const response = await api.post('/suppliers', data);
    return response.data;
  },

  /**
   * Update supplier
   */
  async update(id: string, data: UpdateSupplierDto): Promise<Supplier> {
    const response = await api.put(`/suppliers/${id}`, data);
    return response.data;
  },

  /**
   * Deactivate supplier
   */
  async deactivate(id: string): Promise<void> {
    await api.delete(`/suppliers/${id}`);
  },

  // ==========================================================================
  // CONTACTS
  // ==========================================================================

  /**
   * Get supplier contacts
   */
  async getContacts(id: string): Promise<SupplierContact[]> {
    const response = await api.get(`/suppliers/${id}/contacts`);
    return response.data;
  },

  /**
   * Add contact to supplier
   */
  async addContact(id: string, data: CreateSupplierContactDto): Promise<SupplierContact> {
    const response = await api.post(`/suppliers/${id}/contacts`, data);
    return response.data;
  },

  // ==========================================================================
  // DOCUMENTS
  // ==========================================================================

  /**
   * Get supplier documents
   */
  async getDocuments(id: string): Promise<SupplierDocument[]> {
    const response = await api.get(`/suppliers/${id}/documents`);
    return response.data;
  },

  /**
   * Add document to supplier
   */
  async addDocument(id: string, data: CreateSupplierDocumentDto): Promise<SupplierDocument> {
    const response = await api.post(`/suppliers/${id}/documents`, data);
    return response.data;
  },

  // ==========================================================================
  // PRODUCTS
  // ==========================================================================

  /**
   * Get supplier products
   */
  async getProducts(id: string): Promise<SupplierProduct[]> {
    const response = await api.get(`/suppliers/${id}/products`);
    return response.data;
  },

  /**
   * Add product to supplier
   */
  async addProduct(id: string, data: CreateSupplierProductDto): Promise<SupplierProduct> {
    const response = await api.post(`/suppliers/${id}/products`, data);
    return response.data;
  },

  // ==========================================================================
  // PERFORMANCE
  // ==========================================================================

  /**
   * Get supplier performance
   */
  async getPerformance(id: string, period?: string): Promise<SupplierPerformance> {
    const response = await api.get(`/suppliers/${id}/performance`, { params: { period } });
    return response.data;
  },

  /**
   * Calculate supplier performance
   */
  async calculatePerformance(id: string, period: string = 'monthly'): Promise<SupplierPerformance> {
    const response = await api.post(`/suppliers/${id}/performance/calculate`, null, {
      params: { period },
    });
    return response.data;
  },

  // ==========================================================================
  // REPORTS
  // ==========================================================================

  /**
   * Get supplier performance report
   */
  async getPerformanceReport(): Promise<any> {
    const response = await api.get('/suppliers/reports/performance');
    return response.data;
  },
};

export default suppliersService;
