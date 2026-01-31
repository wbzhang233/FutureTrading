import { NewsItem } from '../types';

const SOURCES = ['Reuters', 'Bloomberg', 'CCTV Finance', 'Wall St. Journal', 'SHFE Notice'];
const TOPICS = [
    { title: "美联储暗示将在下个季度维持利率不变", sentiment: 'NEUTRAL' },
    { title: "中国光伏产业白银需求量激增，库存告急", sentiment: 'BULLISH' },
    { title: "美元指数突破105关口，大宗商品承压", sentiment: 'BEARISH' },
    { title: "中东局势缓解，避险情绪降温", sentiment: 'BEARISH' },
    { title: "沪银主力合约持仓量创历史新高", sentiment: 'NEUTRAL' },
    { title: "美国非农数据远超预期，加息预期升温", sentiment: 'BEARISH' },
    { title: "欧洲央行行长发表鹰派言论", sentiment: 'BEARISH' },
    { title: "全球白银矿产量预计今年下降2%", sentiment: 'BULLISH' },
    { title: "COMEX白银库存持续流出", sentiment: 'BULLISH' },
    { title: "国内制造业PMI指数回暖，工业金属需求复苏", sentiment: 'BULLISH' }
];

export const generateNewsItem = (): NewsItem => {
    const randomTopic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const randomSource = SOURCES[Math.floor(Math.random() * SOURCES.length)];
    const now = new Date();
    
    return {
        id: Math.random().toString(36).substr(2, 9),
        time: now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        title: randomTopic.title,
        source: randomSource
        // We do not set analysis/sentiment initially, user triggers AI for that
    };
};