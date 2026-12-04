import { useEffect, useRef, useState } from 'react';
import { TRADES_LIMIT } from '../config/env';
import type { TradeRow } from '../types/market';
import { createRafBatch } from '../utils/raf';
import { prependTrades, toTradeRow } from '../utils/trades';
import { WsManager } from '../ws/WsManager';

export function useTrades(symbol: string, limit = TRADES_LIMIT): TradeRow[] {
  const [trades, setTrades] = useState<TradeRow[]>([]);
  const buffer = useRef<TradeRow[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    setTrades([]);
    buffer.current = [];
    const raf = createRafBatch(() => {
      if (!buffer.current.length) {
        return;
      }
      const incoming = buffer.current;
      buffer.current = [];
      setTrades(prev => prependTrades(prev, incoming, limit));
    });

    const unsub = WsManager.subscribe('all_trades', symbol, msg => {
      if (msg.type !== 'all_trades') {
        return;
      }
      seq.current += 1;
      buffer.current.unshift(toTradeRow(msg, seq.current));
      raf.schedule();
    });

    return () => {
      raf.cancel();
      unsub();
    };
  }, [symbol, limit]);

  return trades;
}
