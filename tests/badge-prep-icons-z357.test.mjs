import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const DIR=new URL('../',import.meta.url).pathname;
const b=readDat(DIR+'js/bundle.dat');
test('z357 version format',()=>{assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/);});
test('badge tier icons are zip SVGs, no emoji',()=>{
  const m=b.match(/var TIERS = (\[[\s\S]*?\]);/);assert.ok(m);
  const tiers=vm.runInNewContext(m[1]);
  assert.deepEqual(tiers.map(t=>t.id),['Starter','Pro','Premium','Master']);
  for(const t of tiers){assert.ok(t.icon.includes('<svg'),'svg '+t.id);assert.ok(!/[🌱⭐💎👑]/.test(t.icon));}
  const pill=b.slice(b.indexOf('var TIER_ICON'),b.indexOf('var TIER_ICON')+3000);
  assert.ok(pill.includes('<svg'));assert.ok(!pill.includes("'🌱'"));
});
test('prep tag chips render zip SVG + plain label, tagLabel stays text',()=>{
  const m=b.match(/var PREP_TAGS = (\[[\s\S]*?\]);/);assert.ok(m);
  const tags=vm.runInNewContext(m[1]);
  assert.deepEqual(tags.map(t=>t[0]),['bank','psc','ministry','autonomous','teacher','it-gov']);
  for(const t of tags){assert.ok(t[2].includes('<svg'),'svg '+t[0]);assert.ok(!/<|🏦|🏛|🗂|🏢|🎓|💻/.test(t[1]),'plain '+t[0]);}
  assert.ok(b.includes("(t[2] || '') + t[1]"),'chip renders icon');
});
test('headings use zip icons',()=>{
  assert.ok(b.includes('আমার টপিক ব্যাজ</h4>'));assert.ok(!b.includes('<h4>🏅'));
  assert.ok(!b.includes('>🏷️ আমার প্রস্তুতি</h3>'));
});
