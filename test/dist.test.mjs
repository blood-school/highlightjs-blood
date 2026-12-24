// Run `npm run build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import core from 'highlight.js/lib/core';
import { fixture, highlight } from './render.mjs';

const code = fixture('tour.blood');
test('the CommonJS build gives the same result', () => {
  const hljs = core.newInstance();
  hljs.registerLanguage('blood', createRequire(import.meta.url)('../dist/blood.cjs'));
  assert.equal(hljs.highlight(code, { language: 'blood' }).value, highlight(code));
});
test('the browser file registers the language by itself', () => {
  const hljs = core.newInstance();
  vm.runInNewContext(readFileSync(new URL('../dist/blood.min.js', import.meta.url), 'utf8'), { hljs });
  assert.deepEqual(hljs.listLanguages(), ['blood']);
  assert.equal(hljs.highlight(code, { language: 'blood' }).value, highlight(code));
});
