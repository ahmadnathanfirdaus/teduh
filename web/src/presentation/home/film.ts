import { BasicButton, DisposableEffect, ErrorBoundary, Icon, mutableStateOf, remember } from "compose-typescript";
import { AutoplayWhenVisible, VideoSurface, rememberPlayerState, type PlayerState } from "compose-typescript/video";
import { stringResource } from "../../resources/strings.ts";
import { Scene } from "../shared/picture.ts";
import { besideText } from "../shared/stage.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

type Cut = "wide" | "tall";
const PLAY = "M7 4.500v15l12-7.500z";
const PAUSE = "M8 5v14M16 5v14";

/** The film costs up to 3 MB, so it is not for connections that say they are slow. The button plays it all the same. */
const isSlow = (): boolean => {
  const kind = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection?.effectiveType;
  return kind !== undefined && kind !== "4g";
};

/** null in exported HTML. Set once the page has loaded, so the film never competes with the picture that people see first. */
const rememberFilmCut = () => {
  const cut = remember(() => mutableStateOf<Cut | null>(null));
  DisposableEffect(null, () => {
    const show = () => { cut.value = matchMedia("(max-width: 1023px)").matches ? "tall" : "wide"; };
    if (document.readyState === "complete") {
      show();
      return;
    }
    window.addEventListener("load", show, { once: true });
    return () => window.removeEventListener("load", show);
  });
  return cut;
};

export interface Film {
  readonly cut: Cut | null;
  readonly player: PlayerState;
  /** From the first frame on, also while it is paused: a still picture under a paused film would jump. */
  readonly hasStarted: boolean;
}
export const rememberFilm = (): Film => {
  const cut = rememberFilmCut();
  const player = rememberPlayerState({ muted: true });
  const hasStarted = remember(() => mutableStateOf(false));
  const { isPlaying } = player;
  DisposableEffect(isPlaying, () => { if (isPlaying) hasStarted.value = true; });
  return { cut: cut.value, player, hasStarted: hasStarted.value };
};

/** The still picture is there from the start. The film lies on top of it as soon as it plays, for those who want motion. */
export const FilmPicture = (film: Film) => {
  Scene({ name: "shelter", alt: stringResource("home_film_alt"), priority: true, modifier: Modifier.cover().then(besideText) });
  // Whatever goes wrong with the film, the picture stays.
  ErrorBoundary({ fallback: () => {} }, () => MovingPicture(film));
};

const MovingPicture = ({ cut, player, hasStarted }: Film) => {
  if (!cut) return;
  VideoSurface({
    player, loop: true, preload: "none", contentScale: "cover",
    sources: [{ src: `/film/teduh-${cut}.webm`, type: "video/webm" }, { src: `/film/teduh-${cut}.mp4`, type: "video/mp4" }],
    modifier: Modifier.cover().then(besideText).alpha(hasStarted ? 1 : 0).css({ transition: "opacity 600ms ease" }).attr("aria-hidden", "true"),
  });
  AutoplayWhenVisible({ player, visiblePart: 0.35, enabled: !isSlow() });
};

export const FilmButton = ({ cut, player }: Film) => {
  if (!cut) return;
  const { isPlaying } = player;
  BasicButton({
    onClick: () => { if (isPlaying) player.pause(); else void player.play(); },
    contentDescription: stringResource(isPlaying ? "film_pause" : "film_play"),
    modifier: Modifier.position("absolute", { right: theme.space.gutter, bottom: "clamp(36px, 5vw, 72px)" }).size(54).background("rgb(5 7 8 / 0.7)").color("#fff")
      .css({ display: "grid", "place-items": "center" }).border(1, "rgb(255 255 255 / 0.75)").hover((m) => m.background("#000")),
  }, () => Icon(isPlaying ? PAUSE : PLAY, { size: 22, strokeWidth: 2.5 }));
};
