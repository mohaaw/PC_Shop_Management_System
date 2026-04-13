import api from './api';

export interface InventoryItem {
  id: string;
  productId: string;
  locationId: string;
  binId: string | null;
  quantity: number;
  reservedQuantity: number;
  available: number;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  lastCountedAt: string | null;
  createdAt: string;
  updatedAt: string;
  product: {
    id: string;
    name: string;
    sku: string;
    minStockLevel: number;
  };
  location: {
    id: string;
    name: string;
    code: string;
  };
  bin?: {
    id: string;
    code: string;
  } | null;
}

export interface StockMovement {
  id: string;
  inventoryId: string;
  type: string;
  quantity: number;
  previousQty: number;
  newQty: number;
  referenceType: string | null;
  referenceId: string | null;
  notes: string | null;
  createdAt: string;
  inventory: {
    product: {
      id: string;
      name: string;
      sku: string;
    };
    location: {
      id: string;
      name: string;
      code: string;
    };
  };
}

export interface InventorySummary {
  totalProducts: number;
  totalValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  inStockCount: number;
}

export interface StockAdjustmentRequest {
  quantity: number;
  type: 'purchase' | 'sale' | 'return' | 'transfer' | 'adjustment' | 'damage';
  referenceType?: string;
  referenceId?: string;
  notes?: string;
}

export interface InventoryQueryParams {
  locationId?: string;
  productId?: string;
  search?: string;
  status?: 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';
  page?: number;
  limit?: number;
}

export interface MovementQueryParams {
  inventoryId?: string;
  type?: string;
  referenceType?: string;
  referenceId?: string;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export const inventoryService = {
  /**
   * Get all inventory items with filtering and pagination
   */
  async getInventory(params?: InventoryQueryParams) {
    const response = await api.get('/inventory', { params });
    return response.data;
  },

  /**
   * Get inventory item by ID
   */
  async getInventoryById(id: string): Promise<InventoryItem> {
    const response = await api.get(`/inventory/${id}`);
    return response.data;
  },

  /**
   * Get inventory by product and location
   */
  async getInventoryByProductAndLocation(productId: string, locationId: string) {
    const response = await api.get(`/inventory/product/${productId}/location/${locationId}`);
    return response.data;
  },

  /**
   * Get inventory summary statistics
   */
  async getSummary(locationId?: string): Promise<InventorySummary> {
    const response = await api.get('/inventory/summary', { params: { locationId } });
    return response.data;
  },

  /**
   * Get low stock items
   */
  async getLowStockItems(locationId?: string): Promise<InventoryItem[]> {
    const response = await api.get('/inventory/low-stock', { params: { locationId } });
    return response.data;
  },

  /**
   * Get stock movements
   */
  async getStockMovements(params?: MovementQueryParams) {
    const response = await api.get('/inventory/movements', { params });
    return response.data;
  },

  /**
   * Create new inventory record
   */
  async createInventory(data: {
    productId: string;
    locationId: string;
    binId?: string;
    quantity?: number;
    reservedQuantity?: number;
  }) {
    const response = await api.post('/inventory', data);
    return response.data;
  },

  /**
   * Update inventory
   */
  async updateInventory(
    id: string,
    data: {
      quantity?: number;
      reservedQuantity?: number;
      binId?: string;
      lastCountedAt?: Date;
    }
  ) {
    const response = await api.put(`/inventory/${id}`, data);
    return response.data;
  },

  /**
   * Adjust stock level
   */
  async adjustStock(id: string, data: StockAdjustmentRequest) {
    const response = await api.post(`/inventory/${id}/adjust`, data);
    return response.data;
  },

  /**
   * Increase stock
   */
  async increaseStock(id: string, quantity: number, reason?: string) {
    return this.adjustStock(id, {
      quantity,
      type: 'adjustment',
      notes: reason || 'Stock increase',
    });
  },

  /**
   * Decrease stock
   */
  async decreaseStock(id: string, quantity: number, reason?: string) {
    return this.adjustStock(id, {
      quantity: -quantity,
      type: 'adjustment',
      notes: reason || 'Stock decrease',
    });
  },
};

export default inventoryService;
