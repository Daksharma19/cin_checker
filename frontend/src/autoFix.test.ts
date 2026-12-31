import { expect, test } from "bun:test";
import { autoFix, groupRows } from "./batch";

function fix(text: string) {
  const lines = text.split("\n");
  return autoFix(lines, Array.from(groupRows(lines).values()));
}
test("repairs common separators and leaves ambiguous records unchanged", () => {
  const input = [
    "abc1234",
    "DEF – 2345",
    "GHI--1234",
    "JKL_1234",
    "AAB-12\u200b34",
    "U12345-MH-2020-PTC-123456",
    "ABC-123X",
    "U12345XX2020PTC123456",
    "AАB1234",
  ];
  const result = fix(input.join("\n"));
  expect(result.fixed).toBe(6);
  expect(result.remaining).toBe(3);
  expect(result.text.split("\n")).toEqual([
    "ABC-1234",
    "DEF-2345",
    "GHI-1234",
    "JKL-1234",
    "AAB-1234",
    "U12345MH2020PTC123456",
    ...input.slice(6),
  ]);
  expect(fix(result.text).fixed).toBe(0);
});
test("counts groups once and preserves source lines when duplicates merge", () => {
  expect(fix("abc1234\n\nABC-1234\nABC1234\nABC-12X4\nabc-12x4")).toEqual({
    text: "ABC-1234\n\nABC-1234\nABC-1234\nABC-12X4\nabc-12x4",
    fixed: 1,
    remaining: 1,
  });
});
