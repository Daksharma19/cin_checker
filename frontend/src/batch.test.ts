import { test, expect } from "bun:test";
import { groupRows, replaceGroup } from "./batch";

test("deduplicates trimmed entries and keeps original line numbers including gaps", () => {
  const lines = ["  abc-123x", "", "ABC-1234", "ABC-123X "];
  const rows = groupRows(lines);
  expect(rows.size).toBe(2);
  const group = rows.get("ABC-123X")!;
  expect(group.lines).toEqual([1, 4]);
  const updated = replaceGroup(lines, group, "abc-1234");
  expect(updated).toBe("  ABC-1234\n\nABC-1234\nABC-1234 ");
  expect(groupRows(updated.split("\n")).get("ABC-1234")?.lines).toEqual([
    1, 3, 4,
  ]);
});
test("Unicode lookalikes remain distinct and invalid", () => {
  const rows = groupRows([
    "ABC-1234",
    "ΑBC-1234",
    "ABC-１２３４",
    "AſC-1234",
    "Aß-1234",
    "ABC–1234",
    "ABı-1234",
  ]);
  expect(rows.size).toBe(7);
  expect([...rows.values()].filter((r) => r.error)).toHaveLength(6);
});
test("1000-line fixture has expected counts", async () => {
  const text = await Bun.file(
    new URL("../sample_data/cin-llpin-1000.txt", import.meta.url),
  ).text();
  const lines = text.trimEnd().split("\n");
  expect(lines).toHaveLength(1000);
  const rows = Array.from(groupRows(lines).values());
  expect(rows).toHaveLength(900);
  expect(rows.filter((r) => r.error)).toHaveLength(100);
  expect(rows.filter((r) => r.lines.length > 1)).toHaveLength(100);
  expect(rows.filter((r) => r.error).flatMap((r) => r.lines)).toHaveLength(120);
});
