/**
 * @format
 */
import React, { useEffect } from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import { useFavorites } from '../src/hooks/useFavorites';
import { useTicker } from '../src/hooks/useTicker';
import { useOrderbook } from '../src/hooks/useOrderbook';
import { useTrades } from '../src/hooks/useTrades';
import { useCandles } from '../src/hooks/useCandles';
import { useConnectionStatus } from '../src/hooks/useConnectionStatus';
import { WsManager } from '../src/ws/WsManager';
import type { CandlePoint } from '../src/types/market';

jest.mock('../src/ws/WsManager', () => {
  const mockListeners = new Map();
  return {
    WsManager: {
      connect: jest.fn(),
      getStatus: () => 'disconnected',
      onStatus: (cb: (status: string) => void) => {
        cb('connected');
        return () => undefined;
      },
      subscribe: (
        channel: string,
        symbol: string,
        listener: (msg: unknown) => void,
      ) => {
        const key = `${channel}::${symbol}`;
        if (!mockListeners.has(key)) {
          mockListeners.set(key, new Set());
        }
        mockListeners.get(key).add(listener);
        return () => mockListeners.get(key)?.delete(listener);
      },
      __emit(channel: string, symbol: string, message: unknown) {
        mockListeners.get(`${channel}::${symbol}`)?.forEach((listener: (msg: unknown) => void) =>
          listener(message),
        );
      },
    },
  };
});

const mockedWs = WsManager as unknown as {
  __emit: (channel: string, symbol: string, message: unknown) => void;
};

function HookProbe({
  onValue,
  useHook,
}: {
  onValue: (v: unknown) => void;
  useHook: () => unknown;
}) {
  const value = useHook();
  useEffect(() => {
    onValue(value);
  }, [value, onValue]);
  return <Text>ok</Text>;
}

describe('hooks', () => {
  it('useConnectionStatus returns status', async () => {
    let latest: unknown;
    await act(async () => {
      ReactTestRenderer.create(
        <HookProbe
          useHook={() => useConnectionStatus()}
          onValue={v => {
            latest = v;
          }}
        />,
      );
    });
    expect(latest).toBe('connected');
  });

  it('useTicker coalesces updates', async () => {
    let latest: Record<string, unknown> = {};
    await act(async () => {
      ReactTestRenderer.create(
        <HookProbe
          useHook={() => useTicker('BTCUSD')}
          onValue={v => {
            latest = v as Record<string, unknown>;
          }}
        />,
      );
    });

    await act(async () => {
      mockedWs.__emit('v2/ticker', 'BTCUSD', {
        type: 'v2/ticker',
        symbol: 'BTCUSD',
        close: 1,
        mark_price: 1,
        high: 1,
        low: 1,
        volume: 1,
        funding_rate: 0,
        ltp_change_24h: 1,
      });
      await new Promise(r => setTimeout(r, 5));
    });
    expect(latest.BTCUSD).toBeTruthy();
  });

  it('useOrderbook and useTrades update from messages', async () => {
    let book: unknown;
    let trades: unknown;
    await act(async () => {
      ReactTestRenderer.create(
        <>
          <HookProbe
            useHook={() => useOrderbook('BTCUSD', 2)}
            onValue={v => {
              book = v;
            }}
          />
          <HookProbe
            useHook={() => useTrades('BTCUSD', 5)}
            onValue={v => {
              trades = v;
            }}
          />
        </>,
      );
    });

    await act(async () => {
      mockedWs.__emit('l2_orderbook', 'BTCUSD', {
        type: 'l2_orderbook',
        symbol: 'BTCUSD',
        bids: [
          [100, 1],
          [99, 1],
        ],
        asks: [
          [101, 1],
          [102, 1],
        ],
      });
      mockedWs.__emit('all_trades', 'BTCUSD', {
        type: 'all_trades',
        symbol: 'BTCUSD',
        price: 100,
        size: 1,
        timestamp: 1,
        buyer_role: 'taker',
      });
      await new Promise(r => setTimeout(r, 5));
    });

    expect((book as { bids: unknown[] }).bids.length).toBe(2);
    expect((trades as unknown[]).length).toBe(1);
  });

  it('useCandles builds OHLC samples from live closes', async () => {
    let latest: CandlePoint[] = [];
    let now = 1_000_000;
    const nowSpy = jest.spyOn(Date, 'now').mockImplementation(() => now);

    await act(async () => {
      ReactTestRenderer.create(
        <HookProbe
          useHook={() => useCandles('BTCUSD')}
          onValue={v => {
            latest = v as CandlePoint[];
          }}
        />,
      );
    });

    await act(async () => {
      mockedWs.__emit('candlestick_1m', 'BTCUSD', {
        type: 'candlestick_1m',
        symbol: 'BTCUSD',
        close: 100,
        open: 100,
        high: 100,
        low: 100,
        volume: 1,
      });
      await new Promise(r => setTimeout(r, 5));
    });
    expect(latest).toHaveLength(1);
    expect(latest[0].close).toBe(100);

    await act(async () => {
      now += 500;
      mockedWs.__emit('candlestick_1m', 'BTCUSD', {
        type: 'candlestick_1m',
        symbol: 'BTCUSD',
        close: 104,
        open: 100,
        high: 104,
        low: 100,
        volume: 1,
      });
      await new Promise(r => setTimeout(r, 5));
    });
    expect(latest).toHaveLength(1);
    expect(latest[0].high).toBe(104);
    expect(latest[0].close).toBe(104);

    await act(async () => {
      now += 2100;
      mockedWs.__emit('candlestick_1m', 'BTCUSD', {
        type: 'candlestick_1m',
        symbol: 'BTCUSD',
        close: 102,
        open: 100,
        high: 104,
        low: 100,
        volume: 1,
      });
      await new Promise(r => setTimeout(r, 5));
    });
    expect(latest.length).toBeGreaterThanOrEqual(2);
    nowSpy.mockRestore();
  });

  it('useFavorites toggles and persists', async () => {
    const AsyncStorage = require('@react-native-async-storage/async-storage');
    AsyncStorage.__reset?.();

    let api: {
      favorites: string[];
      toggleFavorite: (symbol: string) => void;
      isFavorite: (symbol: string) => boolean;
    } | null = null;

    await act(async () => {
      ReactTestRenderer.create(
        <HookProbe
          useHook={() => useFavorites()}
          onValue={v => {
            api = v as typeof api;
          }}
        />,
      );
      await Promise.resolve();
    });

    expect(api).toBeTruthy();
    await act(async () => {
      api!.toggleFavorite('BTCUSD');
      await Promise.resolve();
    });
    expect(api!.isFavorite('BTCUSD')).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalled();
  });
});
