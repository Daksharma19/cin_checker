import { expect, test } from "bun:test";
import { entries, validate, currentYear, firstYear } from "./validate";

test("normalizes a mixed batch without losing duplicates or order", () => {
  expect(
    entries("  aaa-1234\r\n \n l17110mh1973plc019786 \raaa-1234\n"),
  ).toEqual(["AAA-1234", "L17110MH1973PLC019786", "AAA-1234"]);
});
test("decodes company fields", () => {
  expect(validate("L17110MH1973PLC019786")).toMatchObject({
    entity: "Company",
    listing: "Listed",
    state: "Maharashtra",
    year: "1973",
    type: "Public Limited",
    error: undefined,
  });
  expect(validate("U72900KA2018PTC112345")).toMatchObject({
    listing: "Unlisted",
    state: "Karnataka",
    type: "Private Limited",
    error: undefined,
  });
});
test("LLPIN has no encoded company fields", () => {
  expect(validate("AAA-0001")).toEqual({ id: "AAA-0001", entity: "LLP" });
});
test.each([
  "AAB1234",
  "AA-1234",
  "A0B-1234",
  "ABC-123X",
  "ABC-12345",
  "AAA 1234",
  "L17110MH1973PLC01978",
  "X17110MH1973PLC019786",
  "L171A0MH1973PLC019786",
  "L17110M11973PLC019786",
  "L17110MH197APLC019786",
  "L17110MH1973P1C019786",
  "L17110MH1973PLC01978A",
])("rejects malformed %s", (id) => {
  expect(validate(id).error).toBeTruthy();
});
test("rejects unknown state and company type independently", () => {
  expect(validate("U12345XX2000PTC123456").error).toContain("state");
  expect(validate("U12345DL2000XYZ123456").error).toContain("company type");
});
test("checks both limits of the year range", () => {
  for (const year of [firstYear - 1, firstYear, currentYear, currentYear + 1]) {
    expect(Boolean(validate(`U12345DL${year}PTC123456`).error)).toBe(
      year < firstYear || year > currentYear,
    );
  }
});
test("identifies multiple independent issues in display order", () => {
  const id = "U12345XX1000XYZ12A456";
  expect(validate(id).issues?.map((i) => id.slice(i.start, i.end))).toEqual([
    "XX",
    "1000",
    "XYZ",
    "A",
  ]);
});
test("distinguishes missing, extra and mistyped characters", () => {
  expect(validate("ABC1234").issues).toEqual([
    { start: 3, end: 3, hint: "Insert a hyphen here." },
  ]);
  expect(validate("ABC-12345").issues).toMatchObject([{ start: 8, end: 9 }]);
  expect(validate("ABC-1O34").issues).toMatchObject([{ start: 5, end: 6 }]);
  expect(validate("U12345 MH2020PTC123456").issues).toMatchObject([
    { start: 6, end: 7 },
  ]);
  expect(validate("U12345MH2020PTC12345").issues).toMatchObject([
    { start: 20, end: 20 },
  ]);
});
test("blank lines and whitespace do not create results", () => {
  expect(entries("\n \t\n\r\n")).toEqual([]);
});
test("unrecognized text does not claim an entity type", () => {
  for (const id of ["NOT A NUMBER", "123456", "???"]) {
    const result = validate(id);
    expect(result.entity).toBeUndefined();
    expect(result.error).toContain("LLPIN");
  }
});
test("an extremely long entry remains intact with one actionable issue", () => {
  const id = "9".repeat(20000);
  const result = validate(id);
  expect(result.id).toBe(id);
  expect(result.issues).toHaveLength(1);
  expect(result.error).toContain("per line");
});
