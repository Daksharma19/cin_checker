# CIN & LLPIN Checker

A browser-based checker for Indian company and limited liability partnership identifiers. Built with Bun, React, TypeScript, Tailwind CSS and Vite.

## Run locally

Install Bun, then run these commands from the repository root.

```sh
cd frontend
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by Vite. No API key, database or backend is required.

## Try it

Select **Load sample** to see valid identifiers, a missing hyphen and an unknown state code. Select **Auto fix** to repair the hyphen. Choose **Review invalid** to edit the state code.

For a larger batch, upload the [1,000-line test file](frontend/sample_data/cin-llpin-1000.txt). Expect 900 unique results, with 800 valid and 100 invalid. Inputs remain in the browser. A valid format does not confirm registration.

## Test and build

Run these commands inside `frontend`.

```sh
bun test
bun run build
bun run preview
```

The build type-checks the app and creates `frontend/dist/` for static hosting. See the [frontend notes](frontend/README.md) for validation rules, CSV import behavior and references.
