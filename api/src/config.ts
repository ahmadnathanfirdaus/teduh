import { join } from "node:path";

export interface Config {
  port: number;
  databasePath: string;
  /** Websites allowed to call this API from a browser. */
  allowedOrigins: string[];
}

export const readConfig = (env: Record<string, string | undefined> = process.env): Config => {
  const port = Number(env.API_PORT ?? 8790);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(`API_PORT is not valid: ${env.API_PORT}`);
  return {
    port,
    databasePath: env.API_DATABASE ?? join(import.meta.dir, "../data/app.db"),
    allowedOrigins: (env.API_ALLOWED_ORIGINS ?? "http://localhost:5480,http://localhost:5481").split(",").map((s) => s.trim()),
  };
};
