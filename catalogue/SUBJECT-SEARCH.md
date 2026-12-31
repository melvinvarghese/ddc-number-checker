# Catalogue-backed subject search

DDC Finder can retrieve the numbers recorded for related works from three public metadata APIs. This is classification by analogy: the records are evidence to assess, not an exact identification of the user's book.

## Run locally

From the local clone:

```powershell
node scripts/serve-local.mjs 4173
```

Open `http://127.0.0.1:4173`. The static site and `/api/catalogue/subject` run together. No API keys, Cloudflare deployment, commit or push are needed for this local preview.

Enter the main subject and submit. The normal local/semantic result remains available immediately. A link in that result leads to the catalogue evidence panel. “Related books in library catalogues” contains an online-search checkbox and up to two additional subjects. Separate extra subjects with semicolons; records must match every supplied topic.

## Sources and recognized fields

| Source | Interface | DDC evidence |
|---|---|---|
| Open Library | Search API | Explicit `ddc` field; work-level aggregation, not an identified edition |
| Harvard Library | LibraryCloud JSON/MODS | `classification` with `authority=ddc`; edition retained when supplied |
| German National Library | SRU MARC21 XML | MARC 082 `$a`; edition/variant from the same field's `$2` |

Links: [Open Library Search API](https://openlibrary.org/dev/docs/api/search), [Open Library usage guidelines](https://openlibrary.org/developers/api), [Harvard LibraryCloud source/documentation](https://github.com/harvard-library/librarycloud), [DNB SRU overview](https://blog.dnb.de/neu-im-dnblab-tool-zur-sru-schnittstellenabfrage-und-mehr/), [DNB subject-group notation](https://wiki.dnb.de/spaces/ILTIS/pages/242291149/5080).

LCC, NLM, MARC 090 and unlabelled numeric call numbers are not interpreted as DDC. MARC 083/table components are not imported as a primary classification. Segmentation slashes are retained in “Recorded” evidence and removed for the copyable canonical number; decimal points and digits are never invented. Numbers are not arbitrarily cut short.

Broad/source-specific DNB notations are hidden from ordinary candidates until the user enables the explicit inclusion option. Their raw edition/variant remains visible. Missing editions are labelled as missing. Work-level Open Library evidence explicitly states that editions are grouped.

## Evidence workflow

- Numbers are grouped by broad discipline, in DDC notation order. Conflicting numbers remain visible with their sources.
- Each example shows its title, authors/year where supplied, record type/level, recorded notation, edition, matching metadata, and a link to the actual catalogue record.
- Copy a number or citation; export visible evidence as CSV; or review a number as a candidate. Review does not automatically change a saved cataloguing decision.
- Saved decisions and their CSV export retain catalogue references, raw notation and edition. Existing cataloguer notes survive candidate review.
- Record counts are not confidence scores. Catalogues can copy a common source, use different editions, or contain inconsistent metadata.
- Records without a supported DDC field are shown separately. Empty results do not mean a subject lacks a DDC number. Source outages and rate limits are shown as partial coverage, rather than as successful no-match results.

## Retrieval and filtering

`subject-search.js` is shared by the browser, local server and Worker. The adapters have fixed, reviewed endpoints; visitors cannot provide fetch targets.

Each submission makes at most one bounded request per provider (15 records, 10-second timeout, 1.5 MB response cap). Queries for the same subjects coalesce. Parsed results cache for 15 minutes when all providers succeed, or 30 seconds for partial failures. Each client instance spaces provider requests by at least 1.1 seconds and bounds concurrent distinct queries.

Access-denied providers back off for an hour per client instance; rate-limited providers back off for five minutes by default, or a bounded supplied `Retry-After`. Other catalogues continue to work. These states are reported explicitly rather than being counted as successful empty searches.

Matching uses complete subject/title concepts. All supplied topics must match a subject heading or nearby title terms. Recognized fiction form subdivisions are excluded from nonfiction queries. Non-Latin vowel marks are preserved. Short query expansions are displayed in the searched subjects. A cancelled or older response cannot overwrite a newer evidence search.

Online catalogue queries are not issued for every batch row. The existing local batch workflow is preserved. Offline users retain local/historical search and saved references; live catalogue retrieval requires a connection. The PWA precaches the new modules, while same-origin catalogue API calls bypass the static/offline cache.

## GitHub Pages and an optional hosted bridge

GitHub Pages remains the frontend host. `DDC_CATALOGUE_SUBJECT_API` in `catalogue-config.js` uses the included API route on localhost. With no hosted bridge configured, a published browser tries the public APIs directly and reports cross-origin/provider failures. Full coverage of all three sources should use the bridge, because browser cross-origin access is not equally reliable.

The existing Worker exposes:

```text
GET /subject-search?subject=organic%20chemistry
GET /subject-search?subject=organic%20chemistry%3B%20dyes
```

The subject route works independently of the legacy `CATALOGUE_SOURCES` SRU registry. Existing `/search?title=...` behaviour is retained. Allowed frontend origins are configured in `wrangler.toml` and include the custom DDC Finder domain.

To activate the hosted bridge later, the owner can deploy `catalogue/worker.js` using that configuration and set `window.DDC_CATALOGUE_SUBJECT_API` to the resulting URL ending in `/subject-search`. Keep frontend publishing under the owner's control. The local implementation/test work does not deploy the Worker or publish the site.

## Validation

```powershell
node --test tests/*.test.*
python -m unittest discover -s tests -p 'test_ddc19*.py'
```

The tests cover real response shapes, field provenance, notation normalization, topic/fiction filtering, Unicode, conflicting numbers, caching, partial failures, input bounds, HTTP routing and local-file containment. Local browser checks also cover live catalogue results, citation/export/save, stale responses, offline behaviour, mobile layout and opt-out. Live results are bounded samples, not exhaustive catalogue searches or a benchmark against another site.
