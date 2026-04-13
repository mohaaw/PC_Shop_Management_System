import api from './api';

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  sku: string;
  barcode?: string;
  price: number;
  quantity: number;
  discount: number;
  tax: number;
  total: number;
  stock: number;
  trackSerial: boolean;
}

export interface Cart {
  id: string;
  customerId?: string;
  locationId: string;
  employeeId: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  amount: number;
  method: 'cash' | 'card' | 'digital_wallet' | 'credit' | 'split';
  reference?: string;
  notes?: string;
}

export interface CheckoutResult {
  saleId: string;
  invoiceNumber: string;
  total: number;
  paid: number;
  change: number;
  payments: Payment[];
}

export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  price: number;
  stock: number;
  available: boolean;
  category?: string;
  brand?: string;
  image?: string;
  trackSerial: boolean;
}

export interface HeldCart {
  id: string;
  cart: Cart;
  reason?: string;
  heldAt: string;
  heldBy: string;
}

export const posService = {
  /**
   * Create a new cart
   */
  async createCart(data: {
    customerId?: string;
    locationId: string;
    employeeId: string;
    items?: Array<{ productId: string; quantity: number }>;
    notes?: string;
  }): Promise<Cart> {
    // Ensure items is always an array (even if empty)
    const payload = {
      ...data,
      items: data.items || []
    };
    const response = await api.post('/pos/cart', payload);
    return response.data;
  },

  /**
   * Get cart by ID
   */
  async getCart(cartId: string): Promise<Cart> {
    const response = await api.get(`/pos/cart/${cartId}`);
    return response.data;
  },

  /**
   * Add item to cart
   */
  async addToCart(cartId: string, productId: string, quantity: number): Promise<Cart> {
    const response = await api.post(`/pos/cart/${cartId}/items`, { productId, quantity });
    return response.data;
  },

  /**
   * Update item quantity in cart
   */
  async updateCartItem(cartId: string, productId: string, quantity: number): Promise<Cart> {
    const response = await api.put(`/pos/cart/${cartId}/items/${productId}`, { quantity });
    return response.data;
  },

  /**
   * Remove item from cart
   */
  async removeFromCart(cartId: string, productId: string): Promise<Cart> {
    const response = await api.delete(`/pos/cart/${cartId}/items/${productId}`);
    return response.data;
  },

  /**
   * Apply discount code to cart
   */
  async applyDiscount(cartId: string, discountCode: string): Promise<Cart> {
    const response = await api.post(`/pos/cart/${cartId}/discount`, { discountCode });
    return response.data;
  },

  /**
   * Process checkout
   */
  async checkout(data: {
    cartId: string;
    customerId?: string;
    locationId: string;
    employeeId: string;
    payments: Payment[];
    notes?: string;
  }): Promise<CheckoutResult> {
    const response = await api.post('/pos/checkout', data);
    return response.data;
  },

  /**
   * Hold cart for later
   */
  async holdCart(cartId: string, reason?: string): Promise<HeldCart> {
    const response = await api.post(`/pos/cart/${cartId}/hold`, { cartId, reason });
    return response.data;
  },

  /**
   * Restore held cart
   */
  async restoreCart(heldCartId: string): Promise<Cart> {
    const response = await api.post(`/pos/cart/restore/${heldCartId}`);
    return response.data;
  },

  /**
   * Get all held carts
   */
  async getHeldCarts(): Promise<HeldCart[]> {
    const response = await api.get('/pos/cart/held');
    return response.data;
  },

  /**
   * Search products
   */
  async searchProducts(query: string, locationId: string, limit?: number): Promise<Product[]> {
    const response = await api.get('/pos/products/search', {
      params: { q: query, locationId, limit },
    });
    return response.data;
  },

  /**
   * Get products by category
   */
  async getProductsByCategory(categoryId: string, locationId: string): Promise<Product[]> {
    const response = await api.get(`/pos/products/category/${categoryId}`, {
      params: { locationId },
    });
    return response.data;
  },

  /**
   * Scan barcode
   */
  async scanBarcode(barcode: string, locationId?: string): Promise<Product> {
    const response = await api.post('/pos/barcode/scan', { barcode, locationId });
    return response.data;
  },

  /**
   * Process return
   */
  async processReturn(data: {
    saleId: string;
    reason: string;
    items: Array<{
      saleItemId: string;
      quantity: number;
      condition: 'good' | 'damaged' | 'opened';
      notes?: string;
    }>;
    refundMethod: 'cash' | 'store_credit' | 'original_payment';
    notes?: string;
  }): Promise<{ returnId: string; returnNumber: string; refundAmount: number }> {
    const response = await api.post('/pos/return', data);
    return response.data;
  },
};
