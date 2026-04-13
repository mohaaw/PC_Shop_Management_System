import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

/**
 * WebSocket Events Documentation:
 * 
 * Server -> Client Events:
 * - inventory-updated: Emitted when inventory levels change
 * - sale-completed: Emitted when a sale is completed
 * - low-stock-alert: Emitted when stock falls below threshold
 * - user-notification: Emitted for user-specific notifications
 * - connection-success: Emitted on successful connection
 * - connection-error: Emitted on connection error
 * 
 * Client -> Server Events:
 * - subscribe: Subscribe to specific channels
 * - unsubscribe: Unsubscribe from channels
 * - authenticate: Authenticate the WebSocket connection
 * - ping: Keep-alive ping
 */

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
  authenticated: boolean;
  subscriptions: Set<string>;
}

@WebSocketGateway({
  cors: {
    origin: '*', // Configure appropriately for production
    credentials: true,
  },
  namespace: 'ws',
  pingTimeout: 60000,
  pingInterval: 25000,
})
export class WebsocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);
  private readonly connectedClients = new Map<string, AuthenticatedSocket>();

  constructor(private jwtService: JwtService) {}

  /**
   * Gateway initialization
   */
  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
    this.logger.log(`WebSocket namespace: ws`);
  }

  /**
   * Handle client connection
   */
  async handleConnection(client: AuthenticatedSocket) {
    this.logger.log(`Client connected: ${client.id}`);
    client.authenticated = false;
    client.subscriptions = new Set();
  }

  /**
   * Handle client disconnection
   */
  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    
    if (client.userId) {
      this.connectedClients.delete(client.userId);
    }

    // Clean up room subscriptions
    client.subscriptions.forEach((room) => {
      client.leave(room);
    });
  }

  /**
   * Authenticate WebSocket connection
   */
  @SubscribeMessage('authenticate')
  async handleAuthenticate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { token: string },
  ) {
    try {
      const payload = await this.jwtService.verifyAsync(data.token);
      
      const userId: string = payload.sub;
      const userRole: string = payload.role;
      
      client.userId = userId;
      client.userRole = userRole;
      client.authenticated = true;

      // Store reference to connected client
      this.connectedClients.set(userId, client);

      // Join user-specific room
      client.join(`user:${userId}`);

      // Join role-based room
      client.join(`role:${userRole}`);

      this.logger.log(`Client authenticated: ${userId} (${userRole})`);

      return {
        event: 'connection-success',
        data: {
          userId,
          role: userRole,
          message: 'Successfully authenticated',
        },
      };
    } catch (error) {
      this.logger.error(`Authentication failed: ${error.message}`);
      client.emit('connection-error', {
        message: 'Authentication failed',
        error: error.message,
      });
      return {
        event: 'connection-error',
        data: { message: 'Authentication failed' },
      };
    }
  }

  /**
   * Subscribe to specific channels/rooms
   */
  @SubscribeMessage('subscribe')
  handleSubscribe(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channels: string[] },
  ) {
    if (!client.authenticated) {
      return {
        event: 'error',
        data: { message: 'Not authenticated' },
      };
    }

    data.channels.forEach((channel) => {
      // Validate channel access based on role
      if (this.canAccessChannel(client.userRole, channel)) {
        client.join(channel);
        client.subscriptions.add(channel);
        this.logger.log(`Client ${client.userId} subscribed to ${channel}`);
      } else {
        this.logger.warn(
          `Client ${client.userId} denied access to ${channel}`,
        );
      }
    });

    return {
      event: 'subscribed',
      data: { channels: data.channels },
    };
  }

  /**
   * Unsubscribe from channels
   */
  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { channels: string[] },
  ) {
    data.channels.forEach((channel) => {
      client.leave(channel);
      client.subscriptions.delete(channel);
      this.logger.log(`Client ${client.userId} unsubscribed from ${channel}`);
    });

    return {
      event: 'unsubscribed',
      data: { channels: data.channels },
    };
  }

  /**
   * Keep-alive ping
   */
  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: AuthenticatedSocket) {
    return { event: 'pong', data: { timestamp: Date.now() } };
  }

  // =====================================================
  // SERVER-TO-CLIENT EVENT EMITTERS
  // These methods are called by services to emit events
  // =====================================================

  /**
   * Emit inventory update event
   * Called when inventory levels change
   */
  emitInventoryUpdated(data: {
    inventoryId: string;
    productId: string;
    locationId: string;
    quantity: number;
    previousQuantity: number;
    available: number;
    stockStatus: string;
    timestamp: Date;
  }) {
    const payload = {
      event: 'inventory-updated',
      data,
      timestamp: new Date().toISOString(),
    };

    // Emit to inventory room
    this.server.to('inventory').emit('inventory-updated', data);

    // Emit to location-specific room
    this.server.to(`location:${data.locationId}`).emit('inventory-updated', data);

    // Emit to product-specific room
    this.server.to(`product:${data.productId}`).emit('inventory-updated', data);

    this.logger.debug(`Emitted inventory-updated for ${data.inventoryId}`);

    // Check for low stock and emit alert if needed
    if (data.stockStatus === 'low_stock' || data.stockStatus === 'out_of_stock') {
      this.emitLowStockAlert({
        inventoryId: data.inventoryId,
        productId: data.productId,
        locationId: data.locationId,
        quantity: data.quantity,
        stockStatus: data.stockStatus,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Emit sale completed event
   * Called when a sale is successfully completed
   */
  emitSaleCompleted(data: {
    saleId: string;
    invoiceNumber: string;
    customerId?: string;
    employeeId: string;
    locationId: string;
    totalAmount: number;
    paymentMethod: string;
    itemCount: number;
    timestamp: Date;
  }) {
    const payload = {
      event: 'sale-completed',
      data,
      timestamp: new Date().toISOString(),
    };

    // Emit to sales room
    this.server.to('sales').emit('sale-completed', data);

    // Emit to location-specific room
    this.server.to(`location:${data.locationId}`).emit('sale-completed', data);

    // Emit to employee-specific room
    this.server.to(`employee:${data.employeeId}`).emit('sale-completed', data);

    // Emit to all cashiers
    this.server.to('role:cashier').emit('sale-completed', data);

    this.logger.debug(`Emitted sale-completed for ${data.invoiceNumber}`);
  }

  /**
   * Emit low stock alert
   * Called when stock falls below minimum threshold
   */
  emitLowStockAlert(data: {
    inventoryId: string;
    productId: string;
    locationId: string;
    quantity: number;
    stockStatus: string;
    timestamp: Date;
  }) {
    const payload = {
      event: 'low-stock-alert',
      data,
      timestamp: new Date().toISOString(),
      priority: 'high',
    };

    // Emit to inventory managers and warehouse staff
    this.server.to('role:manager').emit('low-stock-alert', data);
    this.server.to('role:warehouse').emit('low-stock-alert', data);
    this.server.to('inventory').emit('low-stock-alert', data);
    this.server.to(`location:${data.locationId}`).emit('low-stock-alert', data);

    this.logger.warn(`Emitted low-stock-alert for ${data.productId}`);
  }

  /**
   * Emit user notification
   * Called for user-specific notifications
   */
  emitUserNotification(data: {
    userId: string;
    type: 'info' | 'warning' | 'error' | 'success';
    title: string;
    message: string;
    actionUrl?: string;
    timestamp: Date;
  }) {
    const payload = {
      event: 'user-notification',
      data,
      timestamp: new Date().toISOString(),
    };

    // Emit to user-specific room
    this.server.to(`user:${data.userId}`).emit('user-notification', data);

    // Also emit directly if client is connected
    const client = this.connectedClients.get(data.userId);
    if (client) {
      client.emit('user-notification', data);
    }

    this.logger.debug(`Emitted user-notification to ${data.userId}`);
  }

  /**
   * Emit notification to all users with specific role
   */
  emitRoleNotification(data: {
    role: string;
    type: 'info' | 'warning' | 'error' | 'success';
    title: string;
    message: string;
    timestamp: Date;
  }) {
    const payload = {
      event: 'user-notification',
      data,
      timestamp: new Date().toISOString(),
    };

    this.server.to(`role:${data.role}`).emit('user-notification', data);
    this.logger.debug(`Emitted role notification to ${data.role}`);
  }

  /**
   * Broadcast to all connected clients
   */
  emitBroadcast(data: {
    type: 'info' | 'warning' | 'error' | 'success' | 'announcement';
    title: string;
    message: string;
    timestamp: Date;
  }) {
    this.server.emit('broadcast', data);
    this.logger.log(`Emitted broadcast: ${data.title}`);
  }

  /**
   * Get connected clients count
   */
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  /**
   * Get connected clients by role
   */
  getConnectedClientsByRole(role: string): number {
    let count = 0;
    this.connectedClients.forEach((client) => {
      if (client.userRole === role) {
        count++;
      }
    });
    return count;
  }

  /**
   * Check if user can access a channel
   */
  private canAccessChannel(role: string | undefined, channel: string): boolean {
    if (!role) return false;

    // Public channels
    const publicChannels = ['inventory', 'sales', 'products'];
    if (publicChannels.includes(channel)) {
      return true;
    }

    // Role-specific channels
    const roleChannels: Record<string, string[]> = {
      owner: ['inventory', 'sales', 'products', 'accounting', 'reports', 'settings', 'warehouse'],
      manager: ['inventory', 'sales', 'products', 'reports', 'warehouse'],
      cashier: ['inventory', 'sales', 'pos'],
      warehouse: ['inventory', 'warehouse', 'products'],
      accountant: ['accounting', 'reports', 'sales'],
      technician: ['inventory', 'products', 'service'],
    };

    return roleChannels[role]?.includes(channel) || false;
  }
}
