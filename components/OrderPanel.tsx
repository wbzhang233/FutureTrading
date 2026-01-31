import React, { useState, useEffect } from 'react';
import { Instrument, InstrumentType } from '../types';

interface OrderPanelProps {
  instrument: Instrument;
  accountBalance: number;
  onPlaceOrder: (side: 'BUY' | 'SELL', quantity: number, sl?: number, tp?: number) => void;
}

const OrderPanel: React.FC<OrderPanelProps> = ({ instrument, accountBalance, onPlaceOrder }) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET'>('MARKET');
  
  // Risk Management State
  const [enableRisk, setEnableRisk] = useState(false);
  const [riskPercent, setRiskPercent] = useState<number>(2);
  const [stopLoss, setStopLoss] = useState<number>(0);
  const [takeProfit, setTakeProfit] = useState<number>(0);

  // Pre-Trade Checklist State
  const [checklist, setChecklist] = useState({
    technical: false,
    news: false,
    risk: false
  });

  // Reset checklist on instrument change
  useEffect(() => {
    setChecklist({ technical: false, news: false, risk: false });
    // Reset defaults
    if (enableRisk) {
       const price = instrument.price;
       setStopLoss(Math.floor(price * 0.99));
       setTakeProfit(Math.floor(price * 1.02));
    }
  }, [instrument.symbol]);

  // Update SL/TP defaults if risk is enabled and instrument changes
  useEffect(() => {
    if (enableRisk && stopLoss === 0) {
      const price = instrument.price;
      setStopLoss(Math.floor(price * 0.99));
      setTakeProfit(Math.floor(price * 1.02));
    }
  }, [enableRisk, instrument.price]);

  const calculatePositionSize = () => {
    if (!stopLoss || stopLoss === instrument.price) return;
    const riskAmount = accountBalance * (riskPercent / 100);
    const priceDiff = Math.abs(instrument.price - stopLoss);
    const lossPerLot = priceDiff * instrument.contractSize;
    if (lossPerLot <= 0) return;
    const calculatedQty = Math.floor(riskAmount / lossPerLot);
    setQuantity(Math.max(1, calculatedQty));
  };

  const handleBuy = () => {
      onPlaceOrder('BUY', quantity, enableRisk ? stopLoss : undefined, enableRisk ? takeProfit : undefined);
      // Optional: Reset checklist after trade
      setChecklist({ technical: false, news: false, risk: false });
  };
  
  const handleSell = () => {
      onPlaceOrder('SELL', quantity, enableRisk ? stopLoss : undefined, enableRisk ? takeProfit : undefined);
      setChecklist({ technical: false, news: false, risk: false });
  };

  // Calculations
  const potentialLoss = Math.abs(instrument.price - stopLoss) * instrument.contractSize * quantity;
  const potentialProfit = Math.abs(takeProfit - instrument.price) * instrument.contractSize * quantity;
  const rrRatio = potentialLoss > 0 ? (potentialProfit / potentialLoss) : 0;
  
  // Auto-check Risk if configured well
  useEffect(() => {
    if (enableRisk && rrRatio >= 1.5 && potentialLoss < (accountBalance * 0.05)) {
        setChecklist(prev => ({ ...prev, risk: true }));
    }
  }, [rrRatio, potentialLoss, enableRisk, accountBalance]);

  const isTradeUnlocked = checklist.technical && checklist.news && checklist.risk;

  // Render Logic for Options vs Futures
  const renderTradeButtons = () => {
    const isFuture = instrument.type === InstrumentType.FUTURES;
    const isCall = instrument.type === InstrumentType.OPTION_CALL;
    
    if (isFuture) {
        return (
            <div className="grid grid-cols-2 gap-3 mt-auto pt-2">
                <button onClick={handleBuy} disabled={!isTradeUnlocked} className={`py-3 rounded font-bold transition-all shadow-lg ${isTradeUnlocked ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white active:scale-95 shadow-red-900/20' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50'}`}>
                    <div className="text-sm">买入做多 (Long)</div>
                    <div className="text-[10px] opacity-75 font-mono">{instrument.price}</div>
                </button>
                <button onClick={handleSell} disabled={!isTradeUnlocked} className={`py-3 rounded font-bold transition-all shadow-lg ${isTradeUnlocked ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white active:scale-95 shadow-green-900/20' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50'}`}>
                    <div className="text-sm">卖出做空 (Short)</div>
                    <div className="text-[10px] opacity-75 font-mono">{instrument.price}</div>
                </button>
            </div>
        );
    }

    // Options Interface
    return (
        <div className="grid grid-cols-2 gap-3 mt-auto pt-2">
            {/* Left Button (Buy / Long Side) */}
            <button onClick={handleBuy} disabled={!isTradeUnlocked} className={`relative py-3 rounded font-bold transition-all shadow-lg overflow-hidden group ${isTradeUnlocked ? 'bg-red-900/40 border border-red-600/50 hover:bg-red-900/60 text-red-100' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}>
                <div className="flex flex-col items-center z-10 relative">
                    <span className="text-xs font-mono text-red-400 mb-0.5">权利方 (Rights)</span>
                    <span className="text-sm font-bold">买入{isCall ? '看涨' : '看跌'}</span>
                    <span className="text-[10px] opacity-60">支付权利金</span>
                </div>
            </button>

            {/* Right Button (Sell / Short Side) */}
            <button onClick={handleSell} disabled={!isTradeUnlocked} className={`relative py-3 rounded font-bold transition-all shadow-lg overflow-hidden group ${isTradeUnlocked ? 'bg-green-900/40 border border-green-600/50 hover:bg-green-900/60 text-green-100' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}>
                <div className="flex flex-col items-center z-10 relative">
                    <span className="text-xs font-mono text-green-400 mb-0.5">义务方 (Obligation)</span>
                    <span className="text-sm font-bold">卖出{isCall ? '看涨' : '看跌'}</span>
                    <span className="text-[10px] opacity-60">收取权利金</span>
                </div>
            </button>
        </div>
    );
  };

  return (
    <div className="bg-zinc-900 p-4 border-b border-zinc-800 flex flex-col gap-4 h-full overflow-y-auto relative">
      <div className="flex justify-between items-center mb-1">
         <span className="font-bold text-zinc-100 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isTradeUnlocked ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
            交易控制台
         </span>
         <span className="text-xs text-zinc-500 font-mono">BAL: ¥{(accountBalance/10000).toFixed(2)}w</span>
      </div>

      {/* Pre-Trade Checklist - The "Gatekeeper" */}
      <div className="bg-zinc-950 p-3 rounded border border-zinc-800 space-y-2">
          <div className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold mb-1">交易前置检查 (Pre-Flight Check)</div>
          
          <label className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${checklist.technical ? 'bg-purple-900/20 text-purple-200' : 'bg-zinc-900 text-zinc-500 hover:bg-zinc-800'}`}>
              <input type="checkbox" checked={checklist.technical} onChange={e => setChecklist(prev => ({...prev, technical: e.target.checked}))} className="accent-purple-500" />
              <span className="text-xs">已确认技术面趋势 (Technical)</span>
          </label>

          <label className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${checklist.news ? 'bg-blue-900/20 text-blue-200' : 'bg-zinc-900 text-zinc-500 hover:bg-zinc-800'}`}>
              <input type="checkbox" checked={checklist.news} onChange={e => setChecklist(prev => ({...prev, news: e.target.checked}))} className="accent-blue-500" />
              <span className="text-xs">已确认资讯面情绪 (Sentiment)</span>
          </label>

          <label className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${checklist.risk ? 'bg-orange-900/20 text-orange-200' : 'bg-zinc-900 text-zinc-500 hover:bg-zinc-800'}`}>
              <input type="checkbox" checked={checklist.risk} onChange={e => setChecklist(prev => ({...prev, risk: e.target.checked}))} className="accent-orange-500" />
              <div className="flex flex-col">
                <span className="text-xs">已确认风险回报比 (Risk/Reward)</span>
                {!checklist.risk && enableRisk && <span className="text-[9px] text-orange-500">建议盈亏比 &gt; 1:1.5</span>}
              </div>
          </label>
      </div>

      <div className={`transition-opacity duration-500 ${isTradeUnlocked ? 'opacity-100' : 'opacity-50 grayscale'}`}>
          {/* Order Type Toggle */}
          <div className="flex bg-zinc-800 p-1 rounded mb-3">
            <button 
              className={`flex-1 py-1 text-xs rounded transition-all ${orderType === 'LIMIT' ? 'bg-zinc-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
              onClick={() => setOrderType('LIMIT')}
            >
              限价 (Limit)
            </button>
            <button 
              className={`flex-1 py-1 text-xs rounded transition-all ${orderType === 'MARKET' ? 'bg-zinc-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
              onClick={() => setOrderType('MARKET')}
            >
              市价 (Market)
            </button>
          </div>

          {/* Basic Inputs */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
                <label className="text-xs text-zinc-500 block mb-1">价格</label>
                <input 
                  type="number" 
                  disabled={orderType === 'MARKET'}
                  value={orderType === 'MARKET' ? instrument.price : instrument.price}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1.5 text-right text-sm text-white disabled:text-zinc-500 font-mono"
                />
            </div>
            <div>
                <label className="text-xs text-zinc-500 block mb-1">数量 (手)</label>
                <input 
                  type="number" 
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1.5 text-right text-sm text-white focus:border-purple-500 outline-none font-mono"
                />
            </div>
          </div>

          {/* Risk Management Toggle */}
          <div className="border-t border-zinc-800 pt-3 mb-3">
            <div className="flex justify-between items-center mb-2">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={enableRisk} 
                        onChange={(e) => setEnableRisk(e.target.checked)}
                        className="accent-purple-600 w-3 h-3"
                    />
                    <span className="text-xs font-bold text-zinc-300">风控设置 (Risk)</span>
                </label>
                {enableRisk && (
                    <button onClick={calculatePositionSize} className="text-[10px] bg-zinc-800 hover:bg-zinc-700 px-2 py-0.5 rounded text-purple-400 border border-zinc-700">
                        自动计算
                    </button>
                )}
            </div>

            {enableRisk && (
                <div className="bg-zinc-950/50 p-3 rounded border border-zinc-800/50 space-y-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-zinc-500">风险承受 %</span>
                        <input 
                            type="number" 
                            value={riskPercent}
                            onChange={(e) => setRiskPercent(parseFloat(e.target.value))}
                            className="w-12 bg-zinc-800 border border-zinc-700 rounded px-1 text-right text-zinc-200"
                            step="0.5"
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-[10px] text-zinc-500 block mb-1">止损 (SL)</label>
                            <input 
                                type="number" 
                                value={stopLoss}
                                onChange={(e) => setStopLoss(parseInt(e.target.value) || 0)}
                                className="w-full bg-zinc-800 border-l-2 border-l-red-500 rounded-r px-2 py-1 text-xs text-white"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] text-zinc-500 block mb-1">止盈 (TP)</label>
                            <input 
                                type="number" 
                                value={takeProfit}
                                onChange={(e) => setTakeProfit(parseInt(e.target.value) || 0)}
                                className="w-full bg-zinc-800 border-l-2 border-l-green-500 rounded-r px-2 py-1 text-xs text-white"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[10px] text-zinc-500 mt-1 border-t border-zinc-800/50 pt-2">
                        <div className="text-center">
                            <div className="mb-0.5">风险</div>
                            <div className="text-red-500 font-mono">-¥{potentialLoss.toLocaleString()}</div>
                        </div>
                        <div className="text-center">
                            <div className="mb-0.5">收益</div>
                            <div className="text-green-500 font-mono">+¥{potentialProfit.toLocaleString()}</div>
                        </div>
                        <div className="text-center">
                            <div className="mb-0.5">盈亏比</div>
                            <div className={`font-mono font-bold ${rrRatio >= 1.5 ? 'text-green-400' : 'text-zinc-400'}`}>1:{rrRatio.toFixed(1)}</div>
                        </div>
                    </div>
                </div>
            )}
          </div>
      </div>

      {/* Action Buttons */}
      {renderTradeButtons()}
      
      {!isTradeUnlocked && (
          <div className="absolute inset-x-0 bottom-0 top-[60%] bg-gradient-to-t from-black via-black/80 to-transparent flex items-end justify-center pb-20 pointer-events-none">
              <div className="bg-zinc-900 border border-red-900/50 text-red-400 px-4 py-2 rounded-full text-xs font-bold shadow-2xl flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
                  </svg>
                  请先完成上方交易前置检查
              </div>
          </div>
      )}
    </div>
  );
};

export default OrderPanel;