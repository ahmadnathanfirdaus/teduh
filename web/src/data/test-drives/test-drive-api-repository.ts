import type { HttpClient } from "compose-typescript/network";
import type { FieldErrorCode } from "../../domain/shared/person.ts";
import type { TestDriveField, TestDriveRepository } from "../../domain/test-drives/test-drive.ts";
import { sendForm } from "../http/send-form.ts";

type Errors = Partial<Record<TestDriveField, FieldErrorCode>>;

export const createTestDriveApiRepository = (http: HttpClient): TestDriveRepository => ({
  freeTimes: async (dealer, model, date, signal) =>
    (await http.get<{ times: string[] }>("/api/test-drives/times", { query: { dealer, model, date }, signal })).times,
  book: async (request, locale, signal) => {
    const answer = await sendForm<Errors>(http, "/api/test-drives", request, locale, signal);
    if (answer.outcome === "accepted") return { outcome: "booked", code: answer.code };
    if (answer.outcome === "conflict") return { outcome: "taken" };
    return answer;
  },
});
