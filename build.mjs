// Writes dist/: a CommonJS build, and a file for a <script> tag that registers the language by itself.
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8'));
const shared = { absWorkingDir: import.meta.dirname, bundle: true, charset: 'utf8', target: 'es2020', legalComments: 'none', banner: { js: `/*! highlightjs-blood ${version} | MIT */` } };
await Promise.all([
  // `require('highlightjs-blood')` is the grammar itself.
  build({ ...shared, stdin: { contents: "module.exports = require('./src/languages/blood.js').default;", resolveDir: import.meta.dirname }, format: 'cjs', outfile: 'dist/blood.cjs' }),
  build({ ...shared, stdin: { contents: "import blood from './src/languages/blood.js'; hljs.registerLanguage('blood', blood);", resolveDir: import.meta.dirname }, format: 'iife', minify: true, outfile: 'dist/blood.min.js' })
]);
