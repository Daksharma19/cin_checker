const states: Record<string, string> = {
  AN: "Andaman and Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CH: "Chandigarh",
  CT: "Chhattisgarh",
  CG: "Chhattisgarh",
  DD: "Daman and Diu",
  DN: "Dadra and Nagar Haveli",
  DL: "Delhi",
  GA: "Goa",
  GJ: "Gujarat",
  HR: "Haryana",
  HP: "Himachal Pradesh",
  JK: "Jammu and Kashmir",
  JH: "Jharkhand",
  KA: "Karnataka",
  KL: "Kerala",
  LA: "Ladakh",
  LD: "Lakshadweep",
  MP: "Madhya Pradesh",
  MH: "Maharashtra",
  MN: "Manipur",
  ML: "Meghalaya",
  MZ: "Mizoram",
  NL: "Nagaland",
  OR: "Odisha",
  OD: "Odisha",
  PY: "Puducherry",
  PB: "Punjab",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TN: "Tamil Nadu",
  TG: "Telangana",
  TS: "Telangana",
  TR: "Tripura",
  UP: "Uttar Pradesh",
  UR: "Uttarakhand",
  UT: "Uttarakhand",
  UK: "Uttarakhand",
  WB: "West Bengal",
};

export const types: Record<string, string> = {
  PLC: "Public Limited",
  PTC: "Private Limited",
  OPC: "One Person Company",
  NPL: "Not-for-profit",
  GOI: "Union Government",
  SGC: "State Government",
  FLC: "Foreign Public Company",
  FTC: "Foreign Subsidiary",
  GAP: "Guarantee & Association (Public)",
  GAT: "Guarantee & Association (Private)",
  ULL: "Unlimited Liability (Public)",
  ULT: "Unlimited Liability (Private)",
};

export const firstYear = 1850;
export const currentYear = new Date().getFullYear();

export type Result = {
  id: string;
  entity?: "Company" | "LLP";
  listing?: string;
  state?: string;
  year?: string;
  type?: string;
  error?: string;
  issues?: Issue[];
};

// Only ASCII letters can be normalized without accepting Unicode lookalikes.
export function normalize(line: string) {
  return line.trim().replace(/[a-z]+/g, (letters) => letters.toUpperCase());
}

export function entries(raw: string) {
  return raw
    .split(/\r\n?|\n/)
    .map(normalize)
    .filter(Boolean);
}

export type Issue = { start: number; end: number; hint: string };

const cin = "LDDDDDAADDDDAAADDDDDD";
const llpin = "AAA-DDDD";
const rules: Record<string, RegExp> = {
  L: /[LU]/,
  D: /[0-9]/,
  A: /[A-Z]/,
  "-": /-/,
};

function instruction(pattern: string, position: number) {
  switch (pattern[position]) {
    case "L":
      return "Use L for listed or U for unlisted.";
    case "-":
      return "Use a hyphen after the first three letters.";
    case "A":
      return pattern === llpin
        ? "Use letters A–Z in the LLPIN prefix."
        : position < 8
          ? "Use letters A–Z in the state code."
          : "Use letters A–Z in the company type.";
    default:
      return (
        "Use digits 0–9 in the " +
        (pattern === llpin
          ? "LLPIN suffix"
          : position < 6
            ? "industry code"
            : position < 12
              ? "incorporation year"
              : "registration number") +
        "."
      );
  }
}

// Align short or overlong input to the pattern so a missing separator
// or an extra digit doesn't mark every subsequent character as wrong.
function structuralIssues(id: string, pattern: string): Issue[] {
  const m = pattern.length,
    n = id.length;
  const issues: Issue[] = [];
  function add(start: number, end: number, hint: string) {
    const previous = issues.at(-1);
    if (previous && previous.end === start && previous.hint === hint)
      previous.end = end;
    else issues.push({ start, end, hint });
  }
  const mismatch = (i: number, j: number) =>
    Number(!rules[pattern[j]!]!.test(id[i]!));
  if (n === m) {
    for (let i = 0; i < n; i++)
      if (mismatch(i, i)) add(i, i + 1, instruction(pattern, i));
    return issues;
  }
  // Keep the alignment bounded even for a very long pasted line.
  if (n > 2 * m) {
    const head = structuralIssues(id.slice(0, m), pattern);
    return [
      ...head,
      {
        start: m,
        end: n,
        hint: "Remove the extra characters after position " + m + ".",
      },
    ];
  }
  const costs = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0),
  );
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const delta = n - i - (m - j);
      const pair = mismatch(i, j) + costs[i + 1]![j + 1]!;
      costs[i]![j] =
        delta === 0
          ? pair
          : Math.min(pair, delta > 0 ? costs[i + 1]![j]! : costs[i]![j + 1]!);
    }
  }
  let i = 0,
    j = 0;
  while (i < n || j < m) {
    if (
      i < n &&
      j < m &&
      costs[i]![j] === mismatch(i, j) + costs[i + 1]![j + 1]!
    ) {
      if (mismatch(i, j)) add(i, i + 1, instruction(pattern, j));
      i++;
      j++;
    } else if (n - i > m - j) {
      add(i, i + 1, "Remove the extra highlighted characters.");
      i++;
    } else {
      const start = j;
      while (
        j < m &&
        (i === n || costs[i]![j] !== mismatch(i, j) + costs[i + 1]![j + 1]!)
      )
        j++;
      const missing = pattern.slice(start, j).replaceAll("D", "0");
      const hint =
        missing === "-"
          ? "Insert a hyphen here."
          : /^0+$/.test(missing)
            ? `Insert ${missing.length} missing digit${missing.length === 1 ? "" : "s"} here.`
            : /^A+$/.test(missing)
              ? `Insert ${missing.length} missing letter${missing.length === 1 ? "" : "s"} here.`
              : "Complete the missing part using the format " +
                (pattern === cin ? "L12345MH2020PLC123456." : "ABC-1234.");
      add(i, i, hint);
    }
  }
  return issues;
}

export function validate(id: string): Result {
  // Avoid assigning an entity to unrelated text or a whole pasted paragraph.
  const tooLong = id.length > 48;
  if (
    tooLong ||
    (!/[0-9]/.test(id) && !/^[A-Z]{3}[-–—]/.test(id) && id.length !== 21) ||
    /^\d+$/.test(id)
  ) {
    const error = tooLong
      ? `This line has ${id.length.toLocaleString("en-IN")} characters. Use one 21-character CIN or 8-character LLPIN per line.`
      : "Enter a CIN like L17110MH1973PLC019786 or an LLPIN like AAB-1234.";
    return { id, error, issues: [{ start: 0, end: id.length, hint: error }] };
  }
  const isLLP =
    id.length < 15 &&
    (id[3] === "-" ||
      /^[A-Z]{2}/.test(id) ||
      (id.length <= 10 && !/^[LU]\d/.test(id)));
  const result: Result = { id, entity: isLLP ? "LLP" : "Company" };
  const issues = structuralIssues(id, isLLP ? llpin : cin);
  if (!isLLP && id.length === 21) {
    const code = id.slice(6, 8),
      year = id.slice(8, 12),
      kind = id.slice(12, 15);
    if (/^[LU]/.test(id))
      result.listing = id[0] === "L" ? "Listed" : "Unlisted";
    if (/^[A-Z]{2}$/.test(code)) {
      result.state = states[code];
      if (!result.state)
        issues.push({
          start: 6,
          end: 8,
          hint: "Use the registered state code, e.g. MH for Maharashtra or KA for Karnataka.",
        });
    }
    if (/^\d{4}$/.test(year)) {
      if (+year < firstYear || +year > currentYear)
        issues.push({
          start: 8,
          end: 12,
          hint: `Enter the incorporation year from ${firstYear} to ${currentYear}.`,
        });
      else result.year = year;
    }
    if (/^[A-Z]{3}$/.test(kind)) {
      result.type = types[kind];
      if (!result.type)
        issues.push({
          start: 12,
          end: 15,
          hint: "Use the registered company type, e.g. PTC for private limited or PLC for public limited.",
        });
    }
  }
  if (issues.length) {
    result.issues = issues.sort((a, b) => a.start - b.start);
    result.error = issues.map((issue) => issue.hint).join(" ");
  } else if (!isLLP) result.error = undefined;
  return result;
}
