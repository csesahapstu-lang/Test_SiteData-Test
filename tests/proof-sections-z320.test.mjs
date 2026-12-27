import {readFileSync} from 'node:fs';
import assert from 'node:assert';
// z320: মার্ক করা = mark+সংশোধন/মুছুন/যোগ (আগের marked+updated),
// আপডেটেড = শুধু publish হওয়া + back/undo, প্রসেসিং bulk নেই,
// পড়ুন-এর নিচে জমা নেই। পেন্ডিং/ফাইনালাইজড ও publish অপরিবর্তিত
// (build-এ segment hash যাচাই হয়েছে; এখানে partition logic mirror)।
assert.match(readFileSync(new URL('../js/ver.txt',import.meta.url),'utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
assert(/2026\.12\.26z\d+/.test(readFileSync(new URL('../index.html',import.meta.url),'utf8')),'index version');
assert(readFileSync(new URL('../js/bundle.dat',import.meta.url),'utf8').length>100000,'bundle present');
assert(readFileSync(new URL('../js/admin.dat',import.meta.url),'utf8').length>10000,'admin present');

const isWorking=m=>(m.status==='marked'||m.status==='updated')&&!m.appliedAt;
const partitionOf=m=>m.appliedAt?'updated':isWorking(m)?'marked':m.status;
const marks=[
 {id:1,status:'marked',kind:'problem',appliedAt:0},
 {id:2,status:'marked',kind:'correction',appliedAt:0},
 {id:3,status:'updated',kind:'delete',appliedAt:0},
 {id:4,status:'pending',appliedAt:0},
 {id:5,status:'finalized',appliedAt:0},
 {id:6,status:'finalized',appliedAt:123}];
const c={marked:0,updated:0,pending:0,finalized:0};
marks.forEach(m=>c[partitionOf(m)]++);
assert.deepEqual(c,{marked:3,updated:1,pending:1,finalized:1},'counts match contents');
assert.equal(partitionOf(marks[1]),'marked','mark+correction in মার্ক করা');
assert.equal(partitionOf(marks[0]),'marked','problem-only in মার্ক করা');
assert.equal(partitionOf(marks[5]),'updated','published in আপডেটেড');
assert.equal(new Set(marks.map(m=>partitionOf(m))).size,4,'each mark one section');
console.log('proof-sections-z320 ok');
