export enum InstrumentType {
  FUTURES = 'FUTURES',
  OPTION_CALL = 'OPTION_CALL',
  OPTION_PUT = 'OPTION_PUT',
  SPOT = 'SPOT'
}

export interface Instrument {
  symbol: string;
  name: string;
  type: InstrumentType;
  price: number;
  lastPrice: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  change: number;
  changePercent: number;
  contractSize: number; // Multiplier per lot
}

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Order {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  price: number;
  quantity: number;
  stopLoss?: number;
  takeProfit?: number;
  status: 'OPEN' | 'FILLED' | 'CANCELLED';
  timestamp: number;
}

export interface Position {
  symbol: string;
  side: 'LONG' | 'SHORT';
  quantity: number;
  avgPrice: number;
  unrealizedPL: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface NewsItem {
  id: string;
  time: string;
  title: string;
  source: string;
  sentiment?: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  analysis?: string;
}

export type AlertType = 'PRICE_ABOVE' | 'PRICE_BELOW' | 'CHANGE_PCT_UP' | 'CHANGE_PCT_DOWN' | 'VOLUME_ABOVE';

export interface Alert {
  id: string;
  symbol: string;
  type: AlertType;
  value: number;
  triggered: boolean;
  createdAt: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'ALERT' | 'INFO';
  timestamp: number;
}

export interface MarketDataState {
  instruments: Record<string, Instrument>;
  history: Record<string, Candle[]>;
}