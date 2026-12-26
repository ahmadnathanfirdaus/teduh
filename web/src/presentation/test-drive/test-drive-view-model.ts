import { UiState, ViewModel, mutableStateOf, type Job } from "compose-typescript";
import { Log } from "compose-typescript/log";
import type { TestDriveRepository, TestDriveRequest, TestDriveResult } from "../../domain/test-drives/test-drive.ts";

export interface Booking {
  code: string;
  request: TestDriveRequest;
}

export class TestDriveViewModel extends ViewModel {
  readonly step = mutableStateOf(0);
  /** null until a dealer, a car, and a day are chosen. */
  readonly times = mutableStateOf<UiState<string[]> | null>(null);
  readonly booking = mutableStateOf<Booking | null>(null);
  private loading: Job | null = null;

  constructor(private readonly testDrives: TestDriveRepository, private readonly locale: string) {
    super();
  }

  goTo(step: number): void {
    this.step.value = step;
  }

  /** Asks which times are free. An older question is dropped, so a slow answer never shows for another day. */
  loadTimes({ dealer, model, date }: Pick<TestDriveRequest, "dealer" | "model" | "date">): void {
    this.loading?.cancel();
    if (!dealer || !model || !date) {
      this.times.value = null;
      return;
    }
    this.times.value = UiState.loading;
    this.loading = this.viewModelScope.launch(async (signal) => {
      try {
        const times = await this.testDrives.freeTimes(dealer, model, date, signal);
        if (!signal.aborted) this.times.value = UiState.success(times);
      } catch (error) {
        if (signal.aborted) return;
        Log.w("TestDrive", "could not load the free times", error);
        this.times.value = UiState.error(error);
      }
    });
  }

  async book(request: TestDriveRequest, signal?: AbortSignal): Promise<TestDriveResult> {
    const result = await this.testDrives.book(request, this.locale, signal);
    if (signal?.aborted) return result;
    if (result.outcome === "booked") this.booking.value = { code: result.code, request };
    if (result.outcome === "taken") this.loadTimes(request);
    return result;
  }

  startOver(): void {
    this.booking.value = null;
    this.times.value = null;
    this.step.value = 0;
  }
}
