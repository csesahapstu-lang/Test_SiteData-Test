import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const p=JSON.parse(readDat(new URL('../js/p.dat',import.meta.url).pathname));
test('loader-stuck-z365 superseded: loader reverted to z344 (z373)',()=>{
  const s7=p.scripts[7],s8=p.scripts[8];
  assert.ok(s7.includes('ITQA_DATA_LOADER'),'z344 loader present');
  assert.ok(!/z36[5-9]|z370/.test(s7),'no z365-z370 loader patches');
  assert.ok(s8.includes('ensureChapter')&&s8.includes('qMeta'),'z344 chapter load present');
  assert.ok(!s8.includes('full load watchdog'),'no z368 watchdog segment');
});
