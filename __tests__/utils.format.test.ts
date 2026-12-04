import {
  formatChangePercent,
  formatFundingRate,
  formatPrice,
  formatSize,
  formatTradeTime,
  formatUsd,
  formatVolume,
  isPositiveChange,
  toNumber,
} from '../src/utils/format';

describe('format utils', () => {
  it('toNumber handles invalid values', () => {
    expect(toNumber(null)).toBe(0);
    expect(toNumber(undefined)).toBe(0);
    expect(toNumber('abc')).toBe(0);
    expect(toNumber('12.5')).toBe(12.5);
    expect(toNumber(3)).toBe(3);
  });

  it('formats prices across ranges', () => {
    expect(formatPrice(12345.6)).toContain('12,345');
    expect(formatPrice(12.3456)).toBeTruthy();
    expect(formatPrice(0.012345)).toBeTruthy();
    expect(formatUsd(10)).toMatch(/^\$/);
  });

  it('formats change and funding', () => {
    expect(formatChangePercent(1.0234)).toBe('+2.34%');
    expect(formatChangePercent(0.987)).toBe('-1.30%');
    expect(isPositiveChange(1.01)).toBe(true);
    expect(isPositiveChange(0.99)).toBe(false);
    expect(formatFundingRate(0.0001)).toContain('%');
  });

  it('formats volume size and time', () => {
    expect(formatVolume(1_500_000_000)).toBe('1.5B');
    expect(formatVolume(2_000_000)).toBe('2M');
    expect(formatVolume(2500)).toBe('2.5K');
    expect(formatVolume(12.34)).toBe('12.34');
    expect(formatSize(1.23456)).toBe('1.2346');
    expect(formatTradeTime(Date.now() * 1000)).toMatch(/\d{2}:\d{2}:\d{2}/);
    expect(formatTradeTime(Number.NaN)).toBe('--:--:--');
  });
});
