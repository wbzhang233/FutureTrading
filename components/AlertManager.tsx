import React, { useState } from 'react';
import { Instrument, Alert, AlertType } from '../types';

interface AlertManagerProps {
  instrument: Instrument;
  alerts: Alert[];
  onAddAlert: (type: AlertType, value: number) => void;
  onDeleteAlert: (id: string) => void;
}

const AlertManager: React.FC<AlertManagerProps> = ({ instrument, alerts, onAddAlert, onDeleteAlert }) => {
  const [type, setType] = useState<AlertType>('PRICE_ABOVE');
  const [value, setValue] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return;
    
    onAddAlert(type, numValue);
    setValue('');
  };

  const getLabel = (type: AlertType) => {
    switch (type) {
      case 'PRICE_ABOVE': return '价格高于 (Price >)';
      case 'PRICE_BELOW': return '价格低于 (Price <)';
      case 'CHANGE_PCT_UP': return '涨幅超过 (Change% >)';
      case 'CHANGE_PCT_DOWN': return '跌幅超过 (Change% <)';
      case 'VOLUME_ABOVE': return '成交量高于 (Vol >)';
      default: return type;
    }
  };

  // Filter alerts for current instrument
  const myAlerts = alerts.filter(a => a.symbol === instrument.symbol);

  return (
    <div className="flex flex-col h-full bg-zinc-900">
      <div className="p-3 border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-center">
        <div className="flex items-center gap-2">
           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-orange-500">
             <path fillRule="evenodd" d="M5.25 9a6.75 6.75 0 0113.5 0v.75c0 2.123.8 4.057 2.118 5.52a.75.75 0 01-.297 1.206c-1.544.57-3.16.99-4.831 1.243a3.75 3.75 0 11-7.48 0 24.585 24.585 0 01-4.831-1.244.75.75 0 01-.298-1.205A8.217 8.217 0 005.25 9.75V9zm4.502 8.9a2.25 2.25 0 104.496 0 25.057 25.057 0 01-4.496 0z" clipRule="evenodd" />
           </svg>
           <span className="font-bold text-zinc-300 text-sm">预警设置</span>
        </div>
        <span className="text-[10px] text-zinc-500">{instrument.symbol}</span>
      </div>

      {/* Add Alert Form */}
      <form onSubmit={handleSubmit} className="p-3 bg-zinc-950 border-b border-zinc-800">
        <div className="space-y-2">
          <div>
            <label className="text-[10px] text-zinc-500 block mb-1">触发条件</label>
            <select 
              value={type} 
              onChange={(e) => setType(e.target.value as AlertType)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 outline-none focus:border-orange-500"
            >
              <option value="PRICE_ABOVE">价格 > (高于)</option>
              <option value="PRICE_BELOW">价格 &lt; (低于)</option>
              <option value="CHANGE_PCT_UP">涨幅 % > (超过)</option>
              <option value="CHANGE_PCT_DOWN">跌幅 % &lt; (低于)</option>
              <option value="VOLUME_ABOVE">成交量 > (高于)</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] text-zinc-500 block mb-1">阈值</label>
            <div className="flex gap-2">
              <input 
                type="number" 
                step="any"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={type.includes('PRICE') ? `${instrument.price}` : '0'}
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 outline-none focus:border-orange-500 font-mono"
              />
              <button 
                type="submit" 
                disabled={!value}
                className="bg-orange-600 hover:bg-orange-700 text-white px-3 rounded text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Alert List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {myAlerts.length === 0 ? (
          <div className="text-center py-8 text-zinc-600 text-xs">
            暂无预警
          </div>
        ) : (
          myAlerts.map(alert => (
            <div 
              key={alert.id} 
              className={`p-3 rounded border flex justify-between items-center ${
                alert.triggered 
                  ? 'bg-zinc-900/50 border-zinc-800 opacity-60' 
                  : 'bg-zinc-900 border-zinc-700'
              }`}
            >
              <div>
                 <div className="text-xs font-bold text-zinc-300 mb-0.5">
                   {getLabel(alert.type).split('(')[0]} 
                   <span className="font-mono ml-1 text-orange-400">{alert.value}</span>
                   {alert.type.includes('PCT') ? '%' : ''}
                 </div>
                 <div className="text-[10px] text-zinc-500">
                   {alert.triggered ? '已触发' : '监控中...'}
                 </div>
              </div>
              <button 
                onClick={() => onDeleteAlert(alert.id)}
                className="text-zinc-600 hover:text-red-500 p-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertManager;