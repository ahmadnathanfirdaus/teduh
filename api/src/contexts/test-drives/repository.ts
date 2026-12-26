import type { Database } from "bun:sqlite";
import type { TestDrive } from "./model.ts";

export const createTestDriveRepository = (db: Database) => ({
  /** false when somebody else has this car at this time. */
  save: (drive: TestDrive): boolean =>
    db.query(`
      INSERT INTO test_drives (code, received_at, locale, model, dealer, date, time, name, phone, email)
      VALUES ($code, $receivedAt, $locale, $model, $dealer, $date, $time, $name, $phone, $email)
      ON CONFLICT (dealer, model, date, time) DO NOTHING
    `).run({ ...drive }).changes === 1,
  takenTimes: (dealer: string, model: string, date: string): string[] =>
    db.query<{ time: string }, [string, string, string]>("SELECT time FROM test_drives WHERE dealer = ? AND model = ? AND date = ?")
      .all(dealer, model, date).map((row) => row.time),
  latest: (limit: number): TestDrive[] =>
    db.query<TestDrive, [number]>(`
      SELECT code, received_at AS receivedAt, locale, model, dealer, date, time, name, phone, email
      FROM test_drives ORDER BY received_at DESC LIMIT ?
    `).all(limit),
});
export type TestDriveRepository = ReturnType<typeof createTestDriveRepository>;
