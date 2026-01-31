import React from 'react';
import { Position, Instrument } from '../types';

interface PositionsTableProps {
  positions: Position[];
  instruments: Record<string, Instrument>;
}

const PositionsTable: React.FC<PositionsTableProps> = ({ positions, instruments }) => {
  return (
    <div className="bg-zinc-900 flex-1 flex flex-col min-h-0 min-w-0">
       <div className="p-3 border-b border-zinc-800 font-bold text-zinc-300 text-sm flex justify-between items-center">
          <span>持仓明细</span>
          <span className="text-xs font-normal text-zinc-500">合约单位: 各品种不同</span>
       </div>
       <div className="flex-1 overflow-auto">
         <table className="w-full text-sm text-left text-zinc-300 whitespace-nowrap">
           <thead className="text-xs text-zinc-500 bg-zinc-900 sticky top-0 uppercase">
             <tr>
               <th className="px-3 py-2">合约</th>
               <th className="px-3 py-2 text-right">方向</th>
               <th className="px-3 py-2 text-right">数量</th>
               <th className="px-3 py-2 text-right">开仓均价</th>
               <th className="px-3 py-2 text-right">现价</th>
               <th className="px-3 py-2 text-right text-red-400">止损 (SL)</th>
               <th className="px-3 py-2 text-right text-green-400">止盈 (TP)</th>
               <th className="px-3 py-2 text-right">浮动盈亏</th>
             </tr>
           </thead>
           <tbody>
             {positions.length === 0 ? (
               <tr>
                 <td colSpan={8} className="text-center py-8 text-zinc-600">暂无持仓</td>
               </tr>
             ) : (
               positions.map((pos, idx) => {
                 const instrument = instruments[pos.symbol];
                 const currentPrice = instrument?.price || pos.avgPrice;
                 const size = instrument?.contractSize || 1;
                 const pl = pos.side === 'LONG' 
                   ? (currentPrice - pos.avgPrice) * pos.quantity * size
                   : (pos.avgPrice - currentPrice) * pos.quantity * size;
                 
                 const plColor = pl >= 0 ? 'text-red-500' : 'text-green-500';
                 
                 // Risk checks
                 const nearSL = pos.stopLoss && Math.abs(currentPrice - pos.stopLoss) / currentPrice < 0.002;

                 return (
                   <tr key={idx} className={`border-b border-zinc-800/50 hover:bg-zinc-800 transition-colors ${nearSL ? 'bg-red-900/10' : ''}`}>
                     <td className="px-3 py-2 font-medium">
                        {pos.symbol}
                        {nearSL && <span className="ml-2 text-[10px] text-red-500 font-bold border border-red-500 px-1 rounded">⚠️ 预警</span>}
                     </td>
                     <td className={`px-3 py-2 text-right ${pos.side === 'LONG' ? 'text-red-500' : 'text-green-500'}`}>
                       {pos.side === 'LONG' ? '多' : '空'}
                     </td>
                     <td className="px-3 py-2 text-right text-zinc-200">{pos.quantity}</td>
                     <td className="px-3 py-2 text-right text-zinc-400">{pos.avgPrice.toFixed(2)}</td>
                     <td className="px-3 py-2 text-right text-zinc-200">{currentPrice.toFixed(2)}</td>
                     <td className="px-3 py-2 text-right text-zinc-400 font-mono">
                        {pos.stopLoss ? pos.stopLoss : '-'}
                     </td>
                     <td className="px-3 py-2 text-right text-zinc-400 font-mono">
                        {pos.takeProfit ? pos.takeProfit : '-'}
                     </td>
                     <td className={`px-3 py-2 text-right font-mono font-bold ${plColor}`}>
                       {pl > 0 ? '+' : ''}{pl.toFixed(0)}
                     </td>
                   </tr>
                 );
               })
             )}
           </tbody>
         </table>
       </div>
    </div>
  );
};

export default PositionsTable;