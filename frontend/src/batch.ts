import { normalize, validate, type Result } from "./validate";

export type Row = Result & { lines: number[] };

export function groupRows(
  lines: string[],
  previous = new Map<string, Result>(),
) {
  const groups = new Map<string, Row>();
  lines.forEach((line, index) => {
    const id = normalize(line);
    if (!id) return;
    const group = groups.get(id);
    if (group) group.lines.push(index + 1);
    else
      groups.set(id, {
        ...(previous.get(id) ?? validate(id)),
        lines: [index + 1],
      });
  });
  return groups;
}

export function replaceGroup(lines: string[], row: Row, value: string) {
  const updated = lines.slice();
  const id = normalize(value);
  if (!id || /[\r\n]/.test(id)) return lines.join("\n");
  for (const number of row.lines) {
    const line = lines[number - 1]!;
    if (normalize(line) === row.id)
      updated[number - 1] = line.replace(line.trim(), () => id);
  }
  return updated.join("\n");
}
