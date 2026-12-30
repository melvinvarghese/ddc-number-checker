# Historical DDC 19 reference index

The supplied Volume 2 schedules and Volume 3 relative index are an **older edition (1979)**. They are reference evidence, not a current DDC authority.

Volume 2's 800 PDF pages yielded 18,472 number/caption candidates. All 1,225 Volume 3 PDF pages were OCR processed locally. The site includes **143 corroborated pairs**: 141 automatic cross-checks and 2 manually reviewed legal entries. This is a deliberately limited subset, not a complete conversion of either book.

`ddc19-subject-index.json` contains the published subset. Each pair cites PDF page numbers in both volumes. `ddc19-reviewed-subjects.json` records the manually checked additions and their rationale. Source PDFs and raw OCR are kept outside the public repository.

## Search behaviour

- Exact complete subject phrases and explicitly reviewed aliases only; no fuzzy or semantic expansion of historical data.
- Existing classification rules keep priority. Additional historical matches are labelled separately. Historical matches can supply a preliminary result when the current local guide has no match and no exact DDC 22 summary match exists.
- The result displays DDC 19, its year, and source volume/PDF pages. Batch results also identify historical references in their status.
- The index is approximately 35 KB and is precached for offline use. This adds no browser language model and requires no Cloudflare change.

## Rebuild from the supplied PDFs

Install Python's `pymupdf` package and Tesseract with English data. Keep private extraction output outside this repository.

```powershell
python scripts/extract-ddc19-schedule.py "path/to/Volume 2.pdf" "private/schedule.json"
python scripts/ocr-ddc19-index.py "path/to/Volume 3.pdf" "private/tesseract"
python scripts/build-ddc19-index.py "private/schedule.json" "private/tesseract" "docs/ddc19-subject-index.json"
```

Set `TESSERACT_CMD` to its executable path if it is not on PATH. The OCR pass resumes from completed page JSON files. Use a fresh private cache if the source PDF changes.

An optional faster Windows OCR pass requires the PyWinRT packages `winrt-Windows.Media.Ocr`, `winrt-Windows.Graphics.Imaging`, `winrt-Windows.Storage`, `winrt-Windows.Globalization`, and `winrt-Windows.Storage.Streams`:

```powershell
python scripts/ocr-ddc19-windows.py "path/to/Volume 3.pdf" "private/windows" "private/tesseract"
python scripts/build-ddc19-index.py "private/schedule.json" "private/tesseract" "docs/ddc19-subject-index.json" "private/windows"
```

Tesseract entries require at least 88 confidence per word. Windows OCR does not expose confidence; those entries require a verbatim schedule caption unique to one extracted number. Both paths require matching numbers and preserve qualified subject names. Missing decimal points, ambiguous digits, ranges, table notation, cross-references, and incomplete captions are not repaired into new numbers. Incomplete OCR coverage prevents publication unless `--allow-partial` is explicitly used for a private preview.

Automated corroboration does not replace a cataloguer's assessment. Review ambiguous disciplinary contexts and consult an authorised current schedule before using a number.

## Validation

```powershell
node --test tests/*.test.*
python -m unittest discover -s tests -p test_ddc19_import.py
```

Local browser checks cover source/edition display, historical fallback, existing law search, nonsense queries, mixed batch processing, service-worker caching, offline reload/search, and an unavailable historical index. No deployment, commit, push, or Cloudflare index update is part of this import.
