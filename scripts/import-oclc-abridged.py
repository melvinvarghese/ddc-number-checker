"""Import explicit, active schedule captions from the ten OCLC Abridged 15 PDFs.

Usage: python scripts/import-oclc-abridged.py PDF_DIRECTORY
Requires PyMuPDF. No network access, OCR, speculative number building, or note-text
publication. Review metadata and excluded candidates are written beside the index.
"""
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://www.oclc.org/content/dam/oclc/webdewey/help/"
EXPECTED_PAGES = [45, 31, 48, 214, 22, 80, 125, 97, 22, 61]
EDITION = "DDC Abridged Edition 15 (2012)"


def clean(value):
    return re.sub(r"\s+", " ", value.replace("\xad", "")).strip()


def normalize(value):
    return re.sub(r"[^\w]+", " ", value.casefold().replace("&", " and ").replace("’", "").replace("'", ""), flags=re.UNICODE).strip()


def is_bold(line):
    return any("Bold" in span["font"] for span in line["spans"])


def is_scope_boundary(line):
    return 38<=line["box"][0]<60 and (line["text"].startswith('>') or
        (line["size"]>=10.8 and is_bold(line) and re.match(r"^\d{3}[–—�-]\d{3}\b",line["text"])))


def page_lines(page):
    result = []
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            text = clean("".join(span["text"] for span in line["spans"]))
            if text:
                result.append({"text": text, "box": list(line["bbox"]), "spans": line["spans"], "size": max(s["size"] for s in line["spans"])})
    return sorted(result, key=lambda line: (line["box"][1], line["box"][0]))


def number_from(raw, base):
    """Never invent decimals, expand ranges, or reinterpret bracketed notation."""
    value = re.sub(r"\s+", "", raw)
    if not re.fullmatch(r"(?:\d{3}(?:\.\d+)?|\.\d+)", value):
        return None
    if value.startswith("."):
        return base + value if base else None
    return value


def usage_status(raw, caption, bold, context):
    if any(char in raw for char in "[]()"):
        return "Bracketed or optional notation"
    if any(char in raw for char in "–—�") or re.search(r"\d-\d", raw):
        return "Range or unresolved notation; not expanded"
    if "�" in caption:
        return "Unresolved PDF character in caption"
    if re.search(r"\b(?:Number (?:discontinued|relocated)|Do not use\b|Use of this number.*?discontinued|\[Unassigned\])", context, re.I):
        return "Discontinued, redirected, unassigned, or do-not-use entry"
    if re.match(r"(?:Class in \d|Relocated to)", context, re.I):
        return "Direct classification redirect"
    if re.match(r"(?:Standard subdivisions|Do not use|Unassigned|Number discontinued|Relocated)", caption, re.I):
        return "Instruction or unassigned heading"
    if re.match(r"(?:Specific|Other|Miscellaneous)\b", caption, re.I):
        return "Residual/hook heading; direct assignability needs manual review"
    if not caption or len(caption) > 350 or re.search(r"(?:[,;:]|\b(?:and|of|for|the|by|in))$", caption):
        return "Potentially incomplete caption; manual review required"
    return None


def reviewed_status(candidate, context, reviews):
    """Approve only a frozen, number-specific review, never a blanket relaxation."""
    review=reviews.get(candidate["number"])
    if not review:
        return
    expected=(review["file"],review["pdfPage"],review["caption"],review["notation"])
    actual=(candidate["file"],candidate["pdfPage"],candidate["caption"],candidate["raw"])
    if expected!=actual or hashlib.sha256(context.encode()).hexdigest()!=review["contextSha256"]:
        raise ValueError(f"Review source/context changed for {candidate['number']}")
    if not candidate["number"] or any(c in candidate["raw"] for c in "[]()–—�"):
        raise ValueError("A review cannot approve bracketed, optional or range notation")
    kind=review["kind"]
    if kind=="positive-inclusion":
        if not (candidate["reason"] or '').startswith("Residual/hook") or not re.search(r"\b(?:Including |Class here |Arrange )",context):
            raise ValueError("Residual entry lacks its reviewed positive instruction")
    elif kind=="restricted-active":
        if candidate["reason"]!="Discontinued, redirected, unassigned, or do-not-use entry":
            raise ValueError("Restricted-entry review no longer matches the conservative hold")
        if re.search(r"\b(?:Number (?:discontinued|relocated)\b|Do not use\s*(?:[;.,:]|$)|Do not use for classification\b)",context,re.I):
            raise ValueError("An unconditional prohibition cannot be approved as a partial restriction")
    elif kind=="embedded-table":
        if not re.search(r"Except for modifications shown under specific entries",context,re.I):
            raise ValueError("Embedded-table review lacks the reviewed table boundary")
    elif kind=="scope-boundary":
        if candidate["reason"] is not None or not candidate.get("noteBoundary"):
            raise ValueError("Reviewed boundary correction is missing")
    else:
        raise ValueError("Unknown review kind")
    if review["lookup"] not in ["qualified","scoped"] or not review["scope"] or not review["note"]:
        raise ValueError("Review must retain explicit query scope and a caution")
    candidate["reasonBeforeReview"]=candidate["reason"] or review["previousReason"]
    candidate["reason"]=None
    candidate["review"]={key:review[key] for key in ["kind","scope","note","lookup","queries","file","pdfPage","caption"]}


def extract_document(document, file_name, reviews=None):
    reviews=reviews or {}
    base = None
    candidates = []
    all_pages = [page_lines(page) for page in document]
    for page_index, lines in enumerate(all_pages):
        page = document[page_index]
        printed = next((line["text"] for line in lines if line["box"][1] > page.rect.height-50 and re.fullmatch(r"\d+", line["text"])), "")
        on_page = []
        for line in lines:
            x,y,x2,y2 = line["box"]
            raw = line["text"]
            if not (38 <= x <= 83 and 55 <= y < page.rect.height-50 and line["size"] >= 8.8):
                continue
            if not re.match(r"^[\[(]?(?:\d|\.)", raw):
                continue
            # Full three-digit headings reset the inherited base; notes and
            # summary numbers never do because their x/font positions differ.
            full = re.fullmatch(r"\d{3}(?:\.\d+(?: \d+)*)?", raw)
            if full and x < 55:
                base = re.sub(r"\s+", "", raw)[:3]
            heading_lines = [other for other in lines if other is not line and other["box"][0] > max(80,x2+4)
                             and abs(other["box"][1]-y) < 1.4 and other["size"] >= 8.8 and re.search(r"[A-Za-z]", other["text"])]
            if not heading_lines:
                continue
            heading_line = min(heading_lines, key=lambda other:other["box"][0])
            caption = heading_line["text"]
            last_y = heading_line["box"][1]
            # Wrapped captions share their original size, weight and left margin.
            for continuation in lines:
                if (1 < continuation["box"][1]-last_y < heading_line["size"]*1.8
                    and abs(continuation["box"][0]-heading_line["box"][0]) < (7 if re.match(r"^[*†‡]",heading_line["text"]) else 2)
                    and abs(continuation["size"]-heading_line["size"]) < .15
                    and is_bold(continuation) == is_bold(heading_line)
                    and not re.match(r"^(?:Class |For |See |Including |Add |Do not |Use )", continuation["text"])):
                    caption += " " + continuation["text"]
                    last_y = continuation["box"][1]
            has_footnote = bool(re.match(r"^[*†‡]",clean(caption)))
            caption = clean(caption).lstrip("*†‡ ")
            on_page.append({"number": number_from(raw,base),"raw":raw,"caption":caption,
                            "file":file_name,"pdfPage":page_index+1,"printedPage":printed,
                            "numberBox":line["box"],"headingBox":heading_line["box"],
                            "bold":is_bold(line) and is_bold(heading_line),"hasFootnote":has_footnote,"captionEnd":last_y})
        for i,candidate in enumerate(on_page):
            y = candidate["captionEnd"]
            end = on_page[i+1]["numberBox"][1] if i+1 < len(on_page) else page.rect.height-50
            # A centered range starts a new instruction scope even though it is
            # not itself an assignable number-column entry.
            range_boundaries=[line["box"][1] for line in lines if is_scope_boundary(line) and y<line["box"][1]<end]
            centered_boundary=min(range_boundaries) if range_boundaries else None
            if centered_boundary is not None:
                end=centered_boundary
                candidate["noteBoundary"]="following centered range"
            context_lines = [line["text"] for line in lines if y+1 < line["box"][1] < end and line["box"][0] > 90]
            # Continue notes onto the next page until the next number-column entry.
            if centered_boundary is None and i+1 == len(on_page) and page_index+1 < len(all_pages):
                for line in all_pages[page_index+1]:
                    if line["box"][1] < 55:
                        continue
                    if is_scope_boundary(line) or (line["box"][0] < 84 and re.match(r"^[\[(]?(?:\d|\.)", line["text"])):
                        candidate["noteBoundary"]="next-page entry or centered range"
                        break
                    if 90 < line["box"][0] and line["box"][1] < page.rect.height-50:
                        context_lines.append(line["text"])
            context = " ".join(context_lines)
            reason = usage_status(candidate["raw"],candidate["caption"],candidate["bold"],context)
            if not candidate["number"]:
                reason = reason or "Unresolved number/base"
            if candidate["number"] and int(candidate["number"][:3])//100 != int(file_name[:3])//100:
                reason = "Number outside source's main class"
            candidate["reason"] = reason
            reviewed_status(candidate,context,reviews)
            candidate["restrictedContext"] = bool(candidate.get("review")) or bool(re.search(r"\b(?:Do not use for|Use of this number|relocated|discontinued|Limited to|Use only for|Add to)\b",context,re.I))
            candidate["hasAddInstruction"] = candidate["hasFootnote"] or bool(re.search(r"\b(?:Add (?:to|as|notation|standard)|Number built according)",context,re.I))
            # Only rule flags leave this function; complete schedule notes are not published.
            candidates.append(candidate)
    return candidates


def build(pdf_directory):
    import pymupdf
    manifest=json.loads((ROOT/"docs/oclc-abridged15-sources.json").read_text(encoding="utf-8-sig"))
    if manifest["edition"] != EDITION:
        raise ValueError("Source manifest edition mismatch")
    reviewed={source["file"]:source for source in manifest["sources"]}
    review_manifest=json.loads((ROOT/"docs/oclc-abridged15-reviews.json").read_text(encoding="utf-8"))
    if review_manifest["edition"]!=EDITION:
        raise ValueError("Candidate review edition mismatch")
    reviews=review_manifest["entries"]
    candidates, sources = [], []
    for i,expected in enumerate(EXPECTED_PAGES):
        name = f"{i*100:03}.pdf"
        path = pdf_directory/name
        digest=hashlib.sha256(path.read_bytes()).hexdigest()
        if name not in reviewed or digest != reviewed[name]["sha256"]:
            raise ValueError(f"{name} differs from the reviewed source; verify edition and layout before updating the manifest")
        with pymupdf.open(path) as document:
            if len(document) != expected:
                raise ValueError(f"Unexpected page count for {name}; inspect before importing")
            records = extract_document(document,name,reviews)
            candidates.extend(records)
            sources.append({"file":name,"url":BASE+name,"pages":len(document),"sha256":digest})
    accepted = [row for row in candidates if row["reason"] is None]
    by_number = {}
    for row in accepted:
        number = row["number"]
        if number in by_number and normalize(row["caption"]) != normalize(by_number[number]["caption"]):
            row["reason"] = "Conflicting extracted captions; manual review"
            by_number[number]["reason"] = row["reason"]
        else:
            by_number[number] = row
    by_number = {number:row for number,row in by_number.items() if not row["reason"]}
    caption_counts = Counter(normalize(row["caption"]) for row in by_number.values())
    context_nodes = {row["number"]:row for row in candidates if row["number"] and not any(c in row["raw"] for c in "[]()–—�") and "�" not in row["caption"]}
    generic = re.compile(r"^(?:general|specific|other|miscellaneous|miscellany|sources|history|theory|principles|management|education|research|organizations|groups of people|diseases|treatment|methods|techniques|equipment|materials|collected works|standard subdivisions|philosophy and theory)(?:\b|$)",re.I)
    entries = []
    for number,row in sorted(by_number.items()):
        parents = []
        root = number[0]+"00"
        division = number[:2]+"0"
        for parent in [root,division,number[:3]]:
            if parent != number and parent in by_number and parent not in parents:
                parents.append(parent)
        if "." in number:
            for length in range(5,len(number)):
                if number[:length] in by_number and number[:length] not in parents:
                    parents.append(number[:length])
        context_parents=[]
        for parent in [root,division,number[:3]]:
            if parent != number and parent in context_nodes and parent not in context_parents:
                context_parents.append(parent)
        if "." in number:
            for length in range(5,len(number)):
                if number[:length] in context_nodes and number[:length] not in context_parents:
                    context_parents.append(number[:length])
        qualifiers=[context_nodes[parent]["caption"] for parent in context_parents]
        immediate = qualifiers[-1] if qualifiers else ""
        caption = row["caption"]
        qualified = immediate+" — "+caption if immediate else caption
        terms = [qualified]
        if immediate:
            terms += [immediate+" "+caption,caption+" "+immediate]
        if caption_counts[normalize(caption)] == 1 and not generic.search(caption) and len(normalize(caption))>=4:
            terms.append(caption)
        review=row.get("review")
        if review:
            # Recovered partial-use entries do not inherit an unrestricted bare
            # caption alias. Some ambiguous captions allow only reviewed scope.
            if review["lookup"]=="scoped":
                qualified=review["scope"]
                terms=[qualified]
            else:
                context_parent=" — ".join(qualifiers[-2:])
                qualified=context_parent+" — "+caption if context_parent else caption
                terms=[qualified]+([context_parent+" "+caption,caption+" "+context_parent] if context_parent else [])
            terms.extend(review["queries"])
        else:
            reviewed_aliases={"006.3":["AI"],"153.9":["intelligence","aptitudes"],"001.942":["UFOs","unidentified flying objects"]}
            terms.extend(reviewed_aliases.get(number,[]))
        entries.append({"number":number,"notation":row["raw"],"caption":caption,"heading":qualified,"parents":parents,"qualifiers":qualifiers,"aliases":list(dict.fromkeys(terms)),
                        "source":{"file":row["file"],"pdfPage":row["pdfPage"],"printedPage":row["printedPage"]},
                        "restrictedContext":row["restrictedContext"],"hasAddInstruction":row["hasAddInstruction"],"status":"active-caption"})
    audit=[{k:v for k,v in row.items() if k not in ["captionEnd"]} for row in candidates]
    data={"edition":EDITION,"abridged":True,"published":2012,"editionEvidence":BASE+"introduction.pdf","sourceBase":BASE,"sources":sources,
          "extraction":"Explicit schedule captions from the number column; do-not-use and excluded entries held; no number building or note-text import",
          "reviews":{number:row["review"] for number,row in by_number.items() if row.get("review")},
          "entries":entries}
    return data,audit


def compact(data):
    """Retain hierarchy and source facts without repeating long JSON field names."""
    rows=[]
    for entry in data["entries"]:
        caption,qualifiers=entry["caption"],entry["qualifiers"]
        parent=qualifiers[-1] if qualifiers else ""
        generated={entry["heading"],caption,parent+" "+caption,caption+" "+parent}
        aliases=[] if entry["number"] in data.get("reviews",{}) else [term for term in entry["aliases"] if term not in generated]
        flags=int(entry["restrictedContext"])+2*int(entry["hasAddInstruction"])+4*int(caption in entry["aliases"])
        if entry["number"] in data.get("reviews",{}):
            flags|=8
        rows.append([entry["number"],caption,entry["notation"],int(entry["source"]["file"][:3])//100,
                     entry["source"]["pdfPage"],int(entry["source"]["printedPage"] or 0),qualifiers,flags,aliases])
    return {**{key:value for key,value in data.items() if key!="entries"},"schemaVersion":2,
            "rowFields":["number","caption","notation","sourceIndex","pdfPage","printedPage","qualifiers","flags","aliases"],
            "flags":{"1":"context instructions present","2":"add/number-building instruction or footnote present","4":"standalone caption alias allowed","8":"number-specific reviewed scope required"},"rows":rows}


if __name__ == "__main__":
    data,audit=build(Path(sys.argv[1]))
    (ROOT/"docs/oclc-abridged15-index.json").write_text(json.dumps(compact(data),ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    (ROOT/"docs/oclc-abridged15-audit.json").write_text(json.dumps({"edition":EDITION,"candidates":audit},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"pages":sum(s["pages"] for s in data["sources"]),"candidates":len(audit),"entries":len(data["entries"]),"held":dict(Counter(r["reason"] for r in audit if r["reason"]))}))
