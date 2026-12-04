import type { SymbolId, SymbolMeta } from '../types/market';

/** Physical device: set LAN IP. Android emulator: localhost + `yarn server:ports`. */
const LAN_HOST_OVERRIDE = '';

const host = LAN_HOST_OVERRIDE || 'localhost';

export const WS_URL = `ws://${host}:8080`;
export const HTTP_BASE_URL = `http://${host}:3000`;

export const SYMBOLS: SymbolMeta[] = [
  { id: 'BTCUSD', name: 'Bitcoin', description: 'Bitcoin Perpetual' },
  { id: 'ETHUSD', name: 'Ethereum', description: 'Ethereum Perpetual' },
  { id: 'XRPUSD', name: 'XRP', description: 'XRP Perpetual' },
  { id: 'SOLUSD', name: 'Solana', description: 'Solana Perpetual' },
  { id: 'PAXGUSD', name: 'PAX Gold', description: 'PAX Gold Perpetual' },
  { id: 'DOGEUSD', name: 'Dogecoin', description: 'Dogecoin Perpetual' },
];

export const ALL_SYMBOL_IDS: SymbolId[] = SYMBOLS.map(s => s.id);
export const ORDERBOOK_DEPTH = 10;
export const TRADES_LIMIT = 25;

export function getSymbolMeta(symbol: string) {
  return SYMBOLS.find(s => s.id === symbol);
}
