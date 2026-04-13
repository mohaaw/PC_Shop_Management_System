import { Injectable } from '@nestjs/common';

export interface ReceiptData {
  invoiceNumber: string;
  date: Date;
  location: {
    name: string;
    address: string | null;
    phone: string | null;
  };
  customer: {
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
  } | null;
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
  notes: string | null;
}

@Injectable()
export class ReceiptService {
  /**
   * Generate thermal receipt (80mm width, ~48 characters per line)
   */
  generateThermalReceipt(data: ReceiptData): string {
    const width = 48;
    const lines: string[] = [];

    // Header
    lines.push(this.centerText(data.location.name, width));
    if (data.location.address) {
      lines.push(this.centerText(data.location.address, width));
    }
    if (data.location.phone) {
      lines.push(this.centerText(`Tel: ${data.location.phone}`, width));
    }
    lines.push('');
    lines.push(this.centerText('TAX INVOICE', width));
    lines.push('');

    // Invoice details
    lines.push(`Invoice: ${data.invoiceNumber}`);
    lines.push(`Date: ${this.formatDate(data.date)}`);
    lines.push(`Time: ${this.formatTime(data.date)}`);

    // Customer info
    if (data.customer) {
      lines.push('');
      lines.push(`Customer: ${data.customer.firstName} ${data.customer.lastName}`);
      if (data.customer.phone) {
        lines.push(`Phone: ${data.customer.phone}`);
      }
    }

    // Employee info
    lines.push(`Cashier: ${data.employee.firstName} ${data.employee.lastName}`);
    lines.push('');
    lines.push('='.repeat(width));

    // Items header
    lines.push(this.padRight('Item', 20) + this.padLeft('Qty', 6) + this.padLeft('Price', 10) + this.padLeft('Total', 12));
    lines.push('-'.repeat(width));

    // Items
    for (const item of data.items) {
      const name = item.name.length > 18 ? item.name.substring(0, 18) + '..' : item.name;
      lines.push(this.padRight(name, 20) + 
                 this.padLeft(item.quantity.toString(), 6) + 
                 this.padLeft(this.formatMoney(item.unitPrice), 10) + 
                 this.padLeft(this.formatMoney(item.total), 12));
      
      if (item.discount > 0) {
        lines.push(`  Discount: -${this.formatMoney(item.discount)}`);
      }
    }

    lines.push('='.repeat(width));

    // Totals
    lines.push(this.padRight('Subtotal:', 36) + this.padLeft(this.formatMoney(data.subtotal), 12));
    
    if (data.discount > 0) {
      lines.push(this.padRight('Discount:', 36) + this.padLeft(`-${this.formatMoney(data.discount)}`, 12));
    }
    
    lines.push(this.padRight('Tax:', 36) + this.padLeft(this.formatMoney(data.tax), 12));
    lines.push(this.padRight('TOTAL:', 36) + this.padLeft(this.formatMoney(data.total), 12));
    lines.push('');

    // Payment
    lines.push(this.padRight(`${this.capitalizeFirst(data.paymentMethod)}:`, 36) + this.padLeft(this.formatMoney(data.paid), 12));
    lines.push(this.padRight('Change:', 36) + this.padLeft(this.formatMoney(data.change), 12));
    lines.push('');

    // Footer
    if (data.notes) {
      lines.push(`Notes: ${data.notes}`);
      lines.push('');
    }

    lines.push('='.repeat(width));
    lines.push(this.centerText('Thank you for your business!', width));
    lines.push(this.centerText('Please keep this receipt for returns', width));
    lines.push('');
    lines.push('');
    lines.push(''); // Extra lines for cutting

    return lines.join('\n');
  }

  /**
   * Generate A4/A5 PDF-ready receipt HTML
   */
  generatePdfHtml(data: ReceiptData): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      font-size: 12px;
      line-height: 1.4;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #333;
      padding-bottom: 20px;
      margin-bottom: 20px;
    }
    .header h1 {
      margin: 0 0 10px 0;
      font-size: 24px;
      color: #1a1a1a;
    }
    .header .subtitle {
      color: #666;
      font-size: 14px;
    }
    .invoice-details {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .invoice-details div {
      flex: 1;
    }
    .invoice-details .right {
      text-align: right;
    }
    .customer-info {
      background: #f5f5f5;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    th {
      background: #333;
      color: white;
      padding: 12px 8px;
      text-align: left;
      font-weight: 600;
    }
    td {
      padding: 10px 8px;
      border-bottom: 1px solid #ddd;
    }
    tr:nth-child(even) {
      background: #f9f9f9;
    }
    .totals {
      width: 300px;
      margin-left: auto;
      margin-bottom: 20px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 12px;
      border-bottom: 1px solid #ddd;
    }
    .totals-row.total {
      background: #333;
      color: white;
      font-size: 16px;
      font-weight: 600;
      border-bottom: none;
    }
    .payment-info {
      background: #e8f5e9;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
    }
    .footer {
      text-align: center;
      padding-top: 20px;
      border-top: 2px solid #333;
      color: #666;
      font-size: 11px;
    }
    .notes {
      background: #fff3cd;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
      border-left: 4px solid #ffc107;
    }
    @media print {
      body {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${this.escapeHtml(data.location.name)}</h1>
    ${data.location.address ? `<div class="subtitle">${this.escapeHtml(data.location.address)}</div>` : ''}
    ${data.location.phone ? `<div class="subtitle">Tel: ${this.escapeHtml(data.location.phone)}</div>` : ''}
  </div>

  <div class="invoice-details">
    <div>
      <strong>INVOICE</strong><br/>
      #${this.escapeHtml(data.invoiceNumber)}
    </div>
    <div class="right">
      <strong>Date:</strong> ${this.formatDate(data.date)}<br/>
      <strong>Time:</strong> ${this.formatTime(data.date)}
    </div>
  </div>

  ${data.customer ? `
  <div class="customer-info">
    <strong>Customer:</strong> ${this.escapeHtml(data.customer.firstName)} ${this.escapeHtml(data.customer.lastName)}<br/>
    ${data.customer.email ? `<strong>Email:</strong> ${this.escapeHtml(data.customer.email)}<br/>` : ''}
    ${data.customer.phone ? `<strong>Phone:</strong> ${this.escapeHtml(data.customer.phone)}` : ''}
  </div>
  ` : ''}

  <div style="margin-bottom: 10px;">
    <strong>Cashier:</strong> ${this.escapeHtml(data.employee.firstName)} ${this.escapeHtml(data.employee.lastName)}
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 40%;">Item</th>
        <th style="width: 10%;">Qty</th>
        <th style="width: 15%;">Unit Price</th>
        <th style="width: 15%;">Discount</th>
        <th style="width: 20%;">Total</th>
      </tr>
    </thead>
    <tbody>
      ${data.items.map(item => `
      <tr>
        <td>
          <strong>${this.escapeHtml(item.name)}</strong><br/>
          <small style="color: #666;">${this.escapeHtml(item.sku)}</small>
        </td>
        <td>${item.quantity}</td>
        <td>${this.formatMoney(item.unitPrice)}</td>
        <td>${item.discount > 0 ? '-' + this.formatMoney(item.discount) : '-'}</td>
        <td>${this.formatMoney(item.total)}</td>
      </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row">
      <span>Subtotal:</span>
      <span>${this.formatMoney(data.subtotal)}</span>
    </div>
    ${data.discount > 0 ? `
    <div class="totals-row">
      <span>Discount:</span>
      <span>-${this.formatMoney(data.discount)}</span>
    </div>
    ` : ''}
    <div class="totals-row">
      <span>Tax:</span>
      <span>${this.formatMoney(data.tax)}</span>
    </div>
    <div class="totals-row total">
      <span>TOTAL:</span>
      <span>${this.formatMoney(data.total)}</span>
    </div>
  </div>

  <div class="payment-info">
    <strong>Payment Details</strong><br/>
    Method: ${this.capitalizeFirst(data.paymentMethod)}<br/>
    Paid: ${this.formatMoney(data.paid)}<br/>
    Change: ${this.formatMoney(data.change)}
  </div>

  ${data.notes ? `
  <div class="notes">
    <strong>Notes:</strong><br/>
    ${this.escapeHtml(data.notes)}
  </div>
  ` : ''}

  <div class="footer">
    <p><strong>Thank you for your business!</strong></p>
    <p>Please keep this receipt for your records. Returns accepted within 30 days with original receipt.</p>
    <p>Generated on ${new Date().toLocaleString()}</p>
  </div>
</body>
</html>
    `.trim();
  }

  /**
   * Generate receipt as base64 for printing
   */
  generateReceiptBase64(data: ReceiptData, type: 'thermal' | 'pdf' = 'thermal'): string {
    const content = type === 'thermal' 
      ? this.generateThermalReceipt(data)
      : this.generatePdfHtml(data);
    
    return Buffer.from(content).toString('base64');
  }

  // Utility functions
  private centerText(text: string, width: number): string {
    const padding = Math.max(0, Math.floor((width - text.length) / 2));
    return ' '.repeat(padding) + text;
  }

  private padRight(text: string, length: number): string {
    return text.padEnd(length, ' ');
  }

  private padLeft(text: string, length: number): string {
    return text.padStart(length, ' ');
  }

  private formatMoney(amount: number): string {
    return '$' + amount.toFixed(2);
  }

  private formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  private formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private capitalizeFirst(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase().replace('_', ' ');
  }

  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }
}
