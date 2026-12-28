import type { Database } from "bun:sqlite";
import type { Config } from "./config.ts";
import { articleRoutes } from "./contexts/articles/handler.ts";
import { createArticleRepository } from "./contexts/articles/repository.ts";
import { createArticleService } from "./contexts/articles/service.ts";
import { companyRoutes } from "./contexts/company/handler.ts";
import { createCompanyRepository } from "./contexts/company/repository.ts";
import { createCompanyService } from "./contexts/company/service.ts";
import { dealerRoutes } from "./contexts/dealers/handler.ts";
import { createDealerRepository } from "./contexts/dealers/repository.ts";
import { carRoutes } from "./contexts/models/handler.ts";
import { createCarRepository } from "./contexts/models/repository.ts";
import { createCarService } from "./contexts/models/service.ts";
import { offerRoutes } from "./contexts/offers/handler.ts";
import { createOfferRepository } from "./contexts/offers/repository.ts";
import { createOfferService } from "./contexts/offers/service.ts";
import { testDriveRoutes } from "./contexts/test-drives/handler.ts";
import { createTestDriveRepository } from "./contexts/test-drives/repository.ts";
import { createTestDriveService } from "./contexts/test-drives/service.ts";
import { corsHeaders, toBunRoutes, type Routes } from "./shared/http/endpoint.ts";
import { createRateLimit } from "./shared/http/rate-limit.ts";

const MAX_BODY_BYTES = 32 * 1024;
const TEN_MINUTES = 10 * 60 * 1000;

interface Options extends Pick<Config, "port" | "allowedOrigins">, Partial<Pick<Config, "secret">> {
  now?: () => Date;
}

/** Wires every context together and starts listening. */
export const startServer = (db: Database, { port, allowedOrigins, secret = null, now = () => new Date() }: Options) => {
  const cars = createCarService(createCarRepository(db));
  const dealers = createDealerRepository(db);
  const health: Routes = { "GET /health": () => ({ status: "ok" }) };
  // Shared by both forms, so the second one is no way around the limit of the first.
  const checkRate = createRateLimit({ limit: 8, windowMillis: TEN_MINUTES });

  const contexts: Routes[] = [
    health,
    companyRoutes(createCompanyService(createCompanyRepository(db))),
    carRoutes(cars),
    dealerRoutes(dealers),
    articleRoutes(createArticleService(createArticleRepository(db))),
    testDriveRoutes({
      service: createTestDriveService(createTestDriveRepository(db), now),
      checkRate, isModel: cars.isModel, isDealer: dealers.has,
    }),
    offerRoutes({
      service: createOfferService(createOfferRepository(db), now),
      checkRate, isVariant: cars.isVariant, isColor: cars.isColor, isDealer: dealers.has,
    }),
  ];

  return Bun.serve({
    port,
    maxRequestBodySize: MAX_BODY_BYTES,
    routes: toBunRoutes(contexts, allowedOrigins, secret) as Bun.Serve.Routes<undefined, string>,
    fetch: (request) => {
      const headers = corsHeaders(request.headers.get("Origin"), allowedOrigins);
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
      return Response.json({ error: "not_found" }, { status: 404, headers });
    },
  });
};
