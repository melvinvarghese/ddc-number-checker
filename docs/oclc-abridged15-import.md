# OCLC Abridged Edition 15 reference index

The local finder now includes **3,499 explicit schedule number–caption entries** extracted from ten OCLC PDFs covering 000–900, including 158 recovered after source review of the original holds. The source is **DDC Abridged Edition 15 (2012)**, not the continuously updated full WebDewey database. The [introduction in the same OCLC collection](https://www.oclc.org/content/dam/oclc/webdewey/help/introduction.pdf) identifies the edition and explains its notation, hierarchy and exclusions.

## Source coverage

| Source | PDF pages | Imported entries | Held candidates |
| --- | ---: | ---: | ---: |
| [000](https://www.oclc.org/content/dam/oclc/webdewey/help/000.pdf) | 45 | 214 | 80 |
| [100](https://www.oclc.org/content/dam/oclc/webdewey/help/100.pdf) | 31 | 159 | 46 |
| [200](https://www.oclc.org/content/dam/oclc/webdewey/help/200.pdf) | 48 | 209 | 113 |
| [300](https://www.oclc.org/content/dam/oclc/webdewey/help/300.pdf) | 214 | 818 | 448 |
| [400](https://www.oclc.org/content/dam/oclc/webdewey/help/400.pdf) | 22 | 126 | 69 |
| [500](https://www.oclc.org/content/dam/oclc/webdewey/help/500.pdf) | 80 | 394 | 122 |
| [600](https://www.oclc.org/content/dam/oclc/webdewey/help/600.pdf) | 125 | 477 | 255 |
| [700](https://www.oclc.org/content/dam/oclc/webdewey/help/700.pdf) | 97 | 545 | 175 |
| [800](https://www.oclc.org/content/dam/oclc/webdewey/help/800.pdf) | 22 | 138 | 48 |
| [900](https://www.oclc.org/content/dam/oclc/webdewey/help/900.pdf) | 61 | 419 | 110 |
| **Total** | **745** | **3,499** | **1,466** |

## Extraction and exclusions

`scripts/import-oclc-abridged.py` reads positioned PDF text, not OCR. It identifies the actual number column, associates the caption on the same baseline, joins wrapped headings and retains footnote/instruction review flags. Both bold entries and ordinary-type active subdivisions can be valid. Asterisk-prefixed captions need a slightly different left margin; the parser handles this explicitly.

Decimal-only notation inherits its three-digit section. For example, `.3` under 006 becomes 006.3; grouped digits are joined, while leading zeroes and decimal placement remain intact. Inline numbers in examples, summaries, headers, footers, cross-references and add tables are not harvested as assignable entries. No speculative number building is performed.

Of 4,965 candidates, 1,466 remain held after the review:

- 366 candidates with discontinued, redirect or “do not use” notes that were not cleared by a number-specific scope review. Some may still have a valid restricted use; this is not a claim that every held number is wholly discontinued.
- 648 bracketed or optional entries, including unassigned/relocated notation.
- 423 ranges or unresolved notation, which are not expanded into individual numbers.
- 29 residual/hook-style headings whose direct assignability remains unclear.

Held does not mean every item is an obsolete number. It means it is not exposed as a selectable imported candidate. Reasons and source coordinates are recorded in `oclc-abridged15-audit.json`. The index contains short caption/provenance metadata and rule flags, not a mirror of full schedule notes.

## Review of the original 1,624 holds

The reassessment recovered 158 entries while preserving all 3,341 original imports:

- 74 residual-looking captions have explicit inclusion, class-here or arrangement instructions establishing their usable scope.
- 75 active captions contain restrictions on particular uses, rather than a prohibition on the whole number. Their reviewed lookup scopes and exclusions are retained.
- 4 base entries were held because a prohibition inside an embedded subdivision table was mistaken for a prohibition on the base class.
- 5 entries were affected by instructions belonging to a following range. Both centered `>` ranges and full-width numeric range headings now end the previous entry's note scope, including across page breaks.

Examples include 005.74 for data files/databases (not data mining or data-file formats), 332.024 for personal finance, 371.9 for special education, 580 for plants, and 608 for patent collections (not inventions as a general subject).

`oclc-abridged15-reviews.json` contains the 158 individual decisions, fixed source captions/pages, context hashes, permitted scopes, query policies and cautions. The importer does not globally relax its negative-note filter. Unlisted candidates remain held, and an unconditional prohibition cannot be cleared by a partial-restriction review. Changed review source/context causes the build to fail before writing the index.

Ambiguous recovered entries require scoped wording. For example, 005.74068 is exposed for management of organizations that develop databases, not ordinary database-management software. Generic recovered captions retain enough hierarchy to distinguish plant museums from animal museums and nautical illustrations from railroad illustrations. Saved decisions and CSV retain the scope and exclusion note alongside the edition and page.

## Provenance and lookup

Each entry retains its number, original printed notation, qualified subject hierarchy, source file, one-based PDF page and printed page. Browser results and saved/exported decisions identify Abridged 15 (2012) and link directly to the cited PDF page. Footnotes and contextual instructions trigger a reminder to inspect that source.

Examples independently checked against the PDFs:

| Number | Caption | Source location |
| --- | --- | --- |
| 006.3 | Artificial intelligence | 000.pdf, PDF p. 16, printed p. 232 |
| 153.9 | Intelligence and aptitudes | 100.pdf, PDF p. 15, printed p. 276 |
| 641.5 | Cooking | 600.pdf, PDF p. 86, printed p. 742 |
| 823 | English fiction | 800.pdf, PDF p. 10, printed p. 888 |

`oclc-reference.js` matches complete qualified headings and reviewed aliases. Generic captions such as “Miscellany” and “Philosophy and theory” require their subject context; they do not become global keyword rules. Exact contemporary curated matches keep priority. An OCLC reference can fill a missing match or refine a broad rule; otherwise it appears as separately reviewable evidence. Related semantic suggestions continue to work. New captions are not uploaded into the remote semantic index during this local task.

GNLU subject-list references and DDC 19 historical references retain their own provenance and edition labels. Detailed numbers absent from the abridged captions are not reconstructed from them.

## Size and offline behaviour

The browser index is compact JSON, approximately **577 KiB**, decoded locally. The ten original PDFs remain outside the site clone; visiting the finder does not download 745 PDF pages. The PWA v46 cache includes the compact index/module and reviewed scopes for offline lookup. The larger extraction audit and development review manifest are not separately precached.

Schema version 2 stores rows in the order documented by `rowFields`; flags indicate contextual instructions, add/footnote instructions, standalone-caption eligibility and mandatory reviewed scope. Scope-required rows are rejected if their review metadata is missing or refers to another caption/page. Old decoders cannot silently ignore these new restrictions. Compact decoding reconstructs qualified headings without repeating them throughout the download.

## Reproduce and validate

Save the ten source PDFs in one directory named `000.pdf`, `100.pdf`, …, `900.pdf`, install PyMuPDF in a development environment, then run:

```powershell
python scripts/import-oclc-abridged.py path\to\pdf-directory
node --test tests/*.test.*
python -m unittest discover -s tests -p 'test_*.py'
```

`oclc-abridged15-sources.json` freezes reviewed source hashes, URLs, page counts and edition evidence. A changed PDF is rejected until its edition/layout is reviewed; a replacement is not silently labelled as the old edition. Rebuilding the reviewed sources produces the same compact index.

Validation completed: 85 JavaScript and 30 Python tests passed. All 158 recovered queries passed browser checks for number, scope, edition and PDF-page links. Additional saved/exported-scope, mobile-layout, existing-workflow, failure/semantic and offline checks passed. An independent source-position check verified all 3,499 accepted numbers against running headers/body section numbers and heading positions, with zero mismatches. Representative recovered pages were rendered and visually inspected, including the embedded tables and the still-excluded subdivisions.

No commit, push, deployment or Cloudflare index update was performed.
