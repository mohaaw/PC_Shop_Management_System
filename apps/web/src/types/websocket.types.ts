/**
 * WebSocket Event Types for PC Shop Management System
 */

// Connection events
export interface ConnectionSuccessEvent {
  userId: string;
  role: string;
  message: string;
}

export interface ConnectionErrorEvent {
  message: string;
  error: string;
}

// Inventory events
export interface InventoryUpdatedEvent {
  inventoryId: string;
  productId: string;
  locationId: string;
  quantity: number;
  previousQuantity: number;
  available: number;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  timestamp: Date;
}

// Sale events
export interface SaleCompletedEvent {
  saleId: string;
  invoiceNumber: string;
  customerId?: string;
  employeeId: string;
  locationId: string;
  totalAmount: number;
  paymentMethod: string;
  itemCount: number;
  timestamp: Date;
}

// Stock alerts
export interface LowStockAlertEvent {
  inventoryId: string;
  productId: string;
  locationId: string;
  quantity: number;
  stockStatus: 'low_stock' | 'out_of_stock';
  timestamp: Date;
}

// Notification events
export interface UserNotificationEvent {
  userId: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  actionUrl?: string;
  timestamp: Date;
}

// Broadcast events
export interface BroadcastEvent {
  type: 'info' | 'warning' | 'error' | 'success' | 'announcement';
  title: string;
  message: string;
  timestamp: Date;
}

// Subscription events
export interface SubscribeEvent {
  channels: string[];
}

export interface UnsubscribeEvent {
  channels: string[];
}

export interface SubscribedEvent {
  channels: string[];
}

export interface UnsubscribedEvent {
  channels: string[];
}

// Ping/Pong
export interface PingEvent {
  // Empty payload
}

export interface PongEvent {
  timestamp: number;
}

// Error event
export interface WebSocketErrorEvent {
  message: string;
}

// Event map for type-safe handlers
export interface WebSocketEventMap {
  // Connection
  'connection-success': ConnectionSuccessEvent;
  'connection-error': ConnectionErrorEvent;
  
  // Real-time updates
  'inventory-updated': InventoryUpdatedEvent;
  'sale-completed': SaleCompletedEvent;
  'low-stock-alert': LowStockAlertEvent;
  'user-notification': UserNotificationEvent;
  'broadcast': BroadcastEvent;
  
  // Subscription management
  'subscribed': SubscribedEvent;
  'unsubscribed': UnsubscribedEvent;
  
  // Keep-alive
  'pong': PongEvent;
  
  // Errors
  'error': WebSocketErrorEvent;
}

// Client-to-server events
export interface ClientEvents {
  authenticate: { token: string };
  subscribe: { channels: string[] };
  unsubscribe: { channels: string[] };
  ping: Record<string, never>;
}

// WebSocket connection state
export type WebSocketState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error';

// WebSocket configuration
export interface WebSocketConfig {
  url: string;
  reconnectAttempts: number;
  reconnectDelay: number;
  pingInterval: number;
}

// Default configuration
export const defaultWebSocketConfig: WebSocketConfig = {
  url: process.env.VITE_WS_URL || 'ws://localhost:3001/ws',
  reconnectAttempts: 5,
  reconnectDelay: 3000,
  pingInterval: 25000,
};
