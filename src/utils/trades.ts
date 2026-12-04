import type { TradeMessage, TradeRow } from '../types/market';
import { toNumber } from './format';

export function deriveTradeSide(trade: TradeMessage): 'buy' | 'sell' {
  return trade.seller_role === 'taker' ? 'sell' : 'buy';
}

export function toTradeRow(trade: TradeMessage, index = 0): TradeRow {
  return {
    id: `${trade.symbol}-${trade.timestamp}-${trade.price}-${trade.size}-${index}`,
    price: toNumber(trade.price),
    size: toNumber(trade.size),
    side: deriveTradeSide(trade),
    timestamp: trade.timestamp,
    isNew: true,
  };
}

export function prependTrades(
  existing: TradeRow[],
  incoming: TradeRow[],
  limit: number,
): TradeRow[] {
  return [
    ...incoming,
    ...existing.map(t => ({ ...t, isNew: false })),
  ].slice(0, limit);
}
