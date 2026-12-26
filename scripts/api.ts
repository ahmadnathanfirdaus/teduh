/** Address the website uses for the API; the same default as web/.env. */
const API_URL = process.env.VITE_API_URL ?? "http://localhost:8790";
const START_TIMEOUT_MS = 10_000;

const isUp = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(1000) });
    return response.ok;
  } catch {
    return false;
  }
};

/** Makes sure the API answers. Starts it when needed, and returns a function that stops only what was started here. */
export const ensureApi = async ({ watch = false } = {}): Promise<() => void> => {
  if (await isUp()) return () => {};
  const api = Bun.spawn(["bun", ...(watch ? ["--watch"] : []), "src/main.ts"], {
    cwd: "api", stdout: "inherit", stderr: "inherit",
  });
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (!(await isUp())) {
    if (api.exitCode !== null || Date.now() > deadline) {
      api.kill();
      throw new Error(`The API could not be started at ${API_URL}.`);
    }
    await Bun.sleep(100);
  }
  return () => api.kill();
};

/** Runs a script of the website while the API is available, then exits with its exit code. */
export const runWebsite = async (script: string, options?: { watch: boolean }): Promise<never> => {
  const stopApi = await ensureApi(options);
  const website = Bun.spawn(["bun", "run", "--cwd", "web", script], { stdio: ["inherit", "inherit", "inherit"] });
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => website.kill(signal));
  const code = await website.exited;
  stopApi();
  process.exit(code);
};
