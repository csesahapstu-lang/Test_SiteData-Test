/* LOCKED write-reduction guard (owner order 2026-12-26).
   Fail = a locked write rule regressed; fix the change, do not weaken. */
import test from 'node:test';import assert from 'node:assert/strict';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const p=JSON.parse(readDat(D+'js/p.dat'));
const sync=p.scripts[3],presence=p.scripts[4];
const bundle=readDat(D+'js/bundle.dat');

test('LOCK sync debounce: 60s idle / 5min max, hide+pagehide flush, no fast small-shrink flush',()=>{
 assert(sync.includes('Math.min(60000, Math.max(0, firstDirtyAt + 300000 - now))'));
 assert(sync.includes('Date.now() - firstDirtyAt >= 300000'));
 assert(sync.includes("addEventListener('pagehide'"));
 assert(sync.includes('String(v).length < old.length * 0.5'));});

test('LOCK dedupe: same-value setItem not dirty, unchanged push skipped',()=>{
 assert(sync.includes('live && old !== String(v)'));
 assert(sync.includes('lastPushed[k] !== cv'));});

test('LOCK heartbeat: 30min visible-only, persisted lastBeat, 45min active window',()=>{
 assert(presence.includes('BEAT_MS = 1800000'));
 assert(presence.includes("visibilityState !== 'visible'"));
 assert(presence.includes('itqa_lastbeat'));});

test('LOCK counters/publish: AI 5min, badge 7d gate, publishPublic sig dedupe',()=>{
 assert(bundle.includes('setTimeout(aiFlushNow, 300000)'));
 assert(bundle.includes('now + 7 * 86400000'));
 assert(bundle.includes('sig === pubSig'));});
