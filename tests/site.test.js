// The site is plain files. These checks catch a renamed module, an inline script, a dead link, a secret and stale pages.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { planPage } from "../scripts/plan.js";
import { allDays, tasksFor } from "../site/js/plan/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."),
  site = join(root, "site");
const read = (...path) => readFileSync(join(...path), "utf8");
const walk = (folder) =>
  readdirSync(folder)
    .filter((name) => ![".git", "node_modules"].includes(name))
    .flatMap((name) => {
      const path = join(folder, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });
const pages = readdirSync(site).filter((name) => name.endsWith(".html"));
const texts = walk(root).filter((path) => !/\.(woff2|png)$/.test(path));

function modules() {
  const seen = new Set();
  const visit = (path) => {
    if (seen.has(path)) return;
    seen.add(path);
    for (const [, next] of read(site, path).matchAll(/^import [^;]*?from "([^"]+)";/gm))
      visit(posix.join(posix.dirname(path), next));
  };
  visit("js/main.js");
  seen.delete("js/main.js");
  return [...seen].sort();
}

test("every page preloads exactly the modules it needs", () => {
  const needed = modules();
  for (const page of pages.filter((name) => name !== "404.html")) {
    const listed = [...read(site, page).matchAll(/modulepreload" href="\.\/([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(listed.sort(), needed, page);
  }
});

test("every link inside the site leads somewhere", () => {
  for (const page of pages) {
    for (const [, link] of read(site, page).matchAll(/(?:href|src)="(?:\.|\/SITREP)\/([^"#]*)"/g)) {
      assert.ok(
        ["", ".html"].some((end) => existsSync(join(site, (link || "index.html") + (link ? end : "")))),
        page + ": " + link
      );
    }
  }
});

test("one strict content security policy everywhere, and nothing inline", () => {
  const policies = new Set(
    pages.map((page) => read(site, page).match(/Content-Security-Policy" content="([^"]+)"/)[1])
  );
  assert.equal(policies.size, 1);
  assert.ok(!/unsafe|\*/.test([...policies][0]));
  for (const page of pages) assert.ok(!/<style|style="|\son\w+="|<script(?![^>]*src=)/.test(read(site, page)), page);
  for (const path of walk(join(site, "js")))
    assert.ok(!/innerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function/.test(read(path)), path);
});

test("no key, no mail address, and English only", () => {
  const key = /gh[pousr]_[A-Za-z0-9]{36}|github_pat_\w{60,}|-----BEGIN [A-Z ]*PRIVATE KEY/;
  const mail = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i;
  for (const path of texts) {
    const text = read(path);
    assert.ok(!key.test(text), path);
    assert.ok(!mail.test(text), path);
    assert.ok(!/[\u0980-\u09FF\u0600-\u06FF]/.test(text), path);
  }
});

test("the numbers in the briefing are the plan's", () => {
  const facts = [...read(site, "index.html").matchAll(/facts-line"><li>(\d+) posts<\/li><li>(\d+) labs/g)].map((m) =>
    m.slice(1).map(Number)
  );
  const planned = ["01", "02", "03"].map((month) => {
    const jobs = allDays()
      .filter((day) => day.slice(5, 7) === month)
      .flatMap(tasksFor);
    return [jobs.filter((t) => t.kind === "post").length, jobs.reduce((sum, t) => sum + (t.labs || 0), 0)];
  });
  assert.deepEqual(facts, planned);
});

test("docs/PLAN.md matches the plan the site uses", () => {
  assert.equal(read(root, "docs/PLAN.md"), planPage(), "run: npm run plan");
});
