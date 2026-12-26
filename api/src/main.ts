import { readConfig } from "./config.ts";
import { startServer } from "./server.ts";
import { openDatabase } from "./shared/database/open.ts";
import { seedContent } from "./shared/database/seed.ts";

const config = readConfig();
const db = openDatabase(config.databasePath);
seedContent(db);
const server = startServer(db, config);
console.log(`API is running at ${server.url}`);
