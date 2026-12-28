import { formAction, redirect, rememberPageForm, rememberViewModel, type PageMetaBuilder, type PageProps, type ServerLoadContext } from "compose-typescript";
import { cars, dealers } from "../../../di/container.ts";
import { getString, stringResource } from "../../../resources/strings.ts";
import { offersOf } from "../../../server/offers.ts";
import { offerErrors, offerForm, type ChosenCar } from "../../offer/offer-form.ts";
import { OfferScreen } from "../../offer/offer-screen.ts";
import { OfferViewModel } from "../../offer/offer-view-model.ts";
import { addressOf } from "../../offer/received-offer.ts";
import { Container } from "../../shared/container.ts";
import { PageHead } from "../../shared/page-head.ts";
import { Modifier } from "../../theme/modifier.ts";
import { theme } from "../../theme/theme.ts";

/** So that the form can be sent to this page, also without JavaScript. */
export const rendering = "server";

export const actions = {
  send: formAction(({ locale }) => offerForm(locale), async (request, { locale, signal, clientAddress }) => {
    const result = await offersOf(clientAddress).send(request, locale, signal);
    if (result.outcome === "received") redirect(addressOf({ ...request, code: result.code }));
    return { errors: offerErrors(locale, result) };
  }),
};

export const load = async ({ locale, signal, request }: ServerLoadContext) => {
  const [carList, colors, dealerList] = await Promise.all([cars.list(locale, signal), cars.colors(locale, signal), dealers.list(signal)]);
  // A link from a car brings the car and its color along.
  const query = new URL(request.url).searchParams;
  const variant = carList.flatMap((c) => c.variants).find((v) => v.slug === query.get("car"))?.slug;
  const color = colors.find((c) => c.slug === query.get("color"))?.slug;
  const chosen: ChosenCar = { ...(variant && { variant }), ...(color && { color }) };
  return { cars: carList, colors, dealers: dealerList, chosen };
};

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_offer")} | Teduh`,
  description: getString(locale, "offer_meta_description"),
});

const OfferPage = ({ data, locale }: PageProps<typeof load>) => {
  const vm = rememberViewModel(() => new OfferViewModel(data.cars, data.colors));
  const form = rememberPageForm("send", offerForm(locale, data.chosen), {
    saveable: true, failed: getString(locale, "error_unavailable"), errorSummary: (errors) => getString(locale, "form_errors", errors.length),
  });
  PageHead({ title: stringResource("offer_title"), shortTitle: stringResource("nav_offer") });
  Container(() => OfferScreen({ vm, form, dealers: data.dealers }), Modifier.css({ "padding-bottom": theme.space.section }));
};
export default OfferPage;
