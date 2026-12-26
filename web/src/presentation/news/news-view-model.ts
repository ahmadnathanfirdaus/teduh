import { UiState, ViewModel, mutableStateOf, type Job, type MutableState } from "compose-typescript";
import { Log } from "compose-typescript/log";
import type { ArticleRepository, ArticleSummary } from "../../domain/articles/article.ts";

const TYPING_PAUSE_MS = 250;
const pause = (millis: number) => new Promise<void>((done) => setTimeout(done, millis));

export class NewsViewModel extends ViewModel {
  readonly query = mutableStateOf("");
  readonly results: MutableState<UiState<ArticleSummary[]>>;
  private searching: Job | null = null;

  constructor(
    /** Loaded with the page, so the first view and an empty search need no request. */
    private readonly all: ArticleSummary[],
    private readonly articles: ArticleRepository,
    private readonly locale: string,
  ) {
    super();
    this.results = mutableStateOf<UiState<ArticleSummary[]>>(UiState.success(all));
  }

  /** Waits for a pause in typing, and drops the previous request when a new one starts. */
  search(text: string): void {
    this.query.value = text;
    this.searching?.cancel();
    const query = text.trim();
    if (!query) {
      this.results.value = UiState.success(this.all);
      return;
    }
    this.results.value = UiState.loading;
    this.searching = this.viewModelScope.launch(async (signal) => {
      await pause(TYPING_PAUSE_MS);
      if (signal.aborted) return;
      try {
        const found = await this.articles.search(query, this.locale, signal);
        if (!signal.aborted) this.results.value = UiState.success(found);
      } catch (error) {
        if (signal.aborted) return;
        Log.w("News", "the search failed", error);
        this.results.value = UiState.error(error);
      }
    });
  }

  retry(): void {
    this.search(this.query.value);
  }
}
