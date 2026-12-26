/* Write-reduction guard z343: maximum safe reduction, no data loss paths removed. */
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const p=JSON.parse(readDat(D+'js/p.dat'));
const sync=p.scripts[3],presence=p.scripts[4];
const bundle=readDat(D+'js/bundle.dat');

test('sync: same-value not dirty, fast flush only big shrink',()=>{
 assert(sync.includes('live && old !== String(v)'));
 assert(sync.includes('String(v).length < old.length * 0.5'));});

test('sync: 60s idle / 5min max, safety net, hide/pagehide flush kept',()=>{
 assert(sync.includes('Math.min(60000, Math.max(0, firstDirtyAt + 300000 - now))'));
 assert(sync.includes('Date.now() - firstDirtyAt >= 300000'));
 assert(sync.includes("addEventListener('pagehide'"));
 assert(sync.includes("visibilityState === 'hidden' && st.uid) flush()"));
 assert(sync.includes('lastPushed[k] !== cv'),'unchanged-value dedupe kept');
 assert(sync.includes('bumpSyncMeta'),'meta manifest/listener kept (merge into batch saves no doc write)');});

test('heartbeat: 30min visible-only, 45min active window, persisted lastBeat',()=>{
 assert(presence.includes('BEAT_MS = 1800000'));
 assert(presence.includes('ACTIVE_MS = 2700000'));
 assert(presence.includes("visibilityState !== 'visible'"));
 assert(presence.includes('itqa_lastbeat'));});

test('AI counter: local pending, 5min or hide/pagehide flush',()=>{
 assert(bundle.includes('aiPendingStore = store'));
 assert(bundle.includes('setTimeout(aiFlushNow, 300000)'));
 assert(bundle.includes("window.addEventListener('pagehide', aiFlushNow)"));
 assert(bundle.includes('now + 7 * 86400000'),'badge expiry gate kept');
 assert(bundle.includes('itqa_pub_sig'),'publishPublic sig persisted across reload');});

test('version z343',()=>{
 assert.match(fs.readFileSync(D+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');});
