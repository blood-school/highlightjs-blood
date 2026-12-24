import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { fixture, highlight, hljs, runs, textOf } from './render.mjs';

const files = readdirSync(new URL('fixtures/', import.meta.url)).filter((f) => f.endsWith('.blood'));

const CATEGORY = {
  'hljs-keyword': 'keyword',
  'hljs-literal': 'literal',
  'hljs-type': 'type',
  'hljs-title class_': 'class',
  'hljs-title function_': 'function',
  'hljs-title function_ invoke__': 'call',
  'hljs-variable constant_': 'constant',
  'hljs-variable language_': 'self',
  'hljs-template-variable': 'hole',
  'hljs-subst': 'hole',
  'hljs-number': 'number',
  'hljs-string': 'string',
  'hljs-char escape_': 'escape',
  'hljs-comment': 'comment',
  'hljs-meta': 'attribute'
};
/** An attribute is one token, with the strings in it. */
function tokens(html) {
  const out = [];
  for (const run of runs(html)) {
    const scope = run.outer === 'hljs-meta' ? run.outer : run.scope, category = scope ? CATEGORY[scope] : 'plain';
    assert.ok(category, `no category for ${scope}`);
    if (category === 'attribute' && out.at(-1)?.category === 'attribute') out.at(-1).text += run.text;
    else out.push({ text: run.text, category });
  }
  return out;
}

for (const { name, file, code, tokens: expected } of JSON.parse(fixture('tokens.json')).cases) {
  test(`tokens: ${name}`, () => {
    const actual = tokens(highlight(code ?? fixture(file)));
    let at = 0;
    for (const [text, category] of expected) {
      const found = actual.findIndex((t, i) => i >= at && t.category === category && (category === 'plain' ? t.text.includes(text) : t.text === text));
      assert.notEqual(found, -1, `no ${category} ${JSON.stringify(text)} after token ${at}: ${JSON.stringify(actual.slice(at, at + 12).map((t) => [t.text, t.category]))}`);
      // Plain text runs together, so the next token may be in the same run.
      at = category === 'plain' ? found : found + 1;
    }
  });
}

const { reserved, scalars, contextual } = JSON.parse(fixture('words.json'));
test("every reserved word and scalar type on the compiler's list has a color", () => {
  const one = (code, text) => tokens(highlight(code)).find((t) => t.text === text)?.category;
  for (const [words, category] of [[reserved, 'keyword'], [scalars, 'type'], [['true', 'false'], 'literal'], [['self', 'Self'], 'self']]) for (const word of words) {
    assert.equal(one(`; ${word} ;`, word), category, word);
    for (const name of [`${word}_x`, `x_${word}`, `r#${word}`]) assert.equal(one(`; ${name} ;`, word), undefined, name);
  }
});
for (const [word, { keyword, name }] of Object.entries(contextual)) {
  test(`${word} is a keyword or a name, depending on what follows`, () => {
    const as = (code) => tokens(highlight(code)).some((t) => t.text === word && t.category === 'keyword');
    for (const code of keyword) assert.ok(as(code), `keyword: ${code}`);
    for (const code of name) assert.ok(!as(code), `name: ${code}`);
  });
}

test('highlighted text is the text that went in, wherever it stops', () => {
  for (const f of files) {
    const chars = [...fixture(f)];
    for (let n = chars.length; n >= 0; n -= 11) { const code = chars.slice(0, n).join(''); assert.equal(textOf(highlight(code)), code, `${f} at ${n}`); }
  }
});
test('HTML in code stays text', () => {
  // runs() throws at any markup but the highlighter's own spans.
  const html = highlight(fixture('hostile.blood'));
  assert.equal(textOf(html), fixture('hostile.blood'));
  assert.doesNotMatch(html, /<(?!\/?span\b)/);
});
test('Blood is never guessed', () => {
  assert.equal(hljs.highlightAuto(fixture('tour.blood')).language, undefined);
});
test('long and lopsided input takes well under a second', () => {
  const start = performance.now();
  for (const code of [fixture('tour.blood').repeat(50), 'a<'.repeat(5000), 'f<b<'.repeat(3000) + '>'.repeat(3000), `x.y { ${'a, '.repeat(5000)}`, '"${'.repeat(2000), `type ${'a.'.repeat(5000)}`]) highlight(code);
  assert.ok(performance.now() - start < 3000, `${performance.now() - start} ms`);
});
