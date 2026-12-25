/* Turing Viva Portal — Vercel serverless proxy
   Environment Variable লাগবে: GEMINI_API_KEY (viva + AI পড়ার পরামর্শ) আর
   GROQ_API_KEY (দুর্বল topic থেকে নতুন AI প্রশ্ন, mode:'weakq') —
   দুটোই Vercel Project Settings > Environment Variables-এ বসাতে হবে।
   এই file-এ key বসাবেন না। Deploy-এর পর portal URL: https://<domain>/api/viva */
const MODEL = 'gemini-3.5-flash-lite';
const GROQ_MODEL = 'openai/gpt-oss-120b';
const DAILY_LIMIT = 500;
let dayKey = '', dayCount = 0, lastByIp = {}, studyByIp = {}, studyLastByIp = {}, weakqByIp = {}, weakqLastByIp = {}, doubtByIp = {}, doubtLastByIp = {}, vsearchByIp = {}, vsearchLastByIp = {};
const VSEARCH_CATALOG=[{"id": "home", "t": "হোম", "n": "মূল পাতা"}, {"id": "syllabus", "t": "সিলেবাস", "n": "কোন কোন টপিক কভার হবে"}, {"id": "sylexp", "t": "সিলেবাস এক্সপ্লোরার", "n": "অধ্যায় ধরে পুরো সিলেবাস"}, {"id": "syljourney", "t": "সিলেবাস যাত্রা", "n": "chapter ধরে ধাপে ধাপে পথ"}, {"id": "tutorial", "t": "Topic-wise YouTube Tutorial", "n": "ছোট টপিকে ছোট ভিডিও"}, {"id": "targetlock", "t": "টার্গেট লক", "n": "লক্ষ্য ঠিক করে এগোনো"}, {"id": "written", "t": "Written পড়া", "n": "মূল ধারণা ও লিখিত উত্তর"}, {"id": "prevyear", "t": "Previous Year", "n": "Exam Wise / Chapter Wise আগের প্রশ্ন"}, {"id": "custommade", "t": "Custom Made", "n": "নিজের মতো সাজানো প্রশ্ন"}, {"id": "skim", "t": "Skim through", "n": "দ্রুত চোখ বুলিয়ে revision"}, {"id": "doubt", "t": "Doubt জিজ্ঞেস", "n": "Written card-এর নিচে doubt বাক্স খুলবে"}, {"id": "mcq", "t": "MCQ অনুশীলন", "n": "অধ্যায়ভিত্তিক ও টাইমড প্র্যাকটিস"}, {"id": "wrong", "t": "Wrong Tracking / Next Read", "n": "ভুল প্রশ্ন আবার সামনে আসে"}, {"id": "vulkhata", "t": "ভুলের খাতা", "n": "১, ৩, ৭ দিনে ভুল revision"}, {"id": "speed", "t": "স্পিড রান", "n": "৬০ সেকেন্ডে দ্রুত শেষ করা"}, {"id": "revenge", "t": "প্রতিশোধ পরীক্ষা", "n": "ভুলের বদলা পরীক্ষা দিয়ে"}, {"id": "aiweakq", "t": "দুর্বল topic থেকে AI প্রশ্ন", "n": "স্টাডি প্ল্যানের AI প্রশ্ন card-এ যাবেন"}, {"id": "flash", "t": "ফ্ল্যাশকার্ড", "n": "ঝটপট মনে রাখা"}, {"id": "cloze", "t": "শূন্যস্থান পূরণ", "n": "ফাঁকা জায়গা পূরণ অনুশীলন"}, {"id": "compare", "t": "কম্পেয়ার কার্ড", "n": "পাশাপাশি তুলনা করে শেখা"}, {"id": "radar", "t": "দুর্বলতা রাডার", "n": "Self Assessment-এর নতুন feature অংশে"}, {"id": "prepmeter", "t": "প্রস্তুতির মিটার", "n": "হোমের প্রস্তুতির মিটার card-এ যাবেন"}, {"id": "plan", "t": "স্টাডি প্ল্যান", "n": "১–৭ দিনের পড়ার ছক"}, {"id": "moodplan", "t": "মুড অনুযায়ী স্টাডি প্ল্যান", "n": "স্টাডি প্ল্যানের ‘আজ মন কেমন?’ card-এ"}, {"id": "mission", "t": "আজকের মিশন", "n": "আজকের ছোট লক্ষ্য"}, {"id": "streak", "t": "স্ট্রিক", "n": "রোজ পড়ার ধারাবাহিকতা"}, {"id": "daily", "t": "দৈনিক পরীক্ষা", "n": "রোজ ছোট পরীক্ষা"}, {"id": "self", "t": "Self Assessment", "n": "তিনটা section-এ নিজেকে যাচাই"}, {"id": "recent", "t": "সাম্প্রতিক পরীক্ষার প্রশ্ন", "n": "সদ্য হওয়া পরীক্ষার প্রশ্ন"}, {"id": "circular", "t": "সাম্প্রতিক সার্কুলার ও পরীক্ষা", "n": "চাকরির খবর এক জায়গায়"}, {"id": "circplan", "t": "সার্কুলার ও countdown", "n": "সার্কুলার পাতায় তারিখ ও countdown"}, {"id": "nonit", "t": "Non-IT পরীক্ষা", "n": "ব্যাংক/BCS ধরনের পরীক্ষা অংশে"}, {"id": "nonitstudy", "t": "Non-IT পড়াশোনা", "n": "subject ধরে Non-IT পড়া অংশে"}, {"id": "viva", "t": "ভাইভা Practice", "n": "একা একা মৌখিক অনুশীলন"}, {"id": "board", "t": "Board room", "n": "আসল বোর্ডের মতো পরিবেশে session শুরু"}, {"id": "vulviva", "t": "ভুলের viva", "n": "ভাইভা পোর্টালে ভুলের viva card থেকে শুরু"}, {"id": "lab", "t": "অ্যালগরিদম ল্যাব", "n": "ভিজুয়ালাইজেশন দেখে শেখা"}, {"id": "roadmap", "t": "রোডম্যাপ", "n": "কোথা থেকে শুরু করবেন"}, {"id": "voicesearch", "t": "ভয়েস সার্চ", "n": "concept বললেই সাজেশন"}, {"id": "guide", "t": "Guide", "n": "সব feature-এর নির্দেশিকা"}, {"id": "account", "t": "Account / Sync", "n": "অ্যাকাউন্ট ও sync"}, {"id": "blog", "t": "Blog", "n": "লেখালেখি"}, {"id": "badge", "t": "ব্যাজ গ্যালারি", "n": "Account-এর ব্যাজ গ্যালারিতে যাবেন"}, {"id": "logic", "t": "Logic Puzzle", "n": "যুক্তির ধাঁধা"}, {"id": "exam", "t": "পরীক্ষা", "n": "মডেল টেস্ট দিয়ে যাচাই"}, {"id": "prog", "t": "Programming", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "oop", "t": "OOP", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "ds", "t": "Data Structure", "n": "ডেটা সাজানো ও রাখার নিয়ম"}, {"id": "algo", "t": "Algorithm", "n": "অ্যালগরিদম ও complexity"}, {"id": "dbms", "t": "DBMS / SQL", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "os", "t": "Operating System", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "net", "t": "Networking", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "web", "t": "Web Development", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "se", "t": "Software Engineering", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "compiler", "t": "Compiler", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "discrete", "t": "Discrete Mathematics", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "digital", "t": "Digital Logic", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "micro", "t": "Microprocessor", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "ai", "t": "AI / Machine Learning", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "security", "t": "Cyber Security", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "cloud", "t": "Cloud Computing", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "ict", "t": "ICT", "n": "সিলেবাসে এই অধ্যায় খুলবে"}, {"id": "bankit", "t": "Bank IT", "n": "ব্যাংকের IT প্রশ্ন"}];
export const config = { api: { bodyParser: { sizeLimit: '8mb' } } };
export const maxDuration = 60; /* z272: Gemini retry শেষ হওয়ার সময় */
function parseJsonLoose(text){
  if(!text)return null;
  try{return JSON.parse(text)}catch{}
  const a=text.indexOf('{'),b=text.lastIndexOf('}');
  if(a>=0&&b>a){try{return JSON.parse(text.slice(a,b+1))}catch{}}
  return null;
}
function normResult(r){
  r=(r&&typeof r==='object')?r:{};
  return {score:Math.max(0,Math.min(10,Math.round(+r.score||0))),
    correct:Array.isArray(r.correct)?r.correct.map(String):[],
    missing:Array.isArray(r.missing)?r.missing.map(String):[],
    feedback:String(r.feedback||'')};
}
/* Gemini মাঝে মাঝে 503 (overloaded) দেয় — একবারেই ব্যর্থ না হয়ে
   ছোট বিরতিতে মোট ৩বার চেষ্টা (2026-12-21: omega-তে 503-এর পর
   পরের request-এই 200 এসেছে, client-এ 'সংযোগের সমস্যা' দেখাচ্ছিল)। */
async function geminiFetch(bodyObj){
  let lastErr=null;
  for(let attempt=0;attempt<3;attempt++){
    if(attempt)await new Promise(r=>setTimeout(r,attempt*350)); /* z137: retry বিরতি ছোট, evaluation দ্রুত */
    try{
      const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+MODEL+':generateContent',{
        method:'POST',signal:AbortSignal.timeout(18000), /* z272: 3 attempt মিলে client 60s-এর ভেতরে */
        headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},
        body:JSON.stringify(bodyObj)});
      if(r.ok)return r;
      lastErr=new Error('Gemini '+r.status);
      if(![429,500,502,503,504].includes(r.status))throw lastErr;
    }catch(e){lastErr=e;if(e&&/^Gemini (400|401|403|404)/.test(String(e.message||'')))throw e;}
  }
  throw lastErr||new Error('Gemini ব্যর্থ');
}
async function geminiEval(items){
  const parts=[{text:'তুমি একজন বাংলা ভাইভা পরীক্ষক। নিচে '+items.length+'টা প্রশ্নের উত্তর দেওয়া হলো। প্রতিটার মূল্যায়ন শুধু তার Model উত্তরের point-গুলোর সঙ্গে মিলিয়ে করো: যে point ঠিক বলেছে তার নম্বর, আংশিক হলে আংশিক, Model উত্তরের বাইরের তথ্যে বাড়তি নম্বর নয়, ভুল তথ্য missing-এ উল্লেখ করো। Voice থাকলে শুনে, লিখিত থাকলে পড়ে মূল্যায়ন করো। শুধু JSON, এই ক্রমে '+items.length+'টা ফল: {"results":[{"score":0-10,"correct":["ঠিক point, সর্বোচ্চ ৪টা"],"missing":["বাদ point, সর্বোচ্চ ৪টা"],"feedback":"বাংলায় ১-২ লাইন"}]}'}];
  items.forEach((it,i)=>{
    parts.push({text:'\n--- উত্তর '+(i+1)+' ---\nপ্রশ্ন: '+String(it.question||'')+'\nModel উত্তর: '+String(it.modelAnswer||'')+(it.typedText?'\nলিখিত উত্তর: '+String(it.typedText):'\n(উত্তর voice-এ, পরের audio-তে)')});
    if(it.audioBase64)parts.push({inlineData:{mimeType:(it.mimeType||'audio/webm').split(';')[0],data:it.audioBase64}});
  });
  const r=await geminiFetch({contents:[{parts}],generationConfig:{responseMimeType:'application/json', temperature:0,maxOutputTokens:384}});
  const j=await r.json();
  const text=j.candidates?.[0]?.content?.parts?.map(x=>x.text||'').join('')||'';
  const out=parseJsonLoose(text);
  const results=out&&Array.isArray(out.results)?out.results:null;
  if(!results||results.length!==items.length)throw new Error('Gemini batch shape');
  return results.map(normResult);
}
/* মূল্যায়ন শুধু Gemini (SUBRATA 2026-12-19): batch-এর আকার
   ভুল এলে একই request-এই প্রতিটা আলাদা Gemini call-এ
   মূল্যায়ন — শূন্য নম্বরের ভুয়া ফল নয়। Groq এখানে নয়,
   Groq শুধু doubt/weak-topic-এর জন্য। */
async function evaluateItems(items){
  if(!process.env.GEMINI_API_KEY)throw new Error('GEMINI_API_KEY বসানো হয়নি');
  try{return await geminiEval(items)}catch(e){
    if(items.length>1)
      return Promise.all(items.map(it=>geminiEval([it]).then(r=>r[0])));
    throw e;
  }
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  const isVsearchGet = req.method === 'GET' && req.query && req.query.mode === 'vsearch';
  if (req.method !== 'POST' && !isVsearchGet) return res.status(405).json({error:'POST only'});
  const today = new Date().toISOString().slice(0,10);
  if (dayKey !== today) { dayKey = today; dayCount = 0; lastByIp = {}; studyByIp = {}; studyLastByIp = {}; weakqByIp = {}; weakqLastByIp = {}; doubtByIp = {}; doubtLastByIp = {}; vsearchByIp = {}; vsearchLastByIp = {}; }
  const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const now = Date.now();
  let body = {};
  if (isVsearchGet) body = {mode:'vsearch', query:String(req.query.q || ''), catalog:VSEARCH_CATALOG};
  else if (typeof req.body === 'string') { try { body = JSON.parse(req.body || '{}'); } catch { body = {}; } }
  else body = req.body || {};
  const isStudy = body.mode === 'study';
  const isWeakQ = body.mode === 'weakq';
  if (isWeakQ) {
    /* দুর্বল topic থেকে নতুন প্রশ্ন: Groq (SUBRATA 2026-12-17) — Gemini pool ছোঁয় না।
       সীমা: দিনে ৪ সেট/IP, দুই সেটের মাঝে ১০ মিনিট gap। */
    if (!process.env.GROQ_API_KEY) return res.status(500).json({error:'GROQ_API_KEY বসানো হয়নি — Vercel Environment Variables-এ বসান'});
    if ((weakqByIp[ip] || 0) >= 4) return res.status(429).json({error:'আজকের নতুন AI প্রশ্নের সীমা (৪ সেট) শেষ, কাল আবার'});
    if (weakqLastByIp[ip] && now - weakqLastByIp[ip] < 600000) return res.status(429).json({error:'দুই সেটের মাঝে ১০ মিনিট gap রাখুন'});
    const prompt = 'তুমি একজন বাংলা ICT শিক্ষক, বাংলাদেশের সরকারি চাকরির IT পরীক্ষার প্রশ্নকর্তা। একজন শিক্ষার্থীর দুর্বল topic-এর হিসাব (attempted=উত্তর দিয়েছে, acc=সঠিক %, nr=Next Read-এ ভুল, book=ভুলের খাতায়): ' +
      JSON.stringify((body.topics || []).slice(0, 8)) +
      '\nবারবার ভুল হওয়া কিছু প্রশ্ন (এগুলো হুবহু নকল করবে না, শুধু দুর্বল concept বুঝতে): ' + JSON.stringify((body.wrongSample || []).slice(0, 15)) +
      '\nসবচেয়ে দুর্বল topic-গুলো ধরে একদম নতুন ৫টা MCQ বানাও, পরীক্ষার মানের, প্রতিটায় ৪টা option, একটাই সঠিক উত্তর, ভুল option-গুলো যেন বিশ্বাসযোগ্য হয়। প্রশ্ন বাংলা/English মিশিয়ে প্রশ্নব্যাংকের ধরনে লেখো। শুধু JSON দাও: {"questions":[{"topic":"topic-এর নাম","q":"প্রশ্ন","options":["A","B","C","D"],"answer":0,"explain":"বাংলায় ১-২ লাইনে কেন এটাই ঠিক"}]} — answer হলো সঠিক option-এর index (0-3)।';
    const gr = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer ' + process.env.GROQ_API_KEY},
      body: JSON.stringify({model:GROQ_MODEL, temperature:0.7, response_format:{type:'json_object'},
        messages:[{role:'user', content:prompt}]})
    });
    if (!gr.ok) return res.status(502).json({error:'Groq '+gr.status});
    weakqByIp[ip] = (weakqByIp[ip] || 0) + 1; weakqLastByIp[ip] = now;
    const gj = await gr.json();
    const gtext = gj.choices?.[0]?.message?.content || '{}';
    let gout; try { gout = JSON.parse(gtext); } catch { gout = {}; }
    const qs = (Array.isArray(gout.questions) ? gout.questions : []).filter(q =>
      q && typeof q.q === 'string' && q.q.trim() && Array.isArray(q.options) && q.options.length === 4 &&
      q.options.every(o => typeof o === 'string' && o.trim()) &&
      Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4
    ).slice(0, 5).map(q => ({topic:String(q.topic||''), q:q.q, options:q.options, answer:q.answer, explain:String(q.explain||'')}));
    if (qs.length < 3) return res.status(502).json({error:'প্রশ্ন তৈরি হয়নি — একটু পরে আবার চেষ্টা করুন'});
    return res.status(200).json({questions: qs});
  }
  if (body.mode === 'doubt') {
    /* Doubt জিজ্ঞেস: Groq (SUBRATA 2026-12-17) — Gemini pool ছোঁয় না।
       সীমা: দিনে ৫০টা/IP, দুটোর মাঝে ৩০ সেকেন্ড gap। */
    if (!process.env.GROQ_API_KEY) return res.status(500).json({error:'GROQ_API_KEY বসানো হয়নি — Vercel Environment Variables-এ বসান'});
    const doubt = String(body.doubt || '').trim().slice(0, 1000);
    if (!doubt) return res.status(400).json({error:'আগে doubt-টা লিখুন বা বলুন'});
    if ((doubtByIp[ip] || 0) >= 50) return res.status(429).json({error:'আজকের doubt-এর সীমা (৫০টা) শেষ, কাল আবার'});
    if (doubtLastByIp[ip] && now - doubtLastByIp[ip] < 30000) return res.status(429).json({error:'দুটো doubt-এর মাঝে ৩০ সেকেন্ড gap রাখুন'});
    const prompt = 'তুমি একজন বাংলা ICT শিক্ষক, বাংলাদেশের সরকারি চাকরির IT পরীক্ষার জন্য পড়াও। একজন শিক্ষার্থী একটা doubt জিজ্ঞেস করেছে। ' +
      'সহজ বাংলায় (দরকারি English term English-এই রেখে) ধাপে ধাপে বুঝিয়ে দাও: মূল ধারণা, কেন এমন হয়, একটা ছোট উদাহরণ, আর পরীক্ষায় মনে রাখার কৌশল। ' +
      'উত্তর ৬-১০ লাইনের মধ্যে রাখো, বাড়তি কথা নয়। শুধু JSON দাও: {"answer":"বাংলায় ব্যাখ্যা"}' +
      '\nশিক্ষার্থীর doubt: ' + doubt;
    const gr = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer ' + process.env.GROQ_API_KEY},
      body: JSON.stringify({model:GROQ_MODEL, temperature:0.4, response_format:{type:'json_object'},
        messages:[{role:'user', content:prompt}]})
    });
    if (!gr.ok) return res.status(502).json({error:'Groq '+gr.status});
    doubtByIp[ip] = (doubtByIp[ip] || 0) + 1; doubtLastByIp[ip] = now;
    const gj = await gr.json();
    const gtext = gj.choices?.[0]?.message?.content || '{}';
    let gout; try { gout = JSON.parse(gtext); } catch { gout = {}; }
    const answer = String(gout.answer || '').trim();
    if (!answer) return res.status(502).json({error:'উত্তর তৈরি হয়নি — একটু পরে আবার চেষ্টা করুন'});
    return res.status(200).json({answer});
  }
  if (body.mode === 'vsearch') {
    /* Voice conceptual search: Groq semantic সাজেশন (z144) — Gemini pool ছোঁয় না।
       Client আগে free fuzzy চালায়, দুর্বল হলেই এখানে আসে।
       সীমা: দিনে ৩০টা/IP, দুটোর মাঝে ১০ সেকেন্ড gap।
       z164: max_tokens 300-এ reasoning+৫টা বাংলা why JSON শেষ হতো না,
       Groq json_validate_failed 400 দিত — 1500 + reasoning low। */
    if (!process.env.GROQ_API_KEY) return res.status(500).json({error:'GROQ_API_KEY বসানো হয়নি — Vercel Environment Variables-এ বসান'});
    const query = String(body.query || '').trim().slice(0, 300);
    if (!query) return res.status(400).json({error:'আগে concept-টা বলুন বা লিখুন'});
    if ((vsearchByIp[ip] || 0) >= 30) return res.status(429).json({error:'আজকের AI search সাজেশনের সীমা (৩০টা) শেষ, কাল আবার'});
    if (vsearchLastByIp[ip] && now - vsearchLastByIp[ip] < 3000) return res.status(429).json({error:'দুটো AI search-এর মাঝে একটু gap রাখুন'});
    const catalog = (Array.isArray(body.catalog) ? body.catalog : []).slice(0, 80)
      .map(c => ({id:String(c.id||'').slice(0,40), t:String(c.t||'').slice(0,80), n:String(c.n||'').slice(0,120)}))
      .filter(c => c.id && c.t);
    if (!catalog.length) return res.status(400).json({error:'catalog নেই'});
    const prompt = 'তুমি Turing IT Job Solution app-এর search সহকারী। শিক্ষার্থী topic-এর নাম না জেনে concept বলেছে (বাংলা/English মিশিয়ে হতে পারে)। ' +
      'নিচের catalog থেকে সবচেয়ে মিলে এমন সর্বোচ্চ ৫টা বেছে দাও, মিলের ক্রমে। catalog-এর বাইরের কিছু বানাবে না। ' +
      'প্রতিটার why বাংলায় এক লাইন: কেন এখানে গেলে তার কাজ হবে। শুধু JSON: {"suggestions":[{"id":"catalog id","why":"এক লাইন"}]}' +
      '\nশিক্ষার্থী বলেছে: ' + query + '\ncatalog: ' + JSON.stringify(catalog);
    const gr = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer ' + process.env.GROQ_API_KEY},
      body: JSON.stringify({model:GROQ_MODEL, temperature:0.2, max_tokens:1500, reasoning_effort:'low', response_format:{type:'json_object'},
        messages:[{role:'user', content:prompt}]})
    });
    if (!gr.ok) return res.status(502).json({error:'Groq '+gr.status});
    vsearchByIp[ip] = (vsearchByIp[ip] || 0) + 1; vsearchLastByIp[ip] = now;
    const gj = await gr.json();
    const gtext = gj.choices?.[0]?.message?.content || '{}';
    let gout; try { gout = JSON.parse(gtext); } catch { gout = {}; }
    const ids = new Set(catalog.map(c => c.id));
    const suggestions = (Array.isArray(gout.suggestions) ? gout.suggestions : [])
      .filter(x => x && ids.has(String(x.id)))
      .slice(0, 5).map(x => ({id:String(x.id), why:String(x.why||'').slice(0,160)}));
    return res.status(200).json({suggestions, usage: gj.usage || null});
  }
  if (body.mode === 'batch') {
    /* Batch মূল্যায়ন: জমা থাকা সর্বোচ্চ ৫টা উত্তর একটাই
       request-এ একসাথে, pool হিসেবে ১টা, বাড়তি অপেক্ষা নয়। */
    if (dayCount >= DAILY_LIMIT) return res.status(429).json({error:'আজকের ৫০০ মূল্যায়নের সীমা শেষ, কাল আবার'});
    const items = (Array.isArray(body.items) ? body.items : []).slice(0, 5);
    if (!items.length) return res.status(400).json({error:'batch-এ কোনো উত্তর নেই'});
    try {
      const results = await evaluateItems(items);
      dayCount++; lastByIp[ip] = now;
      return res.status(200).json({results});
    } catch (e) { return res.status(502).json({error:String(e.message||e)}); }
  }
  if (dayCount >= DAILY_LIMIT) return res.status(429).json({error:'আজকের ৫০০ মূল্যায়নের সীমা শেষ, কাল আবার'});
  if (isStudy) {
    if ((studyByIp[ip] || 0) >= 8) return res.status(429).json({error:'আজকের AI পরামর্শের সীমা (৮টা) শেষ, কাল আবার'});
    if (studyLastByIp[ip] && now - studyLastByIp[ip] < 3600000) return res.status(429).json({error:'প্রতি ১ ঘণ্টায় একটা করে AI পরামর্শ'});
  }
  /* Board/follow-up মূল্যায়নে কোনো ২ মিনিটের server gap নেই
     (SUBRATA: প্রশ্ন-উত্তর back-to-back) — আগের 110s/IP সীমাটাই
     পরপর মূল্যায়ন আটকে দিত। Pool সীমা client-এ দিনে ৩০। */
  if (!isStudy) {
    try {
      const results = await evaluateItems([{question:body.question,modelAnswer:body.modelAnswer,
        typedText:body.typedText,audioBase64:body.audioBase64,mimeType:body.mimeType}]);
      dayCount++; lastByIp[ip] = now;
      return res.status(200).json(results[0]);
    } catch (e) { return res.status(502).json({error:String(e.message||e)}); }
  }
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({error:'GEMINI_API_KEY বসানো হয়নি'});
  const prompt = isStudy
    ? 'তুমি একজন বাংলা ICT শিক্ষক। একজন শিক্ষার্থীর topic অনুযায়ী হিসাব (attempted=উত্তর দিয়েছে, acc=সঠিক %, nr=Next Read-এ ভুল, book=ভুলের খাতায়): ' +
      JSON.stringify((body.topics || []).slice(0, 8)) +
      '\nবারবার ভুল হওয়া কিছু প্রশ্ন: ' + JSON.stringify((body.wrongSample || []).slice(0, 15)) +
      '\nবিশ্লেষণ করে শুধু JSON দাও: {"weakConcepts":["দুর্বল concept ৩-৫টা"],"whyWrong":["কেন ভুল হচ্ছে, ২-৩টা কারণ"],"advice":"আজ কীভাবে পড়বে, বাংলায় ২-৩ লাইন"}'
    : 'তুমি একজন বাংলা ভাইভা পরীক্ষক। প্রশ্ন: ' + (body.question||'') +
    '\nModel উত্তর: ' + (body.modelAnswer||'') +
    '\nশিক্ষার্থী বাংলায় voice-এ (বা লিখে) উত্তর দিয়েছে। শুনে/পড়ে মূল্যায়ন করো। মূল্যায়নের একমাত্র ভিত্তি উপরের Model উত্তর — ওই উত্তরের point-গুলোর সঙ্গে মিলিয়ে moderate করো: যে point ঠিক বলেছে তার নম্বর দাও, আংশিক ঠিক হলে আংশিক নম্বর, Model উত্তরের বাইরের তথ্যের জন্য বাড়তি নম্বর দিও না, ভুল তথ্য বললে তা missing-এ উল্লেখ করো।' +
    (body.typedText ? '\nলিখিত উত্তর: ' + body.typedText : '') +
    '\nশুধু JSON: {"score":0-10,"correct":["ঠিক point, সর্বোচ্চ ৪টা, ছোট করে"],"missing":["বাদ point, সর্বোচ্চ ৪টা, ছোট করে"],"feedback":"বাংলায় ১-২ লাইন"}';
  const parts = [{text: prompt}];
  if (body.audioBase64) parts.push({inlineData:{mimeType: (body.mimeType || 'audio/webm').split(';')[0], data: body.audioBase64}});
  let r;
  try { r = await geminiFetch({contents:[{parts}], generationConfig:{responseMimeType:'application/json',temperature:0.2}}); }
  catch (e) { return res.status(502).json({error:String(e.message||e)}); }
  dayCount++; if (isStudy) { studyByIp[ip] = (studyByIp[ip] || 0) + 1; studyLastByIp[ip] = now; } else lastByIp[ip] = now;
  const j = await r.json();
  const text = j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('') || '{}';
  let out; try { out = JSON.parse(text); } catch { out = {score:0,correct:[],missing:[],feedback:text}; }
  if (!isStudy) out.score = Math.max(0, Math.min(10, Math.round(+out.score||0)));
  return res.status(200).json(out);
}
