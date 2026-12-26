import { Announcement, BasicText, Column, Element, ErrorBoundary, Grid, Icon, Link, Row, key } from "compose-typescript";
import { Switch, TextField } from "compose-typescript/ui";
import type { Dealer } from "../../domain/dealers/dealer.ts";
import { stringResource } from "../../resources/strings.ts";
import { ActionButton, ActionLink } from "../shared/action.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { DealerMap } from "./dealer-map.ts";
import type { DealersViewModel } from "./dealers-view-model.ts";

const BOLT = "M13 3L5 14h6l-1 7 8-11h-6z";

const DealerEntry = (dealer: Dealer, vm: DealersViewModel) => {
  const isMarked = vm.marked.value === dealer.slug;
  Element("li", {
    modifier: Modifier.id(dealer.slug).padding({ vertical: 22, horizontal: 14 }).css({
      "border-top": `1px solid ${theme.colors.line}`, "box-shadow": isMarked ? `inset 0 6px 0 ${theme.colors.signal}` : "none", "scroll-margin": "24px",
    }),
    on: { pointerenter: () => vm.mark(dealer.slug), pointerleave: () => vm.mark(null), focusin: () => vm.mark(dealer.slug), focusout: () => vm.mark(null) },
  }, () => {
    Column({ modifier: Modifier.css({ gap: "4px", "align-items": "flex-start" }) }, () => {
      BasicText(dealer.city, { as: "h2", style: theme.text.item });
      BasicText(dealer.address, { as: "p" });
      BasicText(dealer.phone, { as: "p", modifier: Modifier.digits() });
      if (dealer.fastChargingKw) {
        Row({ modifier: Modifier.css({ gap: "8px", "align-items": "center" }) }, () => {
          Icon(BOLT, { size: 18 });
          BasicText(stringResource("dealer_fast", dealer.fastChargingKw), { style: theme.text.note });
        });
      }
      Link({ href: `/test-drive?dealer=${dealer.slug}`, modifier: Modifier.padding({ vertical: 10 }) }, () => BasicText(stringResource("dealer_book", dealer.city), { style: theme.text.label }));
    });
  });
};

const open = (slug: string) => {
  const entry = document.getElementById(slug);
  entry?.scrollIntoView({ block: "center" });
  entry?.querySelector("a")?.focus({ preventScroll: true });
};

export const DealersScreen = (vm: DealersViewModel) => {
  const dealers = vm.shown.value;
  // The list has everything that is on the map, so it can do without.
  ErrorBoundary({ fallback: () => {} }, () => DealerMap({ dealers, marked: vm.marked.value, onMark: (slug) => vm.mark(slug), onOpen: open }));
  Element("search", { modifier: Modifier.fillMaxWidth().margin({ top: "clamp(36px, 5vw, 72px)", bottom: 36 }) }, () => {
    Row({ wrap: true, modifier: Modifier.fillMaxWidth().css({ gap: "24px 48px", "align-items": "flex-end" }) }, () => {
      TextField({
        label: stringResource("dealers_search"), type: "search", value: vm.query.value, maxLength: 60, onValueChange: (text) => { vm.query.value = text; },
        modifier: Modifier.fillMaxWidth().widthIn({ max: 420 }),
      });
      Switch({ label: stringResource("dealers_only_fast"), checked: vm.onlyFastCharging.value, onCheckedChange: (only) => { vm.onlyFastCharging.value = only; }, modifier: Modifier.padding({ vertical: 6 }) });
    });
  });
  Announcement(stringResource("dealers_count", dealers.length));
  if (!dealers.length) {
    Column({ modifier: Modifier.css({ gap: theme.space.m, "align-items": "flex-start" }) }, () => {
      BasicText(stringResource("dealers_empty", vm.query.value), { as: "p", style: theme.text.lead });
      ActionButton(stringResource("filter_reset"), { kind: "other", onClick: () => vm.reset() });
      ActionLink(stringResource("nav_test_drive"), { href: "/test-drive", kind: "other" });
    });
    return;
  }
  Grid({ as: "ul", columns: { base: 1, sm: 2, lg: 3 }, gap: "0 clamp(20px, 3vw, 48px)", modifier: Modifier.css({ margin: "0", padding: "0", "list-style": "none" }) }, () => {
    for (const dealer of dealers) key(dealer.slug, () => DealerEntry(dealer, vm));
  });
};
