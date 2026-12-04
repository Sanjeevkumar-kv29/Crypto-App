import type { TradeMessage } from '../src/types/market';
import { deriveTradeSide, prependTrades, toTradeRow } from '../src/utils/trades';

const base: TradeMessage = {
  type: 'all_trades',
  symbol: 'BTCUSD',
  price: '100',
  size: 2,
  timestamp: 1_700_000_000_000_000,
};

describe('trades utils', () => {
  it('derives side from taker role', () => {
    expect(deriveTradeSide({ ...base, buyer_role: 'taker' })).toBe('buy');
    expect(deriveTradeSide({ ...base, seller_role: 'taker' })).toBe('sell');
    expect(deriveTradeSide(base)).toBe('buy');
  });

  it('maps and prepends trades with limit', () => {
    const row = toTradeRow({ ...base, buyer_role: 'taker' }, 1);
    expect(row.side).toBe('buy');
    expect(row.isNew).toBe(true);

    const next = prependTrades(
      [{ ...row, id: 'old', isNew: false }],
      [row],
      1,
    );
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe(row.id);
  });
});
