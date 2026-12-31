# OCLC Abridged Edition 15 reference index

The local finder now includes **3,341 explicit schedule number–caption entries** extracted from ten OCLC PDFs covering 000–900. The source is **DDC Abridged Edition 15 (2012)**, not the continuously updated full WebDewey database. The [introduction in the same OCLC collection](https://www.oclc.org/content/dam/oclc/webdewey/help/introduction.pdf) identifies the edition and explains its notation, hierarchy and exclusions.

## Source coverage

| Source | PDF pages | Imported entries | Held candidates |
| --- | ---: | ---: | ---: |
| [000](https://www.oclc.org/content/dam/oclc/webdewey/help/000.pdf) | 45 | 193 | 101 |
| [100](https://www.oclc.org/content/dam/oclc/webdewey/help/100.pdf) | 31 | 145 | 60 |
| [200](https://www.oclc.org/content/dam/oclc/webdewey/help/200.pdf) | 48 | 207 | 115 |
| [300](https://www.oclc.org/content/dam/oclc/webdewey/help/300.pdf) | 214 | 785 | 481 |
| [400](https://www.oclc.org/content/dam/oclc/webdewey/help/400.pdf) | 22 | 118 | 77 |
| [500](https://www.oclc.org/content/dam/oclc/webdewey/help/500.pdf) | 80 | 372 | 144 |
| [600](https://www.oclc.org/content/dam/oclc/webdewey/help/600.pdf) | 125 | 449 | 283 |
| [700](https://www.oclc.org/content/dam/oclc/webdewey/help/700.pdf) | 97 | 523 | 197 |
| [800](https://www.oclc.org/content/dam/oclc/webdewey/help/800.pdf) | 22 | 136 | 50 |
| [900](https://www.oclc.org/content/dam/oclc/webdewey/help/900.pdf) | 61 | 413 | 116 |
| **Total** | **745** | **3,341** | **1,624** |

## Extraction and exclusions

`scripts/import-oclc-abridged.py` reads positioned PDF text, not OCR. It identifies the actual number column, associates the caption on the same baseline, joins wrapped headings and retains footnote/instruction review flags. Both bold entries and ordinary-type active subdivisions can be valid. Asterisk-prefixed captions need a slightly different left margin; the parser handles this explicitly.

Decimal-only notation inherits its three-digit section. For example, `.3` under 006 becomes 006.3; grouped digits are joined, while leading zeroes and decimal placement remain intact. Inline numbers in examples, summaries, headers, footers, cross-references and add tables are not harvested as assignable entries. No speculative number building is performed.

Of 4,965 candidates, 1,624 are held:

- 450 candidates with discontinued, redirect or “do not use” notes. The filter is conservative: even a restriction on a particular use can hold an otherwise active caption for manual review.
- 648 bracketed or optional entries, including unassigned/relocated notation.
- 423 ranges or unresolved notation, which are not expanded into individual numbers.
- 103 residual/hook-style headings whose direct assignability needs manual review.

Held does not mean every item is an obsolete number. It means it is not exposed as a selectable imported candidate. Reasons and source coordinates are recorded in `oclc-abridged15-audit.json`. The index contains short caption/provenance metadata and rule flags, not a mirror of full schedule notes.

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

The browser index is compact JSON, approximately **500 KiB**, decoded locally. The ten original PDFs remain outside the site clone; visiting the finder does not download 745 PDF pages. The PWA v44 cache includes the compact index/module for offline lookup. The larger extraction audit is not precached.

The schema stores rows in the order documented by `rowFields`; flags indicate contextual instructions, add/footnote instructions, and whether a standalone caption alias is safe. Compact decoding reconstructs qualified headings without repeating them throughout the download.

## Reproduce and validate

Save the ten source PDFs in one directory named `000.pdf`, `100.pdf`, …, `900.pdf`, install PyMuPDF in a development environment, then run:

```powershell
python scripts/import-oclc-abridged.py path\to\pdf-directory
node --test tests/*.test.*
python -m unittest discover -s tests -p 'test_*.py'
```

`oclc-abridged15-sources.json` freezes reviewed source hashes, URLs, page counts and edition evidence. A changed PDF is rejected until its edition/layout is reviewed; a replacement is not silently labelled as the old edition. Rebuilding the reviewed sources produces the same compact index.

Validation completed: 82 JavaScript and 27 Python tests passed; 18 browser workflow checks, 3 failure/semantic checks and 6 PWA/offline checks passed. An independent source-position check verified all 3,341 accepted numbers against running headers/body section numbers and their heading positions, with zero mismatches. Representative pages were rendered and visually inspected, including footnoted headings and excluded do-not-use subdivisions.

No commit, push, deployment or Cloudflare index update was performed.
