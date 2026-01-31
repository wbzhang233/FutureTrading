import { GoogleGenAI } from "@google/genai";
import { Instrument, Candle, NewsItem } from "../types";

const initGemini = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("API_KEY not found in environment variables");
        return null;
    }
    return new GoogleGenAI({ apiKey });
};

export const getMarketAnalysis = async (instrument: Instrument, history: Candle[]): Promise<string> => {
    const ai = initGemini();
    if (!ai) return "API Key not configured. Unable to fetch analysis.";

    const recentHistory = history.slice(-10);
    const historyText = recentHistory.map(c => 
        `Time: ${c.time}, Open: ${c.open}, Close: ${c.close}, High: ${c.high}, Low: ${c.low}`
    ).join('\n');

    const prompt = `
    你是一个专业的中国期货市场分析师。请根据以下实时数据分析"${instrument.name}" (${instrument.symbol})的走势。
    
    当前数据:
    - 价格: ${instrument.price}
    - 涨跌幅: ${instrument.changePercent}%
    - 成交量: ${instrument.volume}
    
    最近10分钟K线数据:
    ${historyText}

    请给出简短的市场情绪分析（看多/看空/震荡）以及一个关键的支撑位和压力位。请用中文回答，风格专业简洁，字数控制在100字以内。
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                thinkingConfig: { thinkingBudget: 0 } // Fast response needed for trading
            }
        });
        return response.text || "无法获取分析结果。";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "分析服务暂时不可用。";
    }
};

export const analyzeNewsImpact = async (newsTitle: string, instrumentName: string): Promise<{sentiment: 'BULLISH'|'BEARISH'|'NEUTRAL', analysis: string}> => {
    const ai = initGemini();
    if (!ai) return { sentiment: 'NEUTRAL', analysis: "API Key Missing" };

    const prompt = `
    作为期货交易员，请分析以下新闻对"${instrumentName}"价格的短期影响。
    
    新闻标题: "${newsTitle}"
    
    请按以下格式返回纯文本（不要Markdown）:
    [方向] (看涨/看跌/中性)
    [理由] (一句话简述理由)
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        
        const text = response.text || "";
        let sentiment: 'BULLISH'|'BEARISH'|'NEUTRAL' = 'NEUTRAL';
        if (text.includes("看涨")) sentiment = 'BULLISH';
        else if (text.includes("看跌")) sentiment = 'BEARISH';

        return { sentiment, analysis: text };
    } catch (error) {
        return { sentiment: 'NEUTRAL', analysis: "分析失败" };
    }
};