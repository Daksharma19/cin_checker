import { FileImport } from "./FileImport";
import { InlineEdit, Occurrences } from "./InlineEdit";
import { autoFix, groupRows, replaceGroup, type Row } from "./batch";
import { Editor } from "./Editor";
import { useRef, useState, useMemo, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  ShieldCheck,
  WandSparkles,
  Trash2,
  List,
  CircleCheck,
  CircleX,
  Download,
  X,
  FileText,
  ArrowRight,
  FlaskConical,
  Table2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { types, currentYear, firstYear, type Result } from "./validate";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";

const sample = [
  "L17110MH1973PLC019786",
  "U72900KA2018PTC112345",
  "AAB-1234",
  "ABC1234",
  "U12345XX2020PTC123456",
].join("\n");
const headers = [
  "CIN / LLPIN",
  "Validity",
  "Entity",
  "Listing",
  "State",
  "Incorporation year",
  "Company type",
];
function fields(row: Result) {
  return [row.entity, row.listing, row.state, row.year, row.type];
}
function download(rows: Row[]) {
  const data = [
    [...headers, "Occurrences", "Original lines", "Issue"],
    ...rows.map((r) => [
      r.id,
      r.error ? "Invalid" : "Valid",
      ...fields(r),
      String(r.lines.length),
      r.lines.join(", "),
      r.error,
    ]),
  ];
  const csv = data
    .map((row) =>
      row
        .map((value) => {
          const safe = (value ?? "")
            .replace(/^[=+@-]/, "'$&")
            .replaceAll('"', '""');
          return '"' + safe + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "validation-results.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function useBatch(lines: string[], live: boolean) {
  const cache = useRef(new Map<string, Result>());
  const groups = useMemo(
    () => groupRows(live ? lines : [], cache.current),
    [lines, live],
  );
  useEffect(() => {
    cache.current = groups;
  }, [groups]);
  const rows = useMemo(() => Array.from(groups.values()), [groups]);
  const count = useMemo(
    () => lines.reduce((n, line) => n + Number(!!line.trim()), 0),
    [lines],
  );
  return { rows, count };
}
function Identifier({ row }: { row: Row }) {
  if (row.id.length > 48) {
    return (
      <code className="identifier" title="Select Edit to see the full entry">
        <mark>
          {row.id.slice(0, 12)}…{row.id.slice(-6)}
        </mark>
      </code>
    );
  }
  let cursor = 0;
  const parts = row.issues?.flatMap(({ start, end, hint }) => {
    const before = row.id.slice(cursor, start);
    cursor = end;
    return [
      before,
      <mark key={start} title={hint}>
        {row.id
          .slice(start, end)
          .replace(/\s/g, "␣")
          .replace(/\p{Cf}/gu, "▯") || "▯"}
      </mark>,
    ];
  });
  return (
    <code className="identifier">
      {parts}
      {row.id.slice(cursor)}
    </code>
  );
}
function Results({
  rows,
  edit,
  lines,
  update,
}: {
  rows: Row[];
  lines: string[];
  update: (text: string) => void;
  edit: (row: Row, id: string) => void;
}) {
  const report = useRef<HTMLDialogElement>(null);
  const [summary, setSummary] = useState({
    fixed: 0,
    remaining: 0,
    original: "",
  });
  function fix() {
    const { text, fixed, remaining } = autoFix(lines, rows);
    setSummary({ fixed, remaining, original: lines.join("\n") });
    if (fixed) update(text);
    report.current?.showModal();
  }
  const [filter, setFilter] = useState("All");
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(1);
  const valid = useMemo(
    () => rows.reduce((n, row) => n + Number(!row.error), 0),
    [rows],
  );
  const filtered = useMemo(
    () =>
      filter === "All"
        ? rows
        : rows.filter((row) => (filter === "Valid" ? !row.error : row.error)),
    [rows, filter],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages);
  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);
  const start = (current - 1) * size;
  const visible = filtered.slice(start, start + size);
  function go(value: number) {
    setPage(value);
    document.getElementById("results")?.scrollIntoView({ block: "start" });
  }
  if (!rows.length) return null;
  const total = rows.reduce((n, row) => n + row.lines.length, 0);
  return (
    <section id="results" aria-label="Validation results">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mb-4">
        <h2>Validation results</h2>
        {!!rows.length && (
          <div className="filters flex items-center gap-1">
            {["All", "Valid", "Invalid"].map((name, i) => (
              <button
                key={name}
                aria-pressed={filter === name}
                onClick={() => {
                  setFilter(name);
                  setPage(1);
                }}
              >
                {i > 0 && (
                  <span
                    className={
                      "dot " + (i === 1 ? "bg-green-700" : "bg-red-600")
                    }
                  />
                )}
                {name} {[rows.length, valid, rows.length - valid][i]}
              </button>
            ))}
          </div>
        )}
        <div className="result-actions ml-auto flex items-center gap-2">
          {!!rows.length && (
            <button
              className="outline-btn fix-button"
              onClick={fix}
              disabled={valid === rows.length}
              title="Fix formatting across all pages"
            >
              <WandSparkles />
              Auto fix
            </button>
          )}
          <button
            className="outline-btn"
            onClick={() => download(filtered)}
            disabled={!visible.length}
          >
            <Download />
            Export CSV
          </button>
        </div>
      </div>
      {!!rows.length && (
        <p role="status" className="mb-3 text-sm text-slate-600">
          {rows.length} unique identifier{rows.length === 1 ? "" : "s"} from{" "}
          {total} input {total === 1 ? "record" : "records"}
          <span className="sr-only">
            . {valid} valid, {rows.length - valid} invalid.
          </span>
        </p>
      )}
      <div className="panel overflow-hidden">
        {visible.length ? (
          <table>
            <thead>
              <tr>
                <th scope="col" className="line-number">
                  Line
                </th>
                {headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td
                    className="line-number"
                    aria-label={"Original line " + r.lines[0]}
                  >
                    {r.lines[0]}
                  </td>
                  <td className="identifier-cell">
                    <div className="identifier-content">
                      <Identifier row={r} />
                      <Occurrences row={r} />
                      {r.error && <InlineEdit row={r} save={edit} />}
                    </div>
                  </td>
                  <td>
                    <span className={"badge " + (r.error ? "bad" : "good")}>
                      {r.error ? <CircleX /> : <CircleCheck />}
                      {r.error ? "Invalid" : "Valid"}
                    </span>
                  </td>
                  {fields(r).map((value, j) => (
                    <td
                      key={j}
                      data-empty={!value || undefined}
                      data-title={headers[j + 2]}
                    >
                      {value || <span className="text-slate-500">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center gap-3 p-10 text-sm text-slate-500">
            <Table2 size={28} />
            {rows.length
              ? filter === "Invalid"
                ? "All identifiers are valid."
                : "No matching results."
              : "Validate your identifiers to see results here."}
          </div>
        )}
      </div>
      {!!rows.length && (
        <nav
          aria-label="Results pagination"
          className="pagination flex flex-wrap items-center justify-between gap-3 mt-4"
        >
          <label>
            Rows per page{" "}
            <select
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(1);
              }}
            >
              {[10, 25, 50, 100, 250, 500].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <span aria-live="polite">
            {filtered.length ? start + 1 : 0}–{start + visible.length} of{" "}
            {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              aria-label="First page"
              disabled={current === 1}
              onClick={() => go(1)}
            >
              <ChevronsLeft />
            </button>
            <button
              aria-label="Previous page"
              disabled={current === 1}
              onClick={() => go(current - 1)}
            >
              <ChevronLeft />
            </button>
            <span className="px-2">
              Page {current} of {pages}
            </span>
            <button
              aria-label="Next page"
              disabled={current === pages}
              onClick={() => go(current + 1)}
            >
              <ChevronRight />
            </button>
            <button
              aria-label="Last page"
              disabled={current === pages}
              onClick={() => go(pages)}
            >
              <ChevronsRight />
            </button>
          </div>
        </nav>
      )}
      <dialog
        ref={report}
        aria-label="Auto fix results"
        onClose={() => setSummary({ fixed: 0, remaining: 0, original: "" })}
      >
        <div className="flex items-center justify-between">
          <h2>Auto fix results</h2>
          <button aria-label="Close" onClick={() => report.current?.close()}>
            <X />
          </button>
        </div>
        <p className="flex flex-wrap items-center gap-2">
          <strong className="text-green-700">{summary.fixed} fixed</strong>
          <span>·</span>
          <strong className={summary.remaining ? "text-red-700" : ""}>
            {summary.remaining} could not be fixed
          </strong>
        </p>
        <p>
          Counts include unique identifiers across all pages.{" "}
          {summary.remaining
            ? "Review the remaining entries to correct them manually."
            : "All identifiers now pass validation."}
        </p>
        <div className="mt-5 flex items-center justify-end gap-4">
          {summary.fixed > 0 && (
            <button
              onClick={() => {
                update(summary.original);
                report.current?.close();
              }}
            >
              Undo
            </button>
          )}
          <button
            className="primary"
            onClick={() => {
              if (summary.remaining) {
                setFilter("Invalid");
                setPage(1);
              } else if (filter === "Invalid") setFilter("All");
              report.current?.close();
            }}
          >
            {summary.remaining ? "Review invalid" : "Done"}
          </button>
        </div>
      </dialog>
    </section>
  );
}

function App() {
  const guide = useRef<HTMLDialogElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [live, setLive] = useState(false);
  const [batchId, setBatchId] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const lines = useMemo(() => text.split("\n"), [text]);
  const { rows, count } = useBatch(lines, live);
  function check() {
    if (!count) return;
    setLive(true);
    setCollapsed(true);
  }
  function edit(row: Row, id: string) {
    setText(replaceGroup(lines, row, id));
  }
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <div className="brand flex items-center gap-2">
            <img src="/mark.svg" width="36" alt="" />
            FileSure
          </div>
          <div className="flex items-center gap-6">
            <button
              className="outline-btn"
              onClick={() => guide.current?.showModal()}
            >
              <BookOpen />
              Format guide
            </button>
          </div>
        </div>
      </header>
      <main className="wrap pb-8">
        <div className="hero flex items-center justify-between">
          <div>
            <h1>CIN &amp; LLPIN Checker</h1>
            <p>
              Check Indian company and LLP identifiers. Enter one per line or
              upload a file.
            </p>
          </div>
          <img
            src="/documents.svg"
            alt=""
            className="hidden md:block w-[29%] max-h-[146px]"
          />
        </div>
        <FileImport
          actions={
            !collapsed && (
              <div className="flex items-center justify-between mt-4">
                <span className="count">
                  <b>{count}</b> identifier{count === 1 ? "" : "s"}
                  {live && (
                    <span className="ml-3 text-green-700 text-xs">
                      Live updates
                    </span>
                  )}
                </span>
                {live ? (
                  <button
                    className="text-plum"
                    disabled={!count}
                    aria-expanded={true}
                    aria-controls="input-panel"
                    onClick={check}
                  >
                    Collapse <ChevronUp />
                  </button>
                ) : (
                  <button className="primary" disabled={!count} onClick={check}>
                    Validate <ArrowRight size={18} />
                  </button>
                )}
              </div>
            )
          }
          hasInput={count > 0}
          load={(value, append) => {
            setText((previous) =>
              append
                ? previous + (previous.endsWith("\n") ? "" : "\n") + value
                : value,
            );
            setLive(true);
            setCollapsed(true);
            setBatchId((id) => id + 1);
          }}
        >
          {collapsed && (
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2">
                <List className="text-plum" size={21} />
                {count} identifier{count === 1 ? "" : "s"}
              </label>
              <button
                className="text-plum"
                aria-expanded={false}
                aria-controls="input-panel"
                onClick={() => setCollapsed(false)}
              >
                Edit input <ChevronDown />
              </button>
            </div>
          )}
          <div id="input-panel" hidden={collapsed}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <label htmlFor="ids" className="flex gap-2.5 items-center">
                <List className="text-plum" size={21} />
                Identifiers
              </label>
              <div className="flex gap-3 sm:gap-4 items-center">
                {text === sample ? (
                  <span className="sample">Sample data</span>
                ) : (
                  !count && (
                    <button
                      className="text-plum"
                      onClick={() => {
                        setText(sample);
                        setLive(true);
                      }}
                    >
                      <FlaskConical />
                      Load sample
                    </button>
                  )
                )}
                {(!count || text === sample) && (
                  <div className="h-4 border-l border-slate-200" />
                )}
                <button
                  className="text-slate-600"
                  disabled={!text}
                  onClick={() => {
                    setText("");
                    setLive(false);
                    editor.current?.focus();
                  }}
                >
                  <Trash2 />
                  Clear
                </button>
              </div>
            </div>
            <Editor
              editor={editor}
              text={text}
              lines={lines}
              update={setText}
              check={check}
            />
          </div>
        </FileImport>
        <p className="privacy-note">
          <ShieldCheck size={17} />
        </p>
        <Results
          key={String(live) + batchId}
          rows={rows}
          edit={edit}
          lines={lines}
          update={setText}
        />
      </main>
      <dialog ref={guide} aria-label="Format guide">
        <div className="flex items-center justify-between">
          <h2>Format guide</h2>
          <button aria-label="Close" onClick={() => guide.current?.close()}>
            <X />
          </button>
        </div>
        <h3>
          <FileText />
          CIN · Company
        </h3>
        <code>L 17110 MH 1973 PLC 019786</code>
        <p>
          Start with L (listed) or U (unlisted), then five industry digits, a
          two-letter state code, a year from {firstYear} to {currentYear}, a
          three-letter company type and six registration digits. Enter all 21
          characters without spaces.
        </p>
        <details>
          <summary>Recognized company types</summary>
          {Object.entries(types).map(([k, v]) => (
            <div key={k}>
              <code>{k}</code> {v}
            </div>
          ))}
        </details>
        <h3>
          <FileText />
          LLPIN · Limited liability partnership
        </h3>
        <code>AAB-1234</code>
        <p>
          Use three letters, a hyphen and four digits. LLPINs do not encode
          listing status, state, incorporation year or company type.
        </p>
        <h3>Correcting errors</h3>
        <p>
          Red highlights mark errors. A hollow box marks a missing character.
          Choose Edit to correct a result and all its duplicates. Auto fix
          checks spacing and separators across all pages. You can undo the
          changes in the confirmation window.
        </p>
        <p>
          Blank lines are ignored, surrounding
          spaces are trimmed and letters are converted to uppercase.
        </p>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
