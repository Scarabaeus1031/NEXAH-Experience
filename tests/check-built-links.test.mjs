import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";

const checker = fileURLToPath(new URL("../scripts/check-built-links.mjs", import.meta.url));

test("the built link checker skips inline templates and checks real tags", (context) => {
  const root = mkdtempSync(join(tmpdir(), "nexah-built-links-"));
  context.after(() => rmSync(root, { recursive: true, force: true }));
  for (const file of [
    "robots.txt", "favicon.png", "sitemap-index.xml", "llms.txt",
    "ai/nexah.md", "ai/ecosystem.json", "ai/ecosystem.schema.json",
  ]) {
    const target = join(root, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, "");
  }
  const index = join(root, "index.html");
  const inlineTemplate = '<script>const readingLink = `<a href="${readingSources[i]}">Source</a>`;</script>';
  writeFileSync(index, inlineTemplate + '<a href="/llms.txt">LLMs</a>');
  assert.match(execFileSync(process.execPath, [checker, root], { encoding: "utf8" }), /no broken internal links/);

  writeFileSync(index, inlineTemplate + '<a href="/absent.html">Absent</a><script src="/absent.js"></script><iframe src="/absent-frame.html"></iframe>');
  const result = spawnSync(process.execPath, [checker, root], { encoding: "utf8" });
  assert.equal(result.status, 1);
  for (const file of ["/absent.html", "/absent.js", "/absent-frame.html"]) {
    assert.ok(result.stderr.includes(file));
  }
  assert.ok(!result.stderr.includes("readingSources"));
});
