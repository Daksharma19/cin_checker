import { test, expect } from "bun:test";
import { parseRecords, extractRecords } from "./importRecords";
import { groupRows } from "./batch";
test("CSV headings, quoted commas, escaped quotes and physical source positions", () => {
  const data = parseRecords(
    "data.CSV",
    '\uFEFFName,"CIN / LLPIN"\r\n"A, B",abc-1234\r\n\r\n"two\r\nlines",ABC-1234\r\nOther,"A""B-1234"',
  );
  expect(data.column).toBe(1);
  const rows = groupRows(extractRecords(data).split("\n"));
  expect(rows.get("ABC-1234")?.lines).toEqual([2, 4]);
  expect(rows.get('A"B-1234')?.lines).toEqual([6]);
});
test("TXT keeps punctuation, line numbers and invalid records", () => {
  expect(extractRecords(parseRecords("input.TXT", "a,b\r\n\r\nABC–1234"))).toBe(
    "a,b\n\nABC–1234",
  );
});
test("CSV without a header retains the first entry", () => {
  expect(
    extractRecords(parseRecords("rows.csv", '"ABC-1234"\n"DEF-1234"')),
  ).toBe("ABC-1234\nDEF-1234");
});
test("rejects malformed uploads", () => {
  for (const [name, text] of [
    ["test.xlsx", "x"],
    ["empty.txt", "  "],
    ["bad.csv", '"no close'],
    ["header.csv", "CIN"],
    ["multi.csv", '"a\nb"'],
  ] as const)
    expect(() => extractRecords(parseRecords(name, text))).toThrow();
});
