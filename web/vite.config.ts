import { defineConfig } from "vite";
import composeTs from "compose-typescript/vite";

export default defineConfig({
  plugins: [composeTs()],
  server: { port: 5480 },
  preview: { port: 5481 },
});
