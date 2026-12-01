// Finds the UI strings in one source file and rewrites them into runtime
// lookups keyed by the English text, so app sources never have to change.
// The rules (R1-R9) are in specs/002-app-i18n-korean/contracts/i18n.md.
import MagicString, { type SourceMap } from "magic-string";
import ts from "typescript";
import type { I18nConfig } from "./config.ts";

export type Analysis = {
  code: string;
  map: SourceMap;
  /** Catalog keys found in the file, in source order. */
  messages: string[];
};

const RUNTIME = "@/i18n/runtime";
const LETTER = /\p{L}/u;
const LOCALE_METHOD = /^toLocale(Date|Time)?String$/;
const INTL_FORMAT =
  /^Intl\.(NumberFormat|DateTimeFormat|RelativeTimeFormat|PluralRules|ListFormat)$/;
const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  middot: "·",
  bull: "•",
  larr: "←",
  rarr: "→",
  times: "×",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  copy: "©",
};

/** The string a JSX text node renders: lines trimmed and joined by one space. */
function cleanJsxText(raw: string): string {
  const lines = raw.split(/\r\n|\n|\r/);
  let lastNonEmpty = 0;
  lines.forEach((line, index) => {
    if (/[^ \t]/.test(line)) lastNonEmpty = index;
  });
  let text = "";
  lines.forEach((line, index) => {
    let part = line.replace(/\t/g, " ");
    if (index !== 0) part = part.replace(/^ +/, "");
    if (index !== lines.length - 1) part = part.replace(/ +$/, "");
    if (part) text += index === lastNonEmpty ? part : `${part} `;
  });
  return text;
}

/** Null when the text has a named entity this file does not know. */
function decodeEntities(text: string): string | null {
  let unknown = false;
  const decoded = text.replace(
    /&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]*);/g,
    (match, name: string) => {
      if (name.startsWith("#x"))
        return String.fromCodePoint(parseInt(name.slice(2), 16));
      if (name.startsWith("#"))
        return String.fromCodePoint(parseInt(name.slice(1), 10));
      if (name in ENTITIES) return ENTITIES[name];
      unknown = true;
      return match;
    },
  );
  return unknown ? null : decoded;
}

/** CSS class lists and similar tokens: every word is lowercase symbols. */
function looksLikeCode(text: string): boolean {
  const words = text.trim().split(/\s+/);
  return (
    words.every((word) => /^[!*&>a-z0-9[\]().%#:/_-]+$/.test(word)) &&
    words.some((word) => /[-:/[.0-9_]/.test(word))
  );
}

/**
 * Whether a string is prose. Inside JSX children any text with a letter is
 * shown as is; elsewhere a lowercase token ("sm", "asc") is usually a value.
 */
function isProse(text: string, shown: boolean): boolean {
  if (!LETTER.test(text)) return false;
  if (shown) return true;
  if (looksLikeCode(text)) return false;
  return /[\p{Lu}\s]/u.test(text) || /[^\u0000-\u007f]/.test(text);
}

type StringNode = ts.StringLiteral | ts.NoSubstitutionTemplateLiteral;
const isStringNode = (node: ts.Node): node is StringNode =>
  ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);

/** Already the message of a lookup: the file has been through the plugin. */
function isHelperArgument(node: ts.Node): boolean {
  const parent = node.parent;
  return (
    ts.isCallExpression(parent) &&
    ts.isIdentifier(parent.expression) &&
    /^__t[fx]?$/.test(parent.expression.text)
  );
}

function unwrap(node: ts.Expression): ts.Expression {
  while (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isNonNullExpression(node)
  ) {
    node = node.expression;
  }
  return node;
}

export function analyze(
  source: string,
  file: string,
  config: I18nConfig,
): Analysis | null {
  const sf = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const overwrites: { start: number; end: number; text: string }[] = [];
  const inserts: { at: number; text: string }[] = [];
  const messages = new Set<string>();
  const helpers = new Set<string>();
  const handled = new Set<ts.Node>();
  const extra = new Set(config.extraStrings[file] ?? []);

  const replace = (start: number, end: number, text: string) => {
    if (start === end) inserts.push({ at: start, text });
    else overwrites.push({ start, end, text });
  };
  const call = (helper: string, message: string, rest = "") => {
    helpers.add(helper);
    messages.add(message.trim());
    return `${helper}(${JSON.stringify(message)}${rest}`;
  };

  function literal(node: StringNode, shown: boolean) {
    if (handled.has(node) || !isProse(node.text, shown)) return;
    if (isHelperArgument(node)) return;
    handled.add(node);
    const text = call("__t", node.text, ")");
    const braces = ts.isJsxAttribute(node.parent);
    replace(node.getStart(), node.end, braces ? `{${text}}` : text);
  }

  // R7: `Deleted ${name}` becomes __tf("Deleted {0}", [(name)]).
  function template(node: ts.TemplateExpression, shown: boolean) {
    if (handled.has(node) || ts.isTaggedTemplateExpression(node.parent)) return;
    const message =
      node.head.text +
      node.templateSpans
        .map((span, index) => `{${index}}${span.literal.text}`)
        .join("");
    if (!isProse(message.replace(/\{\d+\}/g, ""), shown)) return;
    handled.add(node);
    replace(node.head.getStart(), node.head.end, call("__tf", message, ", [("));
    node.templateSpans.forEach((span, index) => {
      // What a placeholder evaluates to is shown too: `${n === 1 ? "" : "s"}`.
      scan(span.expression, shown);
      const last = index === node.templateSpans.length - 1;
      replace(span.literal.getStart(), span.literal.end, last ? ")])" : "), (");
    });
  }

  // R6: strings in a position whose value is what gets shown.
  function scan(expression: ts.Expression, shown: boolean): void {
    const node = unwrap(expression);
    if (isStringNode(node)) literal(node, shown);
    else if (ts.isTemplateExpression(node)) template(node, shown);
    else if (ts.isConditionalExpression(node)) {
      scan(node.whenTrue, shown);
      scan(node.whenFalse, shown);
    } else if (ts.isBinaryExpression(node)) {
      const operator = node.operatorToken.kind;
      if (operator === ts.SyntaxKind.AmpersandAmpersandToken) {
        scan(node.right, shown);
      } else if (
        operator === ts.SyntaxKind.BarBarToken ||
        operator === ts.SyntaxKind.QuestionQuestionToken
      ) {
        scan(node.left, shown);
        scan(node.right, shown);
      }
    }
  }

  /** A value, or each element of an array of values. */
  function scanList(expression: ts.Expression) {
    const node = unwrap(expression);
    // `header: () => "Tags"` shows what the function returns.
    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      return returns(node);
    }
    if (!ts.isArrayLiteralExpression(node)) return scan(node, false);
    for (const element of node.elements) scan(element, false);
  }

  // A destructured prop's default: `{ title = "Untitled" }`.
  function propDefault(node: ts.BindingElement | ts.ParameterDeclaration) {
    const key = (ts.isBindingElement(node) && node.propertyName) || node.name;
    if (!node.initializer) return;
    if (!ts.isIdentifier(key) && !ts.isStringLiteral(key)) return;
    if (config.attributes.test(key.text) || config.properties.test(key.text)) {
      scanList(node.initializer);
    }
  }

  /** Every string value in a nested map of labels. */
  function scanDeep(expression: ts.Expression): void {
    const node = unwrap(expression);
    if (ts.isArrayLiteralExpression(node)) {
      // A list of records is data (chat messages, payloads), not labels.
      for (const element of node.elements) {
        if (!ts.isObjectLiteralExpression(unwrap(element))) scanDeep(element);
      }
    } else if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (ts.isPropertyAssignment(property)) scanDeep(property.initializer);
      }
    } else scan(node, false);
  }

  function returns(fn: ts.FunctionLikeDeclaration) {
    if (!fn.body) return;
    if (!ts.isBlock(fn.body)) return scan(fn.body, false);
    const walk = (node: ts.Node): void => {
      if (ts.isFunctionLike(node)) return;
      if (ts.isReturnStatement(node) && node.expression) {
        scan(node.expression, false);
      }
      ts.forEachChild(node, walk);
    };
    ts.forEachChild(fn.body, walk);
  }

  // R1 and R2.
  function jsxChildren(parent: ts.JsxElement | ts.JsxFragment) {
    type Part = {
      node: ts.JsxChild;
      start: number;
      end: number;
      text?: string;
    };
    const parts: Part[] = [];
    for (const kid of parent.children) {
      if (ts.isJsxText(kid)) {
        const text = decodeEntities(cleanJsxText(kid.text));
        if (text === null) return;
        if (text === "") continue;
        // Whitespace around a line break is dropped by JSX; leave it in place
        // so the rewritten file keeps its lines.
        const lead = /^\s*/.exec(kid.text)![0];
        const trail = /\s*$/.exec(kid.text)![0];
        parts.push({
          node: kid,
          start: kid.pos + (lead.includes("\n") ? lead.length : 0),
          end: kid.end - (trail.includes("\n") ? trail.length : 0),
          text,
        });
      } else if (ts.isJsxExpression(kid)) {
        if (kid.dotDotDotToken) return;
        if (!kid.expression) continue;
        const part: Part = { node: kid, start: kid.getStart(), end: kid.end };
        // {" "} is spacing between words, not a value.
        if (isStringNode(kid.expression) && !kid.expression.text.trim()) {
          if (kid.expression.text === "") continue;
          part.text = kid.expression.text;
        }
        parts.push(part);
      } else {
        parts.push({ node: kid, start: kid.getStart(), end: kid.end });
      }
    }
    if (!parts.some((part) => part.text && LETTER.test(part.text))) return;

    const start = parts[0].start;
    const end = parts[parts.length - 1].end;
    const values = parts.filter((part) => part.text === undefined);
    if (values.length === 0) {
      const message = parts.map((part) => part.text).join("");
      replace(start, end, `{${call("__t", message, ")")}}`);
      return;
    }

    let index = 0;
    const message = parts
      .map((part) => {
        if (part.text !== undefined) return part.text;
        return ts.isJsxExpression(part.node) ? `{${index++}}` : `<${index++}/>`;
      })
      .join("");
    replace(start, values[0].start, `{${call("__tx", message, ", [")}`);
    values.forEach((value, position) => {
      if (ts.isJsxExpression(value.node)) {
        replace(value.start, value.start + 1, "(");
        replace(value.end - 1, value.end, ")");
      }
      const next = values[position + 1];
      if (next) replace(value.end, next.start, ", ");
      else replace(value.end, end, "])}");
    });
  }

  // R3.
  function attribute(node: ts.JsxAttribute) {
    const value = node.initializer;
    if (!value || !config.attributes.test(node.name.getText())) return;
    if (ts.isJsxExpression(value)) {
      if (value.expression) scanList(value.expression);
      return;
    }
    if (!ts.isStringLiteral(value)) return;
    const text = decodeEntities(value.text);
    if (text === null || !isProse(text, false)) return;
    handled.add(value);
    replace(value.getStart(), value.end, `{${call("__t", text, ")")}}`);
  }

  // R9: format in the display language where the call site left the locale
  // to the browser or asked for en-US. Any other locale is a deliberate choice.
  function localeArgument(node: ts.CallExpression | ts.NewExpression) {
    const callee = node.expression;
    const formats = ts.isNewExpression(node)
      ? INTL_FORMAT.test(callee.getText())
      : ts.isPropertyAccessExpression(callee) &&
        LOCALE_METHOD.test(callee.name.text);
    if (!formats || !node.arguments) return;
    const first = node.arguments[0];
    const isDefault =
      first &&
      ((ts.isIdentifier(first) && first.text === "undefined") ||
        (ts.isArrayLiteralExpression(first) && first.elements.length === 0));
    if (!first) replace(node.arguments.pos, node.arguments.pos, "__tl()");
    else if (isDefault) replace(first.getStart(), first.end, "__tl()");
    else if (ts.isStringLiteral(first) && first.text === "en-US") {
      replace(first.getStart(), first.end, '__tl("en-US")');
    } else return;
    helpers.add("__tl");
  }

  // R5.
  function sinkCall(node: ts.CallExpression) {
    const callee = node.expression.getText().replace(/\s+/g, "");
    const method =
      ts.isPropertyAccessExpression(node.expression) &&
      config.sinkMethods.test(node.expression.name.text);
    if (!method && !config.sinks.test(callee)) return;
    for (const argument of node.arguments) scanList(argument);
  }

  // R6.
  function variable(node: ts.VariableDeclaration) {
    if (!ts.isIdentifier(node.name) || !node.initializer) return;
    const name = node.name.text;
    const value = unwrap(node.initializer);
    if (ts.isArrowFunction(value) || ts.isFunctionExpression(value)) {
      if (config.functionNames.test(name)) returns(value);
    } else if (config.names.test(name)) scanDeep(value);
  }

  // R8: listed literals, except where the string is a key or is compared.
  function extraString(node: StringNode) {
    const parent = node.parent;
    const isKey =
      (ts.isPropertyAssignment(parent) && parent.name === node) ||
      ts.isCaseClause(parent) ||
      ts.isElementAccessExpression(parent) ||
      (ts.isBinaryExpression(parent) &&
        parent.operatorToken.kind !== ts.SyntaxKind.BarBarToken &&
        parent.operatorToken.kind !== ts.SyntaxKind.QuestionQuestionToken);
    if (!isKey) literal(node, true);
  }

  function visit(node: ts.Node): void {
    if (
      ts.isTypeNode(node) ||
      ts.isImportDeclaration(node) ||
      ts.isExportDeclaration(node) ||
      ts.isInterfaceDeclaration(node) ||
      ts.isTypeAliasDeclaration(node)
    ) {
      return;
    }
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      const tag = ts.isJsxElement(node)
        ? node.openingElement.tagName.getText()
        : "";
      if (config.skipElements.includes(tag)) return;
      jsxChildren(node);
    } else if (ts.isJsxExpression(node)) {
      const shown =
        ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent);
      if (shown && node.expression) scan(node.expression, true);
    } else if (ts.isJsxAttribute(node)) attribute(node);
    else if (ts.isPropertyAssignment(node)) {
      const name = ts.isIdentifier(node.name) ? node.name.text : "";
      if (config.properties.test(name)) scanList(node.initializer);
    } else if (ts.isCallExpression(node)) {
      sinkCall(node);
      localeArgument(node);
    } else if (ts.isNewExpression(node)) localeArgument(node);
    else if (ts.isVariableDeclaration(node)) variable(node);
    else if (ts.isBindingElement(node) || ts.isParameter(node)) {
      propDefault(node);
    } else if (ts.isFunctionDeclaration(node)) {
      if (node.name && config.functionNames.test(node.name.text)) returns(node);
    } else if (isStringNode(node) && extra.has(node.text)) extraString(node);
    ts.forEachChild(node, visit);
  }
  visit(sf);

  if (overwrites.length === 0 && inserts.length === 0) return null;

  // Overwrites go first: magic-string drops text appended to a range that is
  // overwritten afterwards.
  const output = new MagicString(source);
  for (const edit of overwrites)
    output.overwrite(edit.start, edit.end, edit.text);
  for (const edit of inserts) output.appendLeft(edit.at, edit.text);

  const names = [...helpers].sort().join(", ");
  const directives = sf.statements.filter(
    (statement) =>
      ts.isExpressionStatement(statement) &&
      ts.isStringLiteral(statement.expression),
  );
  const prologue = sf.statements
    .slice(0, directives.length)
    .every((statement, index) => statement === directives[index])
    ? directives.at(-1)
    : undefined;
  if (prologue) {
    output.appendLeft(prologue.end, `\nimport { ${names} } from "${RUNTIME}";`);
  } else {
    output.prepend(`import { ${names} } from "${RUNTIME}";\n`);
  }

  return {
    code: output.toString(),
    map: output.generateMap({
      source: file,
      includeContent: true,
      hires: true,
    }),
    messages: [...messages],
  };
}
