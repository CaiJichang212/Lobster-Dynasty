type EventCallback = (data: unknown) => void;

export interface WSMessage {
  type: string;
  data?: unknown;
  timestamp: string;
}

export interface WSTaskProgress {
  task_id: string;
  phase: string;
  progress: number;
  message?: string;
}

export interface WSEventNotification {
  event_id: string;
  title: string;
  description: string;
  event_type?: string;
  icon?: string;
}

export interface WSResourceChange {
  gold?: number;
  decree?: number;
  prestige?: number;
  tech?: number;
  supply?: number;
  stability?: number;
  reason?: string;
}

export interface WSGameStateUpdate {
  game_state: Record<string, unknown>;
  changes?: Record<string, unknown>;
}

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private userId: number | null = null;
  private subscribers: Map<string, Set<EventCallback>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnected = false;
  private pingInterval: ReturnType<typeof setInterval> | null = null;

  connect(userId: number): Promise<boolean> {
    return new Promise((resolve) => {
      this.userId = userId;
      const wsUrl = `ws://localhost:8000/ws/game/${userId}`;

      try {
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.startPingInterval();
          this.emit('connected', { userId });
          resolve(true);
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WSMessage = JSON.parse(event.data);
            this.emit(message.type, message.data);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onclose = () => {
          this.isConnected = false;
          this.stopPingInterval();
          this.emit('disconnected', {});
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.emit('error', { error });
          resolve(false);
        };
      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        resolve(false);
      }
    });
  }

  private startPingInterval(): void {
    this.pingInterval = setInterval(() => {
      if (this.isConnected && this.ws) {
        this.send('ping', {});
      }
    }, 30000);
  }

  private stopPingInterval(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts && this.userId) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * this.reconnectAttempts;

      setTimeout(() => {
        this.emit('reconnecting', { attempt: this.reconnectAttempts });
        this.connect(this.userId!);
      }, delay);
    } else {
      this.emit('reconnect_failed', { attempts: this.reconnectAttempts });
    }
  }

  disconnect(): void {
    this.stopPingInterval();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
    this.userId = null;
    this.subscribers.clear();
  }

  subscribe(event: string, callback: EventCallback): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, new Set());
    }
    this.subscribers.get(event)!.add(callback);

    return () => {
      const callbacks = this.subscribers.get(event);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.subscribers.delete(event);
        }
      }
    };
  }

  private emit(event: string, data: unknown): void {
    const callbacks = this.subscribers.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in callback for event "${event}":`, error);
        }
      });
    }
  }

  send(type: string, data: unknown): boolean {
    if (!this.ws || !this.isConnected) {
      console.warn('WebSocket is not connected');
      return false;
    }

    try {
      const message = JSON.stringify({ type, data });
      this.ws.send(message);
      return true;
    } catch (error) {
      console.error('Failed to send WebSocket message:', error);
      return false;
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  requestGameState(): void {
    this.send('get_state', {});
  }

  advanceDay(): void {
    this.send('advance_day', {});
  }
}

export const wsClient = new WebSocketClient();
