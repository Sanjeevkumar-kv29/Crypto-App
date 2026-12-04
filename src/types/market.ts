export type SymbolId =
  | 'BTCUSD'
  | 'ETHUSD'
  | 'XRPUSD'
  | 'SOLUSD'
  | 'PAXGUSD'
  | 'DOGEUSD';

export type ChannelName =
  | 'v2/ticker'
  | 'l2_orderbook'
  | 'all_trades'
  | 'candlestick_1m';

export type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'reconnecting';

export type FrequencyPreset = 'normal' | 'fast' | 'extreme';

export type SymbolMeta = {
  id: SymbolId;
  name: string;
  description: string;
};

export type TickerMessage = {
  type: 'v2/ticker';
  symbol: string;
  close: number | string;
  mark_price: number | string;
  high: number | string;
  low: number | string;
  volume: number | string;
  funding_rate: number | string;
  ltp_change_24h: number | string;
  description?: string;
};

export type OrderbookLevel = [string | number, string | number];

export type OrderbookMessage = {
  type: 'l2_orderbook';
  symbol: string;
  bids: OrderbookLevel[];
  asks: OrderbookLevel[];
};

export type TradeMessage = {
  type: 'all_trades';
  symbol: string;
  price: string | number;
  size: number;
  timestamp: number;
  buyer_role?: string;
  seller_role?: string;
};

export type CandleMessage = {
  type: string;
  symbol: string;
  open: string | number;
  high: string | number;
  low: string | number;
  close: string | number;
  volume: number;
  candle_start_time?: number;
};

export type CandlePoint = {
  start: number;
  open: number;
  high: number;
  low: number;
  close: number;
};

export type MarketMessage =
  | TickerMessage
  | OrderbookMessage
  | TradeMessage
  | CandleMessage;

export type SubscribeChannel = {
  name: ChannelName | string;
  symbols?: string[];
};

export type DepthLevel = {
  price: number;
  size: number;
  total: number;
  depthPercent: number;
};

export type TradeRow = {
  id: string;
  price: number;
  size: number;
  side: 'buy' | 'sell';
  timestamp: number;
  isNew?: boolean;
};
