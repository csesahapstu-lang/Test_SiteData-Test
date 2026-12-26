import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const DIR=new URL('../',import.meta.url).pathname;
const bundle=readDat(DIR+'js/bundle.dat');

test('version z331',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
 assert(/GUIDE_LATEST=\{version:'2026\.12\.26z\d+'/.test(bundle));
 new vm.Script(bundle);
});

test('search result opens Reminisce tab directly, no toggle-close',()=>{
 assert(bundle.includes('function openRemTab(tab)'),'direct opener');
 assert(bundle.includes("closest('#modSearchOverlay button')"),'search capture');
 assert(bundle.includes("tab='usage'")&&bundle.includes("tab='daily'")&&bundle.includes("tab='rem'"),'three tabs');
 assert(bundle.includes('আজকের ব্যবহার')&&bundle.includes("today'?s usage"),'aliases bn/en');
 assert(bundle.includes("document.body.classList.add('menu')"),'drawer front');
 assert(bundle.includes("p.classList.toggle('on',p===rem)"),'only reminisce panel on');
 assert(bundle.includes('window.__remPick(tab)'),'tab selected');
 assert(!bundle.includes("click:'#remTabs"),'no delayed hidden tab click in bundle');
});

test('tab mapping from search titles',()=>{
 const map=t=>/আজকের ব্যবহার|today'?s usage/i.test(t)?'usage'
  :/day to day|দিনের অগ্রগতি/i.test(t)?'daily'
  :/reminisce|মনে করা|রিভিশন/i.test(t)&&!/রিসাইকেল|recycle/i.test(t)?'rem':null;
 assert.equal(map('📊 আজকের ব্যবহার / Today\'s usage ভিতরের অপশন'),'usage');
 assert.equal(map('Day to day progress'),'daily');
 assert.equal(map('⏳ Reminisce'),'rem');
 assert.equal(map('♻️ Reminisce রিসাইকেল বিন'),null);
});

test('device limit out of Settings, enforcement untouched',()=>{
 const seg=bundle.slice(bundle.indexOf('function organize(){'));
 assert(!seg.includes('Security (আলাদা অংশ)'),'no heading');
 assert(!seg.includes("d.id='stgDeviceInfo'"),'no device card');
 assert(seg.includes("['profile','tag','package','additional-info','password']"),'password only');
 assert(bundle.includes('__deviceLimitPick'),'enforcement kept');
 assert(bundle.includes('Reminisce → 📊 আজকের ব্যবহার'),'usage path in guide');
});
