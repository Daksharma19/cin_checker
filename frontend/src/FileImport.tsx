import { useEffect, useRef, useState, type ReactNode } from "react";
import { Upload, FileCheck2 } from "lucide-react";
import { parseRecords, extractRecords, type Records } from "./importRecords";

export function FileImport({
  children,
  actions,
  hasInput,
  load,
}: {
  children: ReactNode;
  actions: ReactNode;
  hasInput: boolean;
  load: (value: string, append: boolean) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<(Records & { name: string }) | null>(
    null,
  );
  const [name, setName] = useState("");
  const latest = useRef(hasInput);
  useEffect(() => {
    latest.current = hasInput;
    if (!hasInput) setName("");
  }, [hasInput]);

  function apply(data: Records & { name: string }, append: boolean) {
    try {
      const value = extractRecords(data);
      load(value, append);
      setName(data.name);
      setError("");
      setPending(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function read(files: FileList | null) {
    if (!files?.length || busy) return;
    setPending(null);
    setError("");
    if (files.length !== 1) {
      setError("Choose one file at a time.");
      return;
    }
    const file = files[0]!;
    if (!/\.(csv|txt)$/i.test(file.name)) {
      setError("Choose a CSV or TXT file.");
      return;
    }
    setBusy(true);
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(
        await file.arrayBuffer(),
      );
      const data = { ...parseRecords(file.name, text), name: file.name };
      if (latest.current || data.width > 1) setPending(data);
      else apply(data, false);
    } catch (e) {
      setError(
        e instanceof TypeError
          ? "Save the file as UTF-8 and try again."
          : (e as Error).message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className={"panel p-4 sm:p-6 import-panel " + (drag ? "dragging" : "")}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("Files")) {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
          setDrag(true);
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setDrag(false);
      }}
      onDrop={(e) => {
        setDrag(false);
        if (e.dataTransfer.files.length) {
          e.preventDefault();
          void read(e.dataTransfer.files);
        }
      }}
    >
      {children}
      <input
        ref={picker}
        type="file"
        accept=".csv,.txt"
        hidden
        aria-label="Upload CSV or TXT"
        onChange={(e) => {
          void read(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className="drop-zone"
        disabled={busy}
        onClick={() => picker.current?.click()}
      >
        <Upload />
        <span>
          {busy ? (
            "Reading file…"
          ) : (
            <>
              <strong>Upload file</strong> or drop CSV or TXT here
            </>
          )}
        </span>
      </button>
      {pending ? (
        <div className="import-options">
          <strong className="break-all">{pending.name}</strong>
          {pending.width > 1 && (
            <div className="flex flex-wrap items-center gap-3">
              <label>
                Identifier column{" "}
                <select
                  value={pending.column}
                  onChange={(e) =>
                    setPending({ ...pending, column: Number(e.target.value) })
                  }
                >
                  {Array.from({ length: pending.width }, (_, i) => (
                    <option key={i} value={i}>
                      {i + 1} ·{" "}
                      {pending.rows[pending.first]?.[i]?.slice(0, 55) ||
                        "Empty"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={pending.header}
                  onChange={(e) =>
                    setPending({ ...pending, header: e.target.checked })
                  }
                />{" "}
                First row is a header
              </label>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              className="primary"
              onClick={() => apply(pending, hasInput)}
            >
              {hasInput ? "Append" : "Import"}
            </button>
            {hasInput && (
              <button
                className="outline-btn"
                onClick={() => apply(pending, false)}
              >
                Replace input
              </button>
            )}
            <button
              onClick={() => {
                setPending(null);
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        hasInput &&
        name &&
        !error && (
          <div
            className="flex items-center gap-2 mt-2 text-xs text-slate-600"
            role="status"
          >
            <FileCheck2 size={15} />
            <span className="truncate">Imported {name}</span>
          </div>
        )
      )}
      {error && (
        <p role="alert" className="text-red-700 mt-2 text-sm">
          {error}
        </p>
      )}
      {actions}
    </section>
  );
}
