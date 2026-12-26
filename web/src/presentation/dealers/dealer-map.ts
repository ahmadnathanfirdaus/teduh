import { Element, key } from "compose-typescript";
import type { Dealer } from "../../domain/dealers/dealer.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { LAND, MAP, pointOf } from "./indonesia.ts";

export interface DealerMapProps {
  dealers: Dealer[];
  marked: string | null;
  onMark: (slug: string | null) => void;
  onOpen: (slug: string) => void;
}
/**
 * A drawing without a map service, so nobody learns who looked at it. The list next to it has the same places and works with the
 * keyboard and with screen readers, so they skip the drawing.
 */
export const DealerMap = ({ dealers, marked, onMark, onOpen }: DealerMapProps) => {
  Element("svg", {
    modifier: Modifier.fillMaxWidth().css({ height: "auto", display: "block", overflow: "visible" }),
    attrs: { viewBox: `0 0 ${MAP.width} ${MAP.height}`, "aria-hidden": "true" },
  }, () => {
    Element("path", { modifier: Modifier.css({ stroke: theme.colors.control }), attrs: { d: LAND, "stroke-width": 2.6, fill: "none" } });
    // The marked one is drawn last, so its name lies above the others.
    for (const dealer of [...dealers].sort((a, b) => Number(a.slug === marked) - Number(b.slug === marked))) {
      key(dealer.slug, () => {
        const { x, y } = pointOf(dealer);
        const isMarked = dealer.slug === marked;
        const isRight = x > MAP.width * 0.72;
        Element("g", {
          modifier: Modifier.css({ cursor: "pointer" }), attrs: { transform: `translate(${x} ${y})` },
          on: { pointerenter: () => onMark(dealer.slug), pointerleave: () => onMark(null), click: () => onOpen(dealer.slug) },
        }, () => {
          Element("circle", { attrs: { r: 17, fill: "transparent" } });
          Element("rect", {
            modifier: Modifier.css({ fill: isMarked ? theme.colors.signal : theme.colors.ink, stroke: theme.colors.paper, transition: `fill ${theme.motion.quick}`, scale: "1.7", "transform-box": "fill-box", "transform-origin": "center" }).md((m) => m.css({ scale: "1" })),
            attrs: { x: isMarked ? -10 : -6, y: isMarked ? -10 : -6, width: isMarked ? 20 : 12, height: isMarked ? 20 : 12, "stroke-width": 2 },
          });
          if (isMarked) {
            Element("text", {
              modifier: Modifier.css({ fill: theme.colors.ink, stroke: theme.colors.paper, "stroke-width": "7px", "paint-order": "stroke", "font-size": "22px", "font-weight": "600" }),
              attrs: { x: isRight ? -18 : 18, y: -14, "text-anchor": isRight ? "end" : "start" }, text: dealer.city,
            });
          }
        });
      });
    }
  });
};
