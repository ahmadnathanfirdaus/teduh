import { extendModifier, widgetCss, type ModifierChain } from "compose-typescript";
import { theme } from "./theme.ts";

/** Lines that a Modifier cannot draw, because they are pseudo-elements. Every composable that uses one calls this. */
export const useEaveCss = widgetCss("teduh-eave", [
  // The roof over a block. It reaches out on both sides, and further when the block is a link and the pointer is on it.
  "[data-eave]{position:relative}" +
    `[data-eave]::before{content:"";position:absolute;top:0;inset-inline:calc(var(--eave-out,12px)*-1);height:${theme.sizes.eave};background:currentColor;` +
    `transition:inset-inline ${theme.motion.quick},background-color ${theme.motion.quick}}`,
  "@media (hover:hover){a[data-eave]:hover::before{inset-inline:calc(var(--eave-out,12px)*-1 - 8px);background:" + theme.colors.signal + "}}",
  // The same on a button, but only while it is pointed at.
  "[data-action]{position:relative}" +
    `[data-action]::before{content:"";position:absolute;top:var(--action-edge);inset-inline:var(--action-edge);height:4px;background:var(--action-roof);transition:inset-inline ${theme.motion.quick}}`,
  "@media (hover:hover){[data-action]:hover:not(:disabled)::before{inset-inline:-8px}}[data-action]:focus-visible::before{inset-inline:-8px}",
  "@media (prefers-reduced-motion:reduce){[data-eave]::before,[data-action]::before{transition:none}}",
]);

export const Modifier = extendModifier({
  /** Room at the sides of the page. */
  gutter: (m: ModifierChain) => m.css({ "padding-inline": `max(${theme.space.gutter}, env(safe-area-inset-left))` }),
  /** A block below a roof. `out` is how far it reaches over the sides. */
  eave: (m: ModifierChain, out: number | string = 12) =>
    m.attr("data-eave", "").css({ "--eave-out": typeof out === "number" ? `${out}px` : out }).padding({ top: 26 }),
  /** Fills the box around it, for pictures behind text. */
  cover: (m: ModifierChain) => m.position("absolute", { top: 0, left: 0, right: 0, bottom: 0 }).css({ width: "100%", height: "100%", "object-fit": "cover" }),
  digits: (m: ModifierChain) => m.css({ "font-variant-numeric": "tabular-nums" }),
  bare: (m: ModifierChain) => m.css({ "text-decoration": "none" }).color("inherit"),
});
