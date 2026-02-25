import * as signalR from '@microsoft/signalr';
import type { Message } from '../types';

const HUB_URL = `${import.meta.env.VITE_API_URL ?? 'http://localhost:5000'}/chatHub`;

class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  /**
   * Khởi tạo kết nối SignalR
   */
  public async startConnection(): Promise<void> {
    // Check if connection exists and is already connected
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      console.log('SignalR already connected');
      return;
    }

    // Check if connection is connecting
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connecting) {
      console.log('SignalR connection in progress');
      return;
    }

    // Clean up any existing disconnected connection
    if (this.connection && this.connection.state === signalR.HubConnectionState.Disconnected) {
      this.connection = null;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        skipNegotiation: false,
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.ServerSentEvents | signalR.HttpTransportType.LongPolling,
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (retryContext) => {
          // Exponential backoff: 2s, 4s, 8s, 16s, 32s
          if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
            return null; // Stop reconnecting
          }
          return Math.min(1000 * Math.pow(2, retryContext.previousRetryCount), 32000);
        },
      })
      .configureLogging(signalR.LogLevel.Information)
      .build();

    // Handle reconnection events
    this.connection.onreconnecting((error) => {
      console.warn('SignalR reconnecting...', error);
      this.reconnectAttempts++;
    });

    this.connection.onreconnected((connectionId) => {
      console.log('SignalR reconnected:', connectionId);
      this.reconnectAttempts = 0;
    });

    this.connection.onclose((error) => {
      console.error('SignalR connection closed:', error);
      this.connection = null;
    });

    try {
      await this.connection.start();
      console.log('SignalR connected successfully');
    } catch (error) {
      console.error('SignalR connection error:', error);
      throw error;
    }
  }

  /**
   * Dừng kết nối SignalR
   */
  public async stopConnection(): Promise<void> {
    if (!this.connection) {
      return;
    }

    try {
      await this.connection.stop();
      console.log('SignalR connection stopped');
    } catch (error) {
      console.error('Error stopping SignalR connection:', error);
    } finally {
      this.connection = null;
    }
  }

  /**
   * Join một conversation
   */
  public async joinConversation(conversationId: string): Promise<void> {
    if (!this.connection) {
      throw new Error('SignalR connection not established');
    }

    try {
      await this.connection.invoke('JoinConversation', conversationId);
      console.log(`Joined conversation: ${conversationId}`);
    } catch (error) {
      console.error('Error joining conversation:', error);
      throw error;
    }
  }

  /**
   * Leave một conversation
   */
  public async leaveConversation(conversationId: string): Promise<void> {
    if (!this.connection) {
      return;
    }

    try {
      await this.connection.invoke('LeaveConversation', conversationId);
      console.log(`Left conversation: ${conversationId}`);
    } catch (error) {
      console.error('Error leaving conversation:', error);
    }
  }

  /**
   * Gửi message qua SignalR (realtime broadcast)
   */
  public async sendMessageRealtime(message: Message): Promise<void> {
    if (!this.connection) {
      throw new Error('SignalR connection not established');
    }

    try {
      await this.connection.invoke('SendMessageRealtime', message);
    } catch (error) {
      console.error('Error sending message via SignalR:', error);
      throw error;
    }
  }

  /**
   * Lắng nghe event ReceiveMessage
   */
  public onReceiveMessage(callback: (message: Message) => void): void {
    if (!this.connection) {
      console.warn('Cannot register listener: SignalR connection not established');
      return;
    }

    this.connection.on('ReceiveMessage', callback);
  }

  /**
   * Lắng nghe event UserJoined
   */
  public onUserJoined(callback: (connectionId: string) => void): void {
    if (!this.connection) {
      return;
    }

    this.connection.on('UserJoined', callback);
  }

  /**
   * Lắng nghe event UserLeft
   */
  public onUserLeft(callback: (connectionId: string) => void): void {
    if (!this.connection) {
      return;
    }

    this.connection.on('UserLeft', callback);
  }

  /**
   * Remove all listeners
   */
  public removeAllListeners(): void {
    if (!this.connection) {
      return;
    }

    this.connection.off('ReceiveMessage');
    this.connection.off('UserJoined');
    this.connection.off('UserLeft');
  }

  /**
   * Get connection state
   */
  public getConnectionState(): signalR.HubConnectionState {
    return this.connection?.state ?? signalR.HubConnectionState.Disconnected;
  }

  /**
   * Check if connected
   */
  public isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}

// Export singleton instance
export const signalRService = new SignalRService();
export default signalRService;
