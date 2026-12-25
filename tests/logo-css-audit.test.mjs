/* z274: সব module audit — logo animation style আর কোথাও leak করে কিনা।
   - index inline logo: selector scoped (z273) + keyframes prefixed tsp*
     (আগে draw/pop/flash/run/breathe generic নাম ছিল; অন্য module একই নামে
     keyframes বানালে/ব্যবহার করলে collision হতো — audit-এ এমন ব্যবহার পাওয়া যায়নি)
   - connect-logo-animated.svg: <img> হিসেবে load হয় (document থেকে isolated),
     তবু selector scoped + keyframes/id prefixed, কখনো inline হলেও leak নয়
   - turing-splash.html: iframe-এ চলে (isolated), তবু .t/.o/h1/p #stage scoped */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const index = read('index.html');
const connect = read('connect-logo-animated.svg');
const splash = read('turing-splash.html');

test('no generic logo keyframe names anywhere in index/connect', () => {
  for (const [name, t] of [['index', index], ['connect', connect]]) {
    for (const kf of ['draw', 'pop', 'flash', 'run', 'breathe']) {
      assert.ok(!t.includes('@keyframes ' + kf + '{'), name + ' generic @keyframes ' + kf);
      assert.ok(!new RegExp('animation\\s*:\\s*' + kf + '\\b').test(t), name + ' animation:' + kf);
    }
    for (const kf of ['tspDraw', 'tspPop', 'tspFlash', 'tspRun', 'tspBreathe']) {
      assert.ok(t.includes('@keyframes ' + kf + '{'), name + ' missing ' + kf);
    }
  }
});

test('connect-logo svg selectors scoped, ids prefixed', () => {
  assert.ok(connect.includes('<svg class="tsplogo-svg"'));
  for (const cls of ['t', 'dot', 'node', 'pulse', 'glow', 'ring', 'n1', 'n2']) {
    assert.ok(connect.includes('.tsplogo-svg .' + cls), 'scoped .' + cls + ' missing');
    const stripped = connect.replaceAll('.tsplogo-svg .' + cls, '');
    assert.ok(!new RegExp('(^|[\\s>+~,])\\.' + cls + '(?![\\w-])\\s*[,{]', 'm').test(stripped),
      'bare .' + cls + ' in connect svg');
  }
  assert.ok(!connect.includes('id="g"') && !connect.includes('id="c"'));
});

test('turing-splash generic selectors scoped under #stage', () => {
  for (const sel of ['#stage h1{', '#stage .t{', '#stage p{', '#stage .o{']) {
    assert.ok(splash.includes(sel), sel + ' missing');
  }
  assert.ok(!/(^|\n)\.t\{/.test(splash) && !/(^|\n)\.o\{/.test(splash));
});

test('logo animation timing unchanged', () => {
  assert.ok(index.includes('animation:tspPop 2.4s .3s ease-in-out infinite alternate'));
  assert.ok(connect.includes('animation:tspPop 2.4s .3s ease-in-out infinite alternate'));
  assert.ok(connect.includes('@keyframes tspPop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}'));
});
