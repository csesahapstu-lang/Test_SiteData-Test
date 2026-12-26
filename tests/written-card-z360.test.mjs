import test from 'node:test';import assert from 'node:assert';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
const seg=b.slice(b.indexOf('/* z360 Written'));
assert.ok(seg.length>1000,'segment present');
assert.ok(seg.includes('#0a5f47')&&seg.includes('border-radius:28px'),'green header design');
class El{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.className='';this._text='';this.dataset={};this.id='';}
 get classList(){const s=this;return{add(c){s.className=(s.className+' '+c).trim()}}}
 appendChild(c){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);c.parentNode=this;this.children.push(c);return c}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this)}
 set textContent(v){this._text=v;this.children=[]}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set innerHTML(v){this._html=v;this._text=String(v).replace(/<[^>]+>/g,'')}
 get innerHTML(){return this._html||''}
 matches(sel){
  if(sel==='button')return this.tagName==='BUTTON';
  if(sel==='button[data-act]')return this.tagName==='BUTTON'&&!!this.dataset.act;
  if(sel==='button[data-act="show"]')return this.tagName==='BUTTON'&&this.dataset.act==='show';
  if(sel.startsWith('.'))return this.className.split(' ').includes(sel.slice(1));
  return false;}
 querySelectorAll(sel){
  if(sel==='#list .q')return this._cards||[];
  const out=[];const walk=e=>e.children.forEach(c=>{if(c.matches(sel))out.push(c);walk(c)});walk(this);return out;}
 querySelector(sel){
  if(sel==='.qmeta .lv'){const q=this.querySelector('.qmeta');return q?q.querySelector('.lv'):null}
  return this.querySelectorAll(sel)[0]||null;}
}
function mk(tag,cls,text,act){const e=new El(tag);e.className=cls||'';e._text=text||'';if(act)e.dataset.act=act;return e}
test('written card screenshot design, handlers preserved',()=>{
 const list=new El('div');list.id='list';
 const card=mk('div','q');list.appendChild(card);
 const star=mk('button','sqs','','star');card.appendChild(star);
 card.appendChild(mk('span','n','QUESTION 1'));
 const meta=mk('div','qmeta');meta.appendChild(mk('span','cm','অধ্যায় ১'));
 meta.appendChild(mk('span','lv','মাঝারি'));
 meta.appendChild(mk('span','tm','⏱ 57সে'));
 const lr=mk('span','lrs','Last Read: 25 Dec, 11:48 PM');meta.appendChild(lr);
 card.appendChild(meta);
 card.appendChild(mk('div','qt','Differentiate between system software...'));
 const chips=mk('div','chips');chips.appendChild(mk('button','tag','#fundamentals','tag'));card.appendChild(chips);
 const show=mk('button','','উত্তর দেখান / লুকান','show');card.appendChild(show);
 const bar=mk('div','bar');
 const read=mk('button','o','পড়া হয়েছে মার্ক করুন','read');
 const rev=mk('button','rv o','🔁 রিভিশন মার্ক','rev');
 const ev=mk('button','o','📅 Event','evmark');
 const share=mk('button','o','📤 শেয়ার','share');
 [read,rev,ev,share].forEach(x=>bar.appendChild(x));card.appendChild(bar);
 const doubt=mk('button','','❓ Doubt জিজ্ঞেস');card.appendChild(doubt);
 const document={head:new El('head'),body:new El('body'),createElement:t=>new El(t),addEventListener(){},
  querySelectorAll:sel=>sel==='#list .q'?[card]:[]};
 vm.runInNewContext(seg,{document,window:{addEventListener(){}},setTimeout,console});
 assert.equal(card.querySelector('.n').textContent,'প্রশ্ন ১');
 assert.equal(meta.querySelector('.lv').textContent,'●●○ মাঝারি');
 assert.equal(show.textContent,'উত্তর দেখান  ⌄');
 assert.deepEqual(bar.children.map(x=>x.dataset.act||'doubt'),['read','rev','evmark','share','doubt']);
 assert.ok(read.innerHTML.includes('wcic')&&read.textContent.includes('পড়া হয়েছে'));
 assert.ok(rev.textContent.includes('রিভিশন')&&ev.textContent.includes('Event')&&share.textContent.includes('শেয়ার'));
 assert.ok(doubt.className.includes('wcdoubt')&&doubt.textContent.includes('Doubt'));
 const last=card.children[card.children.length-1];
 assert.equal(last.className,'wclast');
 assert.equal(last.textContent,'শেষ পড়া: 25 Dec, 11:48 PM');
 assert.equal(star.dataset.act,'star','star handler untouched');
});
