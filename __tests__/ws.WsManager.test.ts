import { WsManager } from '../src/ws/WsManager';

class MockWebSocket {
  static OPEN = 1;
  static CONNECTING = 0;
  static CLOSING = 2;
  static CLOSED = 3;

  readyState = MockWebSocket.CONNECTING;
  onopen: ((ev?: unknown) => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  onerror: ((ev?: unknown) => void) | null = null;
  onclose: ((ev?: unknown) => void) | null = null;
  sent: string[] = [];

  constructor(public url: string) {
    MockWebSocket.instances.push(this);
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN;
      this.onopen?.({});
    }, 0);
  }

  send(data: string) {
    this.sent.push(data);
  }

  close() {
    this.readyState = MockWebSocket.CLOSED;
    this.onclose?.({});
  }

  static instances: MockWebSocket[] = [];
  static reset() {
    MockWebSocket.instances = [];
  }
}

describe('WsManager', () => {
  const originalWS = global.WebSocket;

  beforeEach(() => {
    MockWebSocket.reset();
    // @ts-expect-error test mock
    global.WebSocket = MockWebSocket;
    WsManager.__resetForTests();
  });

  afterEach(() => {
    WsManager.__resetForTests();
    global.WebSocket = originalWS;
  });

  it('subscribes, routes messages, and unsubscribes with ref-count', async () => {
    const received: unknown[] = [];
    const unsub = WsManager.subscribe('v2/ticker', 'BTCUSD', msg => {
      received.push(msg);
    });

    await Promise.resolve();
    await new Promise(r => setTimeout(r, 5));

    const socket = MockWebSocket.instances[0];
    expect(socket).toBeTruthy();
    expect(socket.sent.some(s => s.includes('subscribe'))).toBe(true);

    socket.onmessage?.({
      data: JSON.stringify({
        type: 'v2/ticker',
        symbol: 'BTCUSD',
        close: 1,
        mark_price: 1,
        high: 1,
        low: 1,
        volume: 1,
        funding_rate: 0,
        ltp_change_24h: 1.01,
      }),
    });
    expect(received).toHaveLength(1);

    socket.onmessage?.({ data: 'not-json' });
    socket.onmessage?.({
      data: JSON.stringify({ type: 'subscriptions', payload: {} }),
    });
    expect(received).toHaveLength(1);

    unsub();
    expect(socket.sent.some(s => s.includes('unsubscribe'))).toBe(true);
  });

  it('protects against listener throws and supports test emit', () => {
    WsManager.subscribe('all_trades', 'ETHUSD', () => {
      throw new Error('boom');
    });
    expect(() =>
      WsManager.__emitForTests({
        type: 'all_trades',
        symbol: 'ETHUSD',
        price: 1,
        size: 1,
        timestamp: 1,
      }),
    ).not.toThrow();
  });

  it('notifies status listeners', () => {
    const statuses: string[] = [];
    const off = WsManager.onStatus(s => statuses.push(s));
    expect(statuses[0]).toBe('disconnected');
    off();
  });
});
