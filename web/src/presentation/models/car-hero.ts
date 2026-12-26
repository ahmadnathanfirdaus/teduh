import { BasicText, Column, Row, rememberLocale, sharedElement } from "compose-typescript";
import { baseVariant, type Car } from "../../domain/cars/car.ts";
import { stringResource } from "../../resources/strings.ts";
import { ActionLink } from "../shared/action.ts";
import { formatRupiah } from "../shared/format.ts";
import { Scene } from "../shared/picture.ts";
import { PictureStage, besideText } from "../shared/stage.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const CarHero = (car: Car) => {
  const locale = rememberLocale();
  PictureStage({ height: "screen", labelledBy: "car-name", behind: () => Scene({ name: `dark-${car.slug}`, alt: stringResource("car_hero_alt", car.name), priority: true, modifier: Modifier.cover().then(besideText).then(sharedElement({ key: `car-${car.slug}` })) }) }, () => {
    Column({ modifier: Modifier.css({ gap: theme.space.s }) }, () => {
      BasicText(car.name, { as: "h1", style: theme.text.hero, modifier: Modifier.id("car-name") });
      BasicText(car.tagline, { as: "p", style: theme.text.lead });
      BasicText(stringResource("price_from", formatRupiah(baseVariant(car).priceIdr, locale)), { as: "p", style: theme.text.label, modifier: Modifier.digits() });
      Row({ wrap: true, modifier: Modifier.css({ gap: "14px" }).margin({ top: 14 }) }, () => {
        ActionLink(stringResource("nav_test_drive"), { href: `/test-drive?car=${car.slug}` });
        ActionLink(stringResource("nav_offer"), { href: `/offer?car=${baseVariant(car).slug}`, kind: "other" });
      });
    });
  });
};
