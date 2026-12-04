import { buildDepthLevels, computeSpread } from '../src/utils/orderbook';

describe('orderbook utils', () => {
  it('returns empty for invalid levels', () => {
    expect(buildDepthLevels(undefined, 10)).toEqual([]);
    expect(buildDepthLevels([], 10)).toEqual([]);
  });

  it('builds cumulative depth percents', () => {
    const levels = buildDepthLevels(
      [
        [100, 1],
        [99, 1],
        [98, 2],
      ],
      10,
    );
    expect(levels).toHaveLength(3);
    expect(levels[0].total).toBe(1);
    expect(levels[2].total).toBe(4);
    expect(levels[2].depthPercent).toBe(100);
  });

  it('computes spread safely', () => {
    expect(computeSpread(undefined, 1)).toBeNull();
    expect(computeSpread(100, 100.5)?.absolute).toBeCloseTo(0.5);
    expect(computeSpread(100, 0)).toBeNull();
  });
});
