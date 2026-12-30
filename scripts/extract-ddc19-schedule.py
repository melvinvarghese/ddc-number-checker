"""Extract private schedule candidates from the supplied Volume 2 PDF.
Usage: python extract-ddc19-schedule.py VOLUME2_PDF PRIVATE_OUTPUT_JSON
Requires PyMuPDF. Extraction alone does not approve entries for publication.
"""
import json
import re
import sys
from pathlib import Path


def extract_column(lines, width, height, side, page):
    start, end = side * width / 2, (side + 1) * width / 2
    column = [line for line in lines if start <= line['box'][0] < end]
    headers = [line for line in column if re.fullmatch(r'\d{3}', line['text'])
               and line['box'][1] < 160 and line['box'][0] < start + 200]
    if not headers:
        return []
    header = min(headers, key=lambda line: line['box'][1])
    base, margin = header['text'], header['box'][0]
    base_evidence = {'text': base, 'box': header['box']}
    entries = []
    for line in sorted(column, key=lambda line: line['box'][1]):
        text = line['text']
        x, y, x2, y2 = line['box']
        if y < header['box'][3] + 3 or y > height - 60 or not margin - 10 <= x <= margin + 70:
            continue
        if not re.fullmatch(r'(?:\d{3}(?:\.\d+(?: \d+)*)?|\.\d+(?: \d+)*)', text):
            continue
        options = [other for other in column if x2 + 18 < other['box'][0] < x2 + 270
                   and abs((other['box'][1] + other['box'][3] - y - y2) / 2) < 9
                   and re.search('[A-Za-z]', other['text'])]
        if not options:
            continue
        caption = min(options, key=lambda other: other['box'][0])
        heading = caption['text'].lstrip("*\u2020\u2021\u2022' ").strip()
        if re.match(r'(?:Class |For |See |Add |Do not |Including |Examples?:|Use |Standard subdivisions|\d)', heading, re.I):
            continue
        # New full class numbers in the body replace the running page-header
        # base for subsequent decimal-only subdivisions.
        if not text.startswith('.'):
            if (len(text) == 3 or text[:3] != base) and x > margin + 15:
                continue
            # A lost leading decimal (e.g. .178 read as 178) is not a new
            # main class. Schedules progress in order within a page spread.
            if not 0 <= int(text[:3]) - int(base) <= 10:
                continue
            base = text[:3]
            base_evidence = {'text': text, 'box': line['box']}
        number = (base if text.startswith('.') else '') + text.replace(' ', '')
        continues = any(abs(other['box'][0] - caption['box'][0]) < 18
                        and caption['box'][3] - 2 < other['box'][1] < caption['box'][3] + 20
                        and re.search('[A-Za-z]', other['text']) for other in column if other is not caption)
        entries.append({'number': number, 'heading': heading, 'volume': 2,
                        'page': page, 'y': y, 'x': caption['box'][0], 'hy': caption['box'][1],
                        'numberText': text, 'numberBox': line['box'],
                        'headingBox': caption['box'], 'baseEvidence': base_evidence,
                        'captionContinues': continues})
    for index, entry in enumerate(entries):
        end_y = entries[index + 1]['hy'] - 1 if index + 1 < len(entries) else height - 60
        entry['context'] = ' '.join(line['text'] for line in sorted(column, key=lambda line: line['box'][1])
                                    if entry['hy'] - 1 <= line['box'][1] < end_y)
    return entries


def extract(source):
    import pymupdf
    entries = []
    with pymupdf.open(source) as document:
        for index, page in enumerate(document):
            lines = []
            flags = pymupdf.TEXTFLAGS_DICT & ~pymupdf.TEXT_PRESERVE_IMAGES
            for block in page.get_text('dict', flags=flags)['blocks']:
                for line in block.get('lines', []):
                    text = ''.join(span['text'] for span in line['spans']).strip()
                    if text:
                        lines.append({'text': text, 'box': line['bbox']})
            for side in (0, 1):
                entries.extend(extract_column(lines, page.rect.width, page.rect.height, side, index + 1))
    return entries


if __name__ == '__main__':
    records = extract(sys.argv[1])
    Path(sys.argv[2]).write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding='utf-8')
    print('Schedule candidates:', len(records))
