import { BasicText, Column, DisposableEffect, Element, Form, Rules, Row, key, lazyComposable, remember, rememberElementRef, rememberFormState, rememberLocale } from "compose-typescript";
import { Colors, SearchableSelect, Skeleton, Stepper } from "compose-typescript/ui";
import type { CarSummary } from "../../domain/cars/car.ts";
import type { Dealer } from "../../domain/dealers/dealer.ts";
import { STEPS, stepOf, type TestDriveRequest } from "../../domain/test-drives/test-drive.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { ActionButton } from "../shared/action.ts";
import { formatDay } from "../shared/format.ts";
import { PersonFields } from "../shared/person-fields.ts";
import { NOBODY, errorText, personRules, toFormErrors } from "../shared/person-rules.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { CarStep } from "./car-step.ts";
import type { TestDriveViewModel } from "./test-drive-view-model.ts";

const TimeStep = lazyComposable(() => import("./time-step.ts").then((m) => m.TimeStep), { placeholder: () => Skeleton({ height: 400 }) });
const Ticket = lazyComposable(() => import("../shared/ticket.ts").then((m) => m.Ticket), { placeholder: () => Skeleton({ height: 380 }) });

const STEP_LABEL = { car: "step_car_short", place: "step_place_short", time: "step_time_short", person: "step_person_short" } as const;
const STEP_TITLE = { car: "step_car", place: "step_place", time: "step_time", person: "step_person" } as const;

const rememberTestDriveForm = (vm: TestDriveViewModel) => {
  const locale = rememberLocale();
  return rememberFormState<TestDriveRequest>({
    initial: { model: "", dealer: "", date: "", time: "", ...NOBODY },
    rules: {
      model: Rules.required(() => errorText(locale, "model", "required")),
      dealer: Rules.required(() => errorText(locale, "dealer", "required")),
      date: Rules.required(() => errorText(locale, "date", "required")),
      time: Rules.required(() => errorText(locale, "time", "required")),
      ...personRules(locale),
    },
    // Back after a reload, but nobody agrees to something by reloading.
    saveable: { except: ["consent", "website"] },
    errorSummary: (errors) => getString(locale, "form_errors", errors.length),
    onSubmit: async (values, { signal }) => {
      const result = await vm.book(values, signal);
      if (signal.aborted || result.outcome === "booked") return;
      if (result.outcome === "taken") {
        vm.goTo(stepOf(["time"]));
        return { errors: { time: getString(locale, "error_time_taken") } };
      }
      if (result.outcome === "invalid") {
        vm.goTo(stepOf(Object.keys(result.errors)));
        return { errors: toFormErrors(locale, result.errors) };
      }
      return { errors: { "": getString(locale, result.outcome === "too_many" ? "error_too_many" : "error_unavailable") } };
    },
  });
};

/** What was chosen before, next to the last questions. */
const summaryOf = (request: TestDriveRequest, cars: CarSummary[], dealers: Dealer[], locale: string) => {
  const dealer = dealers.find((d) => d.slug === request.dealer);
  return [
    { label: getString(locale, "step_car_short"), value: cars.find((c) => c.slug === request.model)?.name ?? "" },
    { label: getString(locale, "step_place_short"), value: dealer ? `${dealer.city}, ${dealer.address}` : "" },
    { label: getString(locale, "step_time_short"), value: request.date ? `${formatDay(request.date, locale)}, ${request.time}` : "" },
  ];
};

export interface TestDriveScreenProps {
  vm: TestDriveViewModel;
  cars: CarSummary[];
  dealers: Dealer[];
}
export const TestDriveScreen = ({ vm, cars, dealers }: TestDriveScreenProps) => {
  const locale = rememberLocale();
  const form = rememberTestDriveForm(vm);
  const step = vm.step.value;
  const heading = rememberElementRef<HTMLHeadingElement>();
  const isFirst = remember(() => ({ value: true }));

  // A link from a car or a dealer brings the first answers along.
  DisposableEffect(form, () => {
    const query = new URLSearchParams(location.search);
    const model = query.get("car");
    const dealer = query.get("dealer");
    if (cars.some((c) => c.slug === model)) { form.set("model", model!); vm.goTo(1); }
    if (dealers.some((d) => d.slug === dealer)) form.set("dealer", dealer!);
  });
  // The new step begins at its title, for screen readers and for phones that were scrolled down.
  DisposableEffect(step, () => {
    if (!isFirst.value) heading.current?.focus();
    isFirst.value = false;
  });

  const booking = vm.booking.value;
  if (booking) {
    Ticket({
      title: stringResource("booked_title"), text: stringResource("booked_text"), code: booking.code, lines: summaryOf(booking.request, cars, dealers, locale),
      again: { label: stringResource("booked_again"), onClick: () => { vm.startOver(); form.reset(); } },
    });
    return;
  }

  const { id, fields } = STEPS[step];
  const errors = fields.map((field) => form.info(field).error).filter(Boolean);
  const isLast = step === STEPS.length - 1;
  const next = () => {
    for (const field of fields) form.leave(field);
    if (fields.every((field) => !form.info(field).error)) vm.goTo(step + 1);
  };

  Stepper({
    label: stringResource("nav_test_drive"), current: step, onStepClick: (at) => vm.goTo(at),
    steps: STEPS.map((s, at) => ({ label: stringResource(STEP_LABEL[s.id]), status: at < step && s.fields.some((f) => form.info(f).error) ? "error" as const : undefined })),
    labels: { progress: (at, count) => getString(locale, "step_progress", at, count) },
  });
  Form({ state: form, label: stringResource("nav_test_drive"), modifier: Modifier.fillMaxWidth().margin({ top: "clamp(32px, 4vw, 56px)" }) }, () => {
    Column({ modifier: Modifier.fillMaxWidth().css({ gap: "28px" }) }, () => {
      Element("h2", { ref: heading, modifier: Modifier.css({ outline: "none", "font-size": theme.text.section.fontSize, "font-weight": theme.text.section.fontWeight, "line-height": theme.text.section.lineHeight, "letter-spacing": theme.text.section.letterSpacing }), attrs: { tabindex: -1 }, text: stringResource(STEP_TITLE[id]) });
      key(id, () => {
        if (id === "car") CarStep(form, cars);
        else if (id === "place") {
          const { value, onValueChange } = form.field("dealer");
          Element("div", { modifier: Modifier.fillMaxWidth().widthIn({ max: 520 }) }, () => SearchableSelect({
            label: stringResource("place_label"), placeholder: stringResource("place_placeholder"), value: value || null, onValueChange: (slug) => onValueChange(slug ?? ""),
            options: dealers.map((d) => ({ id: d.slug, label: d.city, description: d.address })),
          }));
        } else if (id === "time") TimeStep(form, vm);
        else {
          Element("dl", { modifier: Modifier.css({ margin: "0" }) }, () => {
            for (const line of summaryOf(form.values, cars, dealers, locale)) {
              key(line.label, () => Row({ modifier: Modifier.css({ gap: "12px" }) }, () => {
                BasicText(line.label, { as: "dt", color: theme.colors.soft, modifier: Modifier.width(96) });
                BasicText(line.value, { as: "dd", modifier: Modifier.css({ margin: "0" }) });
              }));
            }
          });
          Element("div", { modifier: Modifier.fillMaxWidth().widthIn({ max: theme.widths.form }) }, () => PersonFields(form));
        }
      });
      // The last step has fields that show their own errors.
      const problem = isLast ? form.error : errors[0] ?? form.error;
      if (problem) BasicText(problem, { as: "p", color: Colors.error, style: theme.text.label, modifier: Modifier.attr("role", "alert") });
      Row({ wrap: true, modifier: Modifier.css({ gap: "14px" }) }, () => {
        if (isLast) {
          key("send", () => ActionButton(stringResource("test_drive_send"), { type: "submit", loading: form.isSubmitting, loadingLabel: stringResource("form_sending") }));
        } else {
          key("next", () => ActionButton(stringResource("step_next"), { onClick: next }));
        }
        if (step > 0) ActionButton(stringResource("step_back"), { kind: "other", onClick: () => vm.goTo(step - 1) });
      });
    });
  });
};
