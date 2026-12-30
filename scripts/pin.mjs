/* global console, process */
// Prints the `lock` value for src/data/profiles.ts. Run `npm run pin` and type
// the PIN when asked. Never commit the PIN itself.
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";

const prompt = createInterface({
  input: process.stdin,
  output: process.stderr,
});
const pin = (await prompt.question("New PIN (digits only): ")).trim();
prompt.close();
if (!/^\d{4,}$/.test(pin)) {
  console.error("Use at least 4 digits and nothing else.");
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
// Must match src/lib/lock.ts.
const hash = pbkdf2Sync(pin, salt, 600_000, 32, "sha256").toString("hex");
console.log(JSON.stringify({ salt, hash }));
