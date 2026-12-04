import { useEffect, useRef, useState } from 'react';
import type { CandleMessage, CandlePoint } from '../types/market';
import { toNumber } from '../utils/format';
import { createRafBatch } from '../utils/raf';
import { WsManager } from '../ws/WsManager';

const MAX = 24;
const SAMPLE_MS = 2000; // server 1m candle rolls slowly — sample live closes

export function useCandles(symbol: string): CandlePoint[] {
  const [candles, setCandles] = useState<CandlePoint[]>([]);
  const forming = useRef<CandlePoint | null>(null);
  const bucketAt = useRef(0);

  useEffect(() => {
    setCandles([]);
    forming.current = null;
    bucketAt.current = 0;

    const raf = createRafBatch(() => {
      const cur = forming.current;
      if (!cur) {
        return;
      }
      setCandles(prev => {
        const last = prev[prev.length - 1];
        if (last?.start === cur.start) {
          return [...prev.slice(0, -1), cur];
        }
        return [...prev, cur].slice(-MAX);
      });
    });

    const unsub = WsManager.subscribe('candlestick_1m', symbol, message => {
      const msg = message as CandleMessage;
      if (!msg.type?.startsWith('candlestick_')) {
        return;
      }
      const price = toNumber(msg.close);
      if (!Number.isFinite(price)) {
        return;
      }

      const now = Date.now();
      if (!forming.current || now - bucketAt.current >= SAMPLE_MS) {
        bucketAt.current = now;
        forming.current = {
          start: now,
          open: price,
          high: price,
          low: price,
          close: price,
        };
      } else {
        const f = forming.current;
        forming.current = {
          start: f.start,
          open: f.open,
          high: Math.max(f.high, price),
          low: Math.min(f.low, price),
          close: price,
        };
      }
      raf.schedule();
    });

    return () => {
      raf.cancel();
      unsub();
    };
  }, [symbol]);

  return candles;
}
