import { BasicText, Column, DisposableEffect, Element, Grid, key, rememberElementRef } from "compose-typescript";
import { QrCode } from "compose-typescript/qr";
import { stringResource } from "../../resources/strings.ts";
import { Modifier, useEaveCss } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { ActionButton, ActionLink } from "./action.ts";

export interface TicketProps {
  title: string;
  text: string;
  code: string;
  lines: { label: string; value: string }[];
  /** Back to an empty form: a page, or something to do on this one. */
  again: { label: string } & ({ href: string } | { onClick: () => void });
}
/** What people get after sending a form: a code to show at the counter, for eyes and for cameras. */
export const Ticket = ({ title, text, code, lines, again }: TicketProps) => {
  useEaveCss();
  const ticket = rememberElementRef<HTMLElement>();
  // The form was longer than this, so whoever sent it would see the end of the ticket and hear nothing.
  DisposableEffect(code, () => {
    ticket.current?.scrollIntoView({ block: "center" });
    ticket.current?.focus({ preventScroll: true });
  });
  Element("section", { ref: ticket, modifier: Modifier.fillMaxWidth().eave("clamp(8px, 1.5vw, 24px)").css({ outline: "none" }), attrs: { "aria-labelledby": "ticket", tabindex: -1 } }, () => {
    Grid({ columns: { base: 1, md: "1fr 260px" }, gap: "clamp(32px, 5vw, 88px)", modifier: Modifier.padding({ top: 14 }) }, () => {
      Column({ modifier: Modifier.css({ gap: theme.space.m, "align-items": "flex-start" }) }, () => {
        BasicText(title, { as: "h2", style: theme.text.title, modifier: Modifier.id("ticket") });
        BasicText(text, { as: "p", style: theme.text.lead, color: theme.colors.soft, modifier: Modifier.widthIn({ max: "28.1em" }) });
        Element("dl", { modifier: Modifier.fillMaxWidth().widthIn({ max: 520 }).css({ margin: "8px 0" }) }, () => {
          for (const line of lines) {
            key(line.label, () => Element("div", { modifier: Modifier.css({ display: "flex", "justify-content": "space-between", gap: "20px", "border-bottom": `1px solid ${theme.colors.line}` }).padding({ vertical: 11 }) }, () => {
              BasicText(line.label, { as: "dt", color: theme.colors.soft });
              BasicText(line.value, { as: "dd", modifier: Modifier.digits().css({ margin: "0", "text-align": "end" }) });
            }));
          }
        });
        if ("href" in again) ActionLink(again.label, { kind: "other", href: again.href });
        else ActionButton(again.label, { kind: "other", onClick: again.onClick });
      });
      Column({ modifier: Modifier.css({ gap: "14px" }) }, () => {
        QrCode({ text: ["TEDUH", code, ...lines.map((l) => l.value)].join("\n"), contentDescription: stringResource("ticket_qr", code), modifier: Modifier.fillMaxWidth().widthIn({ max: 260 }) });
        BasicText(code, { as: "p", style: theme.text.section, modifier: Modifier.digits().css({ "user-select": "all" }) });
      });
    });
  });
};
