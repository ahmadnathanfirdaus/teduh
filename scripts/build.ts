import { runWebsite } from "./api.ts";

// The pages are filled with data from the API, so it has to be running during the build.
await runWebsite("build");
