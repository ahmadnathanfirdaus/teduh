import type { StringKey } from "../../resources/strings.ts";

export const MENU = [
  { href: "/models", label: "nav_models" },
  { href: "/electric", label: "nav_electric" },
  { href: "/dealers", label: "nav_dealers" },
  { href: "/news", label: "nav_news" },
  { href: "/about", label: "nav_about" },
] as const satisfies { href: string; label: StringKey }[];

/** What people come to do, and what the header has no room for. */
export const TASKS = [
  { href: "/prices", label: "nav_prices" },
  { href: "/test-drive", label: "nav_test_drive" },
  { href: "/offer", label: "nav_offer" },
  { href: "/compare", label: "nav_compare" },
] as const satisfies { href: string; label: StringKey }[];

/** Pages that begin with a dark picture, which the header lies on. */
export const beginsWithStage = (path: string): boolean => path === "/" || path === "/electric" || path === "/about" || /^\/models\/[^/]+$/.test(path);
