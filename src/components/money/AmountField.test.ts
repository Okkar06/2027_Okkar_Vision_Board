import { expect, it } from "vitest";
import { parseAmount } from "./AmountField";

it.each([
  ["", null],
  ["1250", 1250],
  ["1,250.50", 1250.5],
  ["12,345,678", 12345678],
  ["12,50", 12.5],
  ["0.5", 0.5],
  [" 1 000 ", 1000],
  ["1,25,0", undefined],
  ["-5", undefined],
  ["1e5", undefined],
  ["lots", undefined],
])("reads %j as %j", (text, expected) => {
  expect(parseAmount(text)).toBe(expected);
});
