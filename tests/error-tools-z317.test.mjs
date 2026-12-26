import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const s=readFileSync(new URL('../js/error-tracking.js',import.meta.url),'utf8');
// CSV button always rendered (not gated on overflow rows)
assert(!s.includes("if(rows.length)html+='<p><button id=\"errOverflowDl\""),'csv gated on rows');
assert(s.includes('⬇ CSV download — এখনকার error তালিকা'),'csv current list label');
assert(s.includes('⬇ CSV download (error নেই)'),'csv empty label');
assert(s.includes("downloadCsv(toCsv(items),'error-log.csv')"),'csv downloads current items');
// Delete toolbar always visible, Delete word present
assert(s.includes('🗑 Delete — নির্বাচিত recycle bin-এ'),'bulk delete label');
assert(s.includes('🗑 সব Delete — recycle bin-এ'),'delete all label');
assert(s.includes('🗑 Delete (recycle bin-এ যাবে)'),'individual delete label');
assert(s.includes('মোছার মতো সাধারণ error নেই'),'empty delete note');
// Recycle bin entry at top with count + scroll
assert(s.includes('id="errRecycleJump"'),'recycle jump button');
assert(s.includes("jump.textContent='♻️ Recycle bin খুলুন ('+items.length+'টা)'"),'recycle count');
assert(s.includes('scrollIntoView'),'recycle scroll');
// Tools render before fetch resolves and above intro
assert(s.includes('drawOverflow([]);drawActiveBulk([]);drawRecycle([]);'),'immediate tools');
assert(s.indexOf('errRecycleJump')<s.indexOf('User-দের device-এ JS error'),'tools above intro');
console.log('error-tools-z317 ok');
