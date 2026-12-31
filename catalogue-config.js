/**
 * Optional DDC Finder catalogue connector configuration.
 * Set this to the deployed Cloudflare Worker URL ending in /search.
 * Leave blank until the Worker is deployed and at least one SRU endpoint is verified.
 */
window.DDC_CATALOGUE_API = "";
window.DDC_CATALOGUE_BOOK_API = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
  ? "/api/catalogue/book" : "";

// Optional deployed catalogue Worker URL ending in /subject-search.
// The included local server supplies this route without deploying anything.
// With no bridge configured on GitHub Pages, the browser tries the public APIs
// directly and reports any cross-origin/source failures explicitly.
window.DDC_CATALOGUE_SUBJECT_API = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
  ? "/api/catalogue/subject" : "";

// Set to the deployed DDC semantic Worker URL ending in /search.
window.DDC_SEMANTIC_API = "https://ddc-finder-semantic.melvin-d4f.workers.dev/search";
