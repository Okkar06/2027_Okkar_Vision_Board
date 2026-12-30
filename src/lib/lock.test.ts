import { pbkdf2Sync } from "node:crypto";
import { expect, it } from "vitest";
import { matchesPin } from "./lock";

it("accepts only the PIN the lock was made from", async () => {
  const salt = "test-salt";
  const hash = pbkdf2Sync("1234", salt, 600_000, 32, "sha256").toString("hex");
  expect(await matchesPin("1234", { salt, hash })).toBe(true);
  expect(await matchesPin("1235", { salt, hash })).toBe(false);
});
