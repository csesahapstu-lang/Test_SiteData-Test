// Backup/restore verification — আসল data ছোঁয়া হয় না।
// একটি dataset JSON read-only পড়ে tmp-তে backup (checksum manifest সহ)
// বানানো হয়, তারপর restore করে হুবহু মিল যাচাই হয়, আর নষ্ট
// (tampered) backup ধরা পড়ে কিনা পরীক্ষা হয়। Network/quota শূন্য।
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

function makeBackup(srcFile, dir) {
  const data = fs.readFileSync(srcFile);
  const manifest = { file: path.basename(srcFile), bytes: data.length, sha256: sha(data), at: new Date().toISOString() };
  fs.writeFileSync(path.join(dir, manifest.file), data);
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  return manifest;
}
function restore(dir, destFile) {
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const data = fs.readFileSync(path.join(dir, manifest.file));
  if (data.length !== manifest.bytes || sha(data) !== manifest.sha256) {
    throw new Error('backup checksum mismatch — restore বন্ধ');
  }
  fs.writeFileSync(destFile, data);
  return manifest;
}

test('backup -> restore হুবহু মেলে, আসল file অপরিবর্তিত', () => {
  const src = path.join(root, 'data', 'circulars.json');
  const before = sha(fs.readFileSync(src));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'turing-backup-'));
  try {
    const manifest = makeBackup(src, dir);
    const dest = path.join(dir, 'restored.json');
    restore(dir, dest);
    assert.equal(sha(fs.readFileSync(dest)), manifest.sha256);
    assert.deepEqual(JSON.parse(fs.readFileSync(dest, 'utf8')),
      JSON.parse(fs.readFileSync(src, 'utf8')));
    assert.equal(sha(fs.readFileSync(src)), before, 'source touched!');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('নষ্ট backup restore আটকে যায়', () => {
  const src = path.join(root, 'data', 'circulars.json');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'turing-backup-'));
  try {
    const manifest = makeBackup(src, dir);
    const p = path.join(dir, manifest.file);
    const data = fs.readFileSync(p); data[10] = data[10] ^ 0xff;
    fs.writeFileSync(p, data);
    assert.throws(() => restore(dir, path.join(dir, 'out.json')), /checksum/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
