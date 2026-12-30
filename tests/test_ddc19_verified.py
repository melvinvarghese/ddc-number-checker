import importlib.util
from pathlib import Path
import unittest


def load(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).parents[1] / 'scripts' / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


extractor = load('extract-ddc19-schedule')
verifier = load('verify-ddc19-schedule')
merger = load('merge-ddc19-verified')


def line(text, x, y, width=35):
    return {'text': text, 'box': [x, y, x + width, y + 18]}


def proof(number, heading, raw=None, base=None):
    raw = raw or number
    base = base or number[:3]
    return {'accepted': True, 'lineRead': raw + ' ' + heading, 'baseRead': base,
            'entry': {'number': number, 'numberText': raw, 'heading': heading, 'page': 20,
                      'baseEvidence': {'text': base}, 'captionContinues': False}}


class VerifiedScheduleTest(unittest.TestCase):
    def test_new_main_class_changes_following_decimal_base(self):
        lines = [line('025', 110, 100), line('.1', 140, 180), line('Library collections', 230, 178, 200),
                 line('026', 110, 280), line('Special libraries', 230, 278, 200),
                 line('.1', 140, 330), line('Humanities', 230, 328, 200)]
        results = extractor.extract_column(lines, 1600, 1100, 0, 20)
        self.assertEqual([r['number'] for r in results], ['025.1', '026', '026.1'])
        self.assertEqual(results[-1]['baseEvidence']['text'], '026')

    def test_missing_decimal_does_not_become_new_class(self):
        lines = [line('025', 110, 100), line('178', 140, 180), line('Sound recordings', 230, 178, 200),
                 line('.2', 140, 280), line('Acquisitions', 230, 278, 200)]
        self.assertEqual([r['number'] for r in extractor.extract_column(lines, 1600, 1100, 0, 20)], ['025.2'])

    def test_lost_decimal_nearby_numeric_class_is_rejected_by_position(self):
        lines = [line('001', 110, 100), line('006', 140, 180), line('Special methods', 230, 178, 200),
                 line('.5', 140, 280), line('Communication', 230, 278, 200)]
        self.assertEqual([r['number'] for r in extractor.extract_column(lines, 1600, 1100, 0, 20)], ['001.5'])

    def test_partial_wrapped_caption_is_flagged(self):
        lines = [line('025', 110, 100), line('.1', 140, 180), line('Library collections and', 230, 178, 200),
                 line('their administration', 230, 200, 200)]
        self.assertTrue(extractor.extract_column(lines, 1600, 1100, 0, 20)[0]['captionContinues'])

    def test_slightly_indented_wrap_is_not_a_complete_caption(self):
        lines = [line('017', 110, 100), line('.6', 140, 180), line('Catalogs of private and family', 230, 178, 300),
                 line('libraries', 239, 204, 150)]
        self.assertTrue(extractor.extract_column(lines, 1600, 1100, 0, 20)[0]['captionContinues'])

    def test_rendered_ocr_requires_all_digits_decimal_and_caption(self):
        self.assertTrue(verifier.confirms_line('.050 4 *Court practice', '.0504', 'Court practice'))
        for text in ['0504 Court practice', ',0504 Court practice', '.0505 Court practice', '.0504 Court', '.0504 Court practice and rules']:
            self.assertFalse(verifier.confirms_line(text, '.0504', 'Court practice'), text)

    def test_base_and_body_proofs_are_revalidated_before_publish(self):
        good = proof('027.2', 'Proprietary libraries', '.2')
        records, _ = merger.merge([], {'results': [good]})
        self.assertEqual(records[0]['number'], '027.2')
        self.assertEqual(records[0]['verificationMethod'], 'rendered-schedule')
        for invalid in [dict(good, baseRead='028'), dict(good, lineRead='.3 Proprietary libraries'),
                        dict(good, entry=dict(good['entry'], number='028.2')),
                        dict(good, entry=dict(good['entry'], captionContinues=True))]:
            self.assertEqual(merger.merge([], {'results': [invalid]})[0], [])

    def test_generic_caption_keeps_verified_parent_and_no_generic_alias(self):
        records, _ = merger.merge([], {'results': [proof('629.13', 'Aeronautics', '.13'), proof('629.133', 'Models', '.133')]})
        models = next(r for r in records if r['number'] == '629.133')
        self.assertEqual(models['heading'], 'Aeronautics — Models')
        self.assertNotIn('Models', models['aliases'])
        self.assertIn('Aeronautics', models['qualifiers'])
        self.assertEqual(merger.merge([], {'results': [proof('629.133', 'Models', '.133')]})[0], [])

    def test_cross_volume_records_are_not_duplicated(self):
        existing = [{'number': '027.2', 'heading': 'Proprietary libraries', 'sources': [{'volume': 2, 'page': 20}, {'volume': 3, 'page': 880}]}]
        records, stats = merger.merge(existing, {'results': [proof('027.2', 'Proprietary libraries', '.2')]})
        self.assertEqual(records, existing)
        self.assertEqual(stats['renderedScheduleAddedEntries'], 0)

    def test_latest_extraction_can_invalidate_old_cached_proof(self):
        record = proof('027.2', 'Proprietary libraries', '.2')
        current = dict(record['entry'], captionContinues=True)
        self.assertEqual(merger.merge([], {'results': [record]}, [current])[0], [])

    def test_discipline_is_preserved_alongside_a_generic_caption(self):
        records, _ = merger.merge([], {'results': [proof('629', 'Transport engineering'), proof('629.13', 'Aeronautics', '.13'), proof('629.133', 'Models', '.133')]})
        models = next(r for r in records if r['number'] == '629.133')
        self.assertEqual(models['heading'], 'Transport engineering — Aeronautics — Models')
        self.assertNotIn('Models', models['aliases'])
        self.assertIn('Aeronautics', models['qualifiers'])

    def test_of_phrase_gets_a_controlled_natural_search_alias(self):
        records, _ = merger.merge([], {'results': [proof('001.4222', 'Collection of data', '.4222')]})
        self.assertIn('data Collection', records[0]['aliases'])


if __name__ == '__main__':
    unittest.main()
