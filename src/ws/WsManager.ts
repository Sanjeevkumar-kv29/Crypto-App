import { WS_URL } from '../config/env';
import type {
  ChannelName,
  ConnectionStatus,
  MarketMessage,
  SubscribeChannel,
} from '../types/market';

export type MessageListener = (message: MarketMessage) => void;
export type StatusListener = (status: ConnectionStatus) => void;

const keyOf = (channel: string, symbol: string) => `${channel}::${symbol}`;

class WsManagerImpl {
  private socket: WebSocket | null = null;
  private status: ConnectionStatus = 'disconnected';
  private statusListeners = new Set<StatusListener>();
  private listeners = new Map<string, Set<MessageListener>>();
  private refCounts = new Map<string, number>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectDelay = 1000;
  private intentionalClose = false;
  private shouldRun = false;

  getStatus() {
    return this.status;
  }

  onStatus(listener: StatusListener) {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  connect() {
    this.shouldRun = true;
    this.intentionalClose = false;
    this.openSocket();
  }

  disconnect() {
    this.shouldRun = false;
    this.intentionalClose = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.socket?.close();
    this.socket = null;
    this.setStatus('disconnected');
  }

  subscribe(
    channel: ChannelName | string,
    symbol: string,
    listener: MessageListener,
  ) {
    const key = keyOf(channel, symbol);
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key)!.add(listener);

    const count = (this.refCounts.get(key) || 0) + 1;
    this.refCounts.set(key, count);
    if (count === 1) {
      this.sendSubscribe([{ name: channel, symbols: [symbol] }]);
    }
    if (!this.shouldRun) {
      this.connect();
    }

    return () => this.unsubscribe(channel, symbol, listener);
  }

  private unsubscribe(
    channel: ChannelName | string,
    symbol: string,
    listener: MessageListener,
  ) {
    const key = keyOf(channel, symbol);
    const set = this.listeners.get(key);
    set?.delete(listener);
    if (set?.size === 0) {
      this.listeners.delete(key);
    }

    const count = (this.refCounts.get(key) || 0) - 1;
    if (count <= 0) {
      this.refCounts.delete(key);
      this.sendUnsubscribe([{ name: channel, symbols: [symbol] }]);
    } else {
      this.refCounts.set(key, count);
    }
  }

  __emitForTests(message: MarketMessage) {
    this.routeMessage(message);
  }

  __resetForTests() {
    this.disconnect();
    this.listeners.clear();
    this.refCounts.clear();
    this.statusListeners.clear();
    this.reconnectDelay = 1000;
  }

  private openSocket() {
    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.setStatus(
      this.status === 'disconnected' ? 'connecting' : 'reconnecting',
    );

    try {
      const socket = new WebSocket(WS_URL);
      this.socket = socket;

      socket.onopen = () => {
        if (this.socket !== socket) {
          return;
        }
        this.reconnectDelay = 1000;
        this.setStatus('connected');
        this.replaySubscriptions();
      };

      socket.onmessage = e => this.handleRawMessage(e.data);
      socket.onerror = () => undefined;
      socket.onclose = () => {
        if (this.socket === socket) {
          this.socket = null;
        }
        if (!this.intentionalClose && this.shouldRun) {
          this.setStatus('reconnecting');
          this.scheduleReconnect();
        } else if (this.intentionalClose) {
          this.setStatus('disconnected');
        }
      };
    } catch {
      this.setStatus('reconnecting');
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer || !this.shouldRun) {
      return;
    }
    const delay = this.reconnectDelay;
    this.reconnectDelay = Math.min(this.reconnectDelay * 2, 15000);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.shouldRun) {
        this.openSocket();
      }
    }, delay);
  }

  private handleRawMessage(raw: unknown) {
    try {
      const data = JSON.parse(typeof raw === 'string' ? raw : String(raw));
      if (
        !data ||
        typeof data !== 'object' ||
        data.type === 'subscriptions' ||
        typeof data.type !== 'string' ||
        typeof data.symbol !== 'string'
      ) {
        return;
      }
      this.routeMessage(data as MarketMessage);
    } catch {
      // ignore bad payloads
    }
  }

  private routeMessage(message: MarketMessage) {
    this.listeners.get(keyOf(message.type, message.symbol))?.forEach(fn => {
      try {
        fn(message);
      } catch {
        // isolate listener errors
      }
    });
  }

  private replaySubscriptions() {
    const byChannel = new Map<string, string[]>();
    this.refCounts.forEach((_n, key) => {
      const [channel, symbol] = key.split('::');
      if (!channel || !symbol) {
        return;
      }
      const list = byChannel.get(channel) || [];
      list.push(symbol);
      byChannel.set(channel, list);
    });

    const channels: SubscribeChannel[] = [];
    byChannel.forEach((symbols, name) => {
      channels.push({ name, symbols: [...new Set(symbols)] });
    });
    if (channels.length) {
      this.sendSubscribe(channels);
    }
  }

  private sendSubscribe(channels: SubscribeChannel[]) {
    this.send({ type: 'subscribe', payload: { channels } });
  }

  private sendUnsubscribe(channels: SubscribeChannel[]) {
    this.send({ type: 'unsubscribe', payload: { channels } });
  }

  private send(payload: unknown) {
    if (this.socket?.readyState !== WebSocket.OPEN) {
      return;
    }
    try {
      this.socket.send(JSON.stringify(payload));
    } catch {
      // ignore
    }
  }

  private setStatus(next: ConnectionStatus) {
    if (this.status === next) {
      return;
    }
    this.status = next;
    this.statusListeners.forEach(fn => {
      try {
        fn(next);
      } catch {
        // ignore
      }
    });
  }
}

export const WsManager = new WsManagerImpl();
