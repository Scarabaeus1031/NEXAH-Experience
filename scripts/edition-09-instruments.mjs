import { readFileSync } from "node:fs";
import ts from "typescript";

const copy = new Map(
  readFileSync(new URL("./edition-09-instrument-copy.txt", import.meta.url), "utf8")
    .trimEnd()
    .split("\n")
    .map((line) => {
      const separator = line.indexOf(" => ");
      if (separator < 1) throw new Error(`Invalid instrument translation: ${line}`);
      return [line.slice(0, separator), line.slice(separator + 4)];
    }),
);

function translate(value) {
  const replacement = copy.get(value.trim());
  if (!replacement) return value;
  const translated = value.replace(value.trim(), () => replacement);
  return replacement.startsWith(".") ? translated.trimStart() : translated;
}

function translateMarkup(html) {
  return html
    .replace(/(?<=>)[^<>]+(?=<)/g, translate)
    .replace(/\b(alt|title|aria-label|aria-valuetext|placeholder)=(["'])(.*?)\2/g,
      (whole, attribute, quote, value) => {
        const english = translate(value);
        if (english === value) return whole;
        const safe = english.replaceAll(quote, quote === '"' ? "&quot;" : "&#39;");
        return `${attribute}=${quote}${safe}${quote}`;
      });
}

function translateTemplateChunk(content) {
  // The interpolated "Blatt" labels number the petals in Volume II.
  return translateMarkup(content
    .replace(/(^|>)Blatt $/, "$1Petal ")
    .replace(/^ – kuenstlerisches Portal(?=">)/, " – artistic portal"))
    .replace(/^[^<>]+$/, translate)
    .replace(/^[^<>]+(?=<)/, translate)
    .replace(/(?<=>)[^<>]+$/, translate);
}

function translateScript(script) {
  const file = ts.createSourceFile("edition.js", script, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const edits = [];
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const english = node.text === "de-DE" ? "en-GB" : translateMarkup(translate(node.text));
      if (english !== node.text) {
        edits.push([node.getStart(file), node.end, JSON.stringify(english).replace(/<\/script/gi, "<\\/script")]);
      }
    } else if (ts.isTemplateLiteralToken(node)) {
      const token = node.getText(file);
      const tailLength = token.endsWith("${") ? 2 : 1;
      const content = token.slice(1, -tailLength);
      const english = translateTemplateChunk(content);
      if (english !== content) edits.push([node.getStart(file), node.end, token[0] + english + token.slice(-tailLength)]);
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  for (const [start, end, english] of edits.sort((a, b) => b[0] - a[0])) {
    script = script.slice(0, start) + english + script.slice(end);
  }
  return script;
}

export function englishInstruments(html) {
  // Keep data, IDs, handlers and calculation code intact. Translate markup and
  // the label strings emitted by the existing instruments.
  return html.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/gi)
    .map((part, index) => index % 2
      ? part.replace(/^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/i,
        (_, open, script, close) => open + translateScript(script) + close)
      : translateMarkup(part))
    .join("");
}
