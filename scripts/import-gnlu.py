"""Extract only GNLU class-number list rows; never import navigation or footer HTML.
Usage: python scripts/import-gnlu.py path/to/saved-page.html
The HTML is fetched separately once; this deterministic importer has no network access.
"""
import hashlib
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = "https://gnlu.ac.in/Library/Class-Numbers"


def key(value):
    return re.sub(r"[^\w]+", " ", value.lower().replace("&", " and ").replace("’", "").replace("'", ""), flags=re.UNICODE).strip()


class ListParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.divs, self.rows, self.item = [], [], None

    def handle_starttag(self, tag, attrs):
        if tag == "div":
            self.divs.append("class-numbers" in dict(attrs).get("class", "").split())
        if tag == "li" and any(self.divs):
            self.item = []

    def handle_data(self, text):
        if self.item is not None:
            self.item.append(text)

    def handle_endtag(self, tag):
        if tag == "li" and self.item is not None:
            self.rows.append(re.sub(r"\s+", " ", "".join(self.item)).strip())
            self.item = None
        if tag == "div" and self.divs:
            self.divs.pop()


def build(html):
    parser = ListParser()
    parser.feed(html)
    if len(parser.rows) < 400:
        raise ValueError("Expected the complete alphabetic class-number list; refusing partial import")
    review = json.loads((ROOT / "docs/gnlu-review.json").read_text(encoding="utf-8"))
    held = {key(heading): reason for heading, reason in review["hold"].items()}
    aliases = {key(heading): terms for heading, terms in review["aliases"].items()}
    entries, rows, seen = [], [], set()
    for index, raw in enumerate(parser.rows, 1):
        # Anchor the classification at the end; hyphens inside subjects remain intact.
        match = re.match(r"^(.*?)\s*(?:[-–—]\s*|\s+)(\d[\d\s.,–—-]*)$", raw)
        row = {"row": index, "raw": raw, "status": "held", "reason": "Missing or unsupported number"}
        if match:
            heading, notation = match.groups()
            heading = heading.rstrip(" -–—").strip()
            parts = [part.strip() for part in notation.split(",")]
            numbers = [re.sub(r"\s+", "", part) for part in parts]
            row.update(heading=heading, recorded=notation)
            if not all(re.fullmatch(r"\d{3}(?:\.\d+)?", number) for number in numbers):
                row["reason"] = "Range or malformed notation; not expanded or repaired"
            elif key(heading) in held:
                row["reason"] = held[key(heading)]
            else:
                row.update(status="imported", reason="Source-list reference only; DDC edition not supplied")
                for number, original in zip(numbers, parts):
                    identity = number + "|" + key(heading)
                    if identity in seen:
                        continue
                    seen.add(identity)
                    entries.append({"number": number, "heading": heading, "aliases": aliases.get(key(heading), []), "raw": original,
                                    "sourceRow": index, "sourceUrl": URL, "sourceName": "Gujarat National Law University Library",
                                    "edition": None, "status": "source-reference"})
        rows.append(row)
    return {"sourceUrl": URL, "sourceName": "Gujarat National Law University Library", "sourceTitle": "Class Numbers — A Short Subject List",
            "sourcePageUpdatedAsPrinted": "04-07-2018", "retrieved": "2026-12-31", "ddcEdition": None,
            "sourceSha256": hashlib.sha256(html.encode("utf-8")).hexdigest(), "entries": entries}, rows


if __name__ == "__main__":
    data, audit = build(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))
    (ROOT / "docs/gnlu-subject-index.json").write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    (ROOT / "docs/gnlu-import-audit.json").write_text(json.dumps({"sourceUrl": URL, "rows": audit}, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(json.dumps({"sourceRows": len(audit), "importedRows": sum(row["status"] == "imported" for row in audit),
                      "entries": len(data["entries"]), "heldRows": sum(row["status"] == "held" for row in audit)}))
