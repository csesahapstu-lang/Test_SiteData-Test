import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs'; import vm from 'node:vm';
function load(){
  const store={itqa:JSON.stringify({read:{a:1},star:{a:2}})};
  const listeners={};
  const ctx={console,Event:class{},MutationObserver:class{observe(){}},setInterval:()=>0,clearInterval:()=>{},setTimeout:()=>0,
    localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)}},
    document:{body:null,addEventListener:(t,f)=>{listeners[t]=f},querySelectorAll:()=>[],getElementById:()=>null,createElement:()=>({style:{},querySelector:()=>null,querySelectorAll:()=>[]})}};
  ctx.window=ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(new URL('../js/event-mark.js',import.meta.url),'utf8'),ctx);
  return {ctx,store};
}
test('create/live/mark/count, itqa অন্য field অক্ষত',()=>{
  const {ctx,store}=load(); const E=ctx.TuringEvent;
  const id=E.create('ব্যাংক AD','2026-01-10'); assert.ok(id);
  assert.equal(E.live().name,'ব্যাংক AD');
  E.toggle('q1'); E.toggle('q2'); E.toggle('q1');
  assert.equal(E.count(id),1); assert.ok(E.has('q2',id)); assert.ok(!E.has('q1',id));
  const all=JSON.parse(store.itqa); assert.equal(all.read.a,1); assert.equal(all.star.a,2);
});
test('rename/remove mark-সহ যায়',()=>{
  const {ctx}=load(); const E=ctx.TuringEvent;
  const id=E.create('A',''); E.toggle('q1'); E.rename(id,'B','2026-02-01');
  assert.equal(E.live().name,'B'); assert.equal(E.live().date,'2026-02-01');
  E.remove(id); assert.equal(E.get().list.length,0); assert.equal(E.count(id),0);
});
test('দ্বিতীয় event live বদলালে mark আলাদা',()=>{
  const {ctx}=load(); const E=ctx.TuringEvent;
  const a=E.create('A',''); E.toggle('q1');
  const b=E.create('B',''); assert.equal(E.live().id,b); E.toggle('q1');
  assert.ok(E.has('q1',a)&&E.has('q1',b));
  E.setLive(a); assert.equal(E.live().id,a);
});
test('topic select: topicOk শুধু বাছা অধ্যায়, খালি হলে সব',()=>{
  const {ctx,store}=load(); const E=ctx.TuringEvent;
  const id=E.create('A','');
  assert.ok(E.topicOk(id,3));
  E.setTopics(id,[2,5]);
  assert.ok(E.topicOk(id,2)); assert.ok(!E.topicOk(id,3));
  assert.deepEqual(JSON.parse(store.itqa).ev.list[0].topics,[2,5]);
  E.setTopics(id,[]); assert.ok(E.topicOk(id,3));
});
