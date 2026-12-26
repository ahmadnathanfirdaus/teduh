import { formatDate, type LocalDate } from "compose-typescript/date";

export const formatNumber = (value: number, locale: string, digits = 0): string =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);

/** "Rp 398.000.000" in Indonesian and "Rp 398,000,000" in English. */
export const formatRupiah = (idr: number, locale: string): string => `Rp\u00a0${formatNumber(idr, locale)}`;

/** Millimetres as centimetres, which is how people measure a garage. */
export const formatCm = (mm: number, locale: string): string => `${formatNumber(mm / 10, locale)}\u00a0cm`;
/** Half a centimetre counts where the ground is close. */
export const formatExactCm = (mm: number, locale: string): string => `${formatNumber(mm / 10, locale, 1)}\u00a0cm`;

/** Units that have another name in Indonesian. */
export const formatMinutes = (minutes: number, locale: string): string => `${formatNumber(minutes, locale)}\u00a0${locale === "id" ? "menit" : "min"}`;
export const formatSpeed = (kmh: number, locale: string): string => `${formatNumber(kmh, locale)}\u00a0${locale === "id" ? "km/jam" : "km/h"}`;
export const formatSeconds = (seconds: number, locale: string): string => `${formatNumber(seconds, locale, 1)}\u00a0${locale === "id" ? "detik" : "s"}`;

export const formatDay = (isoDate: string, locale: string): string => formatDate(isoDate as LocalDate, locale, "long");

/** "Kunyit dan Bata", "Turmeric and Brick". */
export const formatList = (items: string[], locale: string): string => new Intl.ListFormat(locale).format(items);
