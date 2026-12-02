import assert from "node:assert/strict";
import { readdir, readFile, lstat } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const site = new URL("../site/", import.meta.url);
const html = await readFile(new URL("index.html", site), "utf8");
const agents = [
  "factory-coordinator", "factory-planner", "factory-builder",
  "factory-tester", "factory-reviewer", "factory-deployer",
];

test("overview includes exactly the six factory roles", () => {
  const actual = [...html.matchAll(/data-agent="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(actual, agents);
});

test("page has accessible landmarks and working fragment navigation", () => {
  assert.match(html, /<html lang="en">/);
  assert.match(html, /name="viewport"/);
  assert.equal([...html.matchAll(/<h1[ >]/g)].length, 1);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "IDs must be unique");
  for (const [, id] of html.matchAll(/(?:href="#|aria-labelledby=")([^"]+)"/g)) {
    assert.ok(ids.includes(id), `Missing fragment or label target: ${id}`);
  }
  assert.match(html, /:focus-visible/);
  assert.match(html, /@media \(max-width: 480px\)/);
});

test("static overview does not rely on domain-root assets or remote resources", () => {
  for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    assert.ok(target.startsWith("#"), `Unexpected resource dependency: ${target}`);
  }
});

test("theme detection respects system preference and explicit override", () => {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, "Theme script is required");
  for (const [search, dark, expected] of [
    ["", false, "light"], ["", true, "dark"],
    ["?scoutTheme=light", true, "light"], ["?scoutTheme=dark", false, "dark"],
  ]) {
    let theme;
    runInNewContext(script, {
      URLSearchParams,
      window: { location: { search }, matchMedia: () => ({ matches: dark }) },
      document: { documentElement: { setAttribute: (name, value) => {
        assert.equal(name, "data-theme");
        theme = value;
      } } },
    });
    assert.equal(theme, expected);
  }
});

test("theme selector reflects and changes the active theme", () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const script = scripts[1]?.[1];
  assert.ok(script, "Theme selector script is required");
  assert.match(html, /<label for="theme-select">Color theme<\/label>/);
  assert.match(html, /<option value="light">Light<\/option>/);
  assert.match(html, /<option value="dark">Dark<\/option>/);

  for (const initialTheme of ["light", "dark"]) {
    let activeTheme = initialTheme;
    let onChange;
    const select = {
      value: "",
      addEventListener: (event, handler) => {
        assert.equal(event, "change");
        onChange = handler;
      },
    };
    runInNewContext(script, {
      document: {
        documentElement: {
          getAttribute: () => activeTheme,
          setAttribute: (name, value) => {
            assert.equal(name, "data-theme");
            activeTheme = value;
          },
        },
        querySelector: (selector) => {
          assert.equal(selector, "#theme-select");
          return select;
        },
      },
    });
    assert.equal(select.value, initialTheme);
    select.value = initialTheme === "light" ? "dark" : "light";
    onChange();
    assert.equal(activeTheme, select.value);
  }
});

test("overview explicitly identifies disabled intake and deferred deployment", () => {
  assert.match(html, /Automatic issue intake is not enabled yet/);
  assert.match(html, /publishing awaits a compatible organization-owned repository/);
  assert.match(html, /Azure Container Apps will be considered later/);
});

test("Pages artifact contains only regular static files and directories", async () => {
  async function check(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = new URL(entry.name, directory);
      const stat = await lstat(path);
      assert.ok(!stat.isSymbolicLink(), `Symlink cannot be published: ${entry.name}`);
      if (stat.isDirectory()) {
        await check(new URL(`${entry.name}/`, directory));
      } else {
        assert.ok(stat.isFile(), `Non-file artifact: ${entry.name}`);
        assert.match(entry.name, /\.(?:html|css|js|json|png|jpg|jpeg|svg|ico|webp|woff2|txt)$/i);
      }
    }
  }
  await check(site);
});
