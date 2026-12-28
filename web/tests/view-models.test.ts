import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHttpClient } from "compose-typescript/network";
import seed from "../../api/seed/models.json";
import { createOfferApiRepository } from "../src/data/offers/offer-api-repository.ts";
import { createTestDriveApiRepository } from "../src/data/test-drives/test-drive-api-repository.ts";
import type { ArticleRepository, ArticleSummary } from "../src/domain/articles/article.ts";
import type { CarSummary, Color } from "../src/domain/cars/car.ts";
import type { TestDriveRequest, TestDriveResult } from "../src/domain/test-drives/test-drive.ts";
import { CompareViewModel } from "../src/presentation/compare/compare-view-model.ts";
import { RangeViewModel } from "../src/presentation/electric/range-view-model.ts";
import { ModelsViewModel } from "../src/presentation/models/models-view-model.ts";
import { NewsViewModel } from "../src/presentation/news/news-view-model.ts";
import { OfferViewModel } from "../src/presentation/offer/offer-view-model.ts";
import { addressOf, readReceived } from "../src/presentation/offer/received-offer.ts";
import { NOBODY } from "../src/presentation/shared/person-rules.ts";
import { TestDriveViewModel } from "../src/presentation/test-drive/test-drive-view-model.ts";

const cars = seed as unknown as CarSummary[];
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("ModelsViewModel", () => {
  it("clears the filters and keeps the order", () => {
    const vm = new ModelsViewModel(cars);
    vm.change({ seats: 7, body: "city", sortBy: "size" });
    expect(vm.shown.value).toEqual([]);
    vm.reset();
    expect(vm.filter.value).toMatchObject({ seats: 0, body: "all", sortBy: "size" });
    expect(vm.shown.value).toHaveLength(4);
  });
});

describe("CompareViewModel", () => {
  it("swaps places instead of showing a car twice, and reports the choice", () => {
    const onChange = vi.fn();
    const vm = new CompareViewModel(cars, onChange);
    vm.replace(0, "selasar");
    expect(vm.slugs.value).toEqual(["selasar", "payung"]);
    vm.add();
    vm.add();
    expect(vm.slugs.value).toEqual(["selasar", "payung", "serambi"]);
    vm.removeLast();
    vm.removeLast();
    expect(vm.slugs.value).toHaveLength(2);
    expect(onChange).toHaveBeenLastCalledWith(["selasar", "payung"]);
  });
});

describe("RangeViewModel", () => {
  it("carries the road and the car over to charging at home", () => {
    const vm = new RangeViewModel(cars);
    const before = vm.home.value.kwhPerDay;
    vm.changeTrip({ road: "jam" });
    expect(vm.home.value.kwhPerDay).toBeGreaterThan(before);
    vm.slug.value = "payung";
    expect(vm.car.value.slug).toBe("payung");
    expect(vm.share.value).toBeLessThan(1);
  });
});

describe("NewsViewModel", () => {
  const article = (slug: string) => ({ slug }) as ArticleSummary;
  const all = [article("a"), article("b")];
  const create = (search: ArticleRepository["search"]) => new NewsViewModel(all, { search, find: async () => null }, "en");

  it("waits for typing to stop and only sends the last query", async () => {
    const search = vi.fn(async (q: string) => [article(q)]);
    const vm = create(search);
    vm.search("f"); vm.search("fe"); vm.search("ferry ");
    expect(vm.results.value.status).toBe("loading");
    await vi.advanceTimersByTimeAsync(300);
    expect(search.mock.calls.map(([q]) => q)).toEqual(["ferry"]);
    expect(vm.results.value).toEqual({ status: "success", data: [article("ferry")] });
  });

  it("ignores a slow answer after the search is cleared", async () => {
    const vm = create(() => new Promise((done) => setTimeout(() => done([article("slow")]), 1000)));
    vm.search("x");
    await vi.advanceTimersByTimeAsync(300);
    vm.search("");
    await vi.advanceTimersByTimeAsync(2000);
    expect(vm.results.value).toEqual({ status: "success", data: all });
  });
});

describe("TestDriveViewModel", () => {
  const request: TestDriveRequest = { model: "selasar", dealer: "semarang", date: "2026-12-28", time: "10:00", name: "Ani", phone: "0812 5550 0123", email: "ani@example.test", consent: true, website: "" };
  const create = (result: TestDriveResult, freeTimes = vi.fn(async (_dealer: string, _model: string, _date: string) => ["09:00"])) =>
    ({ freeTimes, vm: new TestDriveViewModel({ freeTimes, book: async () => result }, "en") });

  it("asks for times only when everything is chosen, and shows the last answer", async () => {
    const freeTimes = vi.fn((_dealer: string, _model: string, date: string) => new Promise<string[]>((done) => setTimeout(() => done([date]), date === "2026-12-28" ? 500 : 10)));
    const { vm } = create({ outcome: "unavailable" }, freeTimes as never);
    vm.loadTimes({ ...request, dealer: "" });
    expect(vm.times.value).toBeNull();
    vm.loadTimes(request);
    vm.loadTimes({ ...request, date: "2026-12-29" });
    await vi.advanceTimersByTimeAsync(1000);
    expect(vm.times.value).toEqual({ status: "success", data: ["2026-12-29"] });
  });

  it("keeps the code of a booking", async () => {
    const { vm } = create({ outcome: "booked", code: "TD-ABC234" });
    await vm.book(request);
    expect(vm.booking.value).toEqual({ code: "TD-ABC234", request });
    vm.startOver();
    expect([vm.booking.value, vm.step.value]).toEqual([null, 0]);
  });

  it("loads the times again when somebody else was faster", async () => {
    const { vm, freeTimes } = create({ outcome: "taken" });
    await vm.book(request);
    await vi.advanceTimersByTimeAsync(0);
    expect(freeTimes).toHaveBeenCalledWith("semarang", "selasar", "2026-12-28", expect.anything());
    expect(vm.booking.value).toBeNull();
  });
});

describe("OfferViewModel", () => {
  it("adds the price of the color", () => {
    const colors = [{ slug: "rain", priceIdr: 0 }, { slug: "brick", priceIdr: 6_000_000 }] as Color[];
    const vm = new OfferViewModel(cars, colors);
    expect(vm.priceOf({ variant: "selasar", color: "brick" }) - vm.priceOf({ variant: "selasar", color: "rain" })).toBe(6_000_000);
    expect(vm.carOf("lumbung-awd").slug).toBe("lumbung");
  });
});

describe("the ticket of an offer", () => {
  it("says in its address what was asked for, but not by whom", () => {
    const offer = { ...NOBODY, name: "Ana", phone: "0812", email: "ana@example.com", variant: "selasar", color: "rain", dealer: "bandung", downPaymentPercent: 30, months: 36, code: "QT-ABC234" };
    const address = addressOf(offer);
    expect(address).not.toMatch(/Ana|0812|example/);
    expect(readReceived(new URL(address, "https://teduh.test").searchParams)).toEqual({ code: "QT-ABC234", variant: "selasar", color: "rain", dealer: "bandung", downPaymentPercent: 30, months: 36 });
  });
  it("needs a code", () => {
    expect(readReceived(new URLSearchParams())).toBeNull();
    expect(readReceived(new URLSearchParams({ code: "<b>x</b>" }))).toBeNull();
  });
});

describe("repositories", () => {
  const answering = (status: number, body: unknown = {}) => createHttpClient({ baseUrl: "http://api.test", fetch: async () => Response.json(body, { status }) });

  it("translate HTTP answers into words", async () => {
    const book = (status: number, body?: unknown) => createTestDriveApiRepository(answering(status, body)).book({} as never, "en");
    expect(await book(201, { code: "TD-1" })).toEqual({ outcome: "booked", code: "TD-1" });
    expect(await book(409)).toEqual({ outcome: "taken" });
    expect(await book(422, { fields: { email: "invalid" } })).toEqual({ outcome: "invalid", errors: { email: "invalid" } });
    expect(await book(429)).toEqual({ outcome: "too_many" });
    expect(await createOfferApiRepository(answering(500)).send({} as never, "en")).toEqual({ outcome: "unavailable" });
  });

  it("say so when the server cannot be reached", async () => {
    const http = createHttpClient({ baseUrl: "http://api.test", fetch: async () => { throw new TypeError("cut off"); } });
    expect(await createOfferApiRepository(http).send({} as never, "en")).toEqual({ outcome: "unavailable" });
  });
});
