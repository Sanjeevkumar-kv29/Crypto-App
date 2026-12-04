import { useEffect, useRef, useState } from 'react';
import { ORDERBOOK_DEPTH } from '../config/env';
import type { DepthLevel } from '../types/market';
import { buildDepthLevels, computeSpread } from '../utils/orderbook';
import { createRafBatch } from '../utils/raf';
import { WsManager } from '../ws/WsManager';

export type OrderbookState = {
  bids: DepthLevel[];
  asks: DepthLevel[];
  spread: { absolute: number; percent: number } | null;
};

const EMPTY: OrderbookState = { bids: [], asks: [], spread: null };

export function useOrderbook(
  symbol: string,
  depth = ORDERBOOK_DEPTH,
): OrderbookState {
  const [state, setState] = useState<OrderbookState>(EMPTY);
  const pending = useRef<OrderbookState | null>(null);

  useEffect(() => {
    setState(EMPTY);
    const raf = createRafBatch(() => {
      if (pending.current) {
        setState(pending.current);
        pending.current = null;
      }
    });

    const unsub = WsManager.subscribe('l2_orderbook', symbol, msg => {
      if (msg.type !== 'l2_orderbook') {
        return;
      }
      const bids = buildDepthLevels(msg.bids, depth);
      const asks = buildDepthLevels(msg.asks, depth);
      pending.current = {
        bids,
        asks: [...asks].reverse(),
        spread: computeSpread(bids[0]?.price, asks[0]?.price),
      };
      raf.schedule();
    });

    return () => {
      raf.cancel();
      unsub();
    };
  }, [symbol, depth]);

  return state;
}
