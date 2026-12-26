import { PageTransition, SharedTransitionLayout, createApp } from "compose-typescript";
import { configureLog, logErrors } from "compose-typescript/log";
import { companies } from "./di/container.ts";
import { SiteLayout } from "./presentation/layout/site-layout.ts";
import { ErrorPage } from "./presentation/shared/error-page.ts";
import { theme, uiTheme } from "./presentation/theme/theme.ts";
import { LOCALES } from "./resources/strings.ts";

configureLog({ level: import.meta.env.DEV ? "d" : "w" });
logErrors();

export default createApp({
  pages: import.meta.glob("./presentation/pages/**/*.ts"),
  loadLayout: ({ locale, signal }) => companies.profile(locale, signal),
  layout: (page, company) => SharedTransitionLayout(() => SiteLayout(() => PageTransition({ transition: "fade" }, page), company)),
  error: (_error, retry) => ErrorPage(retry),
  i18n: { locales: LOCALES },
  site: { name: "Teduh", url: import.meta.env.VITE_SITE_URL, image: "/og.jpg" },
  theme,
  themes: [uiTheme],
  globalStyles: {
    "::selection": { background: theme.colors.signal, color: theme.colors.onSignal },
    html: { scrollbarColor: `${theme.colors.control} transparent`, caretColor: theme.colors.ink },
    a: { textUnderlineOffset: "0.2em", textDecorationThickness: "0.08em" },
    "p, h1, h2, h3": { margin: 0 },
    "h1, h2, h3, legend": { textWrap: "balance" },
    p: { textWrap: "pretty" },
    "button, summary, select, label": { cursor: "pointer" },
  },
});
