# ISBN and title catalogue lookup

Run `node scripts/serve-local.mjs 4174`, then open `http://127.0.0.1:4174/#catalogue-books`. No deployment is necessary. The main search also accepts a subject, title or ISBN and suggests a number; this form lists the individual catalogue records instead. The Library of Congress does not allow requests from browsers, so the published site skips it unless a Worker or the local server is used.

## What is implemented

- Exact ISBN checksum validation, including ISBN-10 → ISBN-13 normalization. Only book ISBN prefixes 978/979 are accepted.
- Selectable-by-inspection title/author candidates, rather than silently presenting one matching work as an exact edition. Commentary titles are excluded from full-title searches.
- Recorded DDC, raw notation, edition if supplied, record level and source link. Broad/source-specific notations are opt-in. Missing DDC, partial coverage and inaccessible providers remain distinct.
- Edition inspection includes supplied publisher, publication year, language codes, ISBNs and subject headings. Open Library covers load directly from its approved cover host when supplied; missing or blocked covers do not prevent lookup. No cover images are downloaded into the repository.
- Individual numbers can be reviewed in the main results card and saved with source provenance and a cataloguer's note.
- A record's “Compare other editions / title records” action starts an explicitly labelled title/author search. Work aggregates do not become exact-ISBN evidence. This is not LibraryThing's automated sibling-ISBN resolver.
- Sequential online ISBN batches, maximum 30. Invalid rows are retained without a network lookup; Stop finishes the current item and avoids remaining requests. In-page results can be exported as CSV with all source records, conflicts, editions, coverage, timestamps and notation flags. CSV formula cells are neutralized.
- Existing barcode camera scan, subject search, semantic suggestions, historical index, saved decisions, local CSV classification and PWA are retained. A new original verification guide links from the catalogue panel and guide directory.

## Title search on the main form

1. A title, with an optional author, searches Open Library. Records for the same work are merged, and the title of a matching edition is used when the work is filed under another title.
2. The user picks the book. A single exact match is used without asking.
3. Up to ten ISBNs of that book's editions are checked in the other catalogues, one request per catalogue. Recorded numbers always come first.
4. If no number is recorded and the book is fiction, poetry or drama, [literature.js](literature.js) builds one from the author's language, country and active period on Wikidata. The result is labelled "Built from author facts · verify". If the record does not say what kind of book it is, Wikidata's entry for the book is checked. Failing that, an author who writes only novels, only poetry or only plays is taken as a hint, and the result says that this was assumed. Otherwise the user is asked.

Period digits are added only for English (82x) and American (81x) literature. Other literatures keep the undivided form number, such as 894.8123 for Malayalam fiction. An author active within ten years of a period boundary also gets the neighbouring period as an alternative. Without a clear match for the author, nothing is built.

When libraries recorded different literature numbers, the one that fits the author's language, country and period comes first. Only recorded numbers are reordered; nothing is added. Otherwise the class most records share leads, then the number with the most sources.

The form numbers for other literatures come from a table in `literature.js`. Each pattern was compared with numbers that libraries recorded for works in that language. Evidence for Odia, Assamese and Maithili was only one or two records. Sindhi, Konkani and Kashmiri are not covered.

## Title lookup in batch

Batch rows without a subject use the same steps, one book at a time, with a progress bar and a stop button. Nobody can choose from a list there, so a record is used only when its title and author both match. The table names the record used and says whether the number came from a library record, author facts, subject headings or only the title. Rows with a subject are classified locally as before.

## Providers and evidence

| Provider | Query | Explicit DDC field |
| --- | --- | --- |
| Open Library | ISBN Books API; title/author Search API | `classifications.dewey_decimal_class` in edition records; `ddc` in work index |
| Library of Congress | HTTPS SRU | MARC 082 `$a`, edition from the same field `$2` |
| German National Library | SRU | MARC 082 `$a`; source-specific variants retained and labelled |
| K10plus | SRU MARCXML | MARC 082 `$a` |
| National Library of Sweden (Libris) | Xsearch MARCXML | MARC 082 `$a` |
| Harvard Library | LibraryCloud, title/author | MODS `classification` with authority `ddc` |
| HathiTrust | ISBN Bibliographic API, full response | `records[].marc-xml`, MARC 082 `$a` |

HathiTrust is identifier-only, not a title/subject search service. No page images or full text are retrieved. ISBN matches must be present in the record's identifiers, not inferred from a search result. Open Library work metadata groups editions and is explicitly labelled. Each provider returns at most six records.

Live validation: LoC returned *The Great Gatsby* 813.52 and *Pride and Prejudice* 823.7; HathiTrust returned *Infinite series* 517.21 for ISBN 9780030110405. K10plus timed out from this environment, so its adapter is fixture-validated but cannot be claimed as working live. LoC title/author retrieval uses phrase-equality CQL, verified against its current SRU service; the unsupported `all` relation was corrected during testing.

## Local / Worker API

```text
GET /api/catalogue/book?isbn=9780743273565
GET /api/catalogue/book?isbns=9780743273565,9780141439518
GET /api/catalogue/book?title=The%20old%20man%20and%20the%20sea&author=Hemingway
```

The Worker implements equivalent requests at `/book-search`. It uses the existing `ALLOWED_ORIGINS`, fixed provider endpoints and no visitor-supplied fetch targets. `window.DDC_CATALOGUE_BOOK_API` uses the local route on localhost; a hosted bridge can be configured later. GitHub Pages remains the frontend. No hosted service was deployed during this work.

Responses include `query`, `records`, `sources`, `searchedAt`, `cached`. Records without DDC remain visible. Source `ok` with zero records differs from `unavailable`, `access_denied` or `rate_limited`. Queries are bounded, deduplicated and cached (15 minutes on success, 30 seconds when partial). Lookup jobs serialize with a delay of at least 1.1 seconds before the next job. Each upstream response is capped at 1.5 MB and ten seconds; denied/rate-limited sources back off. This is a local integration endpoint, not a deployed authenticated library subscription API.

## Comparison boundaries

This implementation covers core ISBN/title/subject/batch workflows, evidence inspection, related-edition comparison and export. It does not claim all the same holdings or every service from deweylookup.com. British Library/public-consortium adapters, LibraryThing sibling resolution (its terms exclude commercial use), Annif-specific inference, manually issued institutional API keys and a human collection-cataloguing service are not implemented. No fictional service, unsupported detailed number, credential or uptime promise is presented as complete.

The existing local/semantic suggestions remain clearly different from copied bibliographic evidence. A full Annif DDC deployment needs a verified model/service and evaluation. Dewey Lookup's separate digital-literacy teaching suites are additional educational products, not catalogue coverage; our new guide provides original DDC-specific verification practice rather than copying those suites.

References: [Open Library Books API](https://openlibrary.org/dev/docs/api/books), [LoC SRU configuration](https://loc.gov/standards/z3950/lcserver.html), [HathiTrust Bibliographic API](https://www.hathitrust.org/member-libraries/resources-for-librarians/data-resources/bibliographic-api/), [K10plus SRU](https://wiki.k10plus.de/display/K10PLUS/SRU).
