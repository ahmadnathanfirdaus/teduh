import { defineTheme, mix } from "compose-typescript";
import { Shapes, composeUiTheme } from "compose-typescript/ui";
// Gantari by Lafontype, a type foundry from Indonesia. SIL Open Font License.
import gantari from "@fontsource-variable/gantari/files/gantari-latin-wght-normal.woff2?font";

/** Turmeric, the color of a raincoat. Only for what matters most on a screen. */
const SIGNAL = "#f2a900";
const INK = "#14191a";
const heading = { font: "text", weight: 600 } as const;

/**
 * Plain areas with sharp corners, one typeface, and one color. What makes it Teduh is the eave: a thick line that reaches out
 * over what is below it, as the roof of the cars does over their windows.
 */
export const { theme, ThemeScope } = defineTheme({
  colors: {
    paper: { light: "#ffffff", dark: "#0e1213" },
    /** A quiet area, as gray as the sky before rain. */
    mist: { light: "#e9edee", dark: "#171d1f" },
    ink: { light: INK, dark: "#eef1f1" },
    soft: { light: "#4a5456", dark: "#abb6b8" },
    line: { light: "#c6cdcf", dark: "#333c3f" },
    /** The edge of what can be used: 3:1 on paper and on mist. */
    control: { light: "#6f7a7d", dark: "#7d898c" },
    signal: SIGNAL,
    signalStrong: (t) => mix(t.colors.signal, 86, "#000"),
    onSignal: INK,
    /** Behind pictures while they load, and below the text on them. */
    night: "#070909",
    error: { light: "#a8261b", dark: "#ffb1a6" },
  },
  fonts: { text: { family: "Gantari", files: [gantari], fallback: "sans-serif" } },
  text: {
    hero: { ...heading, size: "clamp(2.625rem, 6.2vw, 5.5rem)", line: 1, spacing: "-0.035em" },
    title: { ...heading, size: "clamp(2.125rem, 4.4vw, 3.75rem)", line: 1.04, spacing: "-0.032em" },
    section: { ...heading, size: "clamp(1.625rem, 2.7vw, 2.25rem)", line: 1.14, spacing: "-0.022em" },
    item: { ...heading, size: "1.3125rem", line: 1.3, spacing: "-0.012em" },
    figure: { font: "text", weight: 500, size: "clamp(1.875rem, 3.2vw, 2.75rem)", line: 1.05, spacing: "-0.03em" },
    result: { font: "text", weight: 500, size: "clamp(4rem, 11vw, 8.5rem)", line: 0.92, spacing: "-0.05em" },
    lead: { font: "text", size: "clamp(1.1875rem, 1.6vw, 1.375rem)", line: 1.5, spacing: "-0.006em" },
    body: { font: "text", size: "1.0625rem", line: 1.6 },
    label: { font: "text", size: "1.0625rem", weight: 600, line: 1.3, spacing: "-0.005em" },
    note: { font: "text", size: "0.9375rem", line: 1.5 },
  },
  space: {
    xs: 6, s: 12, m: 20, l: 32, xl: "clamp(40px, 5vw, 64px)",
    section: "clamp(72px, 10vw, 152px)",
    gutter: "clamp(20px, 5vw, 80px)",
  },
  motion: { quick: "180ms cubic-bezier(0.2, 0, 0, 1)", slow: "700ms cubic-bezier(0.16, 1, 0.3, 1)" },
  groups: {
    /** In em and not in ch: a ch is as wide as the zero of the font that is there, so lines would break anew when Gantari arrives. */
    widths: { page: 1440, text: "37.8em", form: 720 },
    sizes: { control: 54, eave: 6 },
  },
  page: { background: "paper", color: "ink", text: "body", ring: "ink", placeholder: "soft", link: "ink" },
  moreContrast: {
    colors: { soft: (t) => mix(t.colors.soft, 40, t.colors.ink), line: (t) => t.colors.soft, control: (t) => t.colors.ink },
  },
});

/** Compose UI in the same clothes: no corners, no height, and the colors from above. For forms, tables, dates, and steps. */
export const uiTheme = composeUiTheme({
  fonts: { body: theme.fonts.text, heading: theme.fonts.text },
  colors: {
    background: theme.colors.paper, surface: theme.colors.paper, surfaceRaised: theme.colors.paper, surfaceVariant: theme.colors.mist,
    onSurface: theme.colors.ink, muted: theme.colors.soft, outline: theme.colors.line, controlOutline: theme.colors.control,
    primary: SIGNAL, onPrimary: INK, primaryEdge: SIGNAL, primaryText: theme.colors.ink,
    selected: theme.colors.mist, primaryContainer: theme.colors.mist, onPrimaryContainer: theme.colors.ink,
    key: theme.colors.paper, keyEdge: theme.colors.control, well: theme.colors.paper, tray: theme.colors.mist,
    error: theme.colors.error,
  },
  text: { label: { size: "1rem" }, bodySmall: { size: "0.9375rem" }, labelSmall: { size: "0.875rem" } },
  corners: { extraSmall: 0, small: 0, medium: 0, large: 0, extraLarge: 0 },
  shadows: { well: "none" },
  groups: { sizes: { control: 54, small: 44, edge: 0, edgeSmall: 0, edgeLarge: 0 } },
  components: { stepper: { shape: Shapes.none } },
});
