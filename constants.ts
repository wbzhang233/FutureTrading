import { InstrumentType, Instrument } from './types';

export const INITIAL_INSTRUMENTS: Instrument[] = [
  {
    symbol: 'au2412',
    name: '沪金2412',
    type: InstrumentType.FUTURES,
    price: 612.50,
    lastPrice: 612.00,
    open: 610.00,
    high: 615.00,
    low: 609.50,
    volume: 125000,
    change: 2.50,
    changePercent: 0.41,
    contractSize: 1000 // 1000g per lot
  },
  {
    symbol: 'ag2412',
    name: '沪银2412',
    type: InstrumentType.FUTURES,
    price: 7150,
    lastPrice: 7145,
    open: 7120,
    high: 7180,
    low: 7100,
    volume: 354000,
    change: 30,
    changePercent: 0.42,
    contractSize: 15 // 15kg per lot
  },
  {
    symbol: 'cu2411',
    name: '沪铜2411',
    type: InstrumentType.FUTURES,
    price: 76850,
    lastPrice: 76500,
    open: 76200,
    high: 77000,
    low: 76100,
    volume: 89000,
    change: 350,
    changePercent: 0.46,
    contractSize: 5 // 5 tons per lot
  },
  {
    symbol: 'IF2412',
    name: '沪深300股指',
    type: InstrumentType.FUTURES,
    price: 3950.2,
    lastPrice: 3940.0,
    open: 3920.0,
    high: 3965.0,
    low: 3915.0,
    volume: 45000,
    change: 10.2,
    changePercent: 0.26,
    contractSize: 300 // Index point * 300
  },
  {
    symbol: 'sc2412',
    name: '原油2412',
    type: InstrumentType.FUTURES,
    price: 545.5,
    lastPrice: 550.0,
    open: 552.0,
    high: 555.0,
    low: 540.0,
    volume: 110000,
    change: -4.5,
    changePercent: -0.82,
    contractSize: 1000 // 1000 barrels
  },
  {
    symbol: 'rb2501',
    name: '螺纹钢2501',
    type: InstrumentType.FUTURES,
    price: 3420,
    lastPrice: 3400,
    open: 3390,
    high: 3430,
    low: 3380,
    volume: 980000,
    change: 20,
    changePercent: 0.59,
    contractSize: 10 // 10 tons
  },
  {
    symbol: 'au2412-C-620',
    name: '金购2412-620',
    type: InstrumentType.OPTION_CALL,
    price: 8.50,
    lastPrice: 8.20,
    open: 7.80,
    high: 9.00,
    low: 7.50,
    volume: 15000,
    change: 0.30,
    changePercent: 3.66,
    contractSize: 1000
  },
  {
    symbol: 'ag2412-P-7000',
    name: '银沽2412-7000',
    type: InstrumentType.OPTION_PUT,
    price: 85,
    lastPrice: 88,
    open: 90,
    high: 95,
    low: 80,
    volume: 2100,
    change: -3,
    changePercent: -3.4,
    contractSize: 15
  }
];

export const MOCK_HISTORY_LENGTH = 50;