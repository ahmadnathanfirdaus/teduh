import { createHash, timingSafeEqual } from "node:crypto";
import type { BunRequest, Server } from "bun";
import { parseLocale, type Locale } from "../locale.ts";
import { clientKey } from "./client-key.ts";
import { Conflict, NotFound, TooManyRequests, ValidationFailed } from "./errors.ts";

export interface Call {
  request: BunRequest<any>;
  params: Record<string, string>;
  query: URLSearchParams;
  locale: Locale;
  /** Tells visitors apart for limits, see `clientKey`. */
  clientKey: string;
}
export type Endpoint = (call: Call) => unknown;
/** Routes of one context: "GET /api/models/:slug" mapped to its endpoint. */
export type Routes = Record<`${"GET" | "POST"} /${string}`, Endpoint>;

/** Lets an endpoint pick a status code other than 200. */
export class Reply {
  constructor(readonly status: number, readonly body: unknown) {}
}

const toResponse = (error: unknown): Response => {
  if (error instanceof NotFound) return Response.json({ error: "not_found" }, { status: 404 });
  if (error instanceof ValidationFailed) return Response.json({ error: "invalid", fields: error.fields }, { status: 422 });
  if (error instanceof Conflict) return Response.json({ error: error.message }, { status: 409 });
  if (error instanceof TooManyRequests) {
    return Response.json({ error: "too_many_requests" }, { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds) } });
  }
  console.error(error);
  return Response.json({ error: "internal" }, { status: 500 });
};

export const corsHeaders = (origin: string | null, allowed: string[]): Record<string, string> => ({
  Vary: "Origin",
  ...(origin && allowed.includes(origin) && {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  }),
});

/** The server of the website sends forms on, and says for whom. From anybody else the header means nothing. */
const visitorOf = (request: Request, secret: string | null): string | null => {
  const given = request.headers.get("X-Api-Secret");
  if (!secret || !given) return null;
  const [a, b] = [given, secret].map((text) => createHash("sha256").update(text).digest());
  return timingSafeEqual(a, b) ? request.headers.get("X-Visitor") : null;
};

/** Turns context routes into the route table of Bun.serve, with CORS and error handling applied once. */
export const toBunRoutes = (contexts: Routes[], allowedOrigins: string[], secret: string | null) => {
  type Handler = (request: BunRequest<any>, server: Server<unknown>) => Promise<Response>;
  const table: Record<string, Partial<Record<string, Handler>>> = {};

  for (const [name, endpoint] of contexts.flatMap((routes) => Object.entries(routes))) {
    const [method, path] = name.split(" ");
    table[path] ??= {};
    table[path][method] = async (request, server) => {
      const query = new URL(request.url).searchParams;
      let response: Response;
      try {
        const result = await endpoint({
          request, query,
          params: request.params ?? {},
          locale: parseLocale(query.get("locale")),
          clientKey: clientKey(visitorOf(request, secret) ?? server.requestIP(request)?.address ?? "unknown"),
        });
        response = result instanceof Reply ? Response.json(result.body, { status: result.status }) : Response.json(result);
      } catch (error) {
        response = toResponse(error);
      }
      for (const [k, v] of Object.entries(corsHeaders(request.headers.get("Origin"), allowedOrigins))) response.headers.set(k, v);
      return response;
    };
  }
  return table;
};
