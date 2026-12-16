/* Turing YouTube Tutorials — Vercel serverless proxy
   Environment Variable লাগবে: YOUTUBE_API_KEY (Vercel Project Settings > Environment Variables)
   এই file-এ key বসাবেন না। Key না থাকলে {configured:false} ফেরত যাবে,
   client তখন YouTube search link দেখাবে — ভুয়া video কখনো নয়।
   Quota: YouTube Data API free দিনে ১০০ search। প্রতি topic সপ্তাহে একবারই
   search হয় (server memory cache ৭ দিন + client cache ৭ দিন), তাই খরচ প্রায় শূন্য। */
const cache = {}; /* topic -> {at, data} */
const WEEK = 7 * 24 * 3600 * 1000;
let dayKey = '', byIp = {};
async function search(key, q, lang) {
  const u = 'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video' +
    '&videoEmbeddable=true&safeSearch=strict&regionCode=BD&maxResults=8' +
    '&relevanceLanguage=' + lang + '&order=relevance&q=' + encodeURIComponent(q) +
    '&key=' + encodeURIComponent(key);
  const r = await fetch(u);
  if (!r.ok) throw new Error('youtube ' + r.status);
  const j = await r.json();
  return (j.items || []).filter(i => i.id && i.id.videoId).map(i => ({
    id: i.id.videoId,
    title: i.snippet.title,
    channel: i.snippet.channelTitle,
    thumb: (i.snippet.thumbnails && (i.snippet.thumbnails.medium || i.snippet.thumbnails.default) || {}).url || '',
    lang
  }));
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  const topic = String((req.query && req.query.topic) || '').slice(0, 80).trim();
  if (!topic) return res.status(400).json({ error: 'topic লাগবে' });
  if (!process.env.YOUTUBE_API_KEY) return res.status(200).json({ configured: false, topic, videos: [] });
  const hit = cache[topic.toLowerCase()];
  if (hit && Date.now() - hit.at < WEEK) return res.status(200).json(hit.data);
  const today = new Date().toISOString().slice(0, 10);
  if (dayKey !== today) { dayKey = today; byIp = {}; }
  const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if ((byIp[ip] || 0) >= 40) return res.status(429).json({ error: 'আজকের tutorial search সীমা শেষ, কাল আবার' });
  byIp[ip] = (byIp[ip] || 0) + 1;
  try {
    const bn = await search(process.env.YOUTUBE_API_KEY, topic + ' tutorial বাংলা', 'bn');
    const en = await search(process.env.YOUTUBE_API_KEY, topic + ' tutorial explained', 'en');
    const seen = {}, videos = [];
    bn.concat(en).forEach(v => { if (!seen[v.id]) { seen[v.id] = 1; videos.push(v); } });
    const data = { configured: true, topic, videos: videos.slice(0, 12), cachedAt: new Date().toISOString() };
    cache[topic.toLowerCase()] = { at: Date.now(), data };
    return res.status(200).json(data);
  } catch (e) {
    return res.status(502).json({ error: String(e && e.message || e) });
  }
}
