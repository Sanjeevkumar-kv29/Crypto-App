export function toNumber(value: string | number | null | undefined): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatPrice(value: string | number | null | undefined): string {
  const n = toNumber(value);
  const digits = n >= 1000 ? 2 : n >= 1 ? 4 : 6;
  return n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: digits,
  });
}

export function formatUsd(value: string | number | null | undefined): string {
  return `$${formatPrice(value)}`;
}

/** Server sends ratio like 1.0234 → +2.34% */
export function formatChangePercent(
  value: string | number | null | undefined,
): string {
  const pct = (toNumber(value) - 1) * 100;
  return `${pct > 0 ? '+' : ''}${pct.toFixed(2)}%`;
}

export function isPositiveChange(
  value: string | number | null | undefined,
): boolean {
  return toNumber(value) >= 1;
}

export function formatVolume(value: string | number | null | undefined): string {
  const n = toNumber(value);
  if (n >= 1e9) {
    return `${(n / 1e9).toFixed(1)}B`;
  }
  if (n >= 1e6) {
    return `${(n / 1e6).toFixed(0)}M`;
  }
  if (n >= 1e3) {
    return `${(n / 1e3).toFixed(1)}K`;
  }
  return n.toFixed(2);
}

export function formatFundingRate(
  value: string | number | null | undefined,
): string {
  return `${(toNumber(value) * 100).toFixed(4)}%`;
}

export function formatTradeTime(ts: number): string {
  const ms = ts > 1e14 ? Math.floor(ts / 1000) : ts;
  const d = new Date(ms);
  return Number.isNaN(d.getTime())
    ? '--:--:--'
    : d.toLocaleTimeString('en-GB', { hour12: false });
}

export function formatSize(value: string | number | null | undefined): string {
  return toNumber(value).toFixed(4);
}
