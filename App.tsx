import React, { useState, useEffect, useCallback } from 'react';
import MarketWatch from './components/MarketWatch';
import CandleChart from './components/CandleChart';
import OrderPanel from './components/OrderPanel';
import PositionsTable from './components/PositionsTable';
import AIAnalyst from './components/AIAnalyst';
import NewsFeed from './components/NewsFeed';
import RiskOverview from './components/RiskOverview';
import AlertManager from './components/AlertManager';
import NotificationToast from './components/NotificationToast';
import { Instrument, Candle, Position, Alert, AlertType, AppNotification } from './types';
import { INITIAL_INSTRUMENTS, MOCK_HISTORY_LENGTH } from './constants';
import { generateInitialHistory, updateInstrument } from './services/marketSim';

const App: React.FC = () => {
  // State
  const [instruments, setInstruments] = useState<Record<string, Instrument>>(() => {
    const map: Record<string, Instrument> = {};
    INITIAL_INSTRUMENTS.forEach(i => map[i.symbol] = i);
    return map;
  });

  const [history, setHistory] = useState<Record<string, Candle[]>>(() => {
    const map: Record<string, Candle[]> = {};
    INITIAL_INSTRUMENTS.forEach(i => {
      map[i.symbol] = generateInitialHistory(i.price, MOCK_HISTORY_LENGTH);
    });
    return map;
  });

  const [selectedSymbol, setSelectedSymbol] = useState<string>(INITIAL_INSTRUMENTS[0].symbol);
  const [positions, setPositions] = useState<Position[]>([]);
  const [accountBalance, setAccountBalance] = useState<number>(1000000); // 1 Million Initial Balance for Multi-asset
  const [analysisTab, setAnalysisTab] = useState<'ANALYSIS' | 'NEWS' | 'ALERTS'>('ANALYSIS');
  
  // Alert & Notification State
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Helpers for Notifications
  const addNotification = (title: string, message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, title, message, type: 'ALERT', timestamp: Date.now() }]);
    // Auto dismiss
    setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Alert Management
  const handleAddAlert = (type: AlertType, value: number) => {
    const newAlert: Alert = {
        id: Math.random().toString(36).substr(2, 9),
        symbol: selectedSymbol,
        type,
        value,
        triggered: false,
        createdAt: Date.now()
    };
    setAlerts(prev => [...prev, newAlert]);
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  // Market Data Simulation Loop & Alert Checking
  useEffect(() => {
    const interval = setInterval(() => {
      setInstruments(prevInstruments => {
        const next = { ...prevInstruments };
        
        // 1. Update Instruments
        Object.keys(next).forEach(key => {
          next[key] = updateInstrument(next[key]);
        });

        // 2. Check Alerts against updated instruments
        setAlerts(currentAlerts => {
            let hasChanges = false;
            const updatedAlerts = currentAlerts.map(alert => {
                if (alert.triggered) return alert;

                const inst = next[alert.symbol];
                if (!inst) return alert;

                let triggered = false;
                switch(alert.type) {
                    case 'PRICE_ABOVE': triggered = inst.price >= alert.value; break;
                    case 'PRICE_BELOW': triggered = inst.price <= alert.value; break;
                    case 'CHANGE_PCT_UP': triggered = inst.changePercent >= alert.value; break;
                    case 'CHANGE_PCT_DOWN': triggered = inst.changePercent <= alert.value; break;
                    case 'VOLUME_ABOVE': triggered = inst.volume >= alert.value; break;
                }

                if (triggered) {
                    hasChanges = true;
                    return { ...alert, triggered: true };
                }
                return alert;
            });
            
            // Find newly triggered to notify
            updatedAlerts.forEach((alert, idx) => {
                if (alert.triggered && !currentAlerts[idx].triggered) {
                    // It just triggered
                    setTimeout(() => addNotification(
                        `预警触发: ${alert.symbol}`, 
                        `${alert.symbol} 满足条件 ${alert.type} ${alert.value}`
                    ), 0);
                }
            });

            return hasChanges ? updatedAlerts : currentAlerts;
        });

        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);
  
  // Sync history with price updates
  useEffect(() => {
     setHistory(prevHistory => {
        const newHistory = { ...prevHistory };
        Object.keys(newHistory).forEach(sym => {
           const currentPrice = instruments[sym].price;
           const candles = [...newHistory[sym]];
           const lastCandle = { ...candles[candles.length - 1] };
           
           lastCandle.close = currentPrice;
           lastCandle.high = Math.max(lastCandle.high, currentPrice);
           lastCandle.low = Math.min(lastCandle.low, currentPrice);
           
           candles[candles.length - 1] = lastCandle;
           newHistory[sym] = candles;
        });
        return newHistory;
     });
  }, [instruments]);

  // Check Stop Loss and Take Profit
  useEffect(() => {
    setPositions(currentPositions => {
        let updatedPositions = [...currentPositions];
        let balanceChange = 0;
        let positionsChanged = false;

        updatedPositions = updatedPositions.filter(pos => {
            const inst = instruments[pos.symbol];
            if (!inst) return true;
            
            const currentPrice = inst.price;
            const contractSize = inst.contractSize;

            let closed = false;
            let pnl = 0;

            // Check Long Position
            if (pos.side === 'LONG') {
                if (pos.stopLoss && currentPrice <= pos.stopLoss) {
                    closed = true; // Hit SL
                    pnl = (pos.stopLoss - pos.avgPrice) * pos.quantity * contractSize;
                } else if (pos.takeProfit && currentPrice >= pos.takeProfit) {
                    closed = true; // Hit TP
                    pnl = (pos.takeProfit - pos.avgPrice) * pos.quantity * contractSize;
                }
            } 
            // Check Short Position
            else {
                if (pos.stopLoss && currentPrice >= pos.stopLoss) {
                    closed = true; // Hit SL
                    pnl = (pos.avgPrice - pos.stopLoss) * pos.quantity * contractSize;
                } else if (pos.takeProfit && currentPrice <= pos.takeProfit) {
                    closed = true; // Hit TP
                    pnl = (pos.avgPrice - pos.takeProfit) * pos.quantity * contractSize;
                }
            }

            if (closed) {
                balanceChange += pnl;
                positionsChanged = true;
                setTimeout(() => addNotification(
                    `订单平仓: ${pos.symbol}`, 
                    `${pos.side === 'LONG' ? '多单' : '空单'} ${closed ? '止盈止损触发' : ''}. PnL: ${pnl.toFixed(0)}`
                ), 0);
                return false; // Remove from positions
            }
            return true;
        });

        if (positionsChanged) {
            setAccountBalance(prev => prev + balanceChange);
        }

        return positionsChanged ? updatedPositions : currentPositions;
    });
  }, [instruments]);


  const handlePlaceOrder = (side: 'BUY' | 'SELL', quantity: number, stopLoss?: number, takeProfit?: number) => {
    const instrument = instruments[selectedSymbol];
    const newPosition: Position = {
      symbol: selectedSymbol,
      side: side === 'BUY' ? 'LONG' : 'SHORT',
      quantity,
      avgPrice: instrument.price,
      unrealizedPL: 0,
      stopLoss,
      takeProfit
    };

    setPositions(prev => [...prev, newPosition]);
    addNotification('订单提交成功', `${side === 'BUY' ? '买入' : '卖出'} ${instrument.name} ${quantity}手`);
  };

  const selectedInstrument = instruments[selectedSymbol];
  const selectedHistory = history[selectedSymbol];

  return (
    <>
    <div className="flex h-screen bg-black text-zinc-300 font-sans overflow-hidden pb-48">
      <NotificationToast notifications={notifications} onDismiss={removeNotification} />
      
      {/* Left Sidebar - Market Watch */}
      <div className="w-64 flex-shrink-0 flex flex-col border-r border-zinc-800">
        <div className="p-4 bg-zinc-900 border-b border-zinc-800 flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-yellow-500 to-red-600"></div>
            <h1 className="font-bold text-lg text-white tracking-tight">CN Futures Pro</h1>
        </div>
        <MarketWatch 
          instruments={Object.values(instruments)} 
          selectedSymbol={selectedSymbol} 
          onSelect={setSelectedSymbol} 
        />
      </div>

      {/* Main Center Area */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-zinc-800">
          
          {/* Top Header Stats */}
          <div className="h-14 border-b border-zinc-800 bg-zinc-900 flex items-center px-6 justify-between flex-shrink-0">
             <div className="flex items-center gap-4">
                <span className="text-xl font-bold text-white">{selectedInstrument.name}</span>
                <span className={`text-xl font-mono font-bold ${selectedInstrument.change >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                  {selectedInstrument.price}
                </span>
                <div className={`flex gap-2 text-sm ${selectedInstrument.change >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                   <span>{selectedInstrument.change >= 0 ? '+' : ''}{selectedInstrument.change}</span>
                   <span>({selectedInstrument.change >= 0 ? '+' : ''}{selectedInstrument.changePercent}%)</span>
                </div>
             </div>
             <div className="flex gap-4 text-sm text-zinc-500">
                <div className="hidden lg:flex items-center gap-2">
                    <span className="text-zinc-600">Vol</span>
                    <span className="text-zinc-300 font-mono">{selectedInstrument.volume.toLocaleString()}</span>
                </div>
                <div className="hidden lg:flex items-center gap-2">
                    <span className="text-zinc-600">Contract</span>
                    <span className="text-zinc-300 font-mono">{selectedInstrument.contractSize}</span>
                </div>
             </div>
          </div>

          {/* Chart Area (Primary Focus) */}
          <div className="h-[55%] relative border-b border-zinc-800">
              <CandleChart data={selectedHistory} symbol={selectedSymbol} />
          </div>

          {/* Analysis & News Panel (Prominent) */}
          <div className="flex-1 flex flex-col bg-zinc-900 min-h-0">
               <div className="flex border-b border-zinc-800 bg-zinc-950">
                     <button 
                        onClick={() => setAnalysisTab('ANALYSIS')}
                        className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${analysisTab === 'ANALYSIS' ? 'border-purple-600 text-purple-100 bg-purple-900/10' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path d="M15.5 2A1.5 1.5 0 0014 3.5v8a1.5 1.5 0 001.5 1.5h1.5a1.5 1.5 0 001.5-1.5v-8A1.5 1.5 0 0017 2h-1.5zM9 2a1.5 1.5 0 00-1.5 1.5v11a1.5 1.5 0 001.5 1.5h1.5a1.5 1.5 0 001.5-1.5v-11A1.5 1.5 0 0010.5 2H9zM2.5 2A1.5 1.5 0 001 3.5v5A1.5 1.5 0 002.5 10h1.5A1.5 1.5 0 005.5 8.5v-5A1.5 1.5 0 004 2H2.5z" />
                        </svg>
                        智能技术分析
                     </button>
                     <button 
                        onClick={() => setAnalysisTab('NEWS')}
                        className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${analysisTab === 'NEWS' ? 'border-purple-600 text-purple-100 bg-purple-900/10' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path fillRule="evenodd" d="M10 2c-2.236 0-4.43.18-6.57.524C1.993 2.755 1 4.014 1 5.426v5.148c0 1.413.993 2.67 2.43 2.902.848.137 1.705.248 2.57.331v3.443a.75.75 0 001.28.53l3.58-3.579a.78.78 0 01.527-.224 41.202 41.202 0 005.183-.5c1.437-.232 2.43-1.49 2.43-2.903V5.426c0-1.413-.993-2.67-2.43-2.902A41.289 41.289 0 0010 2zm0 7a1 1 0 100-2 1 1 0 000 2zM8 8a1 1 0 11-2 0 1 1 0 012 0zm5 1a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                        </svg>
                        实时新闻 & 舆情
                     </button>
                     <button 
                        onClick={() => setAnalysisTab('ALERTS')}
                        className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${analysisTab === 'ALERTS' ? 'border-orange-600 text-orange-100 bg-orange-900/10' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                        </svg>
                        监控预警
                     </button>
                 </div>
                 <div className="flex-1 overflow-hidden relative">
                    {analysisTab === 'ANALYSIS' && (
                        <AIAnalyst instrument={selectedInstrument} history={selectedHistory} />
                    )}
                    {analysisTab === 'NEWS' && (
                        <NewsFeed selectedInstrument={selectedInstrument} />
                    )}
                    {analysisTab === 'ALERTS' && (
                        <AlertManager 
                            instrument={selectedInstrument} 
                            alerts={alerts}
                            onAddAlert={handleAddAlert}
                            onDeleteAlert={handleDeleteAlert}
                        />
                    )}
                 </div>
          </div>
      </div>

      {/* Right Column - Trading & Risk */}
      <div className="w-80 flex-shrink-0 flex flex-col bg-zinc-950">
          
          {/* Order Panel (Takes up top 70%) */}
          <div className="flex-[2] min-h-0 border-b border-zinc-800">
              <OrderPanel 
                instrument={selectedInstrument} 
                accountBalance={accountBalance}
                onPlaceOrder={handlePlaceOrder} 
              />
          </div>

          {/* Risk Overview / Mini Positions (Bottom 30%) */}
          <div className="flex-1 min-h-0 bg-zinc-900 overflow-y-auto">
             <RiskOverview positions={positions} instruments={instruments} accountBalance={accountBalance} />
          </div>
      </div>
    </div>
    
    {/* Permanent Bottom Bar for Positions */}
    <div className="fixed bottom-0 left-0 right-0 h-48 bg-zinc-900 border-t border-zinc-800 z-20 shadow-2xl transform translate-y-0 transition-transform">
        <PositionsTable positions={positions} instruments={instruments} />
    </div>
    </>
  );
};

export default App;