import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
const seg=b.slice(b.indexOf('/* z362 Written'));
test('written card original responsive design, design only',()=>{
 assert.ok(seg.length>1200,'segment present');
 for(const m of ['border-left:6px solid #0a6b4f','max-width:820px','clamp(18px,4.6vw,24px)',
  '@media(max-width:420px)','@media(min-width:900px)','.bar button+button','overflow-wrap:anywhere'])
  assert.ok(seg.includes(m),'css '+m);
 assert.ok(!/fetch\(|getDoc|onSnapshot|setDoc|onclick|addEventListener/.test(seg),'no handler/data change');
});
