import { useEffect, useCallback, useRef, useState } from 'react';
import { WebSocketService, getWebSocket } from '../services/websocket.service';
import { WebSocketState, WebSocketEventMap } from '../types/websocket.types';

interface UseWebSocketOptions {
  autoConnect?: boolean;
  token?: string;
  channels?: string[];
  onConnect?: () => void;
  onError?: (error: { message: string; error: string }) => void;
}

interface UseWebSocketReturn {
  state: WebSocketState;
  isConnected: boolean;
  connect: (token?: string) => Promise<void>;
  disconnect: () => void;
  subscribe: (channels: string[]) => void;
  unsubscribe: (channels: string[]) => void;
}

/**
 * React Hook for WebSocket Connection
 * 
 * Features:
 * - Automatic connection management
 * - Event subscription handling
 * - Connection state tracking
 * - Cleanup on unmount
 * 
 * @example
 * ```tsx
 * function InventoryPage() {
 *   const { state, isConnected } = useWebSocket({
 *     autoConnect: true,
 *     channels: ['inventory'],
 *   });
 * 
 *   return (
 *     <div>
 *       {isConnected ? 'Connected' : 'Disconnected'}
 *     </div>
 *   );
 * }
 * ```
 */
export function useWebSocket(options: UseWebSocketOptions = {}): UseWebSocketReturn {
  const {
    autoConnect = false,
    token,
    channels = [],
    onConnect,
    onError,
  } = options;

  const wsRef = useRef<WebSocketService>(getWebSocket());
  const [state, setState] = useState<WebSocketState>(wsRef.current.getState());

  // Setup event handlers
  useEffect(() => {
    const ws = wsRef.current;

    const handleConnect = () => {
      setState('connected');
      onConnect?.();

      // Auto-subscribe to channels if provided
      if (channels.length > 0) {
        ws.subscribe(channels);
      }
    };

    const handleError = (error: { message: string; error: string }) => {
      setState('error');
      onError?.(error);
    };

    ws.on('connection-success', handleConnect as any);
    ws.on('connection-error', handleError as any);
    ws.on('error', handleError as any);

    // Auto-connect if requested
    if (autoConnect && token) {
      ws.connect(token);
    }

    return () => {
      ws.off('connection-success', handleConnect as any);
      ws.off('connection-error', handleError as any);
      ws.off('error', handleError as any);
    };
  }, [autoConnect, token, channels, onConnect, onError]);

  // Connect function
  const connect = useCallback(async (newToken?: string) => {
    await wsRef.current.connect(newToken || token);
  }, [token]);

  // Disconnect function
  const disconnect = useCallback(() => {
    wsRef.current.disconnect();
  }, []);

  // Subscribe function
  const subscribe = useCallback((newChannels: string[]) => {
    wsRef.current.subscribe(newChannels);
  }, []);

  // Unsubscribe function
  const unsubscribe = useCallback((newChannels: string[]) => {
    wsRef.current.unsubscribe(newChannels);
  }, []);

  return {
    state,
    isConnected: state === 'connected',
    connect,
    disconnect,
    subscribe,
    unsubscribe,
  };
}

/**
 * Hook for specific real-time events
 */
export function useWebSocketEvent<T extends keyof WebSocketEventMap>(
  event: T,
  handler: (data: WebSocketEventMap[T]) => void,
  dependencies: unknown[] = [],
): void {
  const wsRef = useRef<WebSocketService>(getWebSocket());

  useEffect(() => {
    const ws = wsRef.current;
    
    // Create a stable handler reference
    const stableHandler = handler;
    ws.on(event, stableHandler as any);

    return () => {
      ws.off(event, stableHandler as any);
    };
  }, [event, handler, ...dependencies]);
}

/**
 * Hook for inventory updates
 */
export function useInventoryUpdates(
  handler: (data: WebSocketEventMap['inventory-updated']) => void,
): void {
  useWebSocketEvent('inventory-updated', handler, [handler]);
}

/**
 * Hook for sale completions
 */
export function useSaleCompletions(
  handler: (data: WebSocketEventMap['sale-completed']) => void,
): void {
  useWebSocketEvent('sale-completed', handler, [handler]);
}

/**
 * Hook for low stock alerts
 */
export function useLowStockAlerts(
  handler: (data: WebSocketEventMap['low-stock-alert']) => void,
): void {
  useWebSocketEvent('low-stock-alert', handler, [handler]);
}

/**
 * Hook for user notifications
 */
export function useUserNotifications(
  handler: (data: WebSocketEventMap['user-notification']) => void,
): void {
  useWebSocketEvent('user-notification', handler, [handler]);
}
