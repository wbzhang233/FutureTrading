import { Instrument, Candle } from '../types';

// Helper to generate a random walk step
export const generateNextPrice = (currentPrice: number, volatility: number = 0.0005): number => {
  const change = currentPrice * volatility * (Math.random() - 0.5);
  return Number((currentPrice + change).toFixed(0)); // Silver ticks are usually integers
};

export const generateInitialHistory = (basePrice: number, count: number): Candle[] => {
  const history: Candle[] = [];
  let currentPrice = basePrice;
  const now = new Date();

  for (let i = count; i > 0; i--) {
    const time = new Date(now.getTime() - i * 60000); // 1 minute candles
    const open = generateNextPrice(currentPrice);
    const close = generateNextPrice(open);
    const high = Math.max(open, close, generateNextPrice(Math.max(open, close)));
    const low = Math.min(open, close, generateNextPrice(Math.min(open, close)));
    
    history.push({
      time: time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      open,
      high,
      low,
      close,
      volume: Math.floor(Math.random() * 1000)
    });
    currentPrice = close;
  }
  return history;
};

export const updateInstrument = (instrument: Instrument): Instrument => {
  const newPrice = generateNextPrice(instrument.price);
  const change = newPrice - instrument.open;
  const changePercent = (change / instrument.open) * 100;
  
  return {
    ...instrument,
    lastPrice: instrument.price,
    price: newPrice,
    high: Math.max(instrument.high, newPrice),
    low: Math.min(instrument.low, newPrice),
    volume: instrument.volume + Math.floor(Math.random() * 10),
    change: Number(change.toFixed(1)),
    changePercent: Number(changePercent.toFixed(2))
  };
};