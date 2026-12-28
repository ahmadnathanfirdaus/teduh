import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import en from "../src/resources/values/strings.json";
import id from "../src/resources/values-id/strings.json";

/** What `bun run build` wrote. Without a build there is nothing to look at. */
const DIST = resolve(process.cwd(), "dist");
const read = (file: string) => readFileSync(join(DIST, file), "utf8");
const files = existsSync(DIST)
  ? readdirSync(DIST, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html"))
  : [];
/** The server makes these when somebody asks, because they take a form. They have no file, but they are linked and in the sitemap. */
const PER_REQUEST = ["offer", "id/offer"];
const isIndonesian = (file: string) => file.startsWith("id/");
const isMissingPage = (file: string) => file.endsWith("404.html");
const body = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");

describe.skipIf(!files.length)("the exported pages", () => {
  it("exist in both languages", () => {
    const english = files.filter((f) => !isIndonesian(f) && !isMissingPage(f));
    expect(english.length).toBeGreaterThan(15);
    expect(files.filter((f) => isIndonesian(f) && !isMissingPage(f)).map((f) => f.slice(3)).sort()).toEqual(english.sort());
  });

  it("say on every page that the company does not exist", () => {
    for (const file of files) expect([file, read(file).includes((isIndonesian(file) ? id : en).footer_sample)]).toEqual([file, true]);
  });

  it("have one h1, a title of their own, a description, and a language", () => {
    const titles = new Set<string>();
    for (const file of files) {
      const html = read(file);
      expect([file, body(html).match(/<h1[\s>]/g)?.length]).toEqual([file, 1]);
      expect(html).toContain(`<html lang="${isIndonesian(file) ? "id" : "en"}"`);
      if (!isMissingPage(file)) expect(html).toMatch(/<meta name="description" content="[^"]{20,}/);
      titles.add(`${isIndonesian(file)}${/<title>([^<]+)/.exec(html)?.[1]}`);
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
        if (!PER_REQUEST.includes(path) && !files.includes(join(path, "index.html"))) missing.add(`${file} -> ${href}`);
      }
    }
    expect([...missing]).toEqual([]);
  });

  it("carry structured data, and are all in the sitemap", () => {
    expect(read("models/lumbung/index.html")).toMatch(/"@type":"Car"/);
    expect(read("news/how-deep-is-too-deep/index.html")).toMatch(/"@type":"NewsArticle"/);
    const sitemap = readFileSync(join(DIST, "sitemap.xml"), "utf8");
    const listed = [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+\/?([^<]*)/g)].map(([, path]) => path);
    const pages = files.filter((f) => !isMissingPage(f)).map((f) => f.replace(/\/?index\.html$/, ""));
    expect(listed.sort()).toEqual([...pages, ...PER_REQUEST].sort());
  });

  it("name English as the language for everybody else", () => {
    for (const [file, own] of [["models/lumbung/index.html", "/models/lumbung"], ["id/models/lumbung/index.html", "/id/models/lumbung"]]) {
      const links = Object.fromEntries([...read(file).matchAll(/<link rel="(?:canonical|alternate)"(?: hreflang="([^"]+)")? href="https?:\/\/[^/"]+([^"]*)"/g)].map(([, lang, path]) => [lang ?? "canonical", path]));
      expect(links).toEqual({ canonical: own, en: "/models/lumbung", id: "/id/models/lumbung", "x-default": "/models/lumbung" });
    }
  });

  it("write the largest picture of the start page into the HTML, to be loaded first", () => {
    expect(read("index.html")).toMatch(/<img[^>]*fetchpriority="high"/);
  });
});
