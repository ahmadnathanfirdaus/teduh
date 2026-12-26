/** When dealers lend out a car, in the time zone of Jakarta. */
export const TIMES = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"] as const;
/** From tomorrow until this many days ahead. */
export const DAYS_AHEAD = 30;

const DAY = 24 * 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const todayInJakarta = (now: Date): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now);

/** Closed on Sundays, and nothing on the same day. */
export const isBookableDate = (date: string, now: Date): boolean => {
  if (!ISO_DATE.test(date)) return false;
  const day = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) return false;
  const ahead = (day.getTime() - Date.parse(`${todayInJakarta(now)}T00:00:00Z`)) / DAY;
  return ahead >= 1 && ahead <= DAYS_AHEAD && day.getUTCDay() !== 0;
};
