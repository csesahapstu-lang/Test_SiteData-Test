import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
const seg=b.slice(b.indexOf('/* z355 Design 4'));
assert.ok(seg.length>1000,'segment present');

class El{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;
  this.className='';this.id='';this._text='';this.style={};this.attrs={};this.value='';}
 get firstChild(){return this.children[0]||null}
 get nextSibling(){if(!this.parentNode)return null;const i=this.parentNode.children.indexOf(this);
  return this.parentNode.children[i+1]||null}
 appendChild(c){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);
  c.parentNode=this;this.children.push(c);return c}
 insertBefore(c,ref){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);
  c.parentNode=this;const i=ref?this.children.indexOf(ref):-1;
  if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c}
 setAttribute(k,v){this.attrs[k]=v;if(k==='id')this.id=v}
 getAttribute(k){return k==='id'?this.id:(this.attrs[k]??null)}
 set textContent(v){this._text=v;this.children=[]}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ')}
 set innerHTML(v){this._html=v}
 get innerHTML(){return this._html||''}
 closest(sel){let e=this;while(e){if(sel.startsWith('#')&&e.id===sel.slice(1))return e;
  if(sel.startsWith('.')&&(e.className||'').split(' ').includes(sel.slice(1)))return e;
  e=e.parentNode}return null}
 querySelectorAll(sel){const out=[];const walk=e=>{e.children.forEach(c=>{
   if(sel==='button'&&c.tagName==='BUTTON')out.push(c);
   if(sel==='input'&&c.tagName==='INPUT')out.push(c);
   walk(c)})};walk(this);return out}
 querySelector(sel){if(sel==='img')return null;
  if(sel==='.sp-title')return this.children.find(c=>(c.className||'').includes('sp-title'))||null;
  if(sel==='h3,h2')return null;return null}
 click(){this.clicked=(this.clicked||0)+1;if(this.onclick)this.onclick()}
}
function setup(admin){
 const byId={};
 const document={head:new El('head'),readyState:'complete',
  getElementById:id=>byId[id]||null,
  createElement:tag=>{const e=new El(tag);
   Object.defineProperty(e,'id',{get(){return e._id||''},set(v){e._id=v;byId[v]=e}});
   return e},
  addEventListener(){}};
 const acct=new El('div');acct.id='sp-account';byId['sp-account']=acct;
 const title=new El('div');title.className='sp-title';title._text='Account / Sync';acct.appendChild(title);
 const card=new El('div');acct.appendChild(card);
 const nameInp=new El('input');nameInp.setAttribute('type','text');nameInp.value='রাহিম হাসান';card.appendChild(nameInp);
 const mk=(t)=>{const b=new El('button');b._text=t;card.appendChild(b);return b};
 const save=mk('নাম সেভ'),photo=mk('ছবি বদলান'),sync=mk('সিঙ্ক হয়েছে'),csv=mk('CSV'),out=mk('লগআউট');
 let adminBtn=null;if(admin)adminBtn=mk('Admin Panel');
 const bodyA=new El('div');bodyA.id='stgBody-account';byId['stgBody-account']=bodyA;
 const bodyD=new El('div');bodyD.id='stgBody-data';byId['stgBody-data']=bodyD;
 const window={addEventListener(){}};
 const vm=awaitImportVm();
 vm.runInNewContext(seg,{window,document,setTimeout:()=>0,console});
 window.__D4_BUILD();
 return {byId,acct,save,photo,sync,csv,out,adminBtn,bodyA,bodyD,nameInp,window};
}
import vm from 'node:vm';
function awaitImportVm(){return vm}

test('general user: design4 panel, no Admin button created',async()=>{
 const s=await setup(false);
 assert.ok(s.byId['d4Panel'],'panel built');
 assert.equal(s.acct.querySelectorAll('button').some(b=>/Admin Panel/.test(b.textContent)),false);
 assert.ok(s.byId['d4Head'].innerHTML.includes('রাহিম হাসান'),'name in header');
 assert.ok(s.byId['d4Head'].innerHTML.includes('d4-dot'),'green dot');
});
test('name/photo move to Profile, CSV/sync move to Data, logout in panel',async()=>{
 const s=await setup(false);
 const prof=s.byId['d4ProfileControls'],data=s.byId['d4DataControls'];
 assert.ok(prof&&prof.parentNode===s.bodyA);
 assert.ok(prof.children.includes(s.nameInp)&&prof.children.includes(s.save)&&prof.children.includes(s.photo));
 assert.ok(data&&data.parentNode===s.bodyD);
 assert.ok(data.children.includes(s.csv)&&data.children.includes(s.sync));
 assert.ok(s.out.parentNode===s.byId['d4LogoutSlot']&&s.out.className==='d4-logout');
});
test('admin account: existing Admin button moves into panel',async()=>{
 const s=await setup(true);
 assert.ok(s.adminBtn.parentNode===s.byId['d4AdminSlot']);
 assert.equal(s.adminBtn.className,'d4-admin');
});
test('design4 green glass css, no quota calls in segment',()=>{
 assert.ok(seg.includes('linear-gradient(160deg,#064e3b'));
 assert.ok(seg.includes('backdrop-filter:blur(6px)'));
 assert.ok(!/getDoc|setDoc|onSnapshot|fetch\(/.test(seg));
});
