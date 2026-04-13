import { io, Socket } from 'socket.io-client';
import {
  WebSocketEventMap,
  WebSocketState,
  WebSocketConfig,
  defaultWebSocketConfig,
  InventoryUpdatedEvent,
  SaleCompletedEvent,
  LowStockAlertEvent,
  UserNotificationEvent,
  BroadcastEvent,
} from '../types/websocket.types';

type EventHandler<T extends keyof WebSocketEventMap> = (data: WebSocketEventMap[T]) => void;

/**
 * WebSocket Service for Real-time Communication
 * 
 * Features:
 * - Automatic reconnection with exponential backoff
 * - JWT authentication
 * - Channel subscription management
 * - Event handlers for real-time updates
 * - Connection state management
 * 
 * Usage:
 * ```typescript
 * const ws = WebSocketService.getInstance();
 * await ws.connect(jwtToken);
 * ws.subscribe(['inventory', 'sales']);
 * ws.on('inventory-updated', handleInventoryUpdate);
 * ```
 */
export class WebSocketService {
  private static instance: WebSocketService;
  private socket: Socket | null = null;
  private config: WebSocketConfig;
  private state: WebSocketState = 'disconnected';
  private eventHandlers: Map<keyof WebSocketEventMap, Set<EventHandler<any>>> = new Map();
  private pingInterval: NodeJS.Timeout | null = null;
  private authToken: string | null = null;

  private constructor(config?: Partial<WebSocketConfig>) {
    this.config = { ...defaultWebSocketConfig, ...config };
  }

  /**
   * Get singleton instance
   */
  static getInstance(config?: Partial<WebSocketConfig>): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService(config);
    }
    return WebSocketService.instance;
  }

  /**
   * Get current connection state
   */
  getState(): WebSocketState {
    return this.state;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.state === 'connected';
  }

  /**
   * Connect to WebSocket server
   */
  async connect(token?: string): Promise<void> {
    if (this.socket?.connected) {
      console.log('[WebSocket] Already connected');
      return;
    }

    this.state = 'connecting';
    this.authToken = token || this.authToken;

    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.config.url, {
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionAttempts: this.config.reconnectAttempts,
          reconnectionDelay: this.config.reconnectDelay,
          auth: {
            token: this.authToken,
          },
        });

        this.setupEventListeners(resolve, reject);
      } catch (error) {
        this.state = 'error';
        reject(error);
      }
    });
  }

  /**
   * Setup WebSocket event listeners
   */
  private setupEventListeners(resolve: () => void, reject: (error: Error) => void): void {
    if (!this.socket) return;

    // Connection established
    this.socket.on('connect', () => {
      console.log('[WebSocket] Connected');
      this.state = 'connected';
      this.startPingInterval();

      // Authenticate if token is available
      if (this.authToken) {
        this.authenticate(this.authToken);
      }

      resolve();
    });

    // Connection error
    this.socket.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error);
      this.state = 'error';
      this.emit('connection-error', { message: 'Connection failed', error: error.message });
      reject(error);
    });

    // Disconnection
    this.socket.on('disconnect', (reason) => {
      console.log('[WebSocket] Disconnected:', reason);
      this.state = 'disconnected';
      this.stopPingInterval();

      if (reason === 'io server disconnect') {
        // Server initiated disconnect - try to reconnect
        this.socket?.connect();
      }
    });

    // Reconnection attempt
    this.socket.on('reconnect_attempt', () => {
      console.log('[WebSocket] Reconnecting...');
      this.state = 'reconnecting';
      this.emit('connection-error', {
        message: 'Reconnecting...',
        error: 'Attempting to reconnect',
      });
    });

    // Reconnection successful
    this.socket.on('reconnect', () => {
      console.log('[WebSocket] Reconnected');
      this.state = 'connected';
      this.startPingInterval();

      // Re-authenticate after reconnection
      if (this.authToken) {
        this.authenticate(this.authToken);
      }
    });

    // Reconnection failed
    this.socket.on('reconnect_failed', () => {
      console.error('[WebSocket] Reconnection failed');
      this.state = 'error';
      this.emit('connection-error', {
        message: 'Reconnection failed',
        error: 'Max attempts reached',
      });
    });

    // Server events
    this.socket.on('connection-success', (data) => {
      console.log('[WebSocket] Authenticated:', data);
      this.emit('connection-success', data);
    });

    this.socket.on('connection-error', (data) => {
      console.error('[WebSocket] Auth error:', data);
      this.emit('connection-error', data);
    });

    this.socket.on('inventory-updated', (data: InventoryUpdatedEvent) => {
      this.emit('inventory-updated', data);
    });

    this.socket.on('sale-completed', (data: SaleCompletedEvent) => {
      this.emit('sale-completed', data);
    });

    this.socket.on('low-stock-alert', (data: LowStockAlertEvent) => {
      this.emit('low-stock-alert', data);
    });

    this.socket.on('user-notification', (data: UserNotificationEvent) => {
      this.emit('user-notification', data);
    });

    this.socket.on('broadcast', (data: BroadcastEvent) => {
      this.emit('broadcast', data);
    });

    this.socket.on('subscribed', (data) => {
      this.emit('subscribed', data);
    });

    this.socket.on('unsubscribed', (data) => {
      this.emit('unsubscribed', data);
    });

    this.socket.on('pong', (data) => {
      this.emit('pong', data);
    });

    this.socket.on('error', (data) => {
      console.error('[WebSocket] Error:', data);
      this.emit('error', data);
    });
  }

  /**
   * Authenticate with JWT token
   */
  authenticate(token: string): void {
    if (!this.socket?.connected) {
      console.warn('[WebSocket] Cannot authenticate - not connected');
      return;
    }

    this.authToken = token;
    this.socket.emit('authenticate', { token });
  }

  /**
   * Subscribe to channels
   */
  subscribe(channels: string[]): void {
    if (!this.socket?.connected) {
      console.warn('[WebSocket] Cannot subscribe - not connected');
      return;
    }

    this.socket.emit('subscribe', { channels });
  }

  /**
   * Unsubscribe from channels
   */
  unsubscribe(channels: string[]): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('unsubscribe', { channels });
  }

  /**
   * Subscribe to specific channels for real-time features
   */
  subscribeToRealTimeFeatures(userRole?: string): void {
    const channels = ['inventory', 'sales'];

    // Add role-specific channels
    if (userRole === 'manager' || userRole === 'owner') {
      channels.push('role:manager');
    }
    if (userRole === 'cashier') {
      channels.push('role:cashier');
    }
    if (userRole === 'warehouse') {
      channels.push('role:warehouse');
    }

    this.subscribe(channels);
  }

  /**
   * Send ping to keep connection alive
   */
  ping(): void {
    if (!this.socket?.connected) return;
    this.socket.emit('ping');
  }

  /**
   * Start ping interval
   */
  private startPingInterval(): void {
    this.stopPingInterval();
    this.pingInterval = setInterval(() => {
      this.ping();
    }, this.config.pingInterval);
  }

  /**
   * Stop ping interval
   */
  private stopPingInterval(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  /**
   * Register event handler
   */
  on<T extends keyof WebSocketEventMap>(event: T, handler: EventHandler<T>): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  /**
   * Remove event handler
   */
  off<T extends keyof WebSocketEventMap>(event: T, handler: EventHandler<T>): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  /**
   * Clear all handlers for an event
   */
  clearHandlers(event: keyof WebSocketEventMap): void {
    this.eventHandlers.delete(event);
  }

  /**
   * Clear all handlers
   */
  clearAllHandlers(): void {
    this.eventHandlers.clear();
  }

  /**
   * Emit event to handlers
   */
  private emit<T extends keyof WebSocketEventMap>(event: T, data: WebSocketEventMap[T]): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(data);
        } catch (error) {
          console.error(`[WebSocket] Error in ${event} handler:`, error);
        }
      });
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.stopPingInterval();
    this.clearAllHandlers();

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    this.state = 'disconnected';
    this.authToken = null;
  }

  /**
   * Reset and reconnect
   */
  async reconnect(token?: string): Promise<void> {
    this.disconnect();
    await this.connect(token);
  }
}

// Export singleton instance helper
export const getWebSocket = () => WebSocketService.getInstance();
