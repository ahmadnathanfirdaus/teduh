import { BasicRadio, BasicRadioGroup, BasicText, Column, DisposableEffect, Element, Grid, key, rememberLocale, type FormState } from "compose-typescript";
import { rememberToday, type LocalDate } from "compose-typescript/date";
import { CircularProgressIndicator } from "compose-typescript/ui";
import { DatePicker } from "compose-typescript/ui/date";
import { bookableDates, type TestDriveRequest } from "../../domain/test-drives/test-drive.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { ActionButton } from "../shared/action.ts";
import { formatDay } from "../shared/format.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import type { TestDriveViewModel } from "./test-drive-view-model.ts";

const ZONE = "Asia/Jakarta";

const Times = (form: FormState<TestDriveRequest>, vm: TestDriveViewModel) => {
  const locale = rememberLocale();
  const { date, time } = form.values;
  const times = vm.times.value;
  if (!times) return BasicText(stringResource("time_choose_date"), { as: "p", color: theme.colors.soft });
  if (times.status === "loading") return CircularProgressIndicator({ label: stringResource("time_loading") });
  if (times.status === "error") {
    return Column({ modifier: Modifier.css({ gap: "14px", "align-items": "flex-start" }).attr("role", "alert") }, () => {
      BasicText(stringResource("time_error"), { as: "p" });
      ActionButton(stringResource("retry"), { kind: "other", onClick: () => vm.loadTimes(form.values) });
    });
  }
  if (!times.data.length) return BasicText(stringResource("time_none", formatDay(date, locale)), { as: "p", modifier: Modifier.attr("role", "status") });
  BasicText(stringResource("time_on", formatDay(date, locale)), { as: "p", style: theme.text.label });
  BasicRadioGroup({
    label: stringResource("step_time"), value: time, onValueChange: (next) => form.set("time", next),
    modifier: Modifier.fillMaxWidth().css({ border: "0", padding: "0", margin: "0", display: "grid", "grid-template-columns": "repeat(auto-fill, minmax(96px, 1fr))", gap: "10px" }),
  }, () => {
    for (const slot of times.data) {
      key(slot, () => BasicRadio({ value: slot }, ({ isSelected }) => {
        Element("span", {
          modifier: Modifier.heightIn({ min: 54 }).digits().css({
            display: "grid", "place-items": "center", cursor: "pointer", "font-weight": "600",
            "box-shadow": isSelected ? `inset 0 7px 0 ${theme.colors.signal}, inset 0 0 0 2px ${theme.colors.ink}` : `inset 0 0 0 1px ${theme.colors.control}`,
          }),
          text: slot,
        });
      }));
    }
  });
};

export const TimeStep = (form: FormState<TestDriveRequest>, vm: TestDriveViewModel) => {
  const locale = rememberLocale();
  const today = rememberToday(ZONE).value;
  const { dealer, model, date } = form.values;
  DisposableEffect(dealer, model, date, () => vm.loadTimes({ dealer, model, date }));

  Grid({ columns: { base: 1, md: "minmax(0, 380px) minmax(0, 1fr)" }, gap: "clamp(32px, 5vw, 64px)" }, () => {
    Element("div", { modifier: Modifier.heightIn({ min: 400 }) }, () => {
      if (!today) return;
      const { first, last, isOpen } = bookableDates(today);
      DatePicker({
        label: stringResource("step_time"),
        value: date ? (date as LocalDate) : null, min: first as LocalDate, max: last as LocalDate, isSelectable: isOpen, timeZone: ZONE, firstDay: 1,
        onValueChange: (next) => { form.set("date", next); form.set("time", ""); },
        labels: { previousMonth: getString(locale, "date_previous"), nextMonth: getString(locale, "date_next"), chooseMonth: getString(locale, "date_choose_month"), month: getString(locale, "date_month"), year: getString(locale, "date_year") },
      });
    });
    Column({ modifier: Modifier.fillMaxWidth().css({ gap: "16px" }) }, () => {
      Times(form, vm);
      BasicText(stringResource("time_note"), { as: "p", style: theme.text.note, color: theme.colors.soft });
    });
  });
};
