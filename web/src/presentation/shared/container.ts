import { Column, Element, type Content } from "compose-typescript";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

/** Keeps the content of every page between the same two lines. */
export const Container = (content: Content, modifier = Modifier) => {
  Element("div", { modifier: Modifier.fillMaxWidth().gutter() }, () => {
    Column({ modifier: Modifier.fillMaxWidth().widthIn({ max: theme.widths.page }).css({ "margin-inline": "auto" }).then(modifier) }, content);
  });
};

interface SectionProps {
  background?: string;
  /** Id of the heading inside, which names the section. */
  labelledBy?: string;
  id?: string;
}
/** One topic, with room above and below. */
export const Section = ({ background, labelledBy, id }: SectionProps, content: Content) => {
  let modifier = Modifier.fillMaxWidth().css({ "padding-block": theme.space.section });
  if (background) modifier = modifier.background(background);
  Element("section", { modifier: id ? modifier.id(id).css({ "scroll-margin-top": "24px" }) : modifier, attrs: { "aria-labelledby": labelledBy } }, () => Container(content));
};
