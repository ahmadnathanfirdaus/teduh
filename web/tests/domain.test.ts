import { describe, expect, it } from "vitest";
import seed from "../../api/seed/models.json";
import { nextCar, type CarSummary } from "../src/domain/cars/car.ts";
import { chooseCompared, compareCars } from "../src/domain/cars/compare-cars.ts";
import { NO_FILTER, filterCars } from "../src/domain/cars/filter-cars.ts";
import { findDealers, type Dealer } from "../src/domain/dealers/dealer.ts";
import { instalmentsOf } from "../src/domain/offers/offer.ts";
import { chargeAtHome } from "../src/domain/range/charge-at-home.ts";
import { estimateRange, reachOf } from "../src/domain/range/estimate-range.ts";
import { isEmail, isPhone } from "../src/domain/shared/person.ts";
import { bookableDates, stepOf } from "../src/domain/test-drives/test-drive.ts";

const cars = seed.map(({ texts, ...car }) => ({ ...car, ...texts.en, variants: car.variants.map(({ texts: t, ...v }) => ({ ...v, name: t.en.name })) })) as unknown as CarSummary[];
const slugs = (list: CarSummary[]) => list.map((c) => c.slug);

describe("filters", () => {
  it("finds cars by type, seats, and price", () => {
    expect(slugs(filterCars(cars, NO_FILTER))).toEqual(["payung", "selasar", "serambi", "lumbung"]);
    expect(slugs(filterCars(cars, { ...NO_FILTER, seats: 7 }))).toEqual(["serambi"]);
    expect(slugs(filterCars(cars, { ...NO_FILTER, maxPriceIdr: 400_000_000, sortBy: "range" }))).toEqual(["selasar", "payung"]);
    expect(filterCars(cars, { ...NO_FILTER, body: "city", seats: 5 })).toEqual([]);
  });
  it("starts over after the last car", () => {
    expect(nextCar(cars, "lumbung").slug).toBe("payung");
  });
});

describe("comparison", () => {
  const [payung, selasar] = cars;
  it("marks the best value, and none where all are equal or nothing is better", () => {
    const rows = Object.fromEntries(compareCars([payung, selasar]).map((r) => [r.measure, r.best]));
    expect(rows).toMatchObject({ price: [0], range: [1], turningCircle: [0], width: [] });
    expect(compareCars([payung, payung]).every((r) => r.best.length === 0)).toBe(true);
  });
  it("takes two or three known cars from an address", () => {
    expect(chooseCompared(cars, [])).toEqual(["payung", "selasar"]);
    expect(chooseCompared(cars, ["lumbung"])).toEqual(["lumbung", "payung"]);
    expect(chooseCompared(cars, ["x", "lumbung", "lumbung", "serambi", "payung", "selasar"])).toEqual(["lumbung", "serambi", "payung"]);
  });
});

describe("range", () => {
  const battery = { batteryKwh: 51, rangeKm: 385, coolingKw: 1 };
  const city = { road: "city", cooling: false, rain: false, people: 1 } as const;
  it("gets shorter with cooling, rain, people, and speed", () => {
    const plain = estimateRange(battery, city).km;
    expect(plain).toBeLessThanOrEqual(385);
    for (const change of [{ cooling: true }, { rain: true }, { people: 5 }, { road: "toll" }] as const) expect(estimateRange(battery, { ...city, ...change }).km).toBeLessThan(plain);
  });
  it("loses most to the cooling where the car stands", () => {
    const share = (road: "jam" | "toll") => estimateRange(battery, { ...city, road, cooling: true }).coolingShare;
    expect(share("jam")).toBeGreaterThan(0.3);
    expect(share("toll")).toBeLessThan(0.1);
  });
  it("keeps a reserve when it says how far that is", () => {
    expect([300, 310, 160, 150].map((km) => reachOf(km, 140))).toEqual(["one-way", "one-way", "one-way", "stop"]);
    expect(reachOf(312, 140)).toBe("return");
  });
  it("tells whether a night is enough", () => {
    expect(chargeAtHome(40, 16.5, 2.2)).toEqual({ kwhPerDay: 7.3, hoursPerNight: 3.3, fits: true, costPerMonthIdr: 370_000 });
    expect(chargeAtHome(150, 16.5, 1.3).fits).toBe(false);
  });
});

describe("instalments", () => {
  it("add up to at least the loan with its interest", () => {
    const { downPaymentIdr, loanIdr, monthlyIdr, totalIdr } = instalmentsOf(398_000_000, 30, 36);
    expect([downPaymentIdr, loanIdr]).toEqual([119_400_000, 278_600_000]);
    expect(monthlyIdr % 1000).toBe(0);
    expect(monthlyIdr * 36).toBeGreaterThanOrEqual(loanIdr * 1.117);
    expect(totalIdr).toBe(downPaymentIdr + monthlyIdr * 36);
  });
});

describe("test drives", () => {
  it("are possible from tomorrow for 30 days, but not on Sundays", () => {
    const { first, last, isOpen } = bookableDates("2026-12-26");
    expect([first, last]).toEqual(["2026-12-27", "2027-01-25"]);
    expect([isOpen("2026-12-27"), isOpen("2026-12-28")]).toEqual([false, true]);
  });
  it("lead back to the first step with a mistake", () => {
    expect([stepOf(["time"]), stepOf(["email", "dealer"]), stepOf(["unknown"])]).toEqual([2, 1, 3]);
  });
});

describe("people and dealers", () => {
  it("accepts phone numbers as people write them", () => {
    expect(["0812 5550 0123", "+62 (21) 5550-0108", "12345678"].every(isPhone)).toBe(true);
    expect(["0812", "abcdefgh", "0812x5550123"].some(isPhone)).toBe(false);
    expect([isEmail(" ani@example.test "), isEmail("ani@example")]).toEqual([true, false]);
  });
  it("finds dealers by city, by street, and by charger", () => {
    const dealers = [{ city: "Bandung", address: "Jl. Atap 3", fastChargingKw: 120 }, { city: "Manado", address: "Jl. Kanopi 9", fastChargingKw: 0 }] as Dealer[];
    const cities = (text: string, fast = false) => findDealers(dealers, text, fast).map((d) => d.city);
    expect([cities("  BAND"), cities("kanopi"), cities("", true), cities("Paris")]).toEqual([["Bandung"], ["Manado"], ["Bandung"], []]);
  });
});
