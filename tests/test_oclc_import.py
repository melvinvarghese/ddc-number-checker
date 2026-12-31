import importlib.util
import hashlib
import unittest
from pathlib import Path

spec=importlib.util.spec_from_file_location('oclc',Path(__file__).resolve().parents[1]/'scripts/import-oclc-abridged.py')
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class OclcImportTests(unittest.TestCase):
    def test_centered_and_inline_ranges_end_the_previous_instruction_scope(self):
        def line(text,x,y,size=9,bold=False):
            box=[x,y,x+max(10,len(text)*size*.4),y+size]
            return {'bbox':box,'spans':[{'text':text,'bbox':box,'size':size,'font':'Times-Bold' if bold else 'Times-Roman'}]}
        class Page:
            rect=type('Rect',(),{'height':666})()
            def __init__(self,lines):self.lines=lines
            def get_text(self,kind):return {'blocks':[{'lines':self.lines}]}
        for boundary in [line('>',44,140,12,True),line('274–279 Christianity by area',44,140,12,True)]:
            page=Page([line('273',44,63,12,True),line('Doctrinal controversies',92,63,12,True),line('Including Christian gnosticism',104,90),boundary,line('Do not use for historical periods; class in 274–279',170,170)])
            result=module.extract_document([page],'200.pdf')[0]
            self.assertIsNone(result['reason'])
            self.assertEqual(result['noteBoundary'],'following centered range')
        first=Page([line('929',44,63,12,True),line('Insignia',92,63,12,True),line('.9',64,110,10,True),line('Identification',104,110,10,True)])
        second=Page([line('>',44,63,12,True),line('930–990 History',104,63,12,True),line('Do not use; class in 911',170,100)])
        self.assertIsNone(module.extract_document([first,second],'900.pdf')[1]['reason'])

    def test_reviews_are_frozen_and_do_not_relax_unconditional_prohibitions(self):
        context='Do not use for an unrelated subset; class in 001. Class here the permitted topic'
        row={'number':'005.74','raw':'.74','caption':'Data files and databases','file':'000.pdf','pdfPage':14,'reason':'Discontinued, redirected, unassigned, or do-not-use entry'}
        review={'file':'000.pdf','pdfPage':14,'caption':row['caption'],'notation':'.74','contextSha256':hashlib.sha256(context.encode()).hexdigest(),'previousReason':row['reason'],'kind':'restricted-active','scope':'Permitted database work','note':'The unrelated subset is excluded.','lookup':'qualified','queries':['database management']}
        candidate=dict(row);module.reviewed_status(candidate,context,{'005.74':review})
        self.assertIsNone(candidate['reason']);self.assertEqual(candidate['review']['scope'],review['scope'])
        with self.assertRaises(ValueError):module.reviewed_status(dict(row),context+' changed',{'005.74':review})
        for forbidden in ['Do not use; class in 006','Number discontinued; class in 006','Do not use for classification']:
            bad={**review,'contextSha256':hashlib.sha256(forbidden.encode()).hexdigest()}
            with self.assertRaises(ValueError):module.reviewed_status(dict(row),forbidden,{'005.74':bad})
        unchanged=dict(row);module.reviewed_status(unchanged,context,{})
        self.assertEqual(unchanged['reason'],row['reason'])

    def test_residual_reviews_need_positive_evidence_and_table_reviews_need_a_table(self):
        row={'number':'005.75','raw':'.75','caption':'Specific types of data files and databases','file':'000.pdf','pdfPage':15,'reason':'Residual/hook heading; direct assignability needs manual review'}
        review={'file':'000.pdf','pdfPage':15,'caption':row['caption'],'notation':'.75','previousReason':row['reason'],'kind':'positive-inclusion','scope':'Named database types','note':'Use named types only.','lookup':'qualified','queries':[]}
        for context,allowed in [('Including relational databases',True),('See another class',False)]:
            r={**review,'contextSha256':hashlib.sha256(context.encode()).hexdigest()}
            if allowed:
                candidate=dict(row);module.reviewed_status(candidate,context,{'005.75':r});self.assertIsNone(candidate['reason'])
            else:
                with self.assertRaises(ValueError):module.reviewed_status(dict(row),context,{'005.75':r})
        context='Do not use; class in 005'
        r={**review,'kind':'embedded-table','contextSha256':hashlib.sha256(context.encode()).hexdigest()}
        with self.assertRaises(ValueError):module.reviewed_status(dict(row),context,{'005.75':r})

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
        self.assertEqual(data['schemaVersion'],2)
        self.assertEqual(data['rows'][0][:6],['006.3','Artificial intelligence','.3',0,16,232])
        self.assertEqual(data['rows'][0][7],6)
        self.assertEqual(data['rows'][0][8],['AI'])


if __name__=='__main__':unittest.main()
