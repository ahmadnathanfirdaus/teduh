import { BasicText, Column, Element, type Content } from "compose-typescript";
import { Modifier } from "../theme/modifier.ts";
import { ThemeScope, theme } from "../theme/theme.ts";
import { ActionLink } from "./action.ts";
import { Container } from "./container.ts";
import { Scene } from "./picture.ts";

const HEIGHTS = { screen: "clamp(560px, 100svh, 1080px)", large: "clamp(540px, 88svh, 920px)" } as const;

/** Text on a picture is only readable with something dark below it. Phones have it over the full width, wide screens also from the side. */
const Shade = () => {
  Element("div", {
    modifier: Modifier.cover().css({
      "pointer-events": "none",
      background: "linear-gradient(to top, rgb(5 7 8 / 0.94) 0%, rgb(5 7 8 / 0.84) 24%, rgb(5 7 8 / 0.5) 42%, transparent 58%), linear-gradient(to bottom, rgb(5 7 8 / 0.8), rgb(5 7 8 / 0.62) 72px, transparent 170px)",
    }).lg((m) => m.css({
      background: "linear-gradient(to right, rgb(5 7 8 / 0.86) 0%, rgb(5 7 8 / 0.8) 30%, rgb(5 7 8 / 0.56) 46%, transparent 68%), linear-gradient(to top, rgb(5 7 8 / 0.62) 0%, rgb(5 7 8 / 0.4) 26%, transparent 50%), linear-gradient(to bottom, rgb(5 7 8 / 0.8), rgb(5 7 8 / 0.66) 76px, transparent 190px)",
    })),
  });
};

/** The scenes have their car on the right, so what does not fit on the screen is cut off on the left. */
export const besideText = Modifier.css({ "object-position": "50% 38%" }).lg((m) => m.css({ "object-position": "78% 50%" }));

interface PictureStageProps {
  height?: keyof typeof HEIGHTS;
  /** What is behind the text: a picture, or the film. */
  behind: Content;
  /** Sits above the text and the shade, such as the button of the film. */
  over?: Content;
  labelledBy?: string;
}
/** A dark scene over the full width with text at its lower left. */
export const PictureStage = ({ height = "large", behind, over, labelledBy }: PictureStageProps, content: Content) => {
  ThemeScope({ mode: "dark" }, () => {
    Element("section", {
      modifier: Modifier.fillMaxWidth().position("relative").heightIn({ min: HEIGHTS[height] }).background(theme.colors.night).color(theme.colors.ink)
        .css({ display: "flex", "flex-direction": "column", "justify-content": "flex-end", overflow: "clip", isolation: "isolate" }),
      attrs: { "aria-labelledby": labelledBy },
    }, () => {
      behind();
      Shade();
      Element("div", { modifier: Modifier.position("relative").fillMaxWidth().css({ "padding-block": "120px clamp(36px, 5vw, 72px)" }) }, () => Container(content));
      over?.();
    });
  });
};

interface StageProps {
  picture: string;
  alt: string;
  title: string;
  text?: string;
  action?: { label: string; href: string };
  id: string;
}
/** One topic: a picture, a short title, and one button. */
export const Stage = ({ picture, alt, title, text, action, id }: StageProps) => {
  PictureStage({ behind: () => Scene({ name: picture, alt, modifier: Modifier.cover().then(besideText) }), labelledBy: id }, () => {
    // On wide screens a long title would run into the car, so it breaks before that.
    Column({ modifier: Modifier.widthIn({ max: "min(100%, 560px)" }).css({ gap: theme.space.m }) }, () => {
      BasicText(title, { as: "h2", style: theme.text.title, modifier: Modifier.id(id).css({ "text-wrap": "balance" }).lg((m) => m.widthIn({ max: "9.4em" })) });
      if (text) BasicText(text, { as: "p", style: theme.text.lead, modifier: Modifier.css({ "text-wrap": "pretty", "max-width": "28.1em" }) });
      if (action) ActionLink(action.label, { href: action.href, modifier: Modifier.margin({ top: 8 }) });
    });
  });
};
