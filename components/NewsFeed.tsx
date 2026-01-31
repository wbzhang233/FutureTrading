import React, { useState, useEffect } from 'react';
import { NewsItem, Instrument } from '../types';
import { generateNewsItem } from '../services/newsSim';
import { analyzeNewsImpact } from '../services/geminiService';

interface NewsFeedProps {
    selectedInstrument: Instrument;
}

const NewsFeed: React.FC<NewsFeedProps> = ({ selectedInstrument }) => {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [analyzingId, setAnalyzingId] = useState<string | null>(null);

    // Initial mock data
    useEffect(() => {
        const initialNews = Array(3).fill(null).map(generateNewsItem);
        setNews(initialNews);

        const interval = setInterval(() => {
            setNews(prev => [generateNewsItem(), ...prev].slice(0, 20)); // Keep last 20
        }, 30000); // New news every 30s

        return () => clearInterval(interval);
    }, []);

    const handleAnalyze = async (item: NewsItem) => {
        if (item.analysis || analyzingId) return;

        setAnalyzingId(item.id);
        const result = await analyzeNewsImpact(item.title, selectedInstrument.name);
        
        setNews(prev => prev.map(n => {
            if (n.id === item.id) {
                return { ...n, ...result };
            }
            return n;
        }));
        setAnalyzingId(null);
    };

    return (
        <div className="flex flex-col h-full bg-zinc-900">
             <div className="p-3 border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-yellow-500">
                        <path fillRule="evenodd" d="M4.125 3C3.089 3 2.25 3.84 2.25 4.875V18a3 3 0 003 3h15a3 3 0 01-3-3V4.875C17.25 3.84 16.411 3 15.375 3h-11.25zM12 9.75a.75.75 0 000 1.5h1.5a.75.75 0 000-1.5H12zm-.75-2.25a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5H12a.75.75 0 01-.75-.75zM6 12.75a.75.75 0 000 1.5h7.5a.75.75 0 000-1.5H6zm-.75 3.75a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5H6a.75.75 0 01-.75-.75zM6 6.75a.75.75 0 00-.75.75v3c0 .414.336.75.75.75h3a.75.75 0 00.75-.75v-3A.75.75 0 009 6.75H6z" clipRule="evenodd" />
                        <path d="M18.75 6.75h1.875c.621 0 1.125.504 1.125 1.125V18a1.5 1.5 0 01-3 0V6.75z" />
                    </svg>
                    <span className="font-bold text-zinc-300 text-sm">市场快讯</span>
                </div>
                <span className="text-[10px] text-zinc-500 animate-pulse">● 实时更新中</span>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {news.map(item => (
                    <div key={item.id} className="bg-zinc-950 border border-zinc-800 rounded p-3 hover:border-zinc-700 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                            <span className="text-[10px] text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded">{item.source} {item.time}</span>
                            {!item.analysis && (
                                <button 
                                    onClick={() => handleAnalyze(item)}
                                    disabled={!!analyzingId}
                                    className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center gap-1"
                                >
                                    {analyzingId === item.id ? '分析中...' : 'AI 解读'}
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                                        <path d="M10 2a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.25h.5a.75.75 0 01.75.75v.5a.75.75 0 01-.75.75h-.5a.75.75 0 01-.75.75h-.5a.75.75 0 01-.75.75h-.5a.75.75 0 01-.75.75h-.5a.75.75 0 01-.75.75h-.5a.75.75 0 01-.75.75h-.5a.75.75 0 01-.75.75h-.5a.75.75 0 01-.75.75h-.5a.75.75 0 01-.75-.75h-.5a.75.75 0 01-.75-.75H4a.75.75 0 01-.75-.75v-.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75V5a.75.75 0 01.75-.75h.5a.75.75 0 01.75-.75V4a.75.75 0 01.75-.75h.5A.75.75 0 0110 2z" />
                                    </svg>
                                </button>
                            )}
                        </div>
                        <h4 className="text-zinc-200 text-sm font-medium mb-2 leading-tight">{item.title}</h4>
                        
                        {item.analysis && (
                            <div className={`text-xs p-2 rounded bg-opacity-20 mt-2 border ${
                                item.sentiment === 'BULLISH' ? 'bg-red-500 border-red-900 text-red-200' : 
                                item.sentiment === 'BEARISH' ? 'bg-green-500 border-green-900 text-green-200' : 
                                'bg-zinc-700 border-zinc-600 text-zinc-300'
                            }`}>
                                <div className="font-bold mb-1 flex items-center gap-1">
                                    {item.sentiment === 'BULLISH' && <span>📈 看涨 (对{selectedInstrument.symbol})</span>}
                                    {item.sentiment === 'BEARISH' && <span>📉 看跌 (对{selectedInstrument.symbol})</span>}
                                    {item.sentiment === 'NEUTRAL' && <span>➖ 中性 (对{selectedInstrument.symbol})</span>}
                                </div>
                                <div className="opacity-90 leading-relaxed whitespace-pre-wrap">
                                    {item.analysis}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NewsFeed;