/* সাময়িক: ঠিকানার শেষে ?debug=1 দিলেই শুধু চলে। কোনো বাড়তি read/write নেই। */
(function(){
  if(!/[?&]debug=1/.test(location.search))return;
  var lines=[],box,t0=Date.now();
  function log(s){
    lines.push(((Date.now()-t0)/1000).toFixed(1)+'s '+String(s).slice(0,220));
    if(lines.length>40)lines.splice(3,1);
    if(!document.body)return;
    if(!box){box=document.createElement('pre');box.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:55vh;overflow:auto;margin:0;padding:8px;z-index:2147483647;background:#000;color:#0f0;font:11px/1.4 monospace;white-space:pre-wrap;word-break:break-all';document.body.appendChild(box)}
    box.textContent=lines.join('\n');
  }
  var of=window.fetch;
  window.fetch=function(u,o){
    var url=String((u&&u.url)||u),p=of.apply(this,arguments);
    if(url.indexOf('/api/chunk')<0)return p;
    var path='';try{path=JSON.parse(o.body).path}catch(e){}
    log('→ '+path);
    p.then(function(r){
      r.clone().json().then(function(j){log(r.status+' '+path+(r.ok?(j.data?' ok':' data ফাঁকা'):' '+j.error))},function(){log(r.status+' '+path)});
    },function(e){log('FAIL '+path+' '+e.message)});
    return p;
  };
  addEventListener('error',function(e){log('error: '+e.message)});
  addEventListener('unhandledrejection',function(e){var r=e.reason;log('reject: '+((r&&(r.code||r.message))||r))});
  ['warn','error'].forEach(function(k){var f=console[k];console[k]=function(){log(k+': '+[].join.call(arguments,' '));return f.apply(console,arguments)}});
  [3,10,30].forEach(function(s){setTimeout(function(){
    var c=window.ITQA_CLOUD||{};
    log('STATE ver='+window.__ITQA_VER+' source='+window.ITQA_DATA_SOURCE+' gate='+window.ITQA_CHUNK_GATE_URL+' loader='+typeof window.ITQA_DATA_LOADER+' uid='+(c.uid||c.user?'আছে':'নেই')+' ready='+window.__qReady);
  },s*1000)});
})();
