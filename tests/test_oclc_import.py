import importlib.util
import unittest
from pathlib import Path

spec=importlib.util.spec_from_file_location('oclc',Path(__file__).resolve().parents[1]/'scripts/import-oclc-abridged.py')
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class OclcImportTests(unittest.TestCase):
    def test_starred_and_wrapped_headings_stay_with_their_number(self):
        def line(text,x,y,size,bold=False):
            box=[x,y,x+len(text)*size*.4,y+size]
            return {'bbox':box,'spans':[{'text':text,'bbox':box,'size':size,'font':'Times-Bold' if bold else 'Times-Roman'}]}
        class Page:
            rect=type('Rect',(),{'height':666})()
            def get_text(self,kind):
                return {'blocks':[{'lines':[
                    line('006',44,31,11),line('006',44,63,12,True),
                    line('*Special computer',85.7,63,12,True),line('methods',91.9,77,12,True),
                    line('.3',63.8,120,10,True),line('*Artificial intelligence',99,120,10,True),
                    line('Class here computational intelligence',116,140,9),line('232',219,632,8)]}]}
        result=module.extract_document([Page()],'000.pdf')
        self.assertEqual(result[0]['caption'],'Special computer methods')
        self.assertEqual(result[0]['number'],'006')
        self.assertEqual(result[1]['number'],'006.3')
        self.assertTrue(result[1]['hasAddInstruction'])
        self.assertEqual(result[1]['printedPage'],'232')

    def test_decimal_inheritance_never_invents_or_repairs_digits(self):
        self.assertEqual(module.number_from('.670 917 3','004'),'004.6709173')
        self.assertEqual(module.number_from('005.8','004'),'005.8')
        for raw in ['[.028 5]','[104]','(.1)','.2–.9','347/072','01','004.1.2']:
            self.assertIsNone(module.number_from(raw,'004'),raw)
        self.assertIsNone(module.number_from('.3',None))

    def test_redirect_discontinued_and_do_not_use_rules(self):
        for text in ['Number discontinued; class in 004','Number relocated to 153','Do not use; class in 153.9','Do not use for intelligence tests; class in 153.9','Do not use for classification','Use of this number for glassware discontinued; class in 748','Class in 004','Relocated to 017']:
            self.assertIsNotNone(module.usage_status('.1','Example',True,text),text)
        self.assertIsNone(module.usage_status('.4','Research',True,'Interdisciplinary works on historical research relocated to 907.2'))

    def test_conditional_and_unassigned_headings_are_held(self):
        for raw,caption in [('[.01]','Example'),('(.1)','Example'),('.1–.3','Examples'),('104','Unassigned'),('.5','Specific kinds'),('.8','Other topics'),('.2','Science and')]:
            self.assertIsNotNone(module.usage_status(raw,caption,True,''))
        self.assertIsNone(module.usage_status('.16','Personal computers',False,''),'Roman type alone is not a reason to discard an active entry')

    def test_compact_format_retains_provenance_and_does_not_duplicate_notes(self):
        entry={'number':'006.3','caption':'Artificial intelligence','heading':'Computer science — Artificial intelligence','qualifiers':['Computer science'],'aliases':['Artificial intelligence','AI','Computer science Artificial intelligence'],'notation':'.3','source':{'file':'000.pdf','pdfPage':16,'printedPage':'232'},'restrictedContext':False,'hasAddInstruction':True}
        data=module.compact({'edition':module.EDITION,'entries':[entry]})
        self.assertEqual(data['schemaVersion'],1)
        self.assertEqual(data['rows'][0][:6],['006.3','Artificial intelligence','.3',0,16,232])
        self.assertEqual(data['rows'][0][7],6)
        self.assertEqual(data['rows'][0][8],['AI'])


if __name__=='__main__':unittest.main()
