import { Column, CompositionLocalProvider, LocalSelectLabels, type Content } from "compose-typescript";
import { LocalLoadingLabels } from "compose-typescript/ui";
import type { Company } from "../../domain/company/company.ts";
import { stringResource } from "../../resources/strings.ts";
import { Modifier } from "../theme/modifier.ts";
import { SiteFooter } from "./site-footer.ts";
import { SiteHeader } from "./site-header.ts";

export const SiteLayout = (page: Content, company: Company) => {
  CompositionLocalProvider([
    LocalLoadingLabels.provides({ loading: stringResource("loading"), failed: stringResource("failed"), retry: stringResource("retry") }),
    LocalSelectLabels.provides({ search: stringResource("select_search"), empty: stringResource("select_empty"), close: stringResource("nav_close") }),
  ], () => {
    Column({ modifier: Modifier.fillMaxScreen().position("relative") }, () => {
      SiteHeader();
      Column({ as: "main", modifier: Modifier.fillMaxWidth().id("main").attr("tabindex", -1).css({ flex: "1", outline: "none" }) }, page);
      SiteFooter(company);
    });
  });
};
