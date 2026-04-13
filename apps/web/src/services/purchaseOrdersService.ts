import api from './api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface PurchaseOrderItem {
  id: string;
  purchaseOrderId: string;
  productId: string;
  product?: {
    id: string;
    name: string;
    sku: string;
    barcode?: string;
  };
  quantity: number;
  receivedQty: number;
  unitCost: number;
  taxRate: number;
  totalAmount: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplier?: {
    id: string;
    name: string;
    code: string;
    email?: string;
    phone?: string;
  };
  locationId: string;
  location?: {
    id: string;
    name: string;
    code: string;
  };
  status: 'draft' | 'pending' | 'approved' | 'received' | 'cancelled';
  orderDate: string;
  expectedDate?: string;
  receivedDate?: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
  items: PurchaseOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderListResponse {
  data: PurchaseOrder[];
  total: number;
  page: number;
  limit: number;
}

export interface CreatePurchaseOrderDto {
  supplierId: string;
  locationId: string;
  expectedDate?: string;
  notes?: string;
  items: {
    productId: string;
    quantity: number;
    unitCost: number;
    taxRate?: number;
  }[];
}

export interface UpdatePurchaseOrderDto {
  supplierId?: string;
  locationId?: string;
  status?: 'draft' | 'pending' | 'approved' | 'received' | 'cancelled';
  expectedDate?: string;
  notes?: string;
  items?: {
    id?: string;
    productId: string;
    quantity: number;
    unitCost: number;
    taxRate?: number;
  }[];
}

export interface ReceivePurchaseOrderDto {
  items: {
    purchaseOrderItemId: string;
    quantityReceived: number;
    condition?: string;
  }[];
  notes?: string;
}

export interface PurchaseOrderStatistics {
  total: number;
  byStatus: {
    status: string;
    count: number;
    totalValue: number;
  }[];
  pendingValue: number;
  approvedValue: number;
}

// ============================================================================
// PURCHASE ORDER SERVICE
// ============================================================================

export const purchaseOrdersService = {
  /**
   * Get all purchase orders with pagination and filters
   */
  async findAll(params?: {
    search?: string;
    status?: string;
    supplierId?: string;
    locationId?: string;
    page?: number;
    limit?: number;
  }): Promise<PurchaseOrderListResponse> {
    const response = await api.get('/purchase-orders', { params });
    return response.data;
  },

  /**
   * Get purchase order statistics
   */
  async getStatistics(): Promise<PurchaseOrderStatistics> {
    const response = await api.get('/purchase-orders/statistics');
    return response.data;
  },

  /**
   * Get pending purchase orders requiring approval
   */
  async getPendingForApproval(): Promise<PurchaseOrder[]> {
    const response = await api.get('/purchase-orders/pending-approval');
    return response.data;
  },

  /**
   * Get a single purchase order by ID
   */
  async findOne(id: string): Promise<PurchaseOrder> {
    const response = await api.get(`/purchase-orders/${id}`);
    return response.data;
  },

  /**
   * Get purchase order by PO number
   */
  async findByPONumber(poNumber: string): Promise<PurchaseOrder> {
    const response = await api.get(`/purchase-orders/po-number/${poNumber}`);
    return response.data;
  },

  /**
   * Create a new purchase order
   */
  async create(data: CreatePurchaseOrderDto): Promise<PurchaseOrder> {
    const response = await api.post('/purchase-orders', data);
    return response.data;
  },

  /**
   * Update an existing purchase order
   */
  async update(id: string, data: UpdatePurchaseOrderDto): Promise<PurchaseOrder> {
    const response = await api.put(`/purchase-orders/${id}`, data);
    return response.data;
  },

  /**
   * Submit purchase order for approval
   */
  async submitForApproval(id: string): Promise<PurchaseOrder> {
    const response = await api.post(`/purchase-orders/${id}/submit-approval`);
    return response.data;
  },

  /**
   * Approve a purchase order
   */
  async approve(id: string, data?: { approvedBy?: string; notes?: string }): Promise<PurchaseOrder> {
    const response = await api.post(`/purchase-orders/${id}/approve`, data);
    return response.data;
  },

  /**
   * Receive a purchase order
   */
  async receive(id: string, data: ReceivePurchaseOrderDto): Promise<PurchaseOrder> {
    const response = await api.post(`/purchase-orders/${id}/receive`, data);
    return response.data;
  },

  /**
   * Cancel a purchase order
   */
  async cancel(id: string): Promise<PurchaseOrder> {
    const response = await api.post(`/purchase-orders/${id}/cancel`);
    return response.data;
  },

  /**
   * Delete a purchase order (only drafts)
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/purchase-orders/${id}`);
  },
};

export default purchaseOrdersService;
