import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
const src=fs.readFileSync(new URL('../js/admin-game-control.js',import.meta.url),'utf8');
test('no floating Game Control card injection',()=>{
 assert.ok(!src.includes('agcCard')); assert.ok(!src.includes('setInterval(inject'));
 assert.ok(!src.includes('Game Control খুলুন'));
});
test('registry Game category remains the only entry',()=>{
 assert.ok(src.includes("id:'game-control'")); assert.ok(src.includes("category:'🎮 Game'"));
});
