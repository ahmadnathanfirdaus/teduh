import { BasicText, Element, Icon, Link, LocalRouter, Row, key, mutableStateOf, remember, rememberIsCurrentPath, rememberLocale, rememberRoute } from "compose-typescript";
import { LOCALES, getString, stringResource } from "../../resources/strings.ts";
import { Container } from "../shared/container.ts";
import { ActionLink } from "../shared/action.ts";
import { Modifier } from "../theme/modifier.ts";
import { ThemeScope, theme } from "../theme/theme.ts";
import { Logo } from "./logo.ts";
import { MobileMenu } from "./mobile-menu.ts";
import { MENU, beginsWithStage } from "./navigation.ts";

const onlyWide = Modifier.css({ display: "none" }).lg((m) => m.css({ display: "flex" }));
const link = Modifier.bare().css({ display: "inline-flex", "align-items": "center" }).heightIn({ min: 44 });
const underlined = "inset 0 -3px 0 currentColor";

const LanguageLink = () => {
  const locale = rememberLocale();
  const { path } = rememberRoute();
  const other = LOCALES.find((l) => l !== locale)!;
  Link({
    // The page for unknown addresses has none of its own.
    href: path === "/404" ? "/" : path, locale: other, contentDescription: getString(other, "language_read"),
    modifier: link.attr("lang", other).css({ "justify-content": "center" }).widthIn({ min: 44 }).hover((m) => m.css({ "box-shadow": underlined })),
  }, () => BasicText(other.toUpperCase(), { style: theme.text.label }));
};

const MenuLink = (href: string, text: string) => {
  const isCurrent = rememberIsCurrentPath(href);
  Link({ href, modifier: link.css({ "box-shadow": isCurrent ? underlined : "none" }).hover((m) => m.css({ "box-shadow": underlined })) },
    () => BasicText(text, { style: theme.text.label }));
};

/** Thin bar at the top while the data for the next page is on its way. */
const LoadingBar = () => {
  if (!LocalRouter.current.isNavigating.value) return;
  Element("div", {
    modifier: Modifier.position("fixed", { top: 0, left: 0, right: 0 }).height(4).zIndex(60).background(theme.colors.signal),
    attrs: { role: "progressbar", "aria-label": stringResource("loading_page"), "data-k-motion": "pulse" },
  });
};

const SkipLink = () => {
  Link({
    href: "#main",
    modifier: Modifier.position("absolute", { left: 12, top: -90 }).zIndex(70).background(theme.colors.paper).color(theme.colors.ink).padding(14)
      .focus((m) => m.css({ top: "12px" })),
  }, () => BasicText(stringResource("skip_to_content"), { style: theme.text.label }));
};

const Bar = (isOver: boolean) => {
  const isOpen = remember(() => mutableStateOf(false));
  Element("header", {
    modifier: (isOver ? Modifier.position("absolute", { top: 0, left: 0, right: 0 }).zIndex(20) : Modifier.position("relative")).fillMaxWidth().color(theme.colors.ink),
  }, () => Container(() => {
    Row({ modifier: Modifier.fillMaxWidth().heightIn({ min: 88 }).css({ "align-items": "center", "justify-content": "space-between", gap: "24px" }) }, () => {
      Logo();
      Row({ as: "nav", modifier: onlyWide.semantics(stringResource("nav_main")).css({ gap: "clamp(20px, 2.4vw, 36px)" }) }, () => {
        for (const item of MENU) key(item.href, () => MenuLink(item.href, stringResource(item.label)));
      });
      Row({ modifier: Modifier.css({ "align-items": "center", gap: "8px" }) }, () => {
        LanguageLink();
        ActionLink(stringResource("nav_test_drive"), { href: "/test-drive", kind: "other", modifier: onlyWide.css({ "min-height": "44px" }).padding({ vertical: 8 }) });
        Element("button", {
          modifier: link.css({ "justify-content": "center", background: "none", border: "0", padding: "0" }).widthIn({ min: 44 }).lg((m) => m.css({ display: "none" })),
          attrs: { type: "button", "aria-label": stringResource("nav_open"), "aria-haspopup": "dialog", "aria-expanded": String(isOpen.value) },
          on: { click: () => { isOpen.value = true; } },
        }, () => Icon("M2 6h20M5 13h14M5 19h14", { size: 28, strokeWidth: 2 }));
      });
    });
  }));
  MobileMenu(isOpen);
};

export const SiteHeader = () => {
  const isOver = beginsWithStage(rememberRoute().path);
  LoadingBar();
  SkipLink();
  if (isOver) ThemeScope({ mode: "dark" }, () => Bar(true));
  else Bar(false);
};
