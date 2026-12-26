import { Announcement, BasicText, Column, Element, Grid, key } from "compose-typescript";
import { Skeleton, TextField } from "compose-typescript/ui";
import { stringResource } from "../../resources/strings.ts";
import { ActionButton } from "../shared/action.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { ArticleTeaser } from "./article-teaser.ts";
import type { NewsViewModel } from "./news-view-model.ts";

const Notice = (text: string, action: string, onClick: () => void) => {
  Column({ modifier: Modifier.css({ gap: theme.space.m, "align-items": "flex-start" }) }, () => {
    BasicText(text, { as: "p", style: theme.text.lead });
    ActionButton(action, { kind: "other", onClick });
  });
};

const Results = (vm: NewsViewModel) => {
  const results = vm.results.value;
  const query = vm.query.value.trim();
  if (results.status === "loading") return Skeleton({ height: 420 });
  if (results.status === "error") return Notice(stringResource("news_error"), stringResource("retry"), () => vm.retry());
  if (!results.data.length) return Notice(stringResource("news_empty", query), stringResource("news_clear"), () => vm.search(""));
  const [first, ...others] = results.data;
  key("first", () => ArticleTeaser({ article: first, headingAs: "h2", isLarge: true }));
  if (others.length) {
    Grid({ columns: { base: 1, sm: 2, lg: others.length === 4 ? 4 : 3 }, gap: "clamp(32px, 3.5vw, 56px)", modifier: Modifier.margin({ top: "clamp(40px, 6vw, 88px)" }) }, () => {
      for (const article of others) key(article.slug, () => ArticleTeaser({ article, headingAs: "h2" }));
    });
  }
};

export const NewsScreen = (vm: NewsViewModel) => {
  const results = vm.results.value;
  Element("search", { modifier: Modifier.fillMaxWidth().widthIn({ max: 420 }).margin({ bottom: "clamp(32px, 4vw, 56px)" }) }, () => {
    TextField({ type: "search", label: stringResource("news_search"), value: vm.query.value, maxLength: 100, onValueChange: (text) => vm.search(text) });
  });
  Announcement(vm.query.value.trim() && results.status === "success" ? stringResource("news_count", results.data.length) : "");
  Results(vm);
};
