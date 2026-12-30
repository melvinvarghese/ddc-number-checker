import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("ddc19_import", Path(__file__).parents[1] / "scripts/build-ddc19-index.py")
importer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(importer)


def page(text, confidence=96, indent=0):
    words = []
    x = 100 + indent
    for token in text.split():
        words.append({"text": token, "conf": confidence, "left": x, "top": 250, "width": len(token) * 9, "height": 18})
        x += len(token) * 9 + 10
    return {"page": 20, "width": 1200, "height": 1800, "words": words}


class ImportTest(unittest.TestCase):
    def test_exact_schedule_caption_is_corroborated(self):
        entries, _ = importer.build([{"number": "347.072", "heading": "Pretrial procedure", "context": "Pretrial procedure Pleading", "page": 198}], [page("Pretrial procedure 347.072")])
        self.assertEqual(entries[0]["number"], "347.072")
        self.assertEqual(entries[0]["sources"], [{"volume": 2, "page": 198}, {"volume": 3, "page": 20}])

    def test_reference_to_another_number_is_not_corroboration(self):
        entries, _ = importer.build([{"number": "347.072", "heading": "Pretrial procedure", "context": "Pretrial procedure For Pleading, see 345.072", "page": 198}], [page("Pleading 347.072")])
        self.assertEqual(entries, [])

    def test_no_digit_repair_ranges_or_table_notation(self):
        source = [{"number": "615.822", "heading": "Acupressure", "context": "Acupressure", "page": 500}]
        for text in ["Acupressure 615822", "Acupressure 615.822-.9", "Acupressure area-615.822", "Acupressure 615.823"]:
            self.assertEqual(importer.build(source, [page(text)])[0], [], text)
        self.assertEqual(importer.build(source, [page("Acupressure 615.822", confidence=70)])[0], [])

    def test_child_without_parent_does_not_become_generic_heading(self):
        source = [{"number": "027.69", "heading": "Business libraries", "context": "Business libraries", "page": 24}]
        scan = page("libraries 027.69", indent=30)
        scan["words"].append({"text": "Business", "conf": 96, "left": 100, "top": 220, "width": 80, "height": 18})
        result, _ = importer.build(source, [scan])
        self.assertEqual(result[0]["heading"], "Business libraries")
        self.assertNotEqual(result[0]["heading"], "libraries")

    def test_qualified_child_keeps_the_full_subject(self):
        source = [{"number": "285.731", "heading": "Christian Reformed Church", "context": "Christian Reformed Church", "page": 90}]
        scan = page("Reformed Church 285.731", indent=22)
        scan["words"].append({"text": "Christian", "conf": 96, "left": 100, "top": 220, "width": 80, "height": 18})
        result, _ = importer.build(source, [scan])
        self.assertEqual(result[0]["heading"], "Christian Reformed Church")

    def test_full_caption_alone_does_not_remove_a_childs_context(self):
        source = [{"number": "621.3229", "heading": "Exterior", "context": "Exterior", "page": 474}]
        scan = page("exterior 621.3229", indent=22)
        scan["words"].append({"text": "Lighting", "conf": 96, "left": 100, "top": 220, "width": 80, "height": 18})
        self.assertEqual(importer.build(source, [scan])[0], [])

    def test_unscored_ocr_requires_unique_exact_schedule_caption(self):
        source = [{"number": "512", "heading": "Algebra", "context": "Algebra", "page": 318}]
        scan = page("Algebra 512", confidence=0)
        scan["confidenceAvailable"] = False
        self.assertEqual(importer.build(source, [scan])[0][0]["number"], "512")
        source.append({"number": "511", "heading": "Algebra", "context": "Algebra", "page": 318})
        self.assertEqual(importer.build(source, [scan])[0], [])


if __name__ == "__main__":
    unittest.main()
