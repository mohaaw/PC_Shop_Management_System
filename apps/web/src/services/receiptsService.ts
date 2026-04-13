import api from './api';

export interface ReceiptData {
  invoiceNumber: string;
  date: string;
  location: {
    name: string;
    address?: string;
    phone?: string;
  };
  customer?: {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
  };
  employee: {
    firstName: string;
    lastName: string;
  };
  items: Array<{
    name: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    tax: number;
    total: number;
  }>;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paid: number;
  change: number;
  paymentMethod: string;
  notes?: string;
}

export const receiptsService = {
  /**
   * Get thermal receipt
   */
  async getThermalReceipt(saleId: string): Promise<{
    type: string;
    content: string;
    base64: string;
  }> {
    const response = await api.get(`/receipts/sale/${saleId}/thermal`);
    return response.data;
  },

  /**
   * Get PDF receipt HTML
   */
  async getPdfReceipt(saleId: string): Promise<{
    type: string;
    html: string;
    base64: string;
  }> {
    const response = await api.get(`/receipts/sale/${saleId}/pdf`);
    return response.data;
  },

  /**
   * Print receipt (download as text file)
   */
  async printReceipt(saleId: string): Promise<void> {
    const response = await api.get(`/receipts/sale/${saleId}/print`, {
      responseType: 'blob',
    });
    
    const blob = new Blob([response.data], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${saleId}.txt`;
    link.click();
    window.URL.revokeObjectURL(url);
  },

  /**
   * Preview receipt in new window
   */
  async previewReceipt(saleId: string): Promise<void> {
    const response = await api.get(`/receipts/sale/${saleId}/preview`, {
      responseType: 'text',
    });
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(response.data);
      printWindow.document.close();
    }
  },

  /**
   * Print receipt directly to thermal printer
   */
  async printToThermal(saleId: string): Promise<void> {
    const receipt = await this.getThermalReceipt(saleId);
    
    // For thermal printing, we use the browser's print dialog
    // In production, you might use a print service or electron API
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <style>
              @media print {
                @page {
                  size: 80mm auto;
                  margin: 0;
                }
                body {
                  margin: 0;
                  padding: 0;
                  font-family: 'Courier New', monospace;
                  font-size: 12px;
                  width: 80mm;
                }
              }
              body {
                margin: 0;
                padding: 10px;
                font-family: 'Courier New', monospace;
                font-size: 12px;
                white-space: pre-wrap;
              }
            </style>
          </head>
          <body>${receipt.content}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  },
};
