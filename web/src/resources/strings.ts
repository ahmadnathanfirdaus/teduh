import { createStringResources } from "compose-typescript";
import en from "./values/strings.json";
import id from "./values-id/strings.json";

/** Every language is a strings.json with the same keys, like res/values and res/values-id on Android. The first one has no prefix in the address. */
export const LOCALES = ["en", "id"];
export const { stringResource, getString } = createStringResources({ default: en, translations: { id } });
export type StringKey = Parameters<typeof stringResource>[0];
