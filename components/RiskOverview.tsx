import React from 'react';
import { Position, Instrument } from '../types';

interface RiskOverviewProps {
  positions: Position[];
  instruments: Record<string, Instrument>;
  accountBalance: number;
}

const RiskOverview: React.FC<RiskOverviewProps> = ({ positions, instruments, accountBalance }) => {
  // Calculate aggregated metrics
  const totalExposure = positions.reduce((acc, pos) => {
    const inst = instruments[pos.symbol];
    const price = inst?.price || pos.avgPrice;
    const size = inst?.contractSize || 1;
    return acc + (price * pos.quantity * size);
  }, 0);

  const totalRisk = positions.reduce((acc, pos) => {
    const inst = instruments[pos.symbol];
    const size = inst?.contractSize || 1;
    
    if (!pos.stopLoss) return acc + (pos.avgPrice * pos.quantity * size); // If no SL, risk is full value (extreme worst case)
    const riskPerLot = Math.abs(pos.avgPrice - pos.stopLoss) * size;
    return acc + (riskPerLot * pos.quantity);
  }, 0);

  const estimatedMargin = totalExposure * 0.15; // Assuming ~15% margin on average for mixed portfolio
  const marginUsagePercent = (estimatedMargin / accountBalance) * 100;
  const riskOfRuin = (totalRisk / accountBalance) * 100;

  return (
    <div className="bg-zinc-900 border-l border-zinc-800 w-80 flex flex-col min-w-0">
       <div className="p-3 border-b border-zinc-800 font-bold text-zinc-300 text-sm flex items-center gap-2">
           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-orange-500">
             <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
           </svg>
           风险监控面板
       </div>
       <div className="p-4 space-y-4 overflow-y-auto flex-1">
          
          {/* Exposure Card */}
          <div className="bg-zinc-950 rounded p-3 border border-zinc-800">
             <div className="text-zinc-500 text-xs mb-1">总持仓市值 (Exposure)</div>
             <div className="text-xl font-mono text-zinc-200">¥{totalExposure.toLocaleString()}</div>
             <div className="mt-2 h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600" style={{ width: `${Math.min(100, (totalExposure / (accountBalance * 5)) * 100)}%` }}></div>
             </div>
          </div>

          {/* Value at Risk Card */}
          <div className="bg-zinc-950 rounded p-3 border border-zinc-800">
             <div className="flex justify-between items-end mb-1">
                <div className="text-zinc-500 text-xs">总潜在风险 (VaR)</div>
                <div className={`text-xs font-bold ${riskOfRuin > 5 ? 'text-red-500' : 'text-green-500'}`}>
                    {riskOfRuin.toFixed(2)}% equity
                </div>
             </div>
             <div className="text-xl font-mono text-zinc-200">¥{totalRisk.toLocaleString()}</div>
             <div className="text-[10px] text-zinc-600 mt-1">
                基于所有持仓的止损位计算
             </div>
          </div>

          {/* Margin Usage */}
          <div className="bg-zinc-950 rounded p-3 border border-zinc-800">
             <div className="flex justify-between items-center mb-1">
                 <div className="text-zinc-500 text-xs">保证金占用 (Est. 15%)</div>
                 <div className="text-zinc-300 text-xs font-mono">¥{estimatedMargin.toLocaleString()}</div>
             </div>
             <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                        className={`h-full ${marginUsagePercent > 80 ? 'text-red-500 bg-red-500' : 'bg-purple-500'}`} 
                        style={{ width: `${Math.min(100, marginUsagePercent)}%` }}
                    ></div>
                </div>
                <div className="text-xs font-mono text-zinc-400 w-10 text-right">{marginUsagePercent.toFixed(0)}%</div>
             </div>
          </div>

       </div>
    </div>
  );
};

export default RiskOverview;