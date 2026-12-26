import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const b=readDat(new URL('../js/bundle.dat',import.meta.url).pathname);
const p=readDat(new URL('../js/p.dat',import.meta.url).pathname);
const seg=b.split('/*__TURING_MODULE_BREAK__*/')[0];

/* minimal DOM stub — segment + core open/close semantics */
class El{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;
  this.style={};this.attrs={};this.listeners={};this._cls=new Set();this._text='';this.id='';this.value='';}
 get className(){return [...this._cls].join(' ')}
 set className(v){this._cls=new Set(String(v).split(/\s+/).filter(Boolean))}
 get classList(){const s=this._cls;return{add:c=>s.add(c),contains:c=>s.has(c),
  toggle:(c,f)=>{f?s.add(c):s.delete(c)}}}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set textContent(v){this._text=String(v);this.children=[]}
 set innerHTML(v){this._html=v;
  for(const m of String(v).matchAll(/<button[^>]*class="([^"]+)"[^>]*data-us-filter="([^"]+)"[^>]*>([^<]*)<\/button>/g)){
   const btn=new El('button');btn.className=m[1];btn.setAttribute('data-us-filter',m[2]);btn.textContent=m[3];this.appendChild(btn);}}
 get isConnected(){let n=this;while(n.parentNode)n=n.parentNode;return n===docRoot}
 appendChild(c){c.parentNode=this;this.children.push(c);return c}
 insertBefore(c,ref){c.parentNode=this;const i=this.children.indexOf(ref);
  if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c}
 get nextSibling(){if(!this.parentNode)return null;
  return this.parentNode.children[this.parentNode.children.indexOf(this)+1]||null}
 remove(){if(this.parentNode){const i=this.parentNode.children.indexOf(this);
  if(i>=0)this.parentNode.children.splice(i,1);this.parentNode=null}}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='id')this.id=v}
 getAttribute(k){return k in this.attrs?this.attrs[k]:null}
 addEventListener(t,f,capture){(this.listeners[t]=this.listeners[t]||[]).push({f,capture:!!capture})}
 focus(){this.focused=true}
 closest(sel){let n=this;while(n){if(match(n,sel))return n;n=n.parentNode}return null}
 querySelectorAll(sel){const out=[];const walk=n=>{for(const c of n.children){
   if(match(c,sel))out.push(c);walk(c)}};walk(this);return out}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 dispatchEvent(e){e.target=e.target||this;fire(this,e);return true}
 click(){fire(this,{type:'click',target:this,preventDefault(){},stopPropagation(){this._stop=true}})}
}
function match(el,sel){
 return sel.split(',').some(s=>{s=s.trim();
  if(s.startsWith('.'))return el._cls&&el._cls.has(s.slice(1));
  if(s.startsWith('#'))return el.id===s.slice(1);
  if(s.startsWith('input'))return el.tagName==='INPUT';
  return el.tagName===s.toUpperCase();});
}
function fire(target,e){
 const path=[];let n=target;while(n){path.push(n);n=n.parentNode}
 for(const node of [...path].reverse())
  for(const l of (node.listeners[e.type]||[]))if(l.capture){l.f(e);if(e._stop)return}
 for(const node of path)
  for(const l of (node.listeners[e.type]||[]))if(!l.capture){l.f(e);if(e._stop)return}
}
const docRoot=new El('html');const head=new El('head');const body=new El('body');
docRoot.appendChild(head);docRoot.appendChild(body);
const documentStub={
 body,head,activeElement:null,
 createElement:t=>new El(t),
 getElementById:id=>{let found=null;const walk=n=>{for(const c of n.children){
   if(c.id===id)found=c;walk(c)}};walk(docRoot);return found},
 querySelector:sel=>body.querySelector(sel),
 addEventListener:(t,f,c)=>body.addEventListener(t,f,c),
};
const windowStub={ITQA_REGISTER_FEATURE(){},VoiceSearch:null,
 StudyPlan:{open(){}},GameSection:{open(){}}};
globalThis.window=windowStub;globalThis.document=documentStub;
globalThis.Event=class{constructor(type,o){this.type=type;this.bubbles=o&&o.bubbles}};
/* segment চালাও (design chunk) */
eval(seg);

/* core search open/close — p.dat-এর আসল semantics */
let overlay=null,input=null;
function coreClose(){if(overlay){overlay.remove();overlay=null}}
function coreOpen(){
 if(overlay&&!overlay.isConnected)overlay=null; /* z350 guard */
 if(overlay){input.focus();return}
 overlay=new El('div');overlay.id='modSearchOverlay';
 const card=new El('div');const headEl=new El('div');
 const label=new El('b');label.textContent='🔍 মডিউল / সেটিংস খুঁজুন';
 headEl.appendChild(label);
 input=new El('input');input.type='search';headEl.appendChild(input);
 const hint=new El('small');hint.textContent='↑↓ বেছে নিন · Enter খুলুন · Esc বন্ধ করুন';
 headEl.appendChild(hint);
 const list=new El('div');
 const r1=new El('button');r1.textContent='হোম / Dashboard মডিউল / Module';list.appendChild(r1);
 card.appendChild(headEl);card.appendChild(list);overlay.appendChild(card);
 body.appendChild(overlay);
 overlay.addEventListener('click',e=>{if(e.target===overlay)coreClose()});
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

test('click opens overlay with design, close, click reopens',async()=>{
 coreOpen();
 await sleep(120); /* watch throttle 30ms + watchSoon */
 let ov=documentStub.getElementById('modSearchOverlay');
 assert.ok(ov&&ov.isConnected,'overlay open');
 assert.ok(ov.querySelector('.us333-title'),'centered title');
 assert.strictEqual(ov.querySelectorAll('.us333-chip').length,4,'4 chips');
 assert.ok(ov.querySelector('.us333-mic'),'mic');
 assert.ok(ov.querySelector('.us333-reset'),'reset');
 const closeBtn=ov.querySelector('.us333-close');
 assert.ok(closeBtn,'close button');
 closeBtn.click();
 assert.strictEqual(documentStub.getElementById('modSearchOverlay'),null,'closed');
 assert.strictEqual(overlay,null,'core overlay reset (stale নয়)');
 coreOpen(); /* দ্বিতীয় click — আগের bug-এ এখানে কিছুই আসত না */
 await sleep(120);
 ov=documentStub.getElementById('modSearchOverlay');
 assert.ok(ov&&ov.isConnected,'reopens on second click');
 assert.ok(ov.querySelector('.us333-title'),'design on reopen');
});
test('core stale-overlay guard in p.dat',()=>{
 assert.ok(p.includes('if(overlay&&!overlay.isConnected)overlay=null;'));
});
test('segment closes via core, not bare remove',()=>{
 assert.ok(seg.includes('ov.click();if(ov.isConnected)ov.remove();'));
 assert.ok(!seg.includes('){ov.remove();return;}'));
});
