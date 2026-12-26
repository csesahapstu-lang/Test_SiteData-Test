import test from 'node:test';import assert from 'node:assert';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
const seg=b.slice(b.indexOf('/* z356 Design 8'));
assert.ok(seg.length>1000,'segment present');
class El{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.className='';this._text='';this.attrs={};this.value='';}
 get firstChild(){return this.children[0]||null}
 get nextSibling(){if(!this.parentNode)return null;const i=this.parentNode.children.indexOf(this);return this.parentNode.children[i+1]||null}
 appendChild(c){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);c.parentNode=this;this.children.push(c);return c}
 insertBefore(c,ref){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);c.parentNode=this;const i=ref?this.children.indexOf(ref):-1;if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c}
 setAttribute(k,v){this.attrs[k]=v;if(k==='id')this.id=v}
 getAttribute(k){return k==='id'?this.id:(this.attrs[k]??null)}
 set textContent(v){this._text=v;this.children=[]}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ')}
 set innerHTML(v){this._html=v} get innerHTML(){return this._html||''}
 closest(sel){let e=this;while(e){if(sel.startsWith('#')&&e.id===sel.slice(1))return e;e=e.parentNode}return null}
 querySelectorAll(sel){const out=[];const walk=e=>{e.children.forEach(c=>{if(sel==='button'&&c.tagName==='BUTTON')out.push(c);if(sel==='input'&&c.tagName==='INPUT')out.push(c);walk(c)})};walk(this);return out}
 querySelector(sel){if(sel==='.sp-title')return this.children.find(c=>(c.className||'').includes('sp-title'))||null;return null}
 click(){this.clicked=(this.clicked||0)+1;if(this.onclick)this.onclick()}
}
function setup(admin){
 const byId={};
 const document={head:new El('head'),readyState:'complete',getElementById:id=>byId[id]||null,
  createElement:tag=>{const e=new El(tag);Object.defineProperty(e,'id',{get(){return e._id||''},set(v){e._id=v;byId[v]=e}});return e},addEventListener(){}};
 const acct=new El('div');acct.id='sp-account';byId['sp-account']=acct;
 const title=new El('div');title.className='sp-title';title._text='Account / Sync';acct.appendChild(title);
 const card=new El('div');acct.appendChild(card);
 const nameInp=new El('input');nameInp.setAttribute('type','text');nameInp.value='রাহিম হাসান';card.appendChild(nameInp);
 const mk=t=>{const x=new El('button');x._text=t;card.appendChild(x);return x};
 const save=mk('নাম সেভ'),photo=mk('ছবি বদলান'),sync=mk('সিঙ্ক হয়েছে'),csv=mk('CSV'),out=mk('লগআউট');
 let adminBtn=null;if(admin)adminBtn=mk('Admin Panel');
 const bodyA=new El('div');bodyA.id='stgBody-account';byId['stgBody-account']=bodyA;
 const bodyD=new El('div');bodyD.id='stgBody-data';byId['stgBody-data']=bodyD;
 const opened=[];const window={addEventListener(){},ITQA_SETTINGS:{open:t=>opened.push(t)}};
 vm.runInNewContext(seg,{window,document,setTimeout:()=>0,console,Date});
 window.__D8_BUILD();
 return {byId,acct,save,photo,sync,csv,out,adminBtn,bodyA,bodyD,nameInp,opened};
}
test('general user: design8 bottom sheet, no Admin button created',()=>{
 const s=setup(false);
 assert.ok(s.byId['d8Panel'],'panel built');
 assert.equal(s.acct.querySelectorAll('button').some(x=>/Admin Panel/.test(x.textContent)),false);
 assert.ok(s.byId['d8Head'].innerHTML.includes('রাহিম হাসান'));
 assert.ok(s.byId['d8Head'].innerHTML.includes('Account / Sync'));
 assert.ok(s.byId['d8Head'].innerHTML.includes('d8-dot'));
 const tiles=s.acct.querySelectorAll('button').filter(x=>x.className==='d8-tile');
 assert.equal(tiles.length,3,'contact/profile/data tiles');
 tiles[1].click();tiles[2].click();assert.deepEqual(s.opened,['profile','csv']);
});
test('moves kept: name/photo Profile, CSV/sync Data, logout tile in grid',()=>{
 const s=setup(false);
 const prof=s.byId['d4ProfileControls'],data=s.byId['d4DataControls'];
 assert.ok(prof.parentNode===s.bodyA&&prof.children.includes(s.nameInp)&&prof.children.includes(s.save)&&prof.children.includes(s.photo));
 assert.ok(data.parentNode===s.bodyD&&data.children.includes(s.csv)&&data.children.includes(s.sync));
 assert.ok(s.out.parentNode===s.byId['d8LogoutSlot']&&s.out.className==='d8-logout');
});
test('admin account: existing Admin button moves into sheet',()=>{
 const s=setup(true);
 assert.ok(s.adminBtn.parentNode===s.byId['d8AdminSlot']&&s.adminBtn.className==='d8-admin');
});
test('design8 css, design4 gone, no quota calls',()=>{
 assert.ok(seg.includes('.d8-sheet')&&seg.includes('.d8-grid')&&seg.includes('#d7efe6'));
 assert.ok(!seg.includes('d4Panel')&&!seg.includes('#064e3b'));
 assert.ok(!/getDoc|setDoc|onSnapshot|fetch\(/.test(seg));
});
