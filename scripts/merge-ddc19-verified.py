"""Validate independent rendered-schedule proofs and qualify their captions.

Imported by the index builder; raw OCR proof data stays outside the website.
"""
import importlib.util
import re
from collections import defaultdict
from pathlib import Path


def load_verifier():
    spec = importlib.util.spec_from_file_location("schedule_verifier", Path(__file__).with_name("verify-ddc19-schedule.py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


GENERIC = set("other specific general kinds types treatment by of for with without historical geographical standard special miscellaneous selected comprehensive introduction abstract summary current recent modern ancient early late theory theories practice methods research libraries law ethics statistics periodicals societies organizations dictionaries encyclopedias safety marriage design optics history biography models exterior interior recordings scores parts circuits maintenance construction manufacture production administration management analysis planning equipment materials services personnel instruments apparatus collection selection evaluation training workers institutions sources records documents directories illustrations indexes applications processes operations preservation conservation identification properties structure functions standards improvements instruments national international regional local electronic mechanical chemical physical printing educational medical literary religious social economic political philosophical miscellany descriptive historical".split())


def meaningful(heading, canonical):
    words = canonical(heading).split()
    if len(words) == 1 and words[0] in {"experimental", "theoretical", "analytical", "comparative", "systematic", "statistical", "individual", "collective", "biographical", "critical", "eastern", "western", "oriental", "occidental", "american", "british", "english", "french", "italian", "german", "russian", "canadian", "indian", "personal"}:
        return False
    if canonical(heading) in {"special topics of general applicability", "general principles and considerations", "running gear", "accessory equipment", "scores and parts"}:
        return False
    relative = {"other", "specific", "kinds", "types", "treatment", "by", "of", "for", "in", "with", "without", "standard", "miscellaneous", "selected"}
    content = [word for word in words if word not in {"and", "the", "of", "in", "for", "on", "to", "with", "by", "a", "an", "or", "principles", "considerations"}]
    return bool(words and words[0] not in relative and any(word not in GENERIC for word in content)
                and not re.match(r"^(?:\d|[a-z]\.)", heading))


def merge(entries, proof_data, current_schedule=None):
    verifier = load_verifier()
    key = verifier.canonical
    locator = lambda entry: (entry.get("page"), entry.get("number"), key(entry.get("heading", "")), round(entry.get("y", 0), 2))
    current = {locator(entry): entry for entry in current_schedule} if current_schedule is not None else None
    verified = {}
    for proof in proof_data.get("results", []):
        entry = proof.get("entry", {})
        if current is not None:
            entry = current.get(locator(entry), {})
            if not entry:
                continue
        if not proof.get("accepted") or entry.get("captionContinues"):
            continue
        base = entry.get("baseEvidence", {})
        if not verifier.same_number(proof.get("baseRead", "").strip(), base.get("text", "")):
            continue
        if not verifier.confirms_line(proof.get("lineRead", ""), entry.get("numberText", ""), entry.get("heading", "")):
            continue
        number = entry.get("number", "")
        raw = entry.get("numberText", "")
        reconstructed = (base.get("text", "")[:3] if raw.startswith(".") else "") + re.sub(r"\s+", "", raw)
        if number != reconstructed or not re.fullmatch(r"\d{3}(?:\.\d+)?", number):
            continue
        verified.setdefault((number, key(entry["heading"])), entry)

    by_number = defaultdict(list)
    caption_numbers = defaultdict(set)
    for entry in verified.values():
        by_number[entry["number"]].append(entry)
        caption_numbers[key(entry["heading"])].add(entry["number"])
    published = {(entry["number"], key(entry["heading"])): entry for entry in entries}
    added = []
    unqualified = 0
    for identity, entry in sorted(verified.items()):
        if identity in published:
            continue
        number, heading = entry["number"], entry["heading"].lstrip("*\u2020\u2021\u2022'^~ ")
        parents = []
        for length in range(3, len(number)):
            prefix = number[:length].rstrip(".")
            if prefix == number:
                continue
            options = [parent for parent in by_number.get(prefix, [])
                       if key(parent["heading"]) not in {"other", "kinds", "types", "generalities", "miscellany", "special topics of general applicability", "general principles and considerations"}
                       and key(parent["heading"]) != key(heading) and parent["page"] <= entry["page"]]
            if len({key(parent["heading"]) for parent in options}) == 1:
                parents.append(options[0])
        parent = parents[-1] if parents else None
        domain = next((candidate for candidate in parents if len(candidate["number"]) == 3), None)
        standalone = meaningful(heading, key) and len(caption_numbers[key(heading)]) == 1
        if not standalone and not parent:
            unqualified += 1
            continue
        # Qualifiers are displayed, not silently discarded. Generic captions
        # such as Models/Exterior receive no generic standalone search alias.
        qualifiers = list(dict.fromkeys(candidate["heading"].lstrip("*\u2020\u2021\u2022'^~ ") for candidate in [domain, parent] if candidate))
        display = " — ".join(qualifiers + [heading])
        aliases = []
        if standalone:
            aliases.append(heading)
            of_phrase = re.fullmatch(r"(.+?) of (.+)", heading, re.I)
            if of_phrase:
                aliases.append(of_phrase[2] + " " + of_phrase[1])
        sources = [{"volume": 2, "page": entry["page"]}]
        for candidate in [domain, parent]:
            source = {"volume": 2, "page": candidate["page"]} if candidate else None
            if source and source not in sources:
                sources.append(source)
        added.append({"number": number, "heading": display, "aliases": list(dict.fromkeys(aliases)),
                      "qualifiers": qualifiers,
                      "sources": sorted(sources, key=lambda source: source["page"]),
                      "verificationMethod": "rendered-schedule"})
    return entries + added, {"renderedScheduleProofs": len(verified), "renderedScheduleAddedEntries": len(added),
                             "unqualifiedCaptionsExcluded": unqualified}
