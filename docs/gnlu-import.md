# GNLU class-number subject references

Source: [Gujarat National Law University Library — Class Numbers](https://gnlu.ac.in/Library/Class-Numbers), retrieved 31 December 2026. The page footer prints an update date of 04-07-2018. It does not state the DDC edition; none is inferred.

The scraper extracted **575 list rows**, strictly from the `.class-numbers` containers. Navigation, footer links, scripts and other page content are not imported. The original HTML capture stays in the task's scratch workspace; the source SHA-256 is recorded for traceability.

After review, **475 rows produce 477 unique subject–number pairs** in `gnlu-subject-index.json`. The two comma-separated assignments for each of Climate Change and Econometrics remain separate candidates. **100 rows are held** in `gnlu-import-audit.json`: suspected errors, unclear context, older arrangements, ranges and missing numbers. Nothing is silently repaired or expanded from a range.

Examples held include Psychology → 180, apparently swapped English Language/Grammar entries, local reference labels such as 030.340, and unsupported ranges. Review reasons and explicit aliases are maintained in `gnlu-review.json`. Imported entries are attributed source-list references, not independently verified current DDC assignments.

## Search behaviour

`library-reference.js` indexes complete headings plus a small reviewed alias list. It does not participate in fuzzy/semantic ranking. Thus legal “drafting and pleading” can find the source's 347.072, while unqualified “drafting” does not acquire a legal classification from this import.

The existing guide keeps an exact subject match. A matching source entry can fill an otherwise missing result or refine a broad rule into its recorded decimal child; the general 340 law match can similarly be refined to a source-listed 34x legal subject. Other source numbers appear in a clearly labelled reference section and can be reviewed manually. This prevents GNLU's legal-context Banking → 346.082 from replacing the existing general Banking → 332.1 result.

Each reference includes the source URL, raw notation, source row and unknown-edition label. Review/save retains this evidence with the cataloguer's note. It is explicitly a subject list, not an identified record for the user's book. Local batch lookup loads the index first and labels results drawn from it. The v43 PWA cache includes the lookup module and JSON so exact lookup also works offline.

## Reproduce the extraction

Save the source HTML once, then run from the repository:

```powershell
python scripts/import-gnlu.py path\to\saved-gnlu-page.html
node --test tests/*.test.*
python -m unittest discover -s tests -p 'test_*.py'
```

The importer has no network access, rejects incomplete pages, anchors numbers at the end of rows, preserves subject hyphens and leading zeroes, and normalizes only whitespace within numeric notation. Every update still needs review of the audit; a syntactically valid number is not proof of semantic correctness.

No Cloudflare index or Worker deployment is needed for this local exact-reference index. No commit, push or deployment was performed.
