import type { HttpClient } from "compose-typescript/network";
import type { Dealer, DealerRepository } from "../../domain/dealers/dealer.ts";

export const createDealerApiRepository = (http: HttpClient): DealerRepository => ({
  list: (signal) => http.get<Dealer[]>("/api/dealers", { signal }),
});
