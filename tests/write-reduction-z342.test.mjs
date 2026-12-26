/* Write-reduction guard z342: idle/duplicate writes must not return. */
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const p=JSON.parse(readDat(D+'js/p.dat'));
const sync=p.scripts[3],presence=p.scripts[4];
const bundle=readDat(D+'js/bundle.dat');

test('sync: same-value setItem is not dirty, fast flush only big shrink',()=>{
 assert(sync.includes('live && old !== String(v)'));
 assert(sync.includes('String(v).length < old.length * 0.5'));});

test('sync: debounce 60s idle / 5min max (z343), pagehide flush kept',()=>{
 assert(sync.includes('Math.min(60000, Math.max(0, firstDirtyAt + 300000 - now))'));
 assert(sync.includes("addEventListener('pagehide'"));
 assert(sync.includes('lastPushed[k] !== cv'),'unchanged-value dedupe kept');});

test('heartbeat: 30min (z343) visible-only, persisted lastBeat',()=>{
 assert(presence.includes('BEAT_MS = 1800000'));
 assert(presence.includes("visibilityState !== 'visible'"));
 assert(presence.includes('itqa_lastbeat'));});

test('AI counter 5min debounce (z343), badge expiry gate, publishPublic dedupe',()=>{
 assert(bundle.includes('setTimeout(aiFlushNow, 300000)'));
 assert(bundle.includes('now + 7 * 86400000'));
 assert(bundle.includes('sig === pubSig'));});

test('version z343',()=>{
 assert.match(fs.readFileSync(D+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');});
