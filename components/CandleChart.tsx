import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Candle } from '../types';

interface CandleChartProps {
  data: Candle[];
  symbol: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as Candle;
    const isUp = data.close >= data.open;
    const colorClass = isUp ? 'text-red-500' : 'text-green-500';

    return (
      <div className="bg-zinc-950 border border-zinc-700 p-3 rounded shadow-2xl backdrop-blur-sm min-w-[160px]">
        <div className="text-zinc-400 text-xs mb-2 border-b border-zinc-800 pb-1 font-mono">{label}</div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <span className="text-zinc-500">Open</span>
          <span className="text-zinc-300 font-mono text-right">{data.open}</span>
          
          <span className="text-zinc-500">High</span>
          <span className="text-zinc-300 font-mono text-right">{data.high}</span>
          
          <span className="text-zinc-500">Low</span>
          <span className="text-zinc-300 font-mono text-right">{data.low}</span>
          
          <span className="text-zinc-500">Close</span>
          <span className={`font-mono text-right font-bold ${colorClass}`}>{data.close}</span>
          
          <div className="col-span-2 border-t border-zinc-800 my-1"></div>
          
          <span className="text-zinc-500">Vol</span>
          <span className="text-yellow-500 font-mono text-right">{data.volume}</span>
        </div>
      </div>
    );
  }
  return null;
};

const CandleChart: React.FC<CandleChartProps> = ({ data, symbol }) => {
  // Determine color based on latest trend
  const startPrice = data[0]?.open || 0;
  const endPrice = data[data.length - 1]?.close || 0;
  const isUp = endPrice >= startPrice;
  const strokeColor = isUp ? '#ef4444' : '#22c55e'; // Red for up (China), Green for down
  
  // Calculate domain for Y axis to make chart look dynamic
  const prices = data.flatMap(d => [d.low, d.high]);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const padding = (maxPrice - minPrice) * 0.1;

  return (
    <div className="w-full h-full p-2 bg-zinc-900 flex flex-col group">
       <div className="flex justify-between items-center mb-2 px-2">
         <h2 className="text-zinc-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isUp ? 'bg-red-500' : 'bg-green-500'}`}></span>
            {symbol} - M1 分时走势
         </h2>
         <div className="flex gap-2 text-xs">
           <span className="px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded cursor-pointer hover:bg-zinc-700 transition-colors">M1</span>
           <span className="px-2 py-0.5 bg-zinc-800 text-zinc-500 rounded cursor-pointer hover:bg-zinc-700 transition-colors">M5</span>
           <span className="px-2 py-0.5 bg-zinc-800 text-zinc-500 rounded cursor-pointer hover:bg-zinc-700 transition-colors">H1</span>
         </div>
       </div>
      <div className="flex-1 min-h-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis 
              dataKey="time" 
              tick={{ fill: '#71717a', fontSize: 10 }} 
              axisLine={false}
              tickLine={false}
              minTickGap={30}
            />
            <YAxis 
              domain={[minPrice - padding, maxPrice + padding]} 
              tick={{ fill: '#71717a', fontSize: 10 }}
              orientation="right"
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => value.toFixed(0)}
              width={40}
            />
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ stroke: '#52525b', strokeDasharray: '4 4', strokeWidth: 1 }}
            />
            <ReferenceLine y={data[0]?.open} stroke="#52525b" strokeDasharray="3 3" label={{ value: '开盘', fill: '#71717a', fontSize: 10, position: 'insideLeft' }} />
            <Area 
              type="monotone" 
              dataKey="close" 
              stroke={strokeColor} 
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              strokeWidth={2}
              isAnimationActive={false}
              activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2, fill: strokeColor }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CandleChart;