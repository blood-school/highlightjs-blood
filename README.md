# highlightjs-blood

[Highlight.js](https://highlightjs.org/) grammar for [Blood](https://github.com/anomalyco/blood) (`.blood`).

From [Blood School](https://blood.school/), an independent project. Not made or endorsed by the makers of Blood.

## Use

```bash
npm install highlight.js highlightjs-blood
```

```js
import hljs from 'highlight.js/lib/core';
import blood from 'highlightjs-blood';

hljs.registerLanguage('blood', blood);

hljs.highlight(code, { language: 'blood' }).value;
```

**Name the language.** Blood is not auto-detected, because much of it also looks like Rust. In Markdown, label the fence:

````markdown
```blood
pub fn Room.buy(mut r: Room, wanted: u64) -> u64 fails { NotEnough } {
    let left = r.seats - r.sold
    if wanted > left { fail NotEnough { left } }
    r.sold += wanted
    wanted
}
```
````

With `rehype-highlight`:

```js
import { common } from 'lowlight';

rehype().use(rehypeHighlight, { languages: { ...common, blood } });
```

In a page, load Highlight.js first. This file registers the language:

```html
<script src="highlight.min.js"></script>
<script src="dist/blood.min.js"></script>
<script>hljs.highlightAll();</script>
```

## What gets colored

| Text | Class |
|---|---|
| `fn`, `let`, `needs`, `fails`, `provide` and the other keywords | `hljs-keyword` |
| `u64`, `str` and the other built-in types | `hljs-type` |
| Names with a capital: `Room`, `Option`, `.Some` | `hljs-title class_` |
| The name after `fn` | `hljs-title function_` |
| Calls, also with a closure: `v.sort_by { a, b => … }` | `hljs-title function_ invoke__` |
| `MAX_LINES` | `hljs-variable constant_` |
| `self`, `Self` | `hljs-variable language_` |
| `$name` and `${…}` in a string, with the code inside | `hljs-subst` |
| `$name` in a `quote` | `hljs-template-variable` |
| `@derive(Copy)` | `hljs-meta` |

All of these are standard Highlight.js classes, so existing themes work.

**Most of Blood's keywords are also fine names.** `all { a(), b() }` runs two tasks, and `xs.all { x => x > 0 }` or `if n == all { … }` doesn't. The grammar looks at what stands around the word.

## How well it does

We compared it with the official [Tree-sitter grammar](https://github.com/anomalyco/tree-sitter-blood) over a few thousand files from Blood's own repository. In the last run every keyword, comment and number that the parser found was one here too. A few words were colored as keywords where the parser says otherwise, mostly in code that the parser itself can't read yet.

## Limits

- Colors show how text reads. They don't check that code compiles.
- It goes by spelling and position, not by a full parse. A name with a capital has the same color whether it is a type or a variant.
- Blood is young and its syntax still changes. This follows version 0.0.21.

Found a snippet that it gets wrong? Please open an issue with it.

## Develop

```bash
npm install
npm run build
npm test
npm run demo
```

`test/fixtures/words.json` shows every contextual keyword at work and as a name, and `tokens.json` lists expected tokens with neutral category names, so that other highlighters can use both.

## License

MIT. The word lists and some test files come from Blood (MIT). See [NOTICE](NOTICE).
