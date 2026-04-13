import api from './api';

export interface Warehouse {
  id: string;
  locationId: string;
  name: string;
  code: string;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  location: {
    id: string;
    name: string;
    code: string;
  };
}

export interface WarehouseZone {
  id: string;
  warehouseId: string;
  name: string;
  code: string;
  warehouse: Warehouse;
  aisles: WarehouseAisle[];
}

export interface WarehouseAisle {
  id: string;
  zoneId: string;
  name: string;
  code: string;
  zone: WarehouseZone;
  racks: WarehouseRack[];
}

export interface WarehouseRack {
  id: string;
  aisleId: string;
  name: string;
  code: string;
  aisle: WarehouseAisle;
  shelves: WarehouseShelf[];
}

export interface WarehouseShelf {
  id: string;
  rackId: string;
  name: string;
  code: string;
  rack: WarehouseRack;
  binLocations: Bin[];
}

export interface Bin {
  id: string;
  shelfId: string;
  code: string;
  capacity: number | null;
  currentItems: number;
  shelf: WarehouseShelf;
}

export interface StockTransferItem {
  id: string;
  transferId: string;
  productId: string;
  quantity: number;
  receivedQty: number;
  product: {
    id: string;
    name: string;
    sku: string;
  };
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromLocationId: string;
  toLocationId: string;
  fromWarehouseId: string | null;
  toWarehouseId: string | null;
  status: 'pending' | 'in_transit' | 'completed' | 'cancelled';
  notes: string | null;
  shippedAt: string | null;
  receivedAt: string | null;
  createdAt: string;
  fromLocation: {
    id: string;
    name: string;
    code: string;
  };
  toLocation: {
    id: string;
    name: string;
    code: string;
  };
  fromWarehouse?: Warehouse | null;
  toWarehouse?: Warehouse | null;
  items: StockTransferItem[];
}

export interface CreateTransferRequest {
  fromLocationId: string;
  toLocationId: string;
  fromWarehouseId?: string;
  toWarehouseId?: string;
  notes?: string;
  items: {
    productId: string;
    quantity: number;
  }[];
}

export interface ReceiveTransferRequest {
  items: {
    itemId: string;
    receivedQty: number;
  }[];
  notes?: string;
}

export const warehouseService = {
  // ==================== WAREHOUSE ====================

  async getWarehouses(locationId?: string): Promise<Warehouse[]> {
    const response = await api.get('/warehouse', { params: { locationId } });
    return response.data;
  },

  async getWarehouse(id: string): Promise<Warehouse> {
    const response = await api.get(`/warehouse/${id}`);
    return response.data;
  },

  async getWarehouseHierarchy(id: string) {
    const response = await api.get(`/warehouse/${id}/hierarchy`);
    return response.data;
  },

  async createWarehouse(data: {
    locationId: string;
    name: string;
    code: string;
    address?: string;
    isActive?: boolean;
  }) {
    const response = await api.post('/warehouse', data);
    return response.data;
  },

  async updateWarehouse(id: string, data: { name?: string; code?: string; address?: string; isActive?: boolean }) {
    const response = await api.put(`/warehouse/${id}`, data);
    return response.data;
  },

  async deleteWarehouse(id: string) {
    const response = await api.delete(`/warehouse/${id}`);
    return response.data;
  },

  // ==================== ZONES ====================

  async getZones(warehouseId?: string): Promise<WarehouseZone[]> {
    const response = await api.get('/warehouse/zones', { params: { warehouseId } });
    return response.data;
  },

  async getZone(id: string): Promise<WarehouseZone> {
    const response = await api.get(`/warehouse/zones/${id}`);
    return response.data;
  },

  async createZone(data: { warehouseId: string; name: string; code: string }) {
    const response = await api.post('/warehouse/zones', data);
    return response.data;
  },

  async updateZone(id: string, data: { name?: string; code?: string }) {
    const response = await api.put(`/warehouse/zones/${id}`, data);
    return response.data;
  },

  async deleteZone(id: string) {
    const response = await api.delete(`/warehouse/zones/${id}`);
    return response.data;
  },

  // ==================== AISLES ====================

  async getAisles(zoneId?: string): Promise<WarehouseAisle[]> {
    const response = await api.get('/warehouse/aisles', { params: { zoneId } });
    return response.data;
  },

  async getAisle(id: string): Promise<WarehouseAisle> {
    const response = await api.get(`/warehouse/aisles/${id}`);
    return response.data;
  },

  async createAisle(data: { zoneId: string; name: string; code: string }) {
    const response = await api.post('/warehouse/aisles', data);
    return response.data;
  },

  async updateAisle(id: string, data: { name?: string; code?: string }) {
    const response = await api.put(`/warehouse/aisles/${id}`, data);
    return response.data;
  },

  async deleteAisle(id: string) {
    const response = await api.delete(`/warehouse/aisles/${id}`);
    return response.data;
  },

  // ==================== RACKS ====================

  async getRacks(aisleId?: string): Promise<WarehouseRack[]> {
    const response = await api.get('/warehouse/racks', { params: { aisleId } });
    return response.data;
  },

  async getRack(id: string): Promise<WarehouseRack> {
    const response = await api.get(`/warehouse/racks/${id}`);
    return response.data;
  },

  async createRack(data: { aisleId: string; name: string; code: string }) {
    const response = await api.post('/warehouse/racks', data);
    return response.data;
  },

  async updateRack(id: string, data: { name?: string; code?: string }) {
    const response = await api.put(`/warehouse/racks/${id}`, data);
    return response.data;
  },

  async deleteRack(id: string) {
    const response = await api.delete(`/warehouse/racks/${id}`);
    return response.data;
  },

  // ==================== SHELVES ====================

  async getShelves(rackId?: string): Promise<WarehouseShelf[]> {
    const response = await api.get('/warehouse/shelves', { params: { rackId } });
    return response.data;
  },

  async getShelf(id: string): Promise<WarehouseShelf> {
    const response = await api.get(`/warehouse/shelves/${id}`);
    return response.data;
  },

  async createShelf(data: { rackId: string; name: string; code: string }) {
    const response = await api.post('/warehouse/shelves', data);
    return response.data;
  },

  async updateShelf(id: string, data: { name?: string; code?: string }) {
    const response = await api.put(`/warehouse/shelves/${id}`, data);
    return response.data;
  },

  async deleteShelf(id: string) {
    const response = await api.delete(`/warehouse/shelves/${id}`);
    return response.data;
  },

  // ==================== BINS ====================

  async getBins(shelfId?: string): Promise<Bin[]> {
    const response = await api.get('/warehouse/bins', { params: { shelfId } });
    return response.data;
  },

  async getBin(id: string): Promise<Bin> {
    const response = await api.get(`/warehouse/bins/${id}`);
    return response.data;
  },

  async createBin(data: { shelfId: string; code: string; capacity?: number }) {
    const response = await api.post('/warehouse/bins', data);
    return response.data;
  },

  async updateBin(id: string, data: { code?: string; capacity?: number; currentItems?: number }) {
    const response = await api.put(`/warehouse/bins/${id}`, data);
    return response.data;
  },

  async deleteBin(id: string) {
    const response = await api.delete(`/warehouse/bins/${id}`);
    return response.data;
  },

  // ==================== STOCK TRANSFERS ====================

  async getTransfers(params?: {
    fromLocationId?: string;
    toLocationId?: string;
    status?: string;
  }): Promise<StockTransfer[]> {
    const response = await api.get('/warehouse/transfers', { params });
    return response.data;
  },

  async getTransfer(id: string): Promise<StockTransfer> {
    const response = await api.get(`/warehouse/transfers/${id}`);
    return response.data;
  },

  async createTransfer(data: CreateTransferRequest): Promise<StockTransfer> {
    const response = await api.post('/warehouse/transfers', data);
    return response.data;
  },

  async updateTransfer(
    id: string,
    data: { status?: string; notes?: string; shippedAt?: Date; receivedAt?: Date }
  ): Promise<StockTransfer> {
    const response = await api.put(`/warehouse/transfers/${id}`, data);
    return response.data;
  },

  async receiveTransfer(id: string, data: ReceiveTransferRequest): Promise<StockTransfer> {
    const response = await api.post(`/warehouse/transfers/${id}/receive`, data);
    return response.data;
  },

  async cancelTransfer(id: string): Promise<StockTransfer> {
    const response = await api.post(`/warehouse/transfers/${id}/cancel`);
    return response.data;
  },

  async deleteTransfer(id: string) {
    const response = await api.delete(`/warehouse/transfers/${id}`);
    return response.data;
  },
};

export default warehouseService;
