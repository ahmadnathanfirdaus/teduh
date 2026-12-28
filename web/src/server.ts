import { contentSecurityPolicy, createServer } from "compose-typescript/server";

export default createServer({
  // The pages ask the API for free times and for search.
  middleware: [contentSecurityPolicy({ "connect-src": ["'self'", import.meta.env.VITE_API_URL] })],
});
