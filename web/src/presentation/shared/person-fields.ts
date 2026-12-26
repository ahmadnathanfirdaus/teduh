import { Column, Element, Grid, type FormState } from "compose-typescript";
import { Checkbox, TextField } from "compose-typescript/ui";
import type { Person } from "../../domain/shared/person.ts";
import { stringResource } from "../../resources/strings.ts";
import { Modifier } from "../theme/modifier.ts";
import { SampleNote } from "./sample-note.ts";

/** Who is asking. The same in every form. */
export const PersonFields = <T extends Person>(typed: FormState<T>) => {
  const form = typed as unknown as FormState<Person>;
  Column({ modifier: Modifier.fillMaxWidth().css({ gap: "24px" }) }, () => {
    SampleNote();
    TextField({ label: stringResource("person_name"), autocomplete: "name", required: true, maxLength: 120, ...form.field("name") });
    Grid({ columns: { base: 1, sm: 2 }, gap: 24 }, () => {
      TextField({ label: stringResource("person_phone"), type: "tel", autocomplete: "tel", required: true, maxLength: 24, supportingText: stringResource("person_phone_hint"), ...form.field("phone") });
      TextField({ label: stringResource("person_email"), type: "email", autocomplete: "email", required: true, maxLength: 254, ...form.field("email") });
    });
    Checkbox({ label: stringResource("person_consent"), ...form.field("consent") });
    // Invisible to people and screen readers. A filled value marks the sender as a bot.
    Element("div", { modifier: Modifier.position("absolute", { left: -9999 }), attrs: { "aria-hidden": "true" } }, () => {
      Element("input", { value: form.values.website, attrs: { type: "text", name: "website", tabindex: -1, autocomplete: "off" }, on: { input: (e) => form.set("website", e.currentTarget.value) } });
    });
  });
};
