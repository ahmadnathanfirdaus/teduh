import { BasicText } from "compose-typescript";
import { stringResource } from "../../resources/strings.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

/** On every form: nobody may think that a company is waiting for this. */
export const SampleNote = () => {
  BasicText(stringResource("form_sample_note"), {
    as: "p", style: theme.text.note, modifier: Modifier.background(theme.colors.mist).padding({ horizontal: 18, vertical: 14 }).widthIn({ max: theme.widths.form }),
  });
};
