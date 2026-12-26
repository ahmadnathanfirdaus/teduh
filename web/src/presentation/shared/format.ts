import { formatDate, type LocalDate } from "compose-typescript/date";
import { getString } from "../../resources/strings.ts";

export const formatNumber = (value: number, locale: string, digits = 0): string =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);

/** "Rp 398,000,000" in English and "Rp 398.000.000" in Indonesian. */
export const formatRupiah = (idr: number, locale: string): string => `Rp\u00a0${formatNumber(idr, locale)}`;

/** Millimeters as centimeters, which is how people measure a garage. */
export const formatCm = (mm: number, locale: string): string => `${formatNumber(mm / 10, locale)}\u00a0cm`;
/** Half a centimeter counts where the ground is close. */
export const formatExactCm = (mm: number, locale: string): string => `${formatNumber(mm / 10, locale, 1)}\u00a0cm`;

/** Units that have a name of their own in each language. */
export const formatMinutes = (minutes: number, locale: string): string => getString(locale, "unit_minutes", formatNumber(minutes, locale));
export const formatSpeed = (kmh: number, locale: string): string => getString(locale, "unit_speed", formatNumber(kmh, locale));
export const formatSeconds = (seconds: number, locale: string): string => getString(locale, "unit_seconds", formatNumber(seconds, locale, 1));

export const formatDay = (isoDate: string, locale: string): string => formatDate(isoDate as LocalDate, locale, "long");

/** "Turmeric and Brick", with the "and" of the language. */
export const formatList = (items: string[], locale: string): string => new Intl.ListFormat(locale).format(items);
