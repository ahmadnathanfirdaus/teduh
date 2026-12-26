import { createHttpClient } from "compose-typescript/network";
import { createArticleApiRepository } from "../data/articles/article-api-repository.ts";
import { createCarApiRepository } from "../data/cars/car-api-repository.ts";
import { createCompanyApiRepository } from "../data/company/company-api-repository.ts";
import { createDealerApiRepository } from "../data/dealers/dealer-api-repository.ts";
import { createOfferApiRepository } from "../data/offers/offer-api-repository.ts";
import { createTestDriveApiRepository } from "../data/test-drives/test-drive-api-repository.ts";

const http = createHttpClient({ baseUrl: import.meta.env.VITE_API_URL });

/** The only place that knows which implementation stands behind each domain interface. */
export const cars = createCarApiRepository(http);
export const dealers = createDealerApiRepository(http);
export const articles = createArticleApiRepository(http);
export const companies = createCompanyApiRepository(http);
export const testDrives = createTestDriveApiRepository(http);
export const offers = createOfferApiRepository(http);
