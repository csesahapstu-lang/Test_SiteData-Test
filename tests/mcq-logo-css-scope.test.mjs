/* z273: inline logo SVG-র <style> unscoped ছিল — .t/.dot/.node/.pulse/.glow/.ring
   পুরো document-এ লাগত। MCQ option-এর লেখা <span class="t">, তাই logo-র
   pop animation (scale .3→1, infinite alternate) option text ছোট-বড় করছিল।
   Fix: সব selector .tsplogo/#agLogo দিয়ে scoped। এই test সেটাই আটকায়। */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ver = fs.readFileSync(new URL('../js/ver.txt', import.meta.url), 'utf8').trim();
const sjs = fs.readFileSync(new URL('../js/s.js', import.meta.url), 'utf8');

test('logo SVG generic classes are scoped, never bare', () => {
  for (const cls of ['t', 'dot', 'node', 'pulse', 'glow', 'ring', 'n1', 'n2']) {
    const bare = new RegExp('(^|[\\s>+~,])\\.' + cls + '(?![\\w-])\\s*[,{]', 'm');
    // scoped forms contain .tsplogo .cls / #agLogo .cls — strip those first
    const stripped = index
      .replaceAll('.tsplogo .' + cls, '')
      .replaceAll('#agLogo .' + cls, '');
    assert.ok(!bare.test(stripped), 'bare .' + cls + ' selector leaks document-wide');
    assert.ok(index.includes('.tsplogo .' + cls), 'scoped .tsplogo .' + cls + ' missing');
    assert.ok(index.includes('#agLogo .' + cls), 'scoped #agLogo .' + cls + ' missing');
  }
});

test('logo animation itself unchanged (pop timing kept)', () => {
  assert.ok(index.includes('animation:tspPop 2.4s .3s ease-in-out infinite alternate'));
  assert.ok(index.includes('@keyframes tspPop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}'));
});

test('version markers match', () => {
  assert.ok(index.includes("var E='" + ver + "'"), 'index guard version');
  assert.ok(sjs.includes("var VER = '" + ver + "'"), 's.js version');
});
