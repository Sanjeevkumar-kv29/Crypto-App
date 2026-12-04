import type { DepthLevel, OrderbookLevel } from '../types/market';
import { toNumber } from './format';

export function buildDepthLevels(
  levels: OrderbookLevel[] | undefined,
  depth: number,
): DepthLevel[] {
  if (!levels?.length) {
    return [];
  }

  let total = 0;
  const rows = levels.slice(0, depth).map(([price, size]) => {
    const sizeNum = toNumber(size);
    total += sizeNum;
    return { price: toNumber(price), size: sizeNum, total, depthPercent: 0 };
  });

  const max = rows[rows.length - 1]?.total || 1;
  return rows.map(r => ({
    ...r,
    depthPercent: Math.min(100, (r.total / max) * 100),
  }));
}

export function computeSpread(bid?: number, ask?: number) {
  if (bid == null || ask == null || !(ask > 0)) {
    return null;
  }
  const absolute = Math.max(0, ask - bid);
  const mid = (ask + bid) / 2;
  return {
    absolute,
    percent: mid > 0 ? (absolute / mid) * 100 : 0,
  };
}
