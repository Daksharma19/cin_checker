import { handleTyping } from "./typing";
import { useState } from "react";
import { normalize, validate } from "./validate";
import type { Row } from "./batch";
import { Pencil } from "lucide-react";

export function Occurrences({ row }: { row: Row }) {
  const count = row.lines.length;
  if (count === 1) return null;
  if (count <= 4)
    return (
      <div className="source">
        <b>{count} occurrences</b> · Lines {row.lines.join(", ")}
      </div>
    );
  return (
    <details className="source">
      <summary>{count} occurrences · Show lines</summary>
      <div className="max-h-24 overflow-auto">{row.lines.join(", ")}</div>
    </details>
  );
}

export function InlineEdit({
  row,
  save,
}: {
  row: Row;
  save: (row: Row, id: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const value = normalize(draft ?? row.id);
  const preview = validate(value);
  const count = row.lines.length;
  const first = row.issues?.[0];
  if (draft === null)
    return (
      <>
        {row.issues?.map((issue) => (
          <p key={issue.start} className="issue">
            {issue.hint}
          </p>
        ))}
        <button
          aria-label={"Edit identifier on line " + row.lines[0]}
          className="edit-link"
          onClick={() => setDraft(row.id)}
        >
          <Pencil />
          Edit
        </button>
      </>
    );
  return (
    <form
      className="inline-edit"
      onSubmit={(event) => {
        event.preventDefault();
        if (value && !preview.error) {
          setDraft(null);
          save(row, value);
        }
      }}
    >
      <input
        aria-label={"Correct identifier on line " + row.lines[0]}
        autoFocus
        spellCheck={false}
        value={draft}
        onFocus={(event) => {
          if (first && draft === row.id)
            event.target.setSelectionRange(first.start, first.end);
        }}
        onChange={(event) => handleTyping(event, setDraft)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setDraft(null);
        }}
      />
      <p
        role="status"
        className={!value || preview.error ? "text-red-700" : "text-green-700"}
      >
        {!value
          ? "Enter an identifier."
          : preview.error || "Correction valid. Save to apply."}
      </p>
      {count > 1 && <p>Updates all {count} occurrences.</p>}
      <div className="flex gap-3 items-center">
        <button type="submit" disabled={!value || !!preview.error}>
          Save
        </button>
        <button type="button" onClick={() => setDraft(null)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
