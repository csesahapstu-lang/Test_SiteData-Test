/* Turing Viva Portal — Vercel serverless proxy
   Environment Variable লাগবে: GEMINI_API_KEY (Vercel Project Settings > Environment Variables)
   এই file-এ key বসাবেন না। Deploy-এর পর portal URL: https://<domain>/api/viva */
const MODEL = 'gemini-3.5-flash-lite';
const DAILY_LIMIT = 500;
let dayKey = '', dayCount = 0, lastByIp = {};
export const config = { api: { bodyParser: { sizeLimit: '8mb' } } };
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({error:'POST only'});
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({error:'GEMINI_API_KEY বসানো হয়নি'});
  const today = new Date().toISOString().slice(0,10);
  if (dayKey !== today) { dayKey = today; dayCount = 0; lastByIp = {}; }
  if (dayCount >= DAILY_LIMIT) return res.status(429).json({error:'আজকের ৫০০ মূল্যায়নের সীমা শেষ, কাল আবার'});
  const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const now = Date.now();
  if (lastByIp[ip] && now - lastByIp[ip] < 110000)
    return res.status(429).json({error:'প্রতি ২ মিনিটে একটা করে মূল্যায়ন'});
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const prompt = 'তুমি একজন বাংলা ভাইভা পরীক্ষক। প্রশ্ন: ' + (body.question||'') +
    '\nModel উত্তর: ' + (body.modelAnswer||'') +
    '\nশিক্ষার্থী বাংলায় voice-এ (বা লিখে) উত্তর দিয়েছে। শুনে/পড়ে মূল্যায়ন করো। মূল্যায়নের একমাত্র ভিত্তি উপরের Model উত্তর — ওই উত্তরের point-গুলোর সঙ্গে মিলিয়ে moderate করো: যে point ঠিক বলেছে তার নম্বর দাও, আংশিক ঠিক হলে আংশিক নম্বর, Model উত্তরের বাইরের তথ্যের জন্য বাড়তি নম্বর দিও না, ভুল তথ্য বললে তা missing-এ উল্লেখ করো।' +
    (body.typedText ? '\nলিখিত উত্তর: ' + body.typedText : '') +
    '\nশুধু JSON দাও: {"score":0-10,"correct":["ঠিক বলা point"],"missing":["বাদ যাওয়া point"],"feedback":"বাংলায় ২-৩ লাইনের মন্তব্য"}';
  const parts = [{text: prompt}];
  if (body.audioBase64) parts.push({inlineData:{mimeType: (body.mimeType || 'audio/webm').split(';')[0], data: body.audioBase64}});
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent', {
    method:'POST',
    headers:{'Content-Type':'application/json','x-goog-api-key': process.env.GEMINI_API_KEY},
    body: JSON.stringify({contents:[{parts}], generationConfig:{responseMimeType:'application/json', temperature:0.2}})
  });
  if (!r.ok) return res.status(502).json({error:'Gemini '+r.status});
  dayCount++; lastByIp[ip] = now;
  const j = await r.json();
  const text = j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('') || '{}';
  let out; try { out = JSON.parse(text); } catch { out = {score:0,correct:[],missing:[],feedback:text}; }
  out.score = Math.max(0, Math.min(10, Math.round(+out.score||0)));
  return res.status(200).json(out);
}
