// Website splash. Put turing-splash.html next to this file.
(function(){
  try{ if(sessionStorage.getItem('turingSplash'))return; sessionStorage.setItem('turingSplash','1'); }catch(e){}
  var f=document.createElement('iframe'), src=document.currentScript.src;
  f.src=new URL('turing-splash.html',src).href;
  f.title='Turing IT Job Solution';
  f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#020b17;transition:opacity .4s';
  function close(){ f.style.opacity=0; setTimeout(function(){f.remove()},400); removeEventListener('message',onMsg); }
  function onMsg(e){ if(e.source===f.contentWindow && e.data==='turing-splash-done')close(); }
  addEventListener('message',onMsg);
  setTimeout(close,7000); // safety: never block the site
  document.body.appendChild(f);
})();
