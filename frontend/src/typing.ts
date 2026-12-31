import type { ChangeEvent } from "react";

// Work on the active line only. Keep the caret next to the inserted text
// even when editing a record in the middle of a batch.
export function formatTyping(value: string, caret: number, inserted: string) {
  const start = caret - inserted.length;
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const nextBreak = value.indexOf("\n", caret);
  const end = nextBreak < 0 ? value.length : nextBreak;
  const raw = value.slice(lineStart, end);
  const indent = raw.length - raw.trimStart().length;
  let line = raw.replace(/[a-z]+/g, (letters) => letters.toUpperCase());
  const prefix = line.slice(indent);
  const split = lineStart + indent + 3;
  if (/^[A-Z]{3}/.test(prefix) && caret >= split) {
    if (
      prefix.startsWith("--", 3) &&
      inserted === "-" &&
      (start === split || start === split + 1)
    ) {
      line = line.slice(0, indent + 3) + line.slice(indent + 4);
      caret = split + 1;
    } else if (/^[A-Z]{3}\d{0,4}$/.test(prefix)) {
      line = line.slice(0, indent + 3) + "-" + line.slice(indent + 3);
      caret++;
    }
  }
  return { value: value.slice(0, lineStart) + line + value.slice(end), caret };
}

export function handleTyping(
  event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  update: (value: string) => void,
) {
  const field = event.currentTarget;
  const input = event.nativeEvent as InputEvent;
  if (
    input.isComposing ||
    input.inputType !== "insertText" ||
    !input.data ||
    /[\r\n]/.test(input.data)
  ) {
    update(field.value);
    return;
  }
  const result = formatTyping(
    field.value,
    field.selectionStart ?? field.value.length,
    input.data,
  );
  if (field.value !== result.value) {
    const { scrollTop, scrollLeft } = field;
    field.value = result.value;
    field.setSelectionRange(result.caret, result.caret);
    field.scrollTop = scrollTop;
    field.scrollLeft = scrollLeft;
  }
  update(result.value);
}
