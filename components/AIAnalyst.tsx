import React, { useState, useEffect } from 'react';
import { Instrument, Candle } from '../types';
import { getMarketAnalysis } from '../services/geminiService';

interface AIAnalystProps {
  instrument: Instrument;
  history: Candle[];
}

const AIAnalyst: React.FC<AIAnalystProps> = ({ instrument, history }) => {
  const [analysis, setAnalysis] = useState<string>('正在分析市场数据...');
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const handleAnalyze = async () => {
    setLoading(true);
    setAnalysis("AI正在思考中...");
    const result = await getMarketAnalysis(instrument, history);
    setAnalysis(result);
    setLoading(false);
    setLastUpdate(new Date());
  };

  // Auto-analyze on instrument switch or every 5 minutes if idle (mocked here as button click primarily to save API calls in demo)
  useEffect(() => {
    setAnalysis("点击下方按钮获取最新AI分析...");
  }, [instrument.symbol]);

  return (
    <div className="bg-zinc-900 border-b border-zinc-800 flex flex-col h-full">
      <div className="p-3 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
        <div className="flex items-center gap-2">
           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-purple-500">
             <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.576-2.576l.813-2.846A.75.75 0 019 4.5zM18 1.5a.75.75 0 01.728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 010 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 01-1.456 0l-.258-1.036a2.625 2.625 0 00-1.91-1.91l-1.036-.258a.75.75 0 010-1.456l1.036-.258a2.625 2.625 0 001.91-1.91l.258-1.036A.75.75 0 0118 1.5zM16.5 15a.75.75 0 01.712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 010 1.422l-1.183.395c-.447.15-.799.502-.948.948l-.395 1.183a.75.75 0 01-1.422 0l-.395-1.183a1.5 1.5 0 00-.948-.948l-1.183-.395a.75.75 0 010-1.422l1.183-.395c.447-.15.799-.502.948-.948l.395-1.183A.75.75 0 0116.5 15z" clipRule="evenodd" />
           </svg>
           <span className="font-bold text-zinc-300 text-sm">Gemini 智能分析</span>
        </div>
        <button 
          onClick={handleAnalyze}
          disabled={loading}
          className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded transition-colors disabled:opacity-50"
        >
          {loading ? '分析中...' : '刷新分析'}
        </button>
      </div>
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
          {analysis}
        </div>
        <div className="mt-4 text-xs text-zinc-600">
            最后更新: {lastUpdate.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};

export default AIAnalyst;