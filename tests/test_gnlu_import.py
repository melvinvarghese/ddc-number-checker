import importlib.util
import unittest
from pathlib import Path

spec=importlib.util.spec_from_file_location("gnlu",Path(__file__).resolve().parents[1]/"scripts/import-gnlu.py")
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class GnluImportTests(unittest.TestCase):
    def test_only_class_number_rows_are_extracted(self):
        parser=module.ListParser()
        parser.feed('<nav><li>Fake-999</li></nav><div class="class-numbers"><h4>A</h4><ul><li>Business Ethics &ndash;174. 4</li></ul></div><footer><li>Fake-888</li></footer>')
        self.assertEqual(parser.rows,['Business Ethics –174. 4'])

    def test_partial_page_is_rejected(self):
        with self.assertRaises(ValueError):module.build('<div class="class-numbers"><li>Law-340</li></div>')

    def test_heading_hyphens_are_preserved_and_ranges_held(self):
        html='<div class="class-numbers"><ul>'+''.join('<li>'+row+'</li>' for row in ['Law-346.03']*400+['Economic Condition-India-330.954','Marriage-306.81-306.84','Psychology-180','Statistics-','Climate Change-344.046, 363.738'])+'</ul></div>'
        data,rows=module.build(html)
        self.assertEqual(next(e for e in data['entries'] if e['heading']=='Economic Condition-India')['number'],'330.954')
        self.assertEqual(len([e for e in data['entries'] if e['heading']=='Climate Change']),2)
        self.assertEqual(len([e for e in data['entries'] if e['heading']=='Law']),1)
        self.assertTrue(all(row['status']=='held' for row in rows if row.get('heading') in ['Marriage','Psychology']))


if __name__=='__main__':unittest.main()
