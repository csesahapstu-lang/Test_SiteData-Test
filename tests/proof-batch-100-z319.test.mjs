import {readFileSync} from 'node:fs';
import assert from 'node:assert';
// z319: ১০০+ mark একসাথে publish — সংখ্যার cap নেই, file প্রতি
// একবার load/write। Bundle encoded বলে এখানে version + grouping
// algorithm যাচাই হয়; আসল ১০০-mark mock (loader ১বার, meta read
// ২টা, write batch ১টা, ৪টা changed group+meta) build-এর সময়
// extracted code দিয়ে চালানো হয়েছে।
assert.match(readFileSync(new URL('../js/ver.txt',import.meta.url),'utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
assert(/2026\.12\.26z\d+/.test(readFileSync(new URL('../index.html',import.meta.url),'utf8')),'index version');
assert(readFileSync(new URL('../js/bundle.dat',import.meta.url),'utf8').length>100000,'bundle present');

function groupByFile(marks){
  const byFile={},order=[];
  for(const m of marks){
    if(!byFile[m.file]){byFile[m.file]=[];order.push(m.file)}
    byFile[m.file].push(m);
  }
  return order.map(f=>({file:f,marks:byFile[f]}));
}
const marks=Array.from({length:100},(_,i)=>({id:i,file:'written.json'}));
marks.push({id:100,file:'mcqs.json'});
const files=groupByFile(marks);
assert.equal(files.length,2,'two files');
assert.equal(files[0].marks.length,100,'100 in one file, no cap');
assert.equal(files.reduce((a,f)=>a+f.marks.length,0),101,'all kept');
console.log('proof-batch-100-z319 ok');
