import { io, Socket } from "socket.io-client";

export interface ProgressUpdate {
  userId: string;
  companyId?: string;
  step: string;
  message: string;
  progress: number;
  completed: boolean;
  error?: string;
}

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3000", {
      auth: {
        token: token,
      },
    });

    this.socket.on("connect", () => {
      console.log("WebSocket connected");
      this.socket?.emit("join-user-room");
    });

    this.socket.on("joined-room", (data) => {
      console.log("Joined room for user:", data.userId);
    });

    this.socket.on("progress-update", (update: ProgressUpdate) => {
      this.emit("progress-update", update);
    });

    this.socket.on("error", (error) => {
      console.error("WebSocket error:", error);
      this.emit("error", error);
    });

    this.socket.on("disconnect", () => {
      console.log("WebSocket disconnected");
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.emit("leave-user-room");
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: string, callback: Function): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => callback(data));
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const websocketService = new WebSocketService();
