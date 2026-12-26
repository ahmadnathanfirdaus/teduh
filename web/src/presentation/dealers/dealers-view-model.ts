import { ViewModel, derivedStateOf, mutableStateOf } from "compose-typescript";
import { findDealers, type Dealer } from "../../domain/dealers/dealer.ts";

export class DealersViewModel extends ViewModel {
  readonly query = mutableStateOf("");
  readonly onlyFastCharging = mutableStateOf(false);
  /** Marked in the list and on the map, wherever it was chosen. */
  readonly marked = mutableStateOf<string | null>(null);
  readonly shown = derivedStateOf(() => findDealers(this.dealers, this.query.value, this.onlyFastCharging.value));

  constructor(private readonly dealers: Dealer[]) {
    super();
  }

  mark(slug: string | null): void {
    this.marked.value = slug;
  }
  reset(): void {
    this.query.value = "";
    this.onlyFastCharging.value = false;
  }
}
