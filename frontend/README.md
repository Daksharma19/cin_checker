# CIN & LLPIN Checker

Run `bun install` and `bun run dev` in this folder. Use `bun test` for validator tests and `bun run build` for a type-checked static build in `dist/`.

The page starts empty. Load the optional sample or enter one identifier per line. Highlighted segments pinpoint errors. Filter by Invalid and click Edit on a result to correct it in place. The first affected segment is selected. Save or press Enter to update every occurrence after the correction passes validation. Cancel or press Escape to discard it. A hollow marker indicates missing characters. Click Validate or press Ctrl/⌘ + Enter to collapse the editor. Reopen it with Edit input. Corrections update results automatically. Filters apply before pagination, with 10, 25, 50, 100, 250 or 500 rows per page. Export CSV saves all filtered rows across pages.

The validator skips blank lines, trims whitespace and uppercases ASCII letters. Results group identical normalized values in order of first appearance. The table and CSV show occurrence counts and original line numbers. Filters count unique identifiers. A CIN must contain L or U, five digits, a recognized state code, a four-digit year, a recognized company type and six digits. The 1850 through current year window is a plausibility rule. State codes include common aliases and historical codes. Update the mappings in src/validate.ts as needed. LLPINs follow ABC-1234 and have no encoded company details.

Validation runs entirely in the browser. It does not verify registry records, industry assignments, or registration numbers.

## Format references

- [MoSPI Annual Survey of Industries instruction manual, page 21](https://mospi.gov.in/sites/default/files/asi_results/Instruction-Manual-2023-24.pdf#page=23)
- [CIN state and type codes](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)
- [LLPIN format](https://www.indiafilings.com/llp-registration/registration-number)

## File imports

Choose Upload file or drop one UTF-8 TXT or comma-separated CSV file on the input panel. TXT uses one identifier per line. For multi-column CSVs, select the identifier column and check the header setting. Headers and blank lines retain their positions for line numbering. Choose Append to combine files or Replace input to start over. Imports validate locally and appended records use the combined input line numbers.

## Test data

Upload or drag and drop [cin-llpin-1000.txt](sample_data/cin-llpin-1000.txt) into the checker. These synthetic examples include lookalike letters, non-ASCII digits, invisible characters, alternate hyphens, boundary years and invalid codes. Expect 1,000 input lines, 900 unique identifiers, 800 valid formats and 100 invalid formats. Of the 100 repeated identifiers, 80 are valid and 20 invalid.
