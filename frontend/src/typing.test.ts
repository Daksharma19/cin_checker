import { test, expect } from "bun:test";
import { formatTyping } from "./typing";

test.each([
  ["abc", "ABC-"],
  ["abc1234", "ABC-1234"],
  ["abc-1234", "ABC-1234"],
  ["u12345mh2020ptc123456", "U12345MH2020PTC123456"],
  ["  aBc-1234", "  ABC-1234"],
  ["aΑc", "AΑC"],
])("formats typed %s", (input, expected) => {
  let value = "";
  for (const char of input) {
    const result = formatTyping(value + char, value.length + 1, char);
    value = result.value;
    expect(result.caret).toBe(value.length);
  }
  expect(value).toBe(expected);
});
test("inserting in the middle of a batch preserves other lines and cursor", () => {
  expect(formatTyping("one\nabc\ntwo", 7, "c")).toEqual({
    value: "one\nABC-\ntwo",
    caret: 8,
  });
  expect(formatTyping("Abc-1234", 2, "b")).toEqual({
    value: "ABC-1234",
    caret: 2,
  });
});
