// The expected HTML, in the layout that Highlight.js's own runner reads.
// After an intended change: UPDATE=1 npm test, then read the diff.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { highlight } from './render.mjs';

const dir = new URL('markup/blood/', import.meta.url);
for (const file of readdirSync(dir).filter((f) => !f.endsWith('.expect.txt'))) {
  test(`markup: ${file}`, () => {
    const expected = new URL(file.replace(/\.txt$/, '.expect.txt'), dir), html = highlight(readFileSync(new URL(file, dir), 'utf8'));
    if (process.env.UPDATE) writeFileSync(expected, html);
    assert.equal(html.trim(), readFileSync(expected, 'utf8').trim());
  });
}
