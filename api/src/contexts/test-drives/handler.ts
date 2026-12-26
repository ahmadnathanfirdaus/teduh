import { readForm } from "../../shared/http/read-form.ts";
import { Reply, type Routes } from "../../shared/http/endpoint.ts";
import { createCode } from "../../shared/code.ts";
import type { TestDriveService } from "./service.ts";
import { parseTestDrive, type Known } from "./validation.ts";

interface Dependencies extends Known {
  service: TestDriveService;
  /** Throws when this client has sent too many forms. */
  checkRate: (clientKey: string) => void;
}

export const testDriveRoutes = ({ service, checkRate, ...known }: Dependencies): Routes => ({
  "GET /api/test-drives/times": ({ query }) => ({
    times: service.freeTimes(query.get("dealer") ?? "", query.get("model") ?? "", query.get("date") ?? ""),
  }),
  "POST /api/test-drives": async ({ request, locale, clientKey }) => {
    const { body, isBot } = await readForm(request);
    if (isBot) return new Reply(201, { code: createCode("TD") });
    const drive = parseTestDrive(body, locale, service.now(), known);
    checkRate(clientKey);
    return new Reply(201, { code: service.book(drive).code });
  },
});
