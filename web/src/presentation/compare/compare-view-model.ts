import { ViewModel, derivedStateOf, mutableStateOf } from "compose-typescript";
import type { CarSummary } from "../../domain/cars/car.ts";
import { MAX_COMPARED, chooseCompared, compareCars } from "../../domain/cars/compare-cars.ts";

export class CompareViewModel extends ViewModel {
  readonly slugs = mutableStateOf<string[]>([]);
  readonly cars = derivedStateOf(() => this.slugs.value.map((slug) => this.all.find((c) => c.slug === slug)!));
  readonly rows = derivedStateOf(() => compareCars(this.cars.value));

  constructor(readonly all: CarSummary[], private readonly onChange: (slugs: string[]) => void = () => {}) {
    super();
    this.slugs.value = chooseCompared(all, []);
  }

  /** From the address. Unknown names are left out. */
  open(asked: string[]): void {
    this.slugs.value = chooseCompared(this.all, asked);
  }

  /** A car that is already in another column changes places, so no car is there twice. */
  replace(at: number, slug: string): void {
    const before = this.slugs.value;
    this.set(before.map((s, i) => (i === at ? slug : s === slug ? before[at] : s)));
  }

  get canAdd(): boolean {
    return this.slugs.value.length < Math.min(MAX_COMPARED, this.all.length);
  }
  add(): void {
    const next = this.all.find((c) => !this.slugs.value.includes(c.slug));
    if (this.canAdd && next) this.set([...this.slugs.value, next.slug]);
  }
  removeLast(): void {
    if (this.slugs.value.length > 2) this.set(this.slugs.value.slice(0, -1));
  }

  private set(slugs: string[]): void {
    this.slugs.value = slugs;
    this.onChange(slugs);
  }
}
