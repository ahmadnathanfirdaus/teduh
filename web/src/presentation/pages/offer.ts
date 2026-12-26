import { rememberViewModel, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { cars, dealers, offers } from "../../di/container.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { OfferScreen } from "../offer/offer-screen.ts";
import { OfferViewModel } from "../offer/offer-view-model.ts";
import { Container } from "../shared/container.ts";
import { PageHead } from "../shared/page-head.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const load = async ({ locale, signal }: LoadContext) => {
  const [carList, colors, dealerList] = await Promise.all([cars.list(locale, signal), cars.colors(locale, signal), dealers.list(signal)]);
  return { cars: carList, colors, dealers: dealerList };
};

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_offer")} | Teduh`,
  description: getString(locale, "offer_meta_description"),
});

const OfferPage = ({ data, locale }: PageProps<typeof load>) => {
  const vm = rememberViewModel(() => new OfferViewModel(offers, locale, data.cars, data.colors));
  PageHead({ title: stringResource("offer_title"), shortTitle: stringResource("nav_offer") });
  Container(() => OfferScreen({ vm, dealers: data.dealers }), Modifier.css({ "padding-bottom": theme.space.section }));
};
export default OfferPage;
