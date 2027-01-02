// Website splash. Put turing-splash.html next to this file.
(function(){
  try{ if(sessionStorage.getItem('turingSplashZ249'))return; }catch(e){}
  var src=(document.currentScript&&document.currentScript.src)||location.href;
  function start(){
    try{ sessionStorage.setItem('turingSplashZ249','1'); }catch(e){}
    var f=document.createElement('iframe');
    f.src=new URL('turing-splash.html',src).href;
    f.title='Turing IT Job Solution';
    f.className='sb-splash-frame';
    function close(){ var o=document.getElementById('tsp'); if(o)o.style.display=''; if(!f.classList.contains('sb-splash-frame-off'))f.classList.add('sb-splash-frame-off'); setTimeout(function(){f.remove()},400); removeEventListener('message',onMsg); }
    function onMsg(e){ if(e.source===f.contentWindow && e.data==='turing-splash-done')close(); }
    addEventListener('message',onMsg);
    setTimeout(close,7000);
    (document.body||document.documentElement).appendChild(f);
    function killOld(){ var o=document.getElementById('tsp'); if(o){o.style.display='none'; return true;} return false; }
    if(!killOld()){ var mo=new MutationObserver(function(){ if(killOld())mo.disconnect(); }); mo.observe(document.documentElement,{childList:true,subtree:true}); setTimeout(function(){mo.disconnect();killOld();},3000); }
  }
  if(document.body)start(); else document.addEventListener('DOMContentLoaded',start);
})();
