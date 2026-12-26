import test from 'node:test';import assert from 'node:assert';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
const seg=b.split('/*__TURING_MODULE_BREAK__*/')[0];
test('z364 segment is first chunk (design renders without last chunk)',()=>{
 assert.ok(!seg.includes('wc364css'),'no redesign css, previous design kept');
 assert.ok(seg.includes('__wc364'),'click guard in first chunk');
 assert.ok(!seg.includes('wc360css'),'no z360 design');
 assert.ok(!/fetch\(|getDoc|onSnapshot|setDoc/.test(seg),'no extra read/write');
});
class El{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.className='';this._text='';this.dataset={};this.id='';this.hidden=false;this.onclick=null}
 get classList(){const s=this;return{add(c){if(!s.className.split(' ').includes(c))s.className=(s.className+' '+c).trim()},
  remove(c){s.className=s.className.split(' ').filter(x=>x!==c).join(' ')},
  contains(c){return s.className.split(' ').includes(c)}}}
 appendChild(c){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);c.parentNode=this;this.children.push(c);return c}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this)}
 set textContent(v){this._text=String(v);this.children=[]}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 get nextElementSibling(){if(!this.parentNode)return null;const i=this.parentNode.children.indexOf(this);return this.parentNode.children[i+1]||null}
 closest(sel){
  let e=this;
  while(e){
   if(sel==='#list .q .aiDoubtBtn'&&e.classList.contains('aiDoubtBtn'))return e;
   if(sel==='#list .q button[data-act]'&&e.tagName==='BUTTON'&&e.dataset.act)return e;
   if(sel==='.q'&&e.classList.contains('q'))return e;
   e=e.parentNode;
  }
  return null;
 }
 querySelector(sel){
  const walk=e=>{for(const c of e.children){if(sel==='.qt'&&c.classList.contains('qt'))return c;const r=walk(c);if(r)return r}return null};
  return walk(this);
 }
}
function mk(tag,cls,text,act,id){const e=new El(tag);e.className=cls||'';e._text=text||'';if(act)e.dataset.act=act;if(id)e.dataset.id=id;return e}
test('written card every action click works (star/show/read/rev/event/share/doubt/tag)',()=>{
 const head=new El('head'),body=new El('body');
 const oldCss=mk('style');oldCss.id='wc360css';head.appendChild(oldCss);
 const list=mk('div');list.id='list';body.appendChild(list);
 const card=mk('div','q');list.appendChild(card);
 const star=mk('button','sqs','','star','w1-1');card.appendChild(star);
 card.appendChild(mk('div','qt','Define authentication'));
 const show=mk('button','','উত্তর দেখান','show','w1-1');card.appendChild(show);
 const ans=mk('div','a','answer');ans.hidden=true;card.appendChild(ans);
 const bar=mk('div','bar');card.appendChild(bar);
 const read=mk('button','o','পড়া হয়েছে','read','w1-1');
 const rev=mk('button','rv o','রিভিশন','rev','w1-1');
 const ev=mk('button','o','📅 BB AP 23','evmark','w1-1');
 const share=mk('button','o','শেয়ার','share','w1-1');
 const tag=mk('button','tag','#aaa','tag','aaa');
 const doubt=mk('button','o aiDoubtBtn','❓ Doubt জিজ্ঞেস');
 [read,rev,ev,share,tag,doubt].forEach(x=>bar.appendChild(x));
 let clickHandler=null;
 const document={head,body,documentElement:new El('html'),
  createElement:t=>new El(t),
  getElementById:id=>id==='wc360css'?head.children.find(c=>c.id==='wc360css')||null:null,
  addEventListener:(ev,fn)=>{if(ev==='click')clickHandler=fn}};
 const calls={save:0,render:0,share:0,event:0,doubt:0,timer:0};
 doubt.onclick=()=>{calls.doubt++};
 const ctx={document,window:{scrollY:0,scrollTo(){},
   TuringEvent:{toggle:id=>{calls.event++;assert.equal(id,'w1-1')}}},
  navigator:{},localStorage:{getItem:()=>null,setItem(){}},
  setInterval:()=>0,clearInterval(){},console,
  S:{read:{},star:{},rev:{},dis:{},time:{},rtag:{}},
  saveMarks:()=>{calls.save++},render:()=>{calls.render++},
  shareOpen:(k,id)=>{calls.share++;assert.equal(k,'w');assert.equal(id,'w1-1')},
  openAnswers:new Set(),openTimers:{},
  startTimer:()=>{calls.timer++},stopTimer(){},limitRunningTimers(){},stopAllTimers(){},
  isRev:id=>!!ctx.S.rev[id],isAutoRev:()=>false,limit:100};
 ctx.window.document=document;
 vm.runInNewContext(seg,ctx);
 assert.ok(clickHandler,'capture click handler registered');
 assert.ok(!head.children.some(c=>c.id==='wc364css'),'no redesign css injected');
 const click=el=>{let stopped=false;clickHandler({target:el,preventDefault(){},stopPropagation(){stopped=true}});assert.ok(stopped,'click captured')};
 click(star);assert.equal(ctx.S.star['w1-1'],1,'star works');
 click(show);assert.equal(ans.hidden,false,'answer opens');assert.equal(calls.timer,1,'timer starts');
 click(show);assert.equal(ans.hidden,true,'answer closes');
 click(read);assert.equal(ctx.S.read['w1-1'],1,'read works');
 click(rev);assert.equal(ctx.S.rev['w1-1'],1,'revision works');
 click(ev);assert.equal(calls.event,1,'event works');
 click(share);assert.equal(calls.share,1,'share works');
 click(doubt);assert.equal(calls.doubt,1,'doubt works');
 click(tag);assert.ok(calls.render>=4,'render after actions');
 assert.ok(calls.save>=3,'marks saved via existing path');
});
