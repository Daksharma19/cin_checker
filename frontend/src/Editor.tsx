import { handleTyping } from "./typing";
import { useState, type RefObject } from "react";
import { normalize, validate } from "./validate";

function Highlight({ line }: { line: string }) {
  const trimmed = line.trim();
  if (!trimmed) return null;
  const offset = line.indexOf(trimmed);
  let cursor = 0;
  return validate(normalize(trimmed)).issues?.map(({ start, end }, i) => {
    const before = line.slice(cursor, offset + start);
    cursor = offset + end;
    return (
      <span key={i}>
        {before}
        <mark className={start === end ? "missing" : ""}>
          {line.slice(offset + start, cursor)}
        </mark>
      </span>
    );
  });
}

export function Editor({
  editor,
  text,
  lines,
  update,
  check,
}: {
  editor: RefObject<HTMLTextAreaElement | null>;
  text: string;
  lines: string[];
  update: (value: string) => void;
  check: () => void;
}) {
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  // Render only the lines in or near the 150px viewport.
  const first = Math.max(0, Math.floor(scroll.top / 29) - 1);
  const y = first * 29 - scroll.top;
  return (
    <div className="editor flex">
      <div
        aria-hidden="true"
        className="numbers"
        style={{ width: String(lines.length).length + 2 + "ch" }}
      >
        <div style={{ transform: `translateY(${y}px)` }}>
          {Array.from(
            { length: Math.min(8, Math.max(4, lines.length) - first) },
            (_, i) => first + i + 1,
          ).join("\n")}
        </div>
      </div>
      <div className="relative flex flex-1 min-w-0 overflow-hidden">
        <div
          className="highlights"
          aria-hidden="true"
          style={{ transform: `translate(${-scroll.left}px,${y}px)` }}
        >
          {lines.slice(first, first + 8).map((line, i) => (
            <div key={first + i}>
              <Highlight line={line} />
            </div>
          ))}
        </div>
        <textarea
          id="ids"
          wrap="off"
          ref={editor}
          value={text}
          spellCheck={false}
          autoCapitalize="characters"
          placeholder={"Type or paste here\nL17110MH1973PLC019786\nAAB-1234"}
          onChange={(e) => handleTyping(e, update)}
          onScroll={(e) =>
            setScroll({
              top: e.currentTarget.scrollTop,
              left: e.currentTarget.scrollLeft,
            })
          }
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              check();
            }
          }}
        />
      </div>
    </div>
  );
}
