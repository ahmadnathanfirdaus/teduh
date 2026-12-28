import { redirect, rememberViewModel, type PageMetaBuilder, type PageProps, type ServerLoadContext } from "compose-typescript";
import { cars, dealers } from "../../../di/container.ts";
import { getString, stringResource } from "../../../resources/strings.ts";
import { OfferViewModel } from "../../offer/offer-view-model.ts";
import { readReceived } from "../../offer/received-offer.ts";
import { Container } from "../../shared/container.ts";
import { formatRupiah } from "../../shared/format.ts";
import { PageHead } from "../../shared/page-head.ts";
import { Ticket } from "../../shared/ticket.ts";
import { Modifier } from "../../theme/modifier.ts";
import { theme } from "../../theme/theme.ts";

export const rendering = "server";
/** Only for whoever has just sent something. */
export const sitemap = false;

export const load = async ({ locale, signal, request }: ServerLoadContext) => {
  const received = readReceived(new URL(request.url).searchParams) ?? redirect("/offer");
  const [carList, colors, dealerList] = await Promise.all([cars.list(locale, signal), cars.colors(locale, signal), dealers.list(signal)]);
  return { received, cars: carList, colors, city: dealerList.find((d) => d.slug === received.dealer)?.city ?? "" };
};

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "offer_received_title")} | Teduh`,
  description: getString(locale, "offer_meta_description"),
  noindex: true,
});

const ReceivedOfferPage = ({ data: { received, cars, colors, city }, locale }: PageProps<typeof load>) => {
  const vm = rememberViewModel(() => new OfferViewModel(cars, colors));
  PageHead({ title: stringResource("nav_offer"), shortTitle: stringResource("nav_offer") });
  Container(() => Ticket({
    title: stringResource("offer_received_title"), text: stringResource("offer_received_text"), code: received.code,
    lines: [
      { label: stringResource("offer_car"), value: `${vm.variant(received.variant).name}, ${vm.color(received.color).name}` },
      { label: stringResource("offer_monthly", received.months), value: formatRupiah(vm.instalmentsOf(received).monthlyIdr, locale) },
      { label: stringResource("step_place_short"), value: city },
    ],
    again: { label: stringResource("offer_again"), href: "/offer" },
  }), Modifier.css({ "padding-bottom": theme.space.section }));
};
export default ReceivedOfferPage;
