export interface ICartItem {
  id: string;
  productId: string;
  name: string;
  sku: string;
  barcode?: string;
  price: number;
  costPrice: number;
  quantity: number;
  discount: number;
  tax: number;
  total: number;
  stock: number;
  trackSerial: boolean;
  serialNumbers?: string[];
}

export interface ICart {
  id: string;
  customerId?: string;
  locationId: string;
  employeeId: string;
  items: ICartItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  isHeld?: boolean;
  holdReason?: string;
}

export interface IPayment {
  amount: number;
  method: string;
  reference?: string;
  notes?: string;
}

export interface ICheckoutResult {
  saleId: string;
  invoiceNumber: string;
  total: number;
  paid: number;
  change: number;
  payments: IPayment[];
  receiptUrl?: string;
}

export interface IHeldCart {
  id: string;
  cart: ICart;
  reason?: string;
  heldAt: Date;
  heldBy: string;
}
