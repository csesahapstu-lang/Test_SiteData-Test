import test from 'node:test';import assert from 'node:assert';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
const seg=b.slice(b.indexOf('/* z358 Account/Sync'));
assert.ok(seg.length>1000,'segment present');
let byId={};
class El{
 constructor(tag){Object.defineProperty(this,'id',{get(){return this._id||''},set(v){this._id=v;byId[v]=this}});this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.className='';this._text='';this.attrs={};this.value='';}
 get firstChild(){return this.children[0]||null}
 get nextSibling(){if(!this.parentNode)return null;const i=this.parentNode.children.indexOf(this);return this.parentNode.children[i+1]||null}
 appendChild(c){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);c.parentNode=this;this.children.push(c);return c}
 insertBefore(c,ref){if(c.parentNode)c.parentNode.children=c.parentNode.children.filter(x=>x!==c);c.parentNode=this;const i=ref?this.children.indexOf(ref):-1;if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c}
 setAttribute(k,v){this.attrs[k]=v;if(k==='id')this.id=v}
 getAttribute(k){return k==='id'?this.id:(this.attrs[k]??null)}
 set textContent(v){this._text=v;this.children=[]}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ')}
 set innerHTML(v){this._html=v;for(const m of String(v).matchAll(/id="([^"]+)"/g)){const e=new El('div');e.id=m[1];this.appendChild(e);}}
 get innerHTML(){return this._html||''}
 closest(sel){let e=this;while(e){if(sel.startsWith('#')&&e.id===sel.slice(1))return e;e=e.parentNode}return null}
 querySelectorAll(sel){const out=[];const walk=e=>{e.children.forEach(c=>{if(sel==='button'&&c.tagName==='BUTTON')out.push(c);if(sel==='input'&&c.tagName==='INPUT')out.push(c);walk(c)})};walk(this);return out}
 querySelector(sel){if(sel==='.sp-title')return this.children.find(c=>(c.className||'').includes('sp-title'))||null;return null}
 click(){this.clicked=(this.clicked||0)+1;if(this.onclick)this.onclick()}
}
function setup(admin){
 byId={};
 const document={head:new El('head'),readyState:'complete',getElementById:id=>byId[id]||null,
  createElement:tag=>new El(tag),addEventListener(){}};
 const acct=new El('div');acct.id='sp-account';byId['sp-account']=acct;
 const title=new El('div');title.className='sp-title';acct.appendChild(title);
 const card=new El('div');acct.appendChild(card);
 const nameInp=new El('input');nameInp.setAttribute('type','text');nameInp.value='টিটি';card.appendChild(nameInp);
 const mk=t=>{const x=new El('button');x._text=t;card.appendChild(x);return x};
 const save=mk('নাম সেভ'),photo=mk('ছবি বদলান'),sync=mk('সিঙ্ক হয়েছে'),csv=mk('CSV'),out=mk('লগআউট');
 let adminBtn=null;if(admin)adminBtn=mk('Admin Panel');
 const bodyA=new El('div');bodyA.id='stgBody-account';byId['stgBody-account']=bodyA;
 const bodyD=new El('div');bodyD.id='stgBody-data';byId['stgBody-data']=bodyD;
 const opened=[];const window={addEventListener(){},ITQA_SETTINGS:{open:t=>opened.push(t)}};
 vm.runInNewContext(seg,{window,document,setTimeout:()=>0,console,Date});
 window.__ACCT_BUILD();
 return {byId,acct,save,photo,sync,csv,out,adminBtn,bodyA,bodyD,nameInp,opened};
}
test('general user: screenshot layout, no Admin pill',()=>{
 const s=setup(false);
 const panel=s.byId['acctPanel'];assert.ok(panel,'panel');
 assert.ok(panel.innerHTML.includes('acct-hero')&&panel.innerHTML.includes('Account / Sync'));
 assert.ok(panel.innerHTML.includes('acct-card')&&panel.innerHTML.includes('acct-badges'));
 assert.ok(panel.innerHTML.includes('এখনই সিঙ্ক')&&panel.innerHTML.includes('Settings'));
 assert.ok(panel.innerHTML.includes('Theme, security, data, সাহায্য'));
 assert.equal(s.acct.querySelectorAll('button').some(x=>/Admin Panel/.test(x.textContent)),false);
 assert.equal(s.byId['acctName'].textContent,'টিটি');
 s.byId['acctSyncNow'].click();assert.equal(s.sync.clicked,1,'sync now clicks real sync');
 s.byId['acctSettings'].click();assert.deepEqual(s.opened,[undefined]);
});
test('moves kept + logout bottom',()=>{
 const s=setup(false);
 const prof=s.byId['d4ProfileControls'],data=s.byId['d4DataControls'];
 assert.ok(prof.children.includes(s.nameInp)&&prof.children.includes(s.save)&&prof.children.includes(s.photo));
 assert.ok(data.children.includes(s.csv)&&data.children.includes(s.sync));
 assert.ok(s.out.parentNode===s.byId['acctLogoutSlot']&&s.out.className==='acct-logout');
});
test('admin: Admin pill only admin account',()=>{
 const s=setup(true);
 assert.ok(s.adminBtn.parentNode===s.byId['acctAdminSlot']&&s.adminBtn.className==='acct-admin');
 assert.equal(s.adminBtn.textContent,'Admin Panel ›');
});
test('css gold ring/green header, design8 gone, no quota',()=>{
 assert.ok(seg.includes('#f2b705')&&seg.includes('#0a6b4f')&&seg.includes('border-radius:999px'));
 assert.ok(!seg.includes('d8Panel'));
 assert.ok(!/getDoc|setDoc|onSnapshot|fetch\(/.test(seg));
});
