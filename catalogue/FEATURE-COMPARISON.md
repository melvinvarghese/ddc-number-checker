# DDC Finder compared with Dewey Lookup

Reviewed public feature descriptions on 31 December 2026. This is a capability comparison, not a claim that both services return the same records or numbers. All changes described here are local; nothing was committed, pushed or deployed.

Sources reviewed: [lookup form](https://deweylookup.com/), [source and fallback explanation](https://deweylookup.com/about.html), [institutional API](https://deweylookup.com/api.html), [guide directory](https://deweylookup.com/guides/), [learning tools](https://deweylookup.com/learning-tools.html).

## Catalogue workflow

| Capability | DDC Finder local status |
| --- | --- |
| ISBN-only search | Added an independent ISBN form, so the main subject form can keep its required subject field. Checksum validation and ISBN-10 normalization included. |
| Title + optional author candidates | Added multiple source-linked candidates, with explicit work/edition labels and manual candidate review. |
| Inspect bibliographic context | Added publisher, year, supplied language codes, record ISBNs, subject headings and optional Open Library covers. Missing metadata stays missing. |
| Barcode camera scan | Already present in the main form; retained. |
| Subject analogy with up to three subjects | Already implemented locally in the previous work; retained with discipline grouping and evidence. |
| Multi-catalogue fallback | Added LoC, HathiTrust and K10plus book adapters alongside Open Library and DNB. Harvard remains a separate subject adapter. Sources are queried together within conservative bounds so conflicting evidence stays visible. |
| Other-edition investigation | Added a button to compare title/author records from an ISBN result. This is explicit candidate research, not automatic proof of sibling-edition equivalence. |
| Online ISBN list | Added up to 30 rows, sequential processing, progress, Stop after current item, invalid-row handling and record-level CSV export. Existing local metadata CSV workflow retained. |
| Provenance, raw number and edition | Supported. Review/save now also works for individual book candidates. Saved evidence and CSV retain raw notation and source details. |
| Shorter display number | Full notation is preserved. DDC Finder does not arbitrarily cut to four decimal places; raw segmentation remains available for cataloguer verification. |
| No-record suggestions | Existing local, historical and Cloudflare semantic suggestions retained, separately labelled from bibliographic evidence. This is not the same inference model. |
| Practical guides | Existing subject/cataloguing guides retained; added an original evidence-verification guide with practice questions. |

## Differences that remain

These are not implemented or claimed as feature parity:

- **Identical catalogue coverage:** British Library and the three public-consortium integrations described by Dewey Lookup are not added without verified usable endpoints. K10plus is implemented but its live endpoint timed out here. Harvard currently denies access. Different holdings and source availability can still produce different results.
- **Automatic sibling ISBN resolution:** LibraryThing's thingISBN resolver is not integrated. The new explicit other-edition/title search is a partial alternative and never changes the identity of the queried edition silently.
- **Authority-based detailed fiction construction:** Automatic author-fact retrieval and validated national-literature/period construction rules are not present. Existing literature guidance and recorded catalogue numbers remain available; no fabricated detailed number is substituted.
- **Annif-specific inference:** No verified Annif DDC model/service was configured or trained. Existing semantic retrieval offers related indexed subjects, not an equivalent trained classifier. A deployable, evaluated model is a separate dependency.
- **Institutional API service:** A documented local HTTP endpoint and Worker route now exist. Manually issued account keys, usage dashboards, quotas and a public supported service are not provisioned. Doing so would require hosting and account operations beyond local-only changes.
- **Human collection-cataloguing service:** This is an operator-run service, not a browser feature; no promise to catalogue other libraries' collections is published.
- **Separate digital-literacy teaching suites:** The competing site's research/citation teaching products are not copied or recreated. Our addition is focused on verifying DDC evidence.

## Implementation locations

- `catalogue/book-search.js`: validated queries, provider adapters, identity matching, caching/throttling and CSV.
- `catalogue/book-ui.js`: book candidates, review/save, batch workflow, source status and safe rendering.
- `scripts/serve-local.mjs`: local `/api/catalogue/book` bridge.
- `catalogue/worker.js`: optional `/book-search` route; not deployed.
- `cataloguing-guide.html`: original verification guide, cached for offline use.
- `catalogue/BOOK-SEARCH.md`: setup, public API fields and limitations.

The site remains a GitHub Pages frontend. Reliable hosted multi-provider access still requires the owner to publish/configure the bridge later. Local testing does not activate it on the live site.
