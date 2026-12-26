import { BasicButton, BasicText, Link } from "compose-typescript";
import { CircularProgressIndicator } from "compose-typescript/ui";
import { Modifier, useEaveCss } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

type Kind = "main" | "other";
const shape = Modifier.attr("data-action", "").heightIn({ min: theme.sizes.control }).padding({ horizontal: 26, vertical: 12 }).css({
  display: "inline-flex", "align-items": "center", "justify-content": "center", gap: "10px", "text-align": "center", "text-decoration": "none",
  cursor: "pointer", transition: `background-color ${theme.motion.quick}`,
});
const KINDS: Record<Kind, typeof shape> = {
  main: shape.background(theme.colors.signal).color(theme.colors.onSignal).css({ "--action-roof": theme.colors.signal, "--action-edge": "0px" }),
  other: shape.color(theme.colors.ink).border(1, "currentColor").css({ "--action-roof": "currentColor", "--action-edge": "-1px" }),
};
const DISABLED = Modifier.disabled((m) => m.background(theme.colors.mist).color(theme.colors.soft).css({ cursor: "not-allowed" }));

interface ActionLinkProps {
  href: string;
  kind?: Kind;
  modifier?: typeof Modifier;
}
/** Goes to another page, and looks like a button. */
export const ActionLink = (text: string, { href, kind = "main", modifier }: ActionLinkProps) => {
  useEaveCss();
  Link({ href, modifier: KINDS[kind].then(modifier) }, () => BasicText(text, { style: theme.text.label }));
};

interface ActionButtonProps {
  onClick?: () => void;
  kind?: Kind;
  type?: "button" | "submit";
  enabled?: boolean;
  /** Ignores presses and says so. */
  loading?: boolean;
  loadingLabel?: string;
  modifier?: typeof Modifier;
}
export const ActionButton = (text: string, { kind = "main", modifier, ...p }: ActionButtonProps) => {
  useEaveCss();
  BasicButton({ ...p, modifier: KINDS[kind].then(DISABLED).then(modifier) }, ({ isLoading }) => {
    if (isLoading) CircularProgressIndicator({ size: 18, label: p.loadingLabel ?? text });
    BasicText(text, { style: theme.text.label });
  });
};
