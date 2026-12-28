import { describe, expect, it } from "vitest";
import en from "../src/resources/values/strings.json";
import id from "../src/resources/values-id/strings.json";

const sources = import.meta.glob("../src/**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

/** Folder of src/ that each import points to; packages keep their own name. */
const importsOf = (file: string): string[] =>
  [...sources[file].matchAll(/^(?:import|export) [^;]*?from "([^"]+)"/gm)].map(([, target]) => {
    if (!target.startsWith(".")) return target;
    return new URL(target, `file:///${file.replace("../", "")}`).pathname.split("/")[2];
  });
const filesIn = (layer: string) => Object.keys(sources).filter((f) => f.startsWith(`../src/${layer}/`));
const violations = (layer: string, isAllowed: (target: string) => boolean) =>
  filesIn(layer).flatMap((f) => importsOf(f).filter((t) => !isAllowed(t)).map((t) => `${f} -> ${t}`));

describe("layers", () => {
  it("domain depends on nothing else, not even the framework", () => {
    expect(filesIn("domain").length).toBeGreaterThan(5);
    expect(violations("domain", (t) => t === "domain")).toEqual([]);
  });

  it("data only knows the domain and the network client", () => {
    expect(violations("data", (t) => ["data", "domain", "compose-typescript/network"].includes(t))).toEqual([]);
  });

  it("presentation never touches data directly", () => {
    const isAllowed = (t: string) => ["presentation", "domain", "resources", "di", "server"].includes(t) || t.startsWith("compose-typescript") || t.startsWith("@fontsource-variable/gantari/");
    expect(violations("presentation", isAllowed)).toEqual([]);
  });

  it("only pages reach into the container and the code of the server", () => {
    const users = filesIn("presentation").filter((f) => importsOf(f).some((t) => t === "di" || t === "server"));
    expect(users.filter((f) => !f.includes("/pages/"))).toEqual([]);
  });
});

describe("the theme", () => {
  it("holds every color, except for paint and what lies on pictures", () => {
    const found = filesIn("presentation").filter((f) => !f.includes("/theme/")).flatMap((f) => (sources[f].match(/#[0-9a-f]{3,8}\b/gi) ?? []).map((c) => `${f} ${c}`));
    expect(found.filter((f) => !f.includes("/home/film.ts"))).toEqual([]);
  });
});

describe("strings.json", () => {
  it("has the same keys and placeholders in both languages", () => {
    const placeholders = (s: string) => (s.match(/%(\d+\$)?[sd]/g) ?? []).sort();
    expect(Object.keys(en)).toEqual(Object.keys(id));
    for (const key of Object.keys(en) as (keyof typeof en)[]) expect([key, placeholders(en[key])]).toEqual([key, placeholders(id[key])]);
  });

  it("has no unused keys", () => {
    const code = Object.values(sources).join("\n");
    expect(Object.keys(en).filter((k) => !code.includes(`"${k}"`))).toEqual([]);
  });
});
