"""Independently re-read candidate numbers/captions from rendered PDF pixels.

Usage: python verify-ddc19-schedule.py VOLUME2_PDF CANDIDATES_JSON PRIVATE_OUTPUT_JSON
Windows only; requires PyMuPDF and the same PyWinRT packages as the Windows
index OCR helper. No decimal/digit corrections or fuzzy caption matches.
"""
import asyncio
import importlib.util
import hashlib
import json
import re
import sys
from io import BytesIO
from pathlib import Path


def canonical(value):
    return re.sub(r"[^a-z0-9]+", " ", value.lower().replace("&", " and ")).strip()


def same_number(left, right):
    return re.sub(r"\s+", "", left) == re.sub(r"\s+", "", right)


def confirms_line(text, number, heading):
    match = re.fullmatch(r"\s*([.]?\d+(?:[.]\d+)?(?:\s+\d+)*)\s*[*\u2020\u2021\u2022' ]*([A-Za-z].*?)\s*", text)
    return bool(match and same_number(match[1], number) and canonical(match[2]) == canonical(heading))


async def verify(source, candidates_path, output_path):
    import pymupdf
    from PIL import Image
    from winrt.windows.media.ocr import OcrEngine
    from winrt.windows.globalization import Language
    from winrt.windows.graphics.imaging import BitmapDecoder
    from winrt.windows.storage.streams import InMemoryRandomAccessStream, DataWriter

    spec = importlib.util.spec_from_file_location("builder", Path(__file__).with_name("build-ddc19-index.py"))
    builder = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(builder)
    candidates = json.loads(Path(candidates_path).read_text(encoding="utf-8"))
    engine = OcrEngine.try_create_from_language(Language("en-US"))
    base_cache = {}
    results = []
    prior = {}
    output = Path(output_path)
    with open(source, "rb") as stream:
        source_hash = hashlib.file_digest(stream, "sha256").hexdigest()
    if output.exists():
        cached = json.loads(output.read_text(encoding="utf-8"))
        if cached.get("sourceSha256") not in {None, source_hash}:
            raise ValueError("The source PDF changed; use a fresh private verification cache.")
        prior = {row["id"]: row for row in cached["results"]}
    with pymupdf.open(source) as document:
        cached_page = None
        cached_image = None
        async def read(page, box):
            nonlocal cached_page, cached_image
            rect = pymupdf.Rect(box)
            rect.x0 -= 5
            rect.y0 -= 5
            rect.x1 += 7
            rect.y1 += 5
            rect &= document[page - 1].rect
            if cached_page != page:
                pix = document[page - 1].get_pixmap(matrix=pymupdf.Matrix(2, 2), colorspace=pymupdf.csGRAY)
                cached_image = Image.frombytes("L", (pix.width, pix.height), pix.samples)
                cached_page = page
            image = cached_image.crop(tuple(round(value * 2) for value in rect))
            buffer = BytesIO()
            image.save(buffer, format="PNG")
            stream = InMemoryRandomAccessStream()
            writer = DataWriter(stream)
            writer.write_bytes(buffer.getvalue())
            await writer.store_async()
            stream.seek(0)
            decoder = await BitmapDecoder.create_async(stream)
            bitmap = await decoder.get_software_bitmap_async()
            result = await engine.recognize_async(bitmap)
            text = result.text
            bitmap.close()
            writer.detach_stream()
            writer.close()
            stream.close()
            return text

        def save():
            temporary = output.with_suffix(output.suffix + ".tmp")
            temporary.write_text(json.dumps({"engine": "Windows.Media.Ocr", "sourceSha256": source_hash, "results": results}, ensure_ascii=False), encoding="utf-8")
            temporary.replace(output)

        for index, entry in enumerate(candidates):
            if index % 200 == 0:
                save()
                print(f"Candidate {index + 1}/{len(candidates)}; checked {len(results)}; accepted {sum(r['accepted'] for r in results)}", flush=True)
            identity = f"{entry['page']}:{entry['number']}:{canonical(entry['heading'])}:{entry['y']:.2f}"
            if identity in prior:
                results.append(prior[identity])
                continue
            if not builder.clean_heading(entry["heading"]) or entry.get("captionContinues"):
                continue
            base = entry["baseEvidence"]
            cache_key = (entry["page"], tuple(base["box"]), base["text"])
            if cache_key not in base_cache:
                base_cache[cache_key] = await read(entry["page"], base["box"])
            base_read = base_cache[cache_key]
            if not same_number(base_read.strip(), base["text"]):
                results.append({"id": identity, "entry": entry, "accepted": False, "reason": "running-class OCR disagrees", "baseRead": base_read})
                continue
            number_box, heading_box = entry["numberBox"], entry["headingBox"]
            box = [min(number_box[0], heading_box[0]), min(number_box[1], heading_box[1]),
                   max(number_box[2], heading_box[2]), max(number_box[3], heading_box[3])]
            line_read = await read(entry["page"], box)
            accepted = confirms_line(line_read, entry["numberText"], entry["heading"])
            results.append({"id": identity, "entry": entry, "accepted": accepted,
                            "reason": "exact rendered number, caption and running class" if accepted else "rendered line disagrees",
                            "lineRead": line_read, "baseRead": base_read})
            if index % 200 == 0:
                save()
                print(f"Checked {index + 1}/{len(candidates)}; accepted {sum(r['accepted'] for r in results)}", flush=True)
        save()
    print(json.dumps({"checked": len(results), "accepted": sum(r["accepted"] for r in results)}), flush=True)


if __name__ == "__main__":
    asyncio.run(verify(*sys.argv[1:4]))
