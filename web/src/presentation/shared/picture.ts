import { Image, type ImageSource } from "compose-typescript";
import { Modifier } from "../theme/modifier.ts";

/** Widths that scripts/pictures.py writes for each kind. */
const WIDTHS = { wide: [640, 1024, 1536, 2048], tall: [480, 720, 960], car: [480, 768, 1152, 1536] } as const;
const RATIOS: Record<string, number> = { shelter: 16 / 9, eave: 16 / 9 };
/** Up to where the layout of phones goes: the same as `lg` in Modifier. */
const UPRIGHT = "(max-width: 1023px)";

const files = (name: string, widths: readonly number[], type: string) => widths.map((w) => `/img/${name}-${w}.${type} ${w}w`).join(", ");
const formats = (name: string, widths: readonly number[], rest: Partial<ImageSource>): ImageSource[] =>
  ["avif", "webp"].map((type) => ({ srcSet: files(name, widths, type), type: `image/${type}`, ...rest }));

interface PictureProps {
  name: string;
  /** Use "" when the text next to it says the same. */
  alt: string;
  /** How wide it is on the page, as for `sizes` in HTML. */
  sizes?: string;
  /** For the largest picture of the first screen. */
  priority?: boolean;
  modifier?: typeof Modifier;
}

/** A scene. Phones and tablets get a picture of their own instead of a slice of the wide one. */
export const Scene = ({ name, alt, sizes = "100vw", priority, modifier, tall = true }: PictureProps & { tall?: boolean }) => {
  const ratio = RATIOS[name] ?? 2;
  Image({
    src: `/img/${name}-1024.webp`, contentDescription: alt, width: 2048, height: Math.round(2048 / ratio), priority, contentScale: "cover",
    sources: [...(tall ? formats(`${name}-tall`, WIDTHS.tall, { media: UPRIGHT, sizes: "100vw" }) : []), ...formats(name, WIDTHS.wide, { sizes })],
    modifier,
  });
};

/** One car, cut out, so it stands on whatever is behind it. */
export const CarPicture = ({ name, alt, sizes = "100vw", priority, modifier }: PictureProps) => {
  Image({
    src: `/img/${name}-768.webp`, contentDescription: alt, width: 1536, height: name.startsWith("side") ? 640 : 768, priority,
    sources: formats(name, WIDTHS.car, { sizes }),
    modifier: Modifier.css({ width: "100%", height: "auto", display: "block" }).then(modifier),
  });
};
/** File names of the cut out pictures. */
export const cutout = (car: string, color: string) => `cut-${car}-${color}`;
export const profile = (car: string) => `side-${car}`;
