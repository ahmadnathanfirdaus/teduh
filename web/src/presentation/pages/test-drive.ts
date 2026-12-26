import { rememberViewModel, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { cars, dealers, testDrives } from "../../di/container.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { Container } from "../shared/container.ts";
import { PageHead } from "../shared/page-head.ts";
import { TestDriveScreen } from "../test-drive/test-drive-screen.ts";
import { TestDriveViewModel } from "../test-drive/test-drive-view-model.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const load = async ({ locale, signal }: LoadContext) => {
  const [carList, dealerList] = await Promise.all([cars.list(locale, signal), dealers.list(signal)]);
  return { cars: carList, dealers: dealerList };
};

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_test_drive")} | Teduh`,
  description: getString(locale, "test_drive_meta_description"),
});

const TestDrivePage = ({ data, locale }: PageProps<typeof load>) => {
  const vm = rememberViewModel(() => new TestDriveViewModel(testDrives, locale));
  PageHead({ title: stringResource("test_drive_title"), shortTitle: stringResource("nav_test_drive") });
  Container(() => TestDriveScreen({ vm, ...data }), Modifier.css({ "padding-bottom": theme.space.section }));
};
export default TestDrivePage;
