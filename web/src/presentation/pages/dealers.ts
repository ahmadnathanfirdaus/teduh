import { DisposableEffect, rememberViewModel, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { dealers } from "../../di/container.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { DealersScreen } from "../dealers/dealers-screen.ts";
import { DealersViewModel } from "../dealers/dealers-view-model.ts";
import { Container } from "../shared/container.ts";
import { PageHead } from "../shared/page-head.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const load = ({ signal }: LoadContext) => dealers.list(signal);

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_dealers")} | Teduh`,
  description: getString(locale, "dealers_meta_description"),
});

const DealersPage = ({ data }: PageProps<typeof load>) => {
  const vm = rememberViewModel(() => new DealersViewModel(data));
  DisposableEffect(vm, () => {
    if (new URLSearchParams(location.search).get("fast")) vm.onlyFastCharging.value = true;
  });
  PageHead({ title: stringResource("dealers_title", data.length), shortTitle: stringResource("nav_dealers") });
  Container(() => DealersScreen(vm), Modifier.css({ "padding-bottom": theme.space.section }));
};
export default DealersPage;
