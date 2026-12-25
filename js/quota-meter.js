/* Admin Firestore read meter (estimate): counts this browser's Firestore
   requests today; exact total only in Firebase console. Admin Panel only. */
(function(){try{
 var KEY='turingReadMeter',LIMIT=50000;
 function today(){var d=new Date(Date.now()+6*3600e3);return d.toISOString().slice(0,10)}
 function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');if(o.d!==today())o={d:today(),n:0};return o}catch(e){return{d:today(),n:0}}}
 function bump(u){if(!u||String(u).indexOf('firestore.googleapis.com')<0)return;var o=load();o.n++;try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}render()}
 var of=window.fetch;if(of&&!window.__rmHook){window.__rmHook=1;window.fetch=function(){bump(arguments[0]&&(arguments[0].url||arguments[0]));return of.apply(this,arguments)}}
 function render(){var host=document.querySelector('.apov');if(!host)return;var el=document.getElementById('readMeter');
  if(!el){el=document.createElement('div');el.id='readMeter';el.style.cssText='margin:8px;padding:10px;border-radius:10px;background:#10162e;color:#e8ecff;font-size:14px';host.insertBefore(el,host.firstChild)}
  var o=load(),pct=Math.min(100,Math.round(o.n/LIMIT*100));
  var warn=pct>=90?' 🔴 90%+ সতর্ক':pct>=70?' 🟠 70%+ সতর্ক':'';
  el.textContent='📊 Firestore read (আনুমানিক, এই browser): আজ '+o.n.toLocaleString()+' / 50,000 ('+pct+'%)'+warn+' · Reset দুপুর ~২টা (ঢাকা) · Exact হিসাব Firebase console-এ';}
 setInterval(render,3000);
}catch(e){}})();
