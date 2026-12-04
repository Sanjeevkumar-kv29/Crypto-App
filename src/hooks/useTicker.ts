import { useEffect, useRef, useState } from 'react';
import type { TickerMessage } from '../types/market';
import { createRafBatch } from '../utils/raf';
import { WsManager } from '../ws/WsManager';

export function useTicker(
  symbols: string | string[],
): Record<string, TickerMessage> {
  const list = Array.isArray(symbols) ? symbols : [symbols];
  const key = [...list].sort().join(',');
  const [tickers, setTickers] = useState<Record<string, TickerMessage>>({});
  const pending = useRef<Record<string, TickerMessage>>({});

  useEffect(() => {
    pending.current = {};
    const raf = createRafBatch(() => {
      const batch = pending.current;
      pending.current = {};
      setTickers(prev => ({ ...prev, ...batch }));
    });

    const unsubs = list.map(symbol =>
      WsManager.subscribe('v2/ticker', symbol, msg => {
        if (msg.type !== 'v2/ticker') {
          return;
        }
        pending.current[msg.symbol] = msg;
        raf.schedule();
      }),
    );

    return () => {
      raf.cancel();
      unsubs.forEach(u => u());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return tickers;
}

export function useSingleTicker(symbol: string): TickerMessage | null {
  return useTicker(symbol)[symbol] ?? null;
}
