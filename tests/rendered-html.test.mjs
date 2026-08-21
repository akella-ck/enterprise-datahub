import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Enterprise DataHub landing page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Enterprise DataHub<\/title>/i);
  assert.match(html, /Find the right data\./);
  assert.match(html, /Get access without the runaround\./);
  assert.match(html, /For business/);
  assert.match(html, /For technical teams/);
  assert.match(html, /Built by Enterprise Data Team/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});

test("keeps the demo self-contained and GitHub Pages ready", async () => {
  const [page, layout, packageJson, pagesWorkflow] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../.github/workflows/deploy-pages.yml", import.meta.url), "utf8"),
  ]);

  assert.match(page, /Enterprise DataHub/);
  assert.match(page, /Synthetic Data Preview/);
  assert.match(page, /USE CATALOG/);
  assert.match(page, /SELECT/);
  assert.match(page, /MODIFY/);
  assert.doesNotMatch(page, /racetrac/i);
  assert.match(layout, /NEXT_PUBLIC_BASE_PATH/);
  assert.doesNotMatch(layout, /racetrac/i);
  assert.match(packageJson, /"build:pages": "next build --webpack"/);
  assert.match(pagesWorkflow, /actions\/deploy-pages@v4/);
  assert.match(pagesWorkflow, /NEXT_PUBLIC_BASE_PATH/);
});
