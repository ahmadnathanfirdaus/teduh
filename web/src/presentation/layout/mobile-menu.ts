import { Alignment, BasicDialog, BasicText, Column, Element, Icon, Link, Row, fadeIn, fadeOut, key, type MutableState } from "compose-typescript";
import { stringResource } from "../../resources/strings.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { MENU, TASKS } from "./navigation.ts";

/** Fills the screen: a phone has no room for a page next to a menu. */
export const MobileMenu = (isOpen: MutableState<boolean>) => {
  const close = () => { isOpen.value = false; };
  BasicDialog({
    open: isOpen.value, onDismissRequest: close, label: stringResource("nav_main"), contentAlignment: Alignment.TopStart,
    panelModifier: Modifier.css({ width: "100%", height: "100%", "overflow-y": "auto" }).background(theme.colors.paper).color(theme.colors.ink).gutter().padding({ bottom: 40 }),
    enter: fadeIn(), exit: fadeOut(),
  }, () => {
    Row({ modifier: Modifier.fillMaxWidth().heightIn({ min: 88 }).css({ "align-items": "center", "justify-content": "flex-end" }) }, () => {
      Element("button", {
        modifier: Modifier.size(44).css({ background: "none", border: "0", padding: "0", color: "inherit", display: "grid", "place-items": "center" }),
        attrs: { type: "button", "aria-label": stringResource("nav_close") }, on: { click: close },
      }, () => Icon("M5 5l14 14M19 5L5 19", { size: 28, strokeWidth: 2 }));
    });
    Column({ as: "nav", modifier: Modifier.fillMaxWidth().css({ gap: "36px" }).semantics(stringResource("nav_main")) }, () => {
      Column({ modifier: Modifier.fillMaxWidth() }, () => {
        for (const item of MENU) {
          key(item.href, () => Link({ href: item.href, onClick: close, modifier: Modifier.bare().fillMaxWidth().padding({ vertical: 9 }) }, () => {
            BasicText(stringResource(item.label), { style: theme.text.title });
          }));
        }
      });
      Column({ modifier: Modifier.fillMaxWidth() }, () => {
        for (const item of TASKS) {
          key(item.href, () => Link({ href: item.href, onClick: close, modifier: Modifier.bare().fillMaxWidth().padding({ vertical: 12 }) }, () => {
            BasicText(stringResource(item.label), { style: theme.text.lead });
          }));
        }
      });
    });
  });
};
