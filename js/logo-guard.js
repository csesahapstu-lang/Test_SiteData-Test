(function(){if(window.__logoGuard244)return;window.__logoGuard244=1;
var V='?v=2026.12.25z245';
var st=document.createElement('style');
st.textContent='img.applogo{content:url(logo.svg'+V+')!important}';
document.head.appendChild(st);
function isNew(el){var src=el.getAttribute&&el.getAttribute('src')||'';return /logo\.svg|connect-logo-animated\.svg|favicon\.svg/.test(src)}
function fix(el,big){var f=big?'connect-logo-animated.svg':'logo.svg';
 el.src=f+V;try{el.style.setProperty('content','url('+f+V+')','important')}catch(e){}
 el.alt='Turing IT Job Solution';el.dataset.newlogo=1}
function scan(){
 document.querySelectorAll('img.applogo,img[class*="logo" i],img[id*="logo" i]').forEach(function(el){
  if(el.id==='agLogo'||el.dataset.anim||el.classList.contains('tsplogo'))return;
  if(!isNew(el)||!/logo\.svg/.test(el.style.content||''))fix(el,false)});
 document.querySelectorAll('canvas.turing-anim,canvas[class*="logo" i]').forEach(function(c){
  if(c.dataset.newlogo)return;c.dataset.newlogo=1;
  var i=document.createElement('img');i.className=c.className;i.id=c.id;
  i.style.cssText=c.style.cssText||'';fix(i,!!(c.closest&&c.closest('#tsp')));
  if(c.replaceWith)c.replaceWith(i)});
}
scan();new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','class']});
setInterval(scan,2000);
})();
