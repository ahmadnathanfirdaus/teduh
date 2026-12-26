import { createCode } from "../../shared/code.ts";
import { Conflict } from "../../shared/http/errors.ts";
import type { NewTestDrive, TestDrive } from "./model.ts";
import type { TestDriveRepository } from "./repository.ts";
import { TIMES, isBookableDate } from "./schedule.ts";

export const createTestDriveService = (repository: TestDriveRepository, now: () => Date) => ({
  now,
  freeTimes: (dealer: string, model: string, date: string): string[] => {
    if (!isBookableDate(date, now())) return [];
    const taken = new Set(repository.takenTimes(dealer, model, date));
    return TIMES.filter((time) => !taken.has(time));
  },
  book: (drive: NewTestDrive): TestDrive => {
    const booked = { ...drive, code: createCode("TD"), receivedAt: now().toISOString() };
    if (!repository.save(booked)) throw new Conflict("time_taken");
    return booked;
  },
});
export type TestDriveService = ReturnType<typeof createTestDriveService>;
