import { DisposableEffect, rememberViewModel, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { cars } from "../../di/container.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { CompareScreen } from "../compare/compare-screen.ts";
import { CompareViewModel } from "../compare/compare-view-model.ts";
import { Container } from "../shared/container.ts";
import { PageHead } from "../shared/page-head.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const load = ({ locale, signal }: LoadContext) => cars.list(locale, signal);

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_compare")} | Teduh`,
  description: getString(locale, "compare_meta_description"),
});

/** The address follows the choice, so a comparison can be sent to somebody. */
const writeAddress = (slugs: string[]) => {
  const url = new URL(location.href);
  url.searchParams.set("cars", slugs.join(","));
  history.replaceState(history.state, "", url);
};

const ComparePage = ({ data }: PageProps<typeof load>) => {
  const vm = rememberViewModel(() => new CompareViewModel(data, writeAddress));
  // The query is unknown while exporting, so it is read once the page is running.
  DisposableEffect(vm, () => {
    const asked = new URLSearchParams(location.search).get("cars");
    if (asked) vm.open(asked.split(","));
  });
  PageHead({ title: stringResource("compare_title"), shortTitle: stringResource("nav_compare"), path: [{ label: stringResource("nav_models"), href: "/models" }] });
  Container(() => CompareScreen(vm), Modifier.css({ "padding-bottom": theme.space.section }));
};
export default ComparePage;
