/*! highlightjs-blood 0.1.0 | MIT */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/languages/blood.js
var blood_exports = {};
__export(blood_exports, {
  default: () => blood
});
function blood(hljs) {
  const KEYWORDS = {
    $pattern: /[A-Za-z_]\w*/,
    keyword: RESERVED,
    literal: ["true", "false"],
    type: SCALARS,
    "variable.language": ["self", "Self"]
  };
  const ESCAPE = { scope: "char.escape", match: /\\(?:x[0-9a-fA-F]{2}|u\{\+?[0-9a-fA-F]+\}|[^xu\n])/ };
  const HOLE = { scope: "subst", begin: /\$\{/, end: /\}/, keywords: KEYWORDS };
  const FORMATTED = [ESCAPE, { scope: "char.escape", match: /\$\$/ }, HOLE, { scope: "subst", match: /\$[A-Za-z_]\w*/ }];
  const STRINGS = [
    { scope: "string", begin: /"""(?=[ \t]*$)/, end: /^[ \t]*"""/, contains: FORMATTED },
    hljs.END_SAME_AS_BEGIN({ scope: "string", begin: /\br(#*)"/, end: /"(#*)/ }),
    { scope: "string", begin: /\b[bc]"/, end: /"/, illegal: /\n/, contains: [ESCAPE] },
    { scope: "string", begin: /"/, end: /"/, contains: FORMATTED },
    { scope: "string", match: /'(?:\\(?:x[0-9a-fA-F]{2}|u\{\+?[0-9a-fA-F]+\}|[^\n])|[^'\\\n])'/ }
  ];
  const INTEGER = "(?:[ui](?:8|16|32|64))?";
  const NUMBER = {
    scope: "number",
    variants: [
      { match: `\\b0[xX][0-9a-fA-F](?:[0-9a-fA-F_]*[0-9a-fA-F])?${INTEGER}\\b` },
      { match: `\\b0[oO][0-7](?:[0-7_]*[0-7])?${INTEGER}\\b` },
      { match: `\\b0[bB][01](?:[01_]*[01])?${INTEGER}\\b` },
      { match: `\\b\\d(?:[\\d_]*\\d)?(?:\\.\\d(?:[\\d_]*\\d)?)?(?:[eE][+-]?\\d(?:[\\d_]*\\d)?)?(?:_?f(?:32|64)|[ui](?:8|16|32|64))?\\b` }
    ],
    relevance: 0
  };
  const GROUP = { begin: /\(/, end: /\)/, contains: ["self", ...STRINGS] };
  const ATTRIBUTE = {
    scope: "meta",
    variants: [
      { match: /@#[0-9a-fA-F]+/ },
      { begin: /@[A-Za-z_][\w.]*\(/, end: /\)/, contains: [GROUP, ...STRINGS] },
      { match: /@[A-Za-z_][\w.]*/ }
    ]
  };
  const PART = "[^<>{}&|=\\n]*";
  const TYPE_ARGUMENTS = [1, 2, 3, 4].reduce((inner) => `<${PART}(?:${inner}${PART})*>`, `<${PART}>`);
  const CLOSURE = `\\s*\\{\\s*(?:(?:(?:mut|move)\\s+)?[a-z_]\\w*(?:\\s*,\\s*(?:(?:mut|move)\\s+)?[a-z_]\\w*)*\\s*)?=>`;
  const CALLED = `(?=(?:(?:::)?${TYPE_ARGUMENTS})?\\()`;
  const CODE = [
    hljs.C_LINE_COMMENT_MODE,
    ...STRINGS,
    ATTRIBUTE,
    NUMBER,
    // namespace shop.test
    { begin: /\bnamespace(?=\s)/, beginScope: "keyword", end: /(?=[^\w\s.#])|$/ },
    // fn Room.buy(…)
    {
      begin: `\\bfn(?=\\s+${NAME})`,
      beginScope: "keyword",
      end: /(?=[^\w\s.#])|$/,
      contains: [
        { scope: "title.class", match: /\b[A-Z]\w*(?=\s*\.)/ },
        { match: `${NAME}(?=\\s*\\.)` },
        { scope: "title.function", match: NAME }
      ]
    },
    // Ranges, so that the end of `0..all` isn't a member.
    { match: `\\.\\.[.=]?(?:${BEFORE_A_BRACE})?` },
    // After a dot every word is a name.
    { begin: [/\./, `${LOWER_NAME}(?:${CALLED}|(?=${CLOSURE}))`], beginScope: { 2: "title.function.invoke" } },
    { match: /\.(?:r#\w+|[a-z_]\w*|\d+)/ },
    // `match all {` and `if n == all {` read a name.
    { begin: [/\b(?:if|while|match|in|mut|move)/, `\\s+!?${BEFORE_A_BRACE}`], beginScope: { 1: "keyword" } },
    { match: /[-=]>/ },
    { match: `(?:[=!<>]=|<|\\s>(?=\\s)|&&|\\|\\||[-+*/%])\\s*!?${BEFORE_A_BRACE}` },
    ...CONTEXTUAL.map((word) => ({ scope: "keyword", match: `\\b(?:${word})`, relevance: 0 })),
    { scope: "type", match: /\b(?:simd|buf)(?=<)/ },
    {
      scope: "title.function.invoke",
      match: `\\b(?!(?:${RESERVED.join("|")}|self)\\b)${LOWER_NAME}${CALLED}`,
      relevance: 0
    },
    { match: `\\br#\\w+` },
    { scope: "variable.constant", match: /\b(?:[A-Z][A-Z0-9]*_[A-Z0-9_]*|[A-Z]{3,})\b/, relevance: 0 },
    { scope: "title.class", match: /\b(?!Self\b)[A-Z]\w*/, relevance: 0 },
    // The holes of a quote: $name, $(name)
    { scope: "template-variable", match: /\$(?:[A-Za-z_]\w*|(?=[({]))/ }
  ];
  HOLE.contains = [{ begin: /\{/, end: /\}/, keywords: KEYWORDS, contains: ["self", ...CODE] }, ...CODE];
  return {
    name: "Blood",
    // Much of it also looks like Rust, so guessing would take Rust's code.
    disableAutodetect: true,
    keywords: KEYWORDS,
    contains: [hljs.SHEBANG(), ...CODE]
  };
}
var RESERVED, SCALARS, NAME, LOWER_NAME, VALUE, NOT_AFTER_A_NAME, CONTEXTUAL, BEFORE_A_BRACE;
var init_blood = __esm({
  "src/languages/blood.js"() {
    RESERVED = [
      "namespace",
      "priv",
      "fn",
      "struct",
      "enum",
      "const",
      "test",
      "requires",
      "ensures",
      "mut",
      "move",
      "let",
      "if",
      "else",
      "match",
      "loop",
      "for",
      "recur",
      "continue",
      "while",
      "return",
      "break",
      "region"
    ];
    SCALARS = ["bool", "str", "u8", "u16", "u32", "u64", "i8", "i16", "i32", "i64", "f16", "f32", "f64"];
    NAME = "(?:r#)?[A-Za-z_]\\w*";
    LOWER_NAME = "(?:r#)?[a-z_]\\w*";
    VALUE = `(?:[\\w"'$.(\\[{!~|]|-\\S)`;
    NOT_AFTER_A_NAME = "(?!\\s*(?:in|is|as|if|else|catch)\\b)";
    CONTEXTUAL = [
      `pub(?=\\s+[A-Za-z_@])${NOT_AFTER_A_NAME}`,
      "(?:linear|copy)(?=\\s+(?:struct|enum)\\b)",
      "shareable(?=\\s+(?:extern|service)\\b)",
      "extern(?=\\s+service\\b)",
      'prop(?=\\s+")',
      `(?:service|layer|bundle|trait|type)(?=\\s+${NAME}(?:\\.${NAME})*\\s*(?:[<{(:=]|default\\b))`,
      `impl(?=<|\\s+[A-Za-z_])${NOT_AFTER_A_NAME}`,
      `default(?=\\s+${NAME}(?:\\.${NAME})*\\s*\\{)`,
      `(?:is|in|as|where)(?=\\s+(?!\\{)${VALUE})`,
      `(?:from|fails)(?=\\s*\\{|[ \\t]+[A-Za-z_])${NOT_AFTER_A_NAME}`,
      "(?:needs|catch|provide|scope|fork|all|race|race_ok|quote)(?=\\s*\\{)",
      "scope(?=\\s*\\(\\s*max_concurrency\\b)",
      "with_timeout(?=\\s*\\()",
      `(?:view|dyn)(?=\\s+[A-Za-z_$(\\[|])${NOT_AFTER_A_NAME}`,
      // `fail if …` is fine: an if is a value.
      `(?:assert|fail|try|defer|errdefer)(?=\\(|\\s+${VALUE})(?!\\s*(?:in|is|as|else|catch)\\b)`
    ];
    BEFORE_A_BRACE = "(?:needs|catch|from|fails|scope|fork|all|race|race_ok|quote)(?=\\s*\\{)";
  }
});

// <stdin>
module.exports = (init_blood(), __toCommonJS(blood_exports)).default;
