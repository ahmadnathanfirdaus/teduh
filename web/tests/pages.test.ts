import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import id from "../src/resources/values/strings.json";
import en from "../src/resources/values-en/strings.json";

/** What `bun run build` wrote. Without a build there is nothing to look at. */
const DIST = resolve(process.cwd(), "dist");
const files = existsSync(DIST)
  ? readdirSync(DIST, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html"))
  : [];
const read = (file: string) => readFileSync(join(DIST, file), "utf8");
const body = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");

describe.skipIf(!files.length)("the exported pages", () => {
  it("exist in both languages", () => {
    const indonesian = files.filter((f) => !f.startsWith("en/") && f !== "404.html");
    expect(indonesian.length).toBeGreaterThan(15);
    expect(files.filter((f) => f.startsWith("en/")).map((f) => f.slice(3)).sort()).toEqual(indonesian.sort());
  });

  it("say on every page that the company does not exist", () => {
    for (const file of files) expect([file, read(file).includes(file.startsWith("en/") ? en.footer_sample : id.footer_sample)]).toEqual([file, true]);
  });

  it("have one h1, a title of their own, a description, and a language", () => {
    const titles = new Set<string>();
    for (const file of files) {
      const html = read(file);
      expect([file, body(html).match(/<h1[\s>]/g)?.length]).toEqual([file, 1]);
      expect(html).toContain(`<html lang="${file.startsWith("en/") ? "en" : "id"}"`);
      if (file !== "404.html") expect(html).toMatch(/<meta name="description" content="[^"]{20,}/);
      titles.add(`${file.startsWith("en/")}${/<title>([^<]+)/.exec(html)?.[1]}`);
    }
    expect(titles.size).toBe(files.length);
  });

  it("only name pictures that are there", () => {
    const missing = new Set<string>();
    for (const file of files) {
      for (const [path] of read(file).matchAll(/\/(?:img|film)\/[\w-]+\.(?:avif|webp|jpg|webm|mp4)/g)) if (!existsSync(join(DIST, path))) missing.add(path);
    }
    expect([...missing]).toEqual([]);
  });

  it("only link to pages that are there", () => {
    const missing = new Set<string>();
    for (const file of files) {
      for (const [, href] of body(read(file)).matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) {
        const path = href.replace(/^\/|\/$/g, "");
        if (!existsSync(join(DIST, path, "index.html"))) missing.add(`${file} -> ${href}`);
      }
    }
    expect([...missing]).toEqual([]);
  });

  it("carry structured data, and are all in the sitemap", () => {
    expect(read("models/lumbung/index.html")).toMatch(/"@type":"Car"/);
    expect(read("news/berapa-dalam-boleh-menerjang/index.html")).toMatch(/"@type":"NewsArticle"/);
    const sitemap = readFileSync(join(DIST, "sitemap.xml"), "utf8");
    expect(sitemap.match(/<loc>/g)!.length).toBe(files.length - 1);
  });

  it("write the largest picture of the start page into the HTML, to be loaded first", () => {
    expect(read("index.html")).toMatch(/<img[^>]*fetchpriority="high"/);
  });
});
