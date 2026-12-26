import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
const reg=fs.readFileSync(new URL('../js/module-registry.js',import.meta.url),'utf8');
const et=fs.readFileSync(new URL('../js/error-tracking.js',import.meta.url),'utf8');
const idx=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const ver=fs.readFileSync(new URL('../js/ver.txt',import.meta.url),'utf8').trim();

test('z316: selectedCat derived before regHits, full category list incl পর্যবেক্ষণ',()=>{
 const derive=reg.indexOf("if(!selectedCat){");
 const hits=reg.indexOf('var regHits=');
 assert.ok(derive>0&&hits>derive,'derivation must precede regHits');
 const block=reg.slice(derive,hits);
 assert.match(block,/'Access ও নিরাপত্তা'/);
 assert.match(block,/'পর্যবেক্ষণ'/);
 assert.match(block,/button\.on:not\(#mrChip-Game\)/);
});
test('z316: late incomplete derivation removed',()=>{
 assert.doesNotMatch(reg,/\['System','Access','User','Content','আর্থিক','যোগাযোগ','প্রিয়','সম্প্রতি'\]/);
});
test('z316: accordion head tap syncs registry category',()=>{
 assert.match(reg,/apseghead'\)\.forEach/);
 assert.match(reg,/mrHeadHook/);
 assert.match(reg,/selectedCat=c;activeChipText=hn/);
});
test('z316: segment head count includes registry cards',()=>{
 assert.match(reg,/cnt\.dataset\.mrTotal=base2\+regN2/);
 assert.match(reg,/টা option/);
});
test('z316: new panel input resets stale category',()=>{
 assert.match(reg,/mrLastInp!==found\.inp\)\{selectedCat='';activeChipText='';lastSig='';\}/);
});
test('z316: error-tracking registers when registry loads, no 30s race',()=>{
 assert.match(et,/window\.__errorTrackingRegister=register;/);
 assert.match(reg,/window\.__errorTrackingRegister\(\)/);
 assert.match(et,/category:'পর্যবেক্ষণ'/);
});
test('version z316',()=>{
 assert.equal(ver,'2026.12.26z316');
 assert.match(idx,/js\/error-tracking\.js\?v=2026\.12\.26z316/);
});
test('syntax',()=>{new Function(reg);new Function(et);});
