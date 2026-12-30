"""Build a conservative historical index from local extraction artefacts.

Inputs are private, user-supplied PDF derivatives; raw page text is not copied
to the website. Only independently corroborated number/subject pairs pass.
Usage: python scripts/build-ddc19-index.py VOLUME2_JSON TESSERACT_DIRECTORY OUTPUT_JSON [WINDOWS_OCR_DIRECTORY]
"""
import json
import argparse
import importlib.util
import re
import sys
from collections import defaultdict
from pathlib import Path


def key(value):
    return re.sub(r"[^a-z0-9]+", " ", value.lower().replace("&", " and ")).strip()


def clean_heading(value):
    generic = {"kinds", "types", "general", "generalities", "other", "miscellaneous", "history",
               "biography", "theory", "practice", "methods", "research", "libraries", "law", "ethics",
               "statistics", "periodicals", "societies", "organizations", "dictionaries", "encyclopedias",
               "safety", "marriage", "design", "optics"}
    return (key(value) not in generic and 3 <= len(value) <= 160 and re.search(r"[A-Za-z]{3}", value)
            and not re.search(r"(?:[,;:]|\b(?:and|of|for|in|with))$", value, re.I)
            and not re.search(r"\b(?:see|formerly|continued|examples|including|spec|gen|wks)\b", value, re.I)
            and "\ufffd" not in value and not re.search(r"\d", value))


def rows(page):
    """Rejoin the two columns by visual baseline; never mix columns."""
    tolerance = page["height"] / 205
    for side in (0, 1):
        words = [w for w in page["words"]
                 if side * page["width"] / 2 <= w["left"] < (side + 1) * page["width"] / 2
                 and page["height"] * .085 < w["top"] < page["height"] * .925]
        lines = []
        for word in sorted(words, key=lambda w: w["top"] + w["height"] / 2):
            cy = word["top"] + word["height"] / 2
            line = next((r for r in reversed(lines[-3:]) if abs(r["cy"] - cy) < tolerance), None)
            if line is None:
                line = {"cy": cy, "words": []}
                lines.append(line)
            line["words"].append(word)
            line["cy"] = sum(w["top"] + w["height"] / 2 for w in line["words"]) / len(line["words"])
        stack = []
        for line in lines:
            ordered = sorted(line["words"], key=lambda w: w["left"])
            neighbours = [min(r["words"], key=lambda w: w["left"])["left"] for r in lines
                          if abs(r["cy"] - line["cy"]) < page["height"] * .075
                          and re.match(r"[A-Za-z]", min(r["words"], key=lambda w: w["left"])["text"])]
            # Only main, unindented entries. A child such as "libraries" under
            # "Business" must not become a generic Libraries classification.
            main_entry = bool(neighbours and ordered[0]["left"] <= min(neighbours) + page["width"] * .008)
            margin = min(neighbours) if neighbours else ordered[0]["left"]
            depth = max(0, round((ordered[0]["left"] - margin) / (page["width"] * .018)))
            label = " ".join(w["text"] for w in ordered)
            label = re.sub(r"\s+\d{3}(?:\.\d+(?:\s+\d+)*)?$", "", label)
            label = re.sub(r"\s*\(continued\)", "", label, flags=re.I).strip()
            stack = stack[:depth]
            if re.fullmatch(r"[A-Za-z][A-Za-z '&(),./-]*", label) and not re.search(r"\b(?:see|spec|other aspects)\b", label, re.I):
                stack.append((label, min(w["conf"] for w in ordered)))
            else:
                stack = []
            qualified = [(" ".join(v[0] for v in stack[i:]), min(v[1] for v in stack[i:]))
                         for i in range(max(0, len(stack) - 1))] if len(stack) > 1 else []
            # Common disciplinary labels in the relative index qualify the
            # parent subject; they are not new subjects called "gen. wks.".
            if len(stack) > 1 and key(stack[-1][0]) in {
                "gen wks", "general works", "gen med", "medicine", "psychology",
                "zoology", "botany", "geology", "mathematics", "chemistry", "law",
                "engineering", "technology", "gen sci", "life sci"
            }:
                qualified.extend((" ".join(v[0] for v in stack[i:-1]), min(v[1] for v in stack[i:]))
                                 for i in range(len(stack) - 1))
            yield ordered, main_entry, qualified


def build(schedule, pages):
    by_number = defaultdict(list)
    caption_numbers = defaultdict(set)
    for entry in schedule:
        entry = {**entry, "heading": entry["heading"].lstrip("*\u2020\u2021\u2022'^~ ")}
        if re.fullmatch(r"\d{3}(?:\.\d+)?", entry["number"]) and clean_heading(entry["heading"]) and not entry.get("captionContinues"):
            by_number[entry["number"]].append(entry)
            caption_numbers[key(entry["heading"])].add(entry["number"])
    accepted = {}
    candidates = 0
    for page in pages:
        for words, main_entry, qualified in rows(page):
            text = " ".join(w["text"] for w in words)
            # No repairs to digits, missing decimal points, ranges, tables,
            # person/area notation, or cross-references are permitted.
            match = re.fullmatch(r"([A-Za-z][A-Za-z '&(),./-]+?)\s+(\d{3}\.\d+(?:\s+\d+)*|\d{3})", text)
            unscored = page.get("confidenceAvailable") is False
            if not match or (not unscored and any(w["conf"] < 88 for w in words)):
                continue
            heading, raw_number = match.groups()
            if not clean_heading(heading) and not qualified:
                continue
            number = raw_number.replace(" ", "")
            candidates += 1
            corroboration = []
            for entry in by_number.get(number, []):
                # Require the COMPLETE subject phrase in the same schedule
                # section, not a shared word somewhere on the page.
                exact_heading = key(heading) == key(entry["heading"])
                qualified_match = any(key(name) == key(entry["heading"]) and (unscored or confidence >= 88)
                                      for name, confidence in qualified)
                if not exact_heading and not qualified_match:
                    continue
                # Windows OCR exposes no confidence value. Require a unique,
                # verbatim schedule caption plus the identical number, rather
                # than treating an absent confidence as a perfect OCR score.
                if unscored and not ((exact_heading or qualified_match) and len(key(entry["heading"])) >= 6
                                     and len(caption_numbers[key(entry["heading"])]) == 1):
                    continue
                # An indented relative-index label is accepted only when it is
                # the schedule's FULL caption. Otherwise its missing parent
                # would turn a contextual label into a false general heading.
                if not qualified_match and not (main_entry and heading[0].isupper()):
                    continue
                corroboration.append((entry, entry["heading"] if qualified_match else heading))
            if not corroboration:
                continue
            for entry, full_heading in corroboration:
                identity = (number, key(full_heading))
                record = accepted.setdefault(identity, {"number": number, "heading": full_heading, "sources": []})
                source = {"volume": 3, "page": page["page"]}
                if source not in record["sources"]:
                    record["sources"].append(source)
                source = {"volume": 2, "page": entry["page"]}
                if source not in record["sources"]:
                    record["sources"].append(source)
                # Expose the schedule's actual heading as a separate entry,
                # only when the index corroborates that same heading verbatim.
                if key(entry["heading"]) == key(heading):
                    record["heading"] = entry["heading"]
    entries = sorted(accepted.values(), key=lambda e: (e["number"], e["heading"]))
    for entry in entries:
        entry["sources"].sort(key=lambda s: (s["volume"], s["page"]))
    return entries, candidates


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("schedule_path", type=Path)
    parser.add_argument("ocr_path", type=Path)
    parser.add_argument("output_path", type=Path)
    parser.add_argument("windows_path", type=Path, nargs="?")
    parser.add_argument("--rendered-schedule", type=Path)
    parser.add_argument("--allow-partial", action="store_true")
    args = parser.parse_args()
    schedule_path, ocr_path, output_path = args.schedule_path, args.ocr_path, args.output_path
    schedule = json.loads(schedule_path.read_text(encoding="utf-8"))
    page_map = {}
    if args.windows_path:
        for path in sorted(args.windows_path.glob("*.json")):
            page = json.loads(path.read_text(encoding="utf-8"))
            page_map[page["page"]] = page
    for path in sorted(ocr_path.glob("*.json")):
        page = json.loads(path.read_text(encoding="utf-8"))
        page_map[page["page"]] = page
    pages = [page_map[n] for n in sorted(page_map)]
    entries, candidates = build(schedule, pages)
    automatic_count = len(entries)
    if set(page_map) != set(range(1, 1226)) and not args.allow_partial:
        raise SystemExit("Incomplete OCR coverage: refusing to publish. Use --allow-partial only for private previews.")
    reviewed_path = Path(__file__).resolve().parents[1] / "docs/ddc19-reviewed-subjects.json"
    reviewed = json.loads(reviewed_path.read_text(encoding="utf-8"))["entries"]
    for entry in reviewed:
        if not re.fullmatch(r"\d{3}(?:\.\d+)?", entry["number"]):
            raise SystemExit("Invalid manually reviewed number")
    identities = {(e["number"], key(e["heading"])): e for e in entries}
    identities.update({(e["number"], key(e["heading"])): e for e in reviewed})
    entries = sorted(identities.values(), key=lambda e: (e["number"], e["heading"]))
    rendered_stats = {}
    if args.rendered_schedule:
        spec = importlib.util.spec_from_file_location("verified_schedule", Path(__file__).with_name("merge-ddc19-verified.py"))
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        entries, rendered_stats = module.merge(entries, json.loads(args.rendered_schedule.read_text(encoding="utf-8")), schedule)
        entries.sort(key=lambda e: (e["number"], e["heading"]))
    data = {"edition": 19, "year": 1979, "historical": True,
            "sources": ["DDC 19th edition vol 2.pdf", "DDC 19th edition vol 3.pdf"],
            "ocrPagesProcessed": len(pages), "ocrPagesTotal": 1225,
            "automaticallyCorroboratedEntries": automatic_count, "manuallyReviewedEntries": len(reviewed),
            **rendered_stats,
            "verificationMethods": {"rendered-schedule": "Caption, printed number and running class agree between the PDF text layer and a fresh OCR reading of the rendered Volume 2 page. Wrapped or ambiguous captions are excluded; generic labels retain verified parent subjects."},
            "method": "Cross-volume caption/number corroboration, manually reviewed entries, and (when supplied) independently OCR-verified rendered Volume 2 schedule entries. Rendered entries revalidate caption, printed number and running class, retain disciplinary qualifiers, and cite Volume 2 directly. DDC 19 is historical, not a current DDC authority.",
            "entries": entries}
    temporary = output_path.with_suffix(output_path.suffix + ".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temporary.replace(output_path)
    print(json.dumps({"ocr_pages": len(pages), "candidates": candidates, "corroborated_entries": len(entries)}))
