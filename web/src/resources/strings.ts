import { createStringResources } from "compose-typescript";
import id from "./values/strings.json";
import en from "./values-en/strings.json";

/** Every language is a strings.json with the same keys, like res/values and res/values-en on Android. */
export const LOCALES = ["id", "en"];
export const { stringResource, getString } = createStringResources({ default: id, translations: { en } });
export type StringKey = Parameters<typeof stringResource>[0];
