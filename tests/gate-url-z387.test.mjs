import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const idx=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('z387 gate URL set in head before loader scripts',()=>{
  const gate=idx.indexOf("window.ITQA_CHUNK_GATE_URL='https://csesahapstu-lang-testsitedata-test-omega.vercel.app/api/chunk'");
  assert.ok(gate>0 && gate<idx.indexOf('</head>'));
  assert.ok(gate<idx.indexOf('js/s.js'));
  assert.ok(idx.includes('2026.12.27z387'));
});
