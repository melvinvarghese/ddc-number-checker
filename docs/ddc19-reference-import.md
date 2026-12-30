# Historical DDC 19 reference index

The supplied Volume 2 schedules and Volume 3 relative index are DDC 19 (1979). They provide historical reference evidence. They are not a current DDC authority.

The local index contains **10,470 subject/number entries**: 118 corroborated across both volumes, 2 manually reviewed legal entries, and 10,350 additional entries whose Volume 2 numbers, captions and running classes were independently re-read from rendered PDF pixels. This is not a complete conversion of either volume or a guarantee of current classification accuracy.

## Verification

Volume 2's 800 PDF pages were examined. The corrected extractor yields 18,251 candidates. It updates the running class when a new full class starts within the same page, keeps the two page halves separate, and rejects apparent class changes caused by missing leading decimals. This corrects 1,994 base assignments relative to the first extraction.

A separate Windows OCR pass re-read 11,966 eligible candidate lines from rendered Volume 2 pages. The printed number, caption and class evidence must agree exactly with the text extraction. Digits and decimal points are not repaired. Publication revalidates cached proofs against the latest extraction, rejects wrapped/incomplete captions, and retains independently verified parent subjects for contextual labels such as Models or Exterior. Ambiguous generic labels receive no generic standalone alias.

All 1,225 Volume 3 PDF pages were OCR processed. Cross-volume entries continue to require caption/number agreement. Windows OCR exposes no confidence score; its absence is never treated as a perfect score. The Tesseract cross-volume path requires at least 88 per word.

`ddc19-subject-index.json` records the accepted subset. Entries cite their actual source PDF pages. Entries marked `rendered-schedule` cite Volume 2 directly; they do not claim corroboration from Volume 3. `ddc19-reviewed-subjects.json` records manual additions. Raw PDFs, OCR and detailed verification proofs remain outside the public repository.

## Search and performance

- Exact complete phrases, controlled aliases and explicit parent-qualified phrases only. Historical data does not enter fuzzy or Cloudflare semantic ranking.
- Existing classification rules keep priority; historical references are labelled separately or provide a preliminary fallback when the guide has no match and no exact DDC 22 summary match exists.
- Results show the older edition and PDF references. Historical batch results retain an edition-specific status.
- Qualified aliases are derived from verified qualifiers, rather than repeating them in the JSON. The lookup map is built once and reused.
- The compact generated JSON is approximately 2.88 MB uncompressed (about 216 KB in a local gzip estimate; actual hosted transfer depends on server compression). The service worker precaches it for offline use. No browser language model or Cloudflare deployment is introduced.

## Rebuild

Install `pymupdf` and, for rendered verification, `pillow`. Tesseract with English data is needed for its OCR path. Windows OCR needs the PyWinRT packages `winrt-Windows.Media.Ocr`, `winrt-Windows.Graphics.Imaging`, `winrt-Windows.Storage`, `winrt-Windows.Globalization`, and `winrt-Windows.Storage.Streams`.

Keep extraction and OCR output in a private directory outside this repository:

```powershell
python scripts/extract-ddc19-schedule.py "path/to/Volume 2.pdf" "private/schedule.json"
python scripts/ocr-ddc19-index.py "path/to/Volume 3.pdf" "private/tesseract"
python scripts/ocr-ddc19-windows.py "path/to/Volume 3.pdf" "private/windows" "private/tesseract"
python scripts/verify-ddc19-schedule.py "path/to/Volume 2.pdf" "private/schedule.json" "private/schedule-proofs.json"
python scripts/build-ddc19-index.py "private/schedule.json" "private/tesseract" "docs/ddc19-subject-index.json" "private/windows" --rendered-schedule "private/schedule-proofs.json"
```

Set `TESSERACT_CMD` if necessary. Both OCR helpers resume from their private caches; use fresh caches if input PDFs change. The rendered verifier records the source SHA-256. The builder writes the generated index atomically and rejects incomplete Volume 3 coverage unless `--allow-partial` is explicitly used for a private preview.

A cataloguer must still assess disciplinary context, edition, the book and number-building instructions. Source agreement checks transcription and association; it does not replace that judgment.

## Validation

```powershell
node --test tests/*.test.*
python -m unittest discover -s tests -p 'test_ddc19*.py'
```

Validation covers every imported heading and exposed alias, source metadata, class transitions, decimal errors, incomplete captions, proof revalidation and generic qualifiers. Local browser checks include a stratified sample of 100 imported subjects across all ten main classes, ordinary guide results, legal references, nonsense queries, batch processing, offline search and a missing historical index.

Changes remain local. No commit, push, live deployment or Cloudflare index update is included.
