import React, { useState } from 'react';
import { Instrument, InstrumentType } from '../types';

interface MarketWatchProps {
  instruments: Instrument[];
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
}

const MarketWatch: React.FC<MarketWatchProps> = ({ instruments, selectedSymbol, onSelect }) => {
  const [filter, setFilter] = useState<'ALL' | 'FUTURES' | 'OPTIONS'>('ALL');

  const filteredInstruments = instruments.filter(inst => {
    if (filter === 'ALL') return true;
    if (filter === 'FUTURES') return inst.type === InstrumentType.FUTURES;
    if (filter === 'OPTIONS') return inst.type === InstrumentType.OPTION_CALL || inst.type === InstrumentType.OPTION_PUT;
    return true;
  });

  return (
    <div className="bg-zinc-900 border-r border-zinc-800 h-full flex flex-col">
      <div className="p-3 border-b border-zinc-800">
        <div className="flex justify-between items-center mb-2">
            <span className="font-bold text-zinc-300">市场列表</span>
            <span className="text-xs text-zinc-500">实时</span>
        </div>
        {/* Filter Tabs */}
        <div className="flex bg-zinc-950 p-0.5 rounded border border-zinc-800">
            {['ALL', 'FUTURES', 'OPTIONS'].map((f) => (
                <button
                    key={f}
                    onClick={() => setFilter(f as any)}
                    className={`flex-1 text-[10px] py-1 rounded transition-colors ${filter === f ? 'bg-zinc-700 text-white font-bold' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                    {f === 'ALL' ? '全部' : f === 'FUTURES' ? '期货' : '期权'}
                </button>
            ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-zinc-500 uppercase bg-zinc-900/50 sticky top-0 backdrop-blur-sm z-10">
            <tr>
              <th className="px-3 py-2">合约</th>
              <th className="px-3 py-2 text-right">最新</th>
              <th className="px-3 py-2 text-right">涨跌</th>
            </tr>
          </thead>
          <tbody>
            {filteredInstruments.map((inst) => {
              const isPositive = inst.change >= 0;
              const isSelected = inst.symbol === selectedSymbol;
              return (
                <tr 
                  key={inst.symbol}
                  onClick={() => onSelect(inst.symbol)}
                  className={`cursor-pointer hover:bg-zinc-800 transition-colors border-b border-zinc-800/50 ${isSelected ? 'bg-zinc-800' : ''}`}
                >
                  <td className="px-3 py-3">
                    <div className="font-medium text-zinc-200">{inst.name}</div>
                    <div className="text-xs text-zinc-500 flex items-center gap-1">
                        {inst.type === InstrumentType.FUTURES && <span className="bg-blue-900/30 text-blue-400 px-1 rounded-[2px] text-[10px]">主</span>}
                        {inst.type !== InstrumentType.FUTURES && <span className="bg-purple-900/30 text-purple-400 px-1 rounded-[2px] text-[10px]">权</span>}
                        {inst.symbol}
                    </div>
                  </td>
                  <td className={`px-3 py-3 text-right font-mono font-medium ${isPositive ? 'text-red-500' : 'text-green-500'}`}>
                    {inst.price}
                  </td>
                  <td className={`px-3 py-3 text-right font-mono ${isPositive ? 'text-red-500' : 'text-green-500'}`}>
                    <div>{inst.change > 0 ? '+' : ''}{inst.change}</div>
                    <div className="text-xs">{inst.change > 0 ? '+' : ''}{inst.changePercent}%</div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarketWatch;