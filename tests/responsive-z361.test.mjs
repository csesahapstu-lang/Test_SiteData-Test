import test from 'node:test';import assert from 'node:assert';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
const seg=b.slice(b.indexOf('/* z361 responsive'));
assert.ok(seg.length>1500,'segment present');
class El{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.className='';this._text='';this.id='';this._html='';}
 get classList(){const s=this;return{add(c){if(!s.className.includes(c))s.className=(s.className+' '+c).trim()}}}
 appendChild(c){this.children.push(c);return c}
 set textContent(v){this._text=v} get textContent(){return this._text}
 set innerHTML(v){this._html=v} get innerHTML(){return this._html}
}
test('responsive css all widths, prep chip class, no fetch',()=>{
 const chip=new El('button');chip._text='ব্যাংক';
 chip._html='<span style="border-radius:7px"><svg></svg></span>ব্যাংক';
 const other=new El('button');other._text='লগআউট';other._html='লগআউট';
 const document={head:new El('head'),createElement:t=>new El(t),
  getElementById:id=>document.head.children.find(c=>c.id===id)||null,
  querySelectorAll:sel=>sel==='button'?[chip,other]:[],
  addEventListener(){},readyState:'complete'};
 vm.runInNewContext(seg,{document,window:{},setTimeout,console});
 const css=document.head.children[0].textContent;
 for(const m of ['max-width:720px','clamp(82px,27vw,118px)','clamp(42px,14.5vw,64px)',
  '@media (max-width:380px)','@media (min-width:700px)','@media (min-width:1100px)',
  'overflow-wrap:anywhere','box-sizing:border-box','.prep-chip-z361'])
  assert.ok(css.includes(m),'css '+m);
 assert.ok(chip.className.includes('prep-chip-z361'),'prep chip polished');
 assert.ok(!other.className.includes('prep-chip-z361'),'other untouched');
 assert.ok(!/fetch\(|getDoc|onSnapshot|setDoc/.test(seg),'no quota calls');
});
