import Papa from "papaparse";

export type Records = {
  rows: string[][];
  first: number;
  width: number;
  header: boolean;
  column: number;
};

export function parseRecords(filename: string, source: string): Records {
  if (!/\.(csv|txt)$/i.test(filename)) throw Error("Choose a CSV or TXT file.");
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (text.includes("\0"))
    throw Error("Save the file as UTF-8 text and try again.");
  const csv = /\.csv$/i.test(filename);
  let rows: string[][];
  if (csv) {
    const parsed = Papa.parse<string[]>(text, {
      delimiter: ",",
      newline: "\n",
    });
    if (parsed.errors.length)
      throw Error("Check the quotation marks in your CSV and try again.");
    rows = parsed.data;
  } else rows = text.split("\n").map((line) => [line]);
  const first = rows.findIndex((row) => row.some((value) => value.trim()));
  if (first < 0) throw Error("This file contains no records.");
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const headings = rows[first]!.map((value) =>
    value
      .trim()
      .toLowerCase()
      .replace(/[\s_./&-]/g, ""),
  );
  const matches = headings.flatMap((value, index) =>
    /^(cin|llpin|cinllpin|cinorllpin|identifier|identifiers|corporateidentificationnumber)(no|number)?$/.test(
      value,
    )
      ? [index]
      : [],
  );
  const header = csv && matches.length > 0;
  return {
    rows,
    first,
    width,
    header,
    column: header && matches.length === 1 ? matches[0]! : 0,
  };
}

export function extractRecords(
  data: Records,
  column = data.column,
  header = data.header,
) {
  // Preserve physical source line numbers, including headers and blank rows.
  const lines: string[] = [];
  data.rows.forEach((row, i) => {
    const value = header && i === data.first ? "" : (row[column] ?? "");
    if (value.includes("\n"))
      throw Error(
        "Each identifier must fit on one line. Check the selected column.",
      );
    lines.push(value);
    for (const cell of row)
      for (const _ of cell.matchAll(/\n/g)) lines.push("");
  });
  const result = lines.join("\n");
  if (!result.trim())
    throw Error("No identifiers found. Check the selected column or file.");
  return result;
}
