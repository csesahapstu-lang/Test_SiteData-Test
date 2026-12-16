/* 🎤 ভাইভা পোর্টাল — ১০টা written প্রশ্ন, প্রতি ৩ মিনিটে একটা, voice উত্তরে Gemini মূল্যায়ন (proxy দিয়ে) */
(function(){
'use strict';
var COOLDOWN=180000, DAILY_CAP=50, SESSION_Q=10, MAX_REC=120000;
function dayNum(now){return Math.floor(((now==null?Date.now():now)+216e5)/86400000)}
function rateState(now){var s;try{s=JSON.parse(localStorage.getItem('itqa_viva')||'null')}catch(e){}
 if(!s||s.day!==dayNum(now))s={day:dayNum(now),count:0,lastAt:0};
 return s}
function canAttend(now){var s=rateState(now);
 if(s.count>=DAILY_CAP)return{ok:false,reason:'daily',wait:0,count:s.count};
 var wait=s.lastAt+COOLDOWN-now;
 if(wait>0)return{ok:false,reason:'cooldown',wait:wait,count:s.count};
 return{ok:true,wait:0,count:s.count}}
function markAttend(now){var s=rateState(now);s.count++;s.lastAt=now;
 try{localStorage.setItem('itqa_viva',JSON.stringify(s))}catch(e){}return s}
function demoScore(text,model){ /* demo only: keyword overlap, NOT AI */
 var words={};String(model||'').toLowerCase().split(/[^a-z0-9\u0980-\u09FF]+/).forEach(function(w){if(w.length>3)words[w]=1});
 var keys=Object.keys(words),hit=0,t=String(text||'').toLowerCase();
 keys.forEach(function(w){if(t.indexOf(w)>-1)hit++});
 var pct=keys.length?hit/keys.length:0;
 return{score:Math.max(0,Math.min(10,Math.round(pct*14))),demo:true,
  correct:hit?['কিছু মূল শব্দ মিলেছে (demo হিসাব)']:[],
  missing:['আসল Gemini মূল্যায়ন সংযোগ বাকি — এটা শুধু demo keyword হিসাব'],
  feedback:'Demo মূল্যায়ন: model উত্তরের মূল শব্দের সঙ্গে মিল দেখে নম্বর। Gemini সংযোগ হলে বাংলা voice শুনে সত্যিকারের মূল্যায়ন হবে।'}}
if(typeof document==='undefined'){if(typeof module!=='undefined'&&module.exports)module.exports={canAttend:canAttend,markAttend:markAttend,rateState:rateState,demoScore:demoScore,COOLDOWN:COOLDOWN,DAILY_CAP:DAILY_CAP};return}
function bn(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[+d]})}
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function strip(x){var d=document.createElement('div');d.innerHTML=String(x||'');return d.textContent||''}
function en(){return typeof LANG!=='undefined'&&LANG==='en'}
var DEFAULT_PROXY='https://csesahapstu-lang-testsitedata-test.vercel.app/api/viva';
function proxyUrl(){try{return localStorage.getItem('turingVivaProxy')||DEFAULT_PROXY}catch(e){return DEFAULT_PROXY}}
var ov=null,tick=null,rec=null,chunks=[],stream=null,recStart=0;
function stopRec(){if(rec&&rec.state!=='inactive')try{rec.stop()}catch(e){}
 if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}}
function close(){if(tick){clearInterval(tick);tick=null}stopRec();if(ov){ov.remove();ov=null}}
function open(title,html){close();ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:18px 10px';
 ov.innerHTML='<div style="background:var(--card,#fff);color:var(--fg,#111);border-radius:16px;max-width:640px;width:100%;padding:18px">'+
 '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">'+esc(title)+'</b>'+
 '<button type="button" id="vpX" style="border:none;background:none;font-size:20px;cursor:pointer;color:inherit">✕</button></div>'+
 '<div id="vpBody" style="margin-top:10px;line-height:1.65">'+html+'</div></div>';
 document.body.appendChild(ov);ov.querySelector('#vpX').onclick=close;
 ov.onclick=function(e){if(e.target===ov)close()};
 return ov.querySelector('#vpBody')}
function pickQuestions(){var pool=(typeof DB!=='undefined'&&Array.isArray(DB)?DB:[]).filter(function(x){return x&&x.q&&x.a});
 var out=[],seen={},guard=0;
 while(out.length<SESSION_Q&&guard++<500&&pool.length){var x=pool[Math.floor(Math.random()*pool.length)];
  var k=x.id||x.q;if(!seen[k]){seen[k]=1;out.push(x)}}
 return out}
function fmtWait(ms){var s=Math.ceil(ms/1000);return bn(Math.floor(s/60))+':'+bn(('0'+(s%60)).slice(-2))}
function openPortal(){
 var qs=pickQuestions(),idx=0,results=[],audioBlob=null;
 var body=open(en()?'🎤 Viva Portal':'🎤 ভাইভা পোর্টাল','<div id="vpMain"></div>');
 var main=body.querySelector('#vpMain');
 function settingsHtml(){var p=proxyUrl();
  return '<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">⚙️ Gemini সংযোগ '+(p?'✅':'⚠️ বাকি')+'</summary>'+
  (p?'<p style="font-size:13px">Gemini সংযুক্ত ✅ (default server)। বদলাতে নতুন URL বসান।</p>':'<p style="font-size:13px">⚠️ <b>Gemini সংযোগ বাকি</b> — এখন demo মূল্যায়ন চলবে (আসল AI না)। সংযোগের জন্য Cloudflare Worker বসিয়ে তার URL এখানে দিন। API key কখনো এই app-এ বসাবেন না, শুধু Worker-এর secret-এ থাকবে।</p>')+
  '<input id="vpProxy" placeholder="https://…workers.dev" value="'+esc(p)+'" style="width:100%;padding:9px;border:1.5px solid var(--border,#ccc);border-radius:10px;background:var(--bg,#fff);color:inherit">'+
  '<button type="button" id="vpSaveProxy" style="margin-top:7px;padding:8px 14px;border-radius:10px;border:none;background:var(--accent,#2563eb);color:#fff;font-weight:800;cursor:pointer">সংরক্ষণ</button></details>'}
 function bindSettings(){var b=main.querySelector('#vpSaveProxy');if(b)b.onclick=function(){
   try{localStorage.setItem('turingVivaProxy',main.querySelector('#vpProxy').value.trim())}catch(e){}render()}}
 function render(){
  if(tick){clearInterval(tick);tick=null}
  if(!qs.length){main.innerHTML='<p>'+(en()?'Questions are still loading — try again in a moment.':'প্রশ্ন লোড হচ্ছে — একটু পরে আবার চেষ্টা করুন।')+'</p>'+settingsHtml();bindSettings();return}
  if(idx>=qs.length){var tot=results.reduce(function(a,r){return a+(r.score||0)},0);
   main.innerHTML='<p style="font-size:19px"><b>🎓 ভাইভা শেষ: '+bn(tot)+'/'+bn(qs.length*10)+'</b></p>'+
   results.map(function(r,i){return '<p>'+bn(i+1)+'. '+esc(strip(qs[i].q).slice(0,80))+' — <b>'+bn(r.score)+'/১০</b>'+(r.demo?' (demo)':'')+'</p>'}).join('')+settingsHtml();bindSettings();return}
  var gate=canAttend(Date.now()),q=qs[idx];
  var head='<div style="color:var(--mut,#666);font-size:13px">প্রশ্ন '+bn(idx+1)+'/'+bn(qs.length)+' · '+esc(q.chapter||'')+' · আজ মূল্যায়ন '+bn(gate.count)+'/'+bn(DAILY_CAP)+'</div>';
  if(!gate.ok){
   main.innerHTML=head+(gate.reason==='daily'
    ?'<p>⛔ আজকের সীমা শেষ ('+bn(DAILY_CAP)+'টা মূল্যায়ন)। Gemini-এর দিনে ৫০০ request সবার জন্য বাঁচাতে এই সীমা। কাল আবার আসুন।</p>'
    :'<p>⏳ পরের প্রশ্নে attend করা যাবে <b id="vpWait">'+fmtWait(gate.wait)+'</b> পরে। প্রতি ৩ মিনিটে একটা করে — যাতে দিনে ৫০০ Gemini request-এর মধ্যে সবাই সুযোগ পায়।</p>')+settingsHtml();
   bindSettings();
   tick=setInterval(function(){var g=canAttend(Date.now()),w=main.querySelector('#vpWait');
    if(g.ok){render()}else if(w)w.textContent=fmtWait(g.wait)},1000);
   return}
  audioBlob=null;
  main.innerHTML=head+'<p><b>'+esc(strip(q.q))+'</b></p>'+
   '<p style="font-size:13px;color:var(--mut,#666)">🎙 বাংলায় voice-এ উত্তর বলুন (সর্বোচ্চ ২ মিনিট), অথবা নিচে লিখুন। জমা দিলে '+(proxyUrl()?'Gemini':'demo')+' মূল্যায়ন হবে, পরের প্রশ্ন ৩ মিনিট পর।</p>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="vpRec" style="padding:10px 16px;border-radius:11px;border:none;background:#dc2626;color:#fff;font-weight:800;cursor:pointer">🎙 রেকর্ড শুরু</button>'+
   '<span id="vpRecMsg"></span></div><div id="vpPlay"></div>'+
   '<textarea id="vpText" rows="3" placeholder="অথবা এখানে বাংলায় উত্তর লিখুন…" style="width:100%;margin-top:10px;padding:10px;border:1.5px solid var(--border,#ccc);border-radius:11px;background:var(--bg,#fff);color:inherit"></textarea>'+
   '<button type="button" id="vpSubmit" style="margin-top:9px;padding:11px 18px;border-radius:11px;border:none;background:var(--accent,#2563eb);color:#fff;font-weight:800;cursor:pointer">✔ উত্তর জমা দিন</button>'+
   '<div id="vpMsg"></div>'+settingsHtml();
  bindSettings();
  var recBtn=main.querySelector('#vpRec'),recMsg=main.querySelector('#vpRecMsg');
  recBtn.onclick=function(){
   if(rec&&rec.state==='recording'){stopRec();return}
   if(!navigator.mediaDevices||!window.MediaRecorder){recMsg.textContent='⚠️ এই browser/app-এ রেকর্ড চলে না — নিচে লিখে উত্তর দিন। App-এ mic-এর জন্য নতুন APK লাগতে পারে।';return}
   navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
    stream=st;chunks=[];rec=new MediaRecorder(st);
    rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};
    rec.onstop=function(){audioBlob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});
     recBtn.textContent='🎙 আবার রেকর্ড';recMsg.textContent='✅ রেকর্ড হয়েছে';
     main.querySelector('#vpPlay').innerHTML='<audio controls src="'+URL.createObjectURL(audioBlob)+'" style="width:100%;margin-top:8px"></audio>';
     if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}};
    rec.start();recStart=Date.now();recBtn.textContent='⏹ থামান';
    recMsg.textContent='🔴 রেকর্ড হচ্ছে…';
    setTimeout(function(){if(rec&&rec.state==='recording')stopRec()},MAX_REC);
   }).catch(function(){recMsg.textContent='⚠️ Mic permission পাওয়া যায়নি — permission দিন, অথবা নিচে লিখে উত্তর দিন। App-এ mic চালাতে নতুন APK-তে permission লাগতে পারে।'})};
  main.querySelector('#vpSubmit').onclick=function(){
   var typed=main.querySelector('#vpText').value.trim(),msg=main.querySelector('#vpMsg');
   if(!audioBlob&&!typed){msg.innerHTML='<p>আগে রেকর্ড করুন অথবা উত্তর লিখুন।</p>';return}
   var g=canAttend(Date.now());if(!g.ok){render();return}
   markAttend(Date.now()); /* rate guard: submit-এর মুহূর্তেই গোনা, ব্যর্থ হলেও cooldown থাকবে */
   msg.innerHTML='<p>⏳ মূল্যায়ন হচ্ছে…</p>';
   evaluate(q,audioBlob,typed).then(function(r){
    results[idx]=r;
    msg.innerHTML='<div style="border:1.5px solid var(--border,#ccc);border-radius:13px;padding:12px;margin-top:10px">'+
     '<b style="font-size:17px">'+(r.demo?'🧪 Demo নম্বর: ':'🎓 নম্বর: ')+bn(r.score)+'/১০</b>'+
     (r.correct&&r.correct.length?'<p>✅ ঠিক বলেছেন: '+r.correct.map(esc).join(' · ')+'</p>':'')+
     (r.missing&&r.missing.length?'<p>📌 বাদ গেছে: '+r.missing.map(esc).join(' · ')+'</p>':'')+
     '<p>'+esc(r.feedback||'')+'</p></div>'+
     '<button type="button" id="vpNext" style="margin-top:10px;padding:11px 18px;border-radius:11px;border:none;background:var(--accent,#2563eb);color:#fff;font-weight:800;cursor:pointer">'+(idx+1>=qs.length?'ফলাফল দেখুন':'পরের প্রশ্ন →')+'</button>';
    msg.querySelector('#vpNext').onclick=function(){idx++;render()};
   }).catch(function(e){msg.innerHTML='<p>⚠️ মূল্যায়ন হয়নি: '+esc(e.message||e)+' — ৩ মিনিট পর আবার চেষ্টা করুন।</p>'});
  };
 }
 function evaluate(q,blob,typed){
  var url=proxyUrl(),model=strip(q.a).slice(0,4000);
  if(!url)return Promise.resolve(demoScore(typed,model));
  function send(audioB64,mime){
   return fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question:strip(q.q),modelAnswer:model,audioBase64:audioB64||'',mimeType:mime||'',typedText:typed||''})})
   .then(function(r){if(!r.ok)throw new Error('proxy '+r.status);return r.json()})}
  if(!blob)return send('','');
  return new Promise(function(res,rej){var fr=new FileReader();
   fr.onload=function(){send(String(fr.result).split(',')[1]||'',blob.type).then(res,rej)};
   fr.onerror=rej;fr.readAsDataURL(blob)});
 }
 render();
}
function inject(){
 var sa=document.getElementById('saRoot');if(!sa||document.getElementById('vivaCard'))return;
 var card=document.createElement('div');card.id='vivaCard';
 card.style.cssText='margin:0 0 10px;padding:12px;border:1.5px solid var(--border,#ccc);border-radius:14px;background:var(--card,#fff)';
 var gate=canAttend(Date.now());
 card.innerHTML='<b>🎤 ভাইভা পোর্টাল</b> <span style="color:var(--mut,#666);font-size:13px">১০টা written প্রশ্ন · প্রতি ৩ মিনিটে একটা · বাংলা voice উত্তরে Gemini মূল্যায়ন'+(proxyUrl()?'':' · ⚠️ Gemini সংযোগ বাকি (demo চলছে)')+'</span> '+
 '<button type="button" id="vivaOpen" style="padding:8px 14px;border-radius:10px;border:none;background:var(--accent,#2563eb);color:#fff;font-weight:800;cursor:pointer">ভাইভা শুরু</button>';
 sa.insertBefore(card,sa.firstChild);
 card.querySelector('#vivaOpen').onclick=openPortal;
}
setInterval(inject,1500);setTimeout(inject,800);
window.VivaPortal={open:openPortal};
})();
