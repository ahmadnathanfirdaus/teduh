import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import type { Database } from "bun:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createOfferRepository } from "../src/contexts/offers/repository.ts";
import { createTestDriveRepository } from "../src/contexts/test-drives/repository.ts";
import { isBookableDate, todayInJakarta } from "../src/contexts/test-drives/schedule.ts";
import { startServer } from "../src/server.ts";
import { openDatabase } from "../src/shared/database/open.ts";
import { seedContent } from "../src/shared/database/seed.ts";
import { TooManyRequests } from "../src/shared/http/errors.ts";
import { createRateLimit } from "../src/shared/http/rate-limit.ts";
import { plainLine } from "../src/shared/person.ts";

const ORIGIN = "http://localhost:5480";
/** A Monday, 06:00 in Jakarta. */
const NOW = new Date("2026-06-07T23:00:00Z");
let db: Database;
let server: ReturnType<typeof startServer>;
beforeAll(() => {
  db = openDatabase(":memory:");
  seedContent(db);
  server = startServer(db, { port: 0, allowedOrigins: [ORIGIN], now: () => NOW });
});
afterAll(() => server.stop(true));

const get = async (path: string) => {
  const response = await fetch(new URL(path, server.url));
  return { status: response.status, body: (await response.json()) as any };
};
const post = async (path: string, body: unknown) => {
  const response = await fetch(new URL(path, server.url), { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });
  return { status: response.status, body: (await response.json()) as any };
};
const person = { name: "Ani", phone: "0812 5550 0123", email: "ani@example.test", consent: true };
const drive = { ...person, model: "selasar", dealer: "semarang", date: "2026-06-09", time: "10:00" };
const offer = { ...person, variant: "selasar-long-range", color: "moss", dealer: "bandung", downPaymentPercent: 30, months: 36 };

describe("content", () => {
  test("every list exists in both languages with the same slugs", async () => {
    for (const path of ["models", "colors", "articles"]) {
      const [id, en] = [await get(`/api/${path}?locale=id`), await get(`/api/${path}?locale=en`)];
      expect(id.body.length).toBeGreaterThan(3);
      expect(en.body.map((x: any) => x.slug)).toEqual(id.body.map((x: any) => x.slug));
      expect(en.body[0]).not.toEqual(id.body[0]);
    }
    const [id, en] = [await get("/api/company?locale=id"), await get("/api/company")];
    for (const part of ["about", "principles", "timeline"]) expect(en.body[part]).toHaveLength(id.body[part].length);
  });

  test("English is what people get who ask for no language, or for an unknown one", async () => {
    const english = await get("/api/company?locale=en");
    expect(await get("/api/company")).toEqual(english);
    expect(await get("/api/company?locale=fr")).toEqual(english);
  });

  test("the numbers of a car fit together", async () => {
    for (const car of (await get("/api/models")).body) {
      const { facts, variants } = car;
      expect(variants[0].slug).toBe(car.slug);
      expect(facts.wheelbaseMm).toBeLessThan(facts.lengthMm * 0.7);
      for (const v of variants) {
        const kwhPer100Km = (v.batteryKwh / v.rangeKm) * 100;
        expect(kwhPer100Km).toBeWithin(12, 20);
        // 10 to 80 percent cannot be faster than the most power that the car takes.
        expect((v.batteryKwh * 0.7) / (facts.dcMinutes / 60)).toBeLessThan(facts.dcKw);
      }
    }
  });

  test("a model has its colors, its variants, and a story", async () => {
    const { body } = await get("/api/models/lumbung");
    expect(body.variants.map((v: any) => v.slug)).toEqual(["lumbung", "lumbung-awd"]);
    expect(body.colors).toHaveLength(6);
    expect(body.story[0]).toMatchObject({ picture: "flood" });
  });

  test("article search matches the body and treats % literally", async () => {
    expect((await get("/api/articles?query=ticket+office")).body.map((a: any) => a.slug)).toEqual(["taking-an-electric-car-on-the-ferry"]);
    expect((await get("/api/articles?query=%25")).body).toEqual([]);
  });

  test("unknown items and paths answer 404 as JSON", async () => {
    expect(await get("/api/models/none")).toEqual({ status: 404, body: { error: "not_found" } });
    expect((await get("/nope")).status).toBe(404);
  });
});

describe("test drives", () => {
  test("a booked time is gone for everybody else", async () => {
    const times = "/api/test-drives/times?dealer=semarang&model=selasar&date=2026-06-09";
    expect((await get(times)).body.times).toContain("10:00");
    const answer = await post("/api/test-drives?locale=id", { ...drive, name: "  Budi  " });
    expect(answer.status).toBe(201);
    expect(answer.body.code).toMatch(/^TD-[A-Z2-9]{6}$/);
    expect((await get(times)).body.times).not.toContain("10:00");
    expect(await post("/api/test-drives", drive)).toEqual({ status: 409, body: { error: "time_taken" } });
    expect(createTestDriveRepository(db).latest(1)[0]).toMatchObject({ name: "Budi", locale: "id", code: answer.body.code });
  });

  test("names every field that is wrong", async () => {
    expect(await post("/api/test-drives", { email: "a@b", phone: "12", model: "none", date: "2026-06-14", time: "12:00" })).toEqual({
      status: 422,
      body: { error: "invalid", fields: { name: "required", phone: "invalid", email: "invalid", consent: "required", model: "invalid", dealer: "required", date: "invalid", time: "invalid" } },
    });
    expect((await post("/api/test-drives", "not json")).status).toBe(422);
  });

  test("dates are from tomorrow, for 30 days, without Sundays", () => {
    expect(todayInJakarta(NOW)).toBe("2026-06-08");
    const bookable = (date: string) => isBookableDate(date, NOW);
    expect(["2026-06-08", "2026-06-09", "2026-07-08", "2026-07-09"].map(bookable)).toEqual([false, true, true, false]);
    expect(["2026-06-14", "2026-02-30", "tomorrow", ""].map(bookable)).toEqual([false, false, false, false]);
  });

  test("bots get an answer, and nothing is stored", async () => {
    const before = createTestDriveRepository(db).latest(50).length;
    expect((await post("/api/test-drives", { website: "http://spam.test" })).status).toBe(201);
    expect(createTestDriveRepository(db).latest(50)).toHaveLength(before);
  });
});

describe("offers", () => {
  test("takes a complete one and names what is wrong with others", async () => {
    expect((await post("/api/offers", offer)).body.code).toMatch(/^QT-[A-Z2-9]{6}$/);
    expect((await post("/api/offers", { ...offer, variant: "none", downPaymentPercent: 5, months: 13 })).body.fields)
      .toEqual({ variant: "invalid", downPaymentPercent: "invalid", months: "invalid" });
  });
});

describe("the server", () => {
  test("starting again keeps what visitors sent", () => {
    const before = createTestDriveRepository(db).latest(50).length;
    seedContent(db);
    expect(createTestDriveRepository(db).latest(50)).toHaveLength(before);
  });

  test("a database from before the English names keeps its offers, with the new names of the color and the version", () => {
    const folder = mkdtempSync(join(tmpdir(), "teduh-"));
    const path = join(folder, "app.db");
    const { consent: _, ...sent } = offer;
    const before = openDatabase(path);
    before.run("DELETE FROM schema_migrations WHERE name IN ('0003_english_colors.sql', '0004_english_versions.sql')");
    createOfferRepository(before).save({ ...sent, locale: "id", color: "kunyit", variant: "selasar-jauh", code: "PN-ABC234", receivedAt: NOW.toISOString() });
    before.close();
    const after = openDatabase(path);
    seedContent(after);
    expect(createOfferRepository(after).latest(5)).toEqual([{ ...sent, locale: "id", color: "turmeric", variant: "selasar-long-range", code: "PN-ABC234", receivedAt: NOW.toISOString() }]);
    after.close();
    rmSync(folder, { recursive: true });
  });

  test("only the website may call it from a browser", async () => {
    const allow = async (origin: string) =>
      (await fetch(new URL("/api/models", server.url), { headers: { Origin: origin } })).headers.get("Access-Control-Allow-Origin");
    expect(await allow(ORIGIN)).toBe(ORIGIN);
    expect(await allow("https://elsewhere.test")).toBeNull();
  });

  test("limits how much one visitor can send", () => {
    let time = 0;
    const check = createRateLimit({ limit: 2, windowMillis: 1000, now: () => time });
    check("a"); check("a"); check("b");
    expect(() => check("a")).toThrow(TooManyRequests);
    time = 1001;
    check("a");
  });

  test("prints nothing that a terminal would carry out", () => {
    expect(plainLine("Ani\u001b[2J\n  Putri\u202e")).toBe("Ani [2J Putri");
  });
});

describe("who a form is from", () => {
  test("the server of the website may say it, and nobody else", async () => {
    const own = startServer(db, { port: 0, allowedOrigins: [], secret: "s3cret", now: () => NOW });
    const send = async (headers: Record<string, string>) =>
      (await fetch(new URL("/api/offers", own.url), { method: "POST", body: JSON.stringify(offer), headers })).status;
    try {
      for (let i = 0; i < 8; i++) await send({ "X-Api-Secret": "s3cret", "X-Visitor": "1.2.3.4" });
      expect(await send({ "X-Api-Secret": "s3cret", "X-Visitor": "1.2.3.4" })).toBe(429);
      expect(await send({ "X-Api-Secret": "s3cret", "X-Visitor": "1.2.3.5" })).toBe(201);
      // Without the secret the header means nothing, so these all come from this computer.
      for (let i = 0; i < 8; i++) await send({ "X-Visitor": `5.5.5.${i}` });
      expect(await send({ "X-Api-Secret": "wrong", "X-Visitor": "9.9.9.9" })).toBe(429);
    } finally {
      own.stop(true);
    }
  });
});
