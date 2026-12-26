import { rememberViewModel, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { cars } from "../../../di/container.ts";
import { getString, stringResource } from "../../../resources/strings.ts";
import { ModelsScreen } from "../../models/models-screen.ts";
import { ModelsViewModel } from "../../models/models-view-model.ts";
import { Container } from "../../shared/container.ts";
import { PageHead } from "../../shared/page-head.ts";
import { Modifier } from "../../theme/modifier.ts";
import { theme } from "../../theme/theme.ts";

export const load = ({ locale, signal }: LoadContext) => cars.list(locale, signal);

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_models")} | Teduh`,
  description: getString(locale, "models_meta_description"),
});

const ModelsPage = ({ data }: PageProps<typeof load>) => {
  const vm = rememberViewModel(() => new ModelsViewModel(data));
  PageHead({ title: stringResource("models_title"), shortTitle: stringResource("nav_models") });
  Container(() => ModelsScreen(vm), Modifier.css({ "padding-bottom": theme.space.section }));
};
export default ModelsPage;
