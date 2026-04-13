import api from './api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export type ProductCondition = 'new' | 'open_box' | 'refurbished' | 'used';

export interface ProductSpecification {
  id?: string;
  key: string;
  value: string;
}

export interface ProductImage {
  id?: string;
  url: string;
  altText?: string;
  position: number;
}

export interface ProductInventory {
  totalQuantity: number;
  totalReserved: number;
  availableQuantity: number;
  locations: Array<{
    quantity: number;
    locationId: string;
    location?: {
      name: string;
      code: string;
    };
  }>;
}

export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  categoryId?: string;
  brandId?: string;
  costPrice: number;
  sellingPrice: number;
  taxRate: number;
  trackSerial: boolean;
  trackWarranty: boolean;
  warrantyMonths: number;
  minStockLevel: number;
  reorderQuantity: number;
  condition: ProductCondition;
  isActive: boolean;
  category?: { id: string; name: string; slug?: string };
  brand?: { id: string; name: string; slug?: string; logoUrl?: string };
  specifications?: ProductSpecification[];
  images?: ProductImage[];
  inventory?: ProductInventory;
  _count?: {
    saleItems: number;
  };
  isLowStock?: boolean;
  isOutOfStock?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductListResponse {
  data: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  brand?: string;
  condition?: ProductCondition;
  minPrice?: number;
  maxPrice?: number;
  query?: string;
  searchFields?: ('name' | 'sku' | 'barcode' | 'description')[];
  sortBy?: 'name' | 'sku' | 'sellingPrice' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
  isActive?: boolean;
  lowStock?: boolean;
  outOfStock?: boolean;
  includeSpecs?: boolean;
  includeImages?: boolean;
}

export interface CreateProductDto {
  sku: string;
  name: string;
  barcode?: string;
  description?: string;
  categoryId?: string;
  brandId?: string;
  costPrice: number;
  sellingPrice: number;
  taxRate?: number;
  trackSerial?: boolean;
  trackWarranty?: boolean;
  warrantyMonths?: number;
  minStockLevel?: number;
  reorderQuantity?: number;
  condition?: ProductCondition;
  specifications?: ProductSpecification[];
  images?: ProductImage[];
}

export interface UpdateProductDto {
  sku?: string;
  name?: string;
  barcode?: string;
  description?: string;
  categoryId?: string;
  brandId?: string;
  costPrice?: number;
  sellingPrice?: number;
  taxRate?: number;
  trackSerial?: boolean;
  trackWarranty?: boolean;
  warrantyMonths?: number;
  minStockLevel?: number;
  reorderQuantity?: number;
  condition?: ProductCondition;
  isActive?: boolean;
  specifications?: ProductSpecification[];
  images?: ProductImage[];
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

// ============================================================================
// DETAILED SPECIFICATIONS TYPES
// ============================================================================

export interface RamSlot {
  id: string;
  productId: string;
  slotNumber: number;
  capacity: number;
  type: string;
  speed?: number;
  brand?: string;
  model?: string;
  isInstalled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StorageSlot {
  id: string;
  productId: string;
  slotNumber: number;
  type: string;
  capacity: number;
  brand?: string;
  model?: string;
  speed?: number;
  interface?: string;
  isInstalled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CpuDetail {
  id: string;
  productId: string;
  brand: string;
  model: string;
  generation?: string;
  cores?: number;
  threads?: number;
  baseClock?: number;
  boostClock?: number;
  cache?: number;
  tdp?: number;
  socket?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DisplayDetail {
  id: string;
  productId: string;
  size: number;
  resolution: string;
  type?: string;
  refreshRate?: number;
  brightness?: number;
  colorGamut?: string;
  touchScreen: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GpuDetail {
  id: string;
  productId: string;
  brand: string;
  model: string;
  vram?: number;
  vramType?: string;
  busWidth?: number;
  baseClock?: number;
  boostClock?: number;
  cudaCores?: number;
  streamProc?: number;
  tdp?: number;
  outputs?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectivityDetail {
  id: string;
  productId: string;
  wifi?: string;
  bluetooth?: string;
  ethernet?: string;
  usbPorts?: string;
  hdmiPorts?: number;
  displayPorts?: number;
  audioJack: boolean;
  sdCardSlot: boolean;
  thunderbolt?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BatteryDetail {
  id: string;
  productId: string;
  capacity: number;
  type?: string;
  cells?: number;
  voltage?: number;
  removable: boolean;
  fastCharging: boolean;
  chargingWatts?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DetailedProductSpecs {
  productId: string;
  productName: string;
  sku: string;
  basicSpecs: ProductSpecification[];
  ramSlots: RamSlot[];
  storageSlots: StorageSlot[];
  cpu: CpuDetail | null;
  display: DisplayDetail | null;
  gpu: GpuDetail | null;
  connectivity: ConnectivityDetail | null;
  battery: BatteryDetail | null;
  totalRam: number;
  totalStorage: number;
}

export interface CreateRamSlotDto {
  slotNumber: number;
  capacity: number;
  type: string;
  speed?: number;
  brand?: string;
  model?: string;
  isInstalled?: boolean;
}

export interface CreateStorageSlotDto {
  slotNumber: number;
  type: string;
  capacity: number;
  brand?: string;
  model?: string;
  speed?: number;
  interface?: string;
  isInstalled?: boolean;
}

export interface CreateCpuDto {
  brand: string;
  model: string;
  generation?: string;
  cores?: number;
  threads?: number;
  baseClock?: number;
  boostClock?: number;
  cache?: number;
  tdp?: number;
  socket?: string;
}

export interface CreateDisplayDto {
  size: number;
  resolution: string;
  type?: string;
  refreshRate?: number;
  brightness?: number;
  colorGamut?: string;
  touchScreen?: boolean;
}

export interface CreateGpuDto {
  brand: string;
  model: string;
  vram?: number;
  vramType?: string;
  busWidth?: number;
  baseClock?: number;
  boostClock?: number;
  cudaCores?: number;
  streamProc?: number;
  tdp?: number;
  outputs?: string;
}

export interface CreateConnectivityDto {
  wifi?: string;
  bluetooth?: string;
  ethernet?: string;
  usbPorts?: string;
  hdmiPorts?: number;
  displayPorts?: number;
  audioJack?: boolean;
  sdCardSlot?: boolean;
  thunderbolt?: number;
}

export interface CreateBatteryDto {
  capacity: number;
  type?: string;
  cells?: number;
  voltage?: number;
  removable?: boolean;
  fastCharging?: boolean;
  chargingWatts?: number;
}

export interface GenerateSummaryDto {
  includeRam?: boolean;
  includeStorage?: boolean;
  includeCpu?: boolean;
  includeDisplay?: boolean;
  includeGpu?: boolean;
  includeConnectivity?: boolean;
  includeBattery?: boolean;
  updateDescription?: boolean;
}

export interface ProductSummary {
  productId: string;
  summary: string;
  components: {
    cpu: CpuDetail | null;
    ram: RamSlot[];
    storage: StorageSlot[];
    gpu: GpuDetail | null;
    display: DisplayDetail | null;
    battery: BatteryDetail | null;
    connectivity: ConnectivityDetail | null;
  };
}

// ============================================================================
// PRODUCT SERVICE
// ============================================================================

export const productService = {
  /**
   * Get all products with pagination, filtering, and sorting
   */
  async getProducts(params?: ProductQueryParams): Promise<ProductListResponse> {
    const response = await api.get('/products', { params });
    return response.data;
  },

  /**
   * Get a single product by ID with all relations
   */
  async getProduct(id: string): Promise<Product> {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  /**
   * Create a new product with specifications and images
   */
  async createProduct(data: CreateProductDto): Promise<Product> {
    const response = await api.post('/products', data);
    return response.data;
  },

  /**
   * Update an existing product
   */
  async updateProduct(id: string, data: UpdateProductDto): Promise<Product> {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
  },

  /**
   * Soft delete a product (sets isActive to false)
   */
  async deleteProduct(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  },

  /**
   * Get products that are below their minimum stock level
   */
  async getLowStock(): Promise<Product[]> {
    const response = await api.get('/products/low-stock');
    return response.data;
  },

  /**
   * Get products that have zero inventory
   */
  async getOutOfStock(): Promise<Product[]> {
    const response = await api.get('/products/out-of-stock');
    return response.data;
  },

  /**
   * Search products by name, SKU, barcode, or description
   */
  async searchProducts(query: string, limit: number = 20): Promise<Product[]> {
    const response = await api.get('/products/search', {
      params: { q: query, limit },
    });
    return response.data;
  },

  /**
   * Get all specifications for a product
   */
  async getSpecifications(productId: string): Promise<ProductSpecification[]> {
    const response = await api.get(`/products/${productId}/specs`);
    return response.data;
  },

  /**
   * Add a new specification to a product
   */
  async addSpecification(
    productId: string,
    key: string,
    value: string
  ): Promise<ProductSpecification> {
    const response = await api.post(`/products/${productId}/specs`, { key, value });
    return response.data;
  },

  /**
   * Remove a specification from a product by key
   */
  async removeSpecification(productId: string, key: string): Promise<void> {
    await api.delete(`/products/${productId}/specs/${key}`);
  },

  /**
   * Get all images for a product
   */
  async getImages(productId: string): Promise<ProductImage[]> {
    const response = await api.get(`/products/${productId}/images`);
    return response.data;
  },

  /**
   * Add a new image to a product
   */
  async addImage(
    productId: string,
    url: string,
    position: number,
    altText?: string
  ): Promise<ProductImage> {
    const response = await api.post(`/products/${productId}/images`, {
      url,
      altText,
      position,
    });
    return response.data;
  },

  /**
   * Remove an image from a product
   */
  async removeImage(productId: string, imageId: string): Promise<void> {
    await api.delete(`/products/${productId}/images/${imageId}`);
  },

  /**
   * Get all products in a category
   */
  async getProductsByCategory(
    categoryId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{
    category: { id: string; name: string; slug: string };
    data: Product[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const response = await api.get(`/products/category/${categoryId}`, {
      params: { page, limit },
    });
    return response.data;
  },

  /**
   * Get all products from a brand
   */
  async getProductsByBrand(
    brandId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{
    brand: { id: string; name: string; slug: string };
    data: Product[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const response = await api.get(`/products/brand/${brandId}`, {
      params: { page, limit },
    });
    return response.data;
  },

  // ==========================================================================
  // DETAILED SPECIFICATIONS METHODS
  // ==========================================================================

  /**
   * Get detailed specifications for a product
   */
  async getDetailedSpecs(productId: string): Promise<DetailedProductSpecs> {
    const response = await api.get(`/products/${productId}/specs/detailed`);
    return response.data;
  },

  /**
   * Add or update RAM slot
   */
  async addOrUpdateRamSlot(productId: string, data: CreateRamSlotDto): Promise<RamSlot> {
    const response = await api.put(`/products/${productId}/ram-slots`, data);
    return response.data;
  },

  /**
   * Add or update storage slot
   */
  async addOrUpdateStorageSlot(productId: string, data: CreateStorageSlotDto): Promise<StorageSlot> {
    const response = await api.put(`/products/${productId}/storage-slots`, data);
    return response.data;
  },

  /**
   * Add CPU details
   */
  async addCpu(productId: string, data: CreateCpuDto): Promise<CpuDetail> {
    const response = await api.post(`/products/${productId}/cpu`, data);
    return response.data;
  },

  /**
   * Add display details
   */
  async addDisplay(productId: string, data: CreateDisplayDto): Promise<DisplayDetail> {
    const response = await api.post(`/products/${productId}/display`, data);
    return response.data;
  },

  /**
   * Add GPU details
   */
  async addGpu(productId: string, data: CreateGpuDto): Promise<GpuDetail> {
    const response = await api.post(`/products/${productId}/gpu`, data);
    return response.data;
  },

  /**
   * Add connectivity details
   */
  async addConnectivity(productId: string, data: CreateConnectivityDto): Promise<ConnectivityDetail> {
    const response = await api.post(`/products/${productId}/connectivity`, data);
    return response.data;
  },

  /**
   * Add battery details
   */
  async addBattery(productId: string, data: CreateBatteryDto): Promise<BatteryDetail> {
    const response = await api.post(`/products/${productId}/battery`, data);
    return response.data;
  },

  /**
   * Generate product summary from detailed specs
   */
  async generateSummary(productId: string, options?: GenerateSummaryDto): Promise<ProductSummary> {
    const response = await api.post(`/products/${productId}/generate-summary`, options || {});
    return response.data;
  },

  /**
   * Compare multiple products
   */
  async compareProducts(productIds: string[]): Promise<ComparisonData> {
    const response = await api.post('/products/compare', { productIds });
    return response.data;
  },
};

export interface ComparisonProduct {
  id: string;
  name: string;
  sku: string;
  brand: string;
  category: string;
  condition: string;
  pricing: {
    costPrice: number;
    sellingPrice: number;
    taxRate: number;
  };
  stock: {
    totalQuantity: number;
    minStockLevel: number;
    isInStock: boolean;
  };
  specifications: {
    cpu: string;
    ram: string;
    storage: string;
    display: string;
    gpu: string;
  };
  detailedSpecs: {
    cpu: {
      brand: string;
      model: string;
      cores: number;
      threads: number;
      baseClock: number;
      boostClock: number;
    } | null;
    display: {
      size: number;
      resolution: string;
      type: string;
      refreshRate: number;
    } | null;
    gpu: {
      brand: string;
      model: string;
      vram: number;
    } | null;
  };
  features: {
    trackSerial: boolean;
    trackWarranty: boolean;
    warrantyMonths: number;
  };
  images: ProductImage[];
  isActive: boolean;
  createdAt: string;
}

export interface ComparisonData {
  products: ComparisonProduct[];
  comparisonSummary: {
    totalProducts: number;
    priceRange: {
      min: number;
      max: number;
    };
    commonFeatures: string[];
    differences: {
      price: {
        min: number;
        max: number;
        difference: number;
      };
      stock: {
        min: number;
        max: number;
      };
    };
  };
}

export default productService;
