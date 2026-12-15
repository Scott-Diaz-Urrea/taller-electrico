import sys,re,subprocess
def filas(p):
    if open(p,'rb').read(4)==b'%PDF':
        t=subprocess.run(['pdftotext','-layout',p,'-'],capture_output=True,timeout=120).stdout.decode('utf-8','replace')
        for l in t.split('\n'):
            if l.strip(): yield re.split(r'\s{2,}',l.strip())
    elif p.endswith('.csv'):
        for l in open(p,encoding='latin-1'): yield [x.strip() for x in re.split('[;,\t]',l) if x.strip()]
    elif p.endswith(('.xls','.xlsb')) and open(p,'rb').read(2)!=b'PK' or p.endswith('.xlsb'):
        sys.path.append('libs'); import pandas
        for h in pandas.read_excel(p,sheet_name=None,header=None,dtype=str,engine='pyxlsb' if p.endswith('.xlsb') else 'xlrd').values():
            for r in h.itertuples(index=False):
                r=[str(x).strip() for x in r if x==x and x is not None]
                if r: yield r
    else:
        if p.endswith('.xls'): p=open(p,'rb')
        import openpyxl
        w=openpyxl.load_workbook(p,read_only=True,data_only=True)
        for h in w:
            for r in h.iter_rows(values_only=True):
                r=[str(x).strip() for x in r if x is not None]
                if r: yield r
if __name__=='__main__':
    for p in sys.argv[1:]:
        x=list(filas(p)); print(p,len(x))
        for r in x[:6]: print('  ',[re.sub(r'([A-Z0-9]{11})[A-Z0-9]{6}\b',r'\1······',c) for c in r][:8])
