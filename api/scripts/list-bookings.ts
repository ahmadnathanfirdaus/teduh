import { readConfig } from "../src/config.ts";
import { createOfferRepository } from "../src/contexts/offers/repository.ts";
import { createTestDriveRepository } from "../src/contexts/test-drives/repository.ts";
import { openDatabase } from "../src/shared/database/open.ts";
import { plainLine } from "../src/shared/person.ts";

// They hold personal data, so they are read here on the server and never exposed over HTTP.
const db = openDatabase(readConfig().databasePath);
const drives = createTestDriveRepository(db).latest(50);
const offers = createOfferRepository(db).latest(50);

console.log(`Test drives: ${drives.length}`);
for (const d of drives) console.log(plainLine(`${d.code}  ${d.date} ${d.time}  ${d.model} at ${d.dealer}  ${d.name}, ${d.phone}, ${d.email}`));
console.log(`\nOffers: ${offers.length}`);
for (const o of offers) console.log(plainLine(`${o.code}  ${o.variant} in ${o.color} at ${o.dealer}, ${o.downPaymentPercent}% down, ${o.months} months  ${o.name}, ${o.phone}, ${o.email}`));
