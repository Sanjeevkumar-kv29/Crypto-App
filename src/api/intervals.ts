import { HTTP_BASE_URL } from '../config/env';
import type { FrequencyPreset } from '../types/market';

type Interval = { min: number; max: number };
type IntervalMap = Record<string, Interval>;

/** Clearly spaced presets — UI rAF ~16ms so Extreme can't look faster than ~60fps. */
export const FREQUENCY_PRESETS: Record<FrequencyPreset, IntervalMap> = {
  normal: {
    'v2/ticker': { min: 800, max: 1200 },
    l2_orderbook: { min: 800, max: 1200 },
    all_trades: { min: 700, max: 1100 },
    candlestick: { min: 700, max: 1100 },
  },
  fast: {
    'v2/ticker': { min: 120, max: 200 },
    l2_orderbook: { min: 120, max: 200 },
    all_trades: { min: 100, max: 180 },
    candlestick: { min: 100, max: 180 },
  },
  extreme: {
    'v2/ticker': { min: 5, max: 15 },
    l2_orderbook: { min: 5, max: 15 },
    all_trades: { min: 5, max: 15 },
    candlestick: { min: 5, max: 15 },
  },
};

export const PRESET_HINT: Record<FrequencyPreset, string> = {
  normal: '~1 update / sec',
  fast: '~5–8 updates / sec',
  extreme: 'max stress (~60fps UI)',
};

export async function setUpdateFrequency(
  preset: FrequencyPreset,
): Promise<IntervalMap> {
  const response = await fetch(`${HTTP_BASE_URL}/intervals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(FREQUENCY_PRESETS[preset]),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || `Failed to set intervals (${response.status})`);
  }

  return FREQUENCY_PRESETS[preset];
}
