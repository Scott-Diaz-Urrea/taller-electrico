import json,urllib.request,urllib.parse,sys
def lote(items):
    d=urllib.parse.urlencode({'format':'json','data':';'.join(f'{v},{y}' for v,y in items)}).encode()
    r=urllib.request.Request('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVINValuesBatch/',d)
    return json.load(urllib.request.urlopen(r,timeout=90))['Results']
if __name__=='__main__':
    W='KMH KM8 KNA KND KNC JM1 JM3 3MZ JTD JTM JTE JTN MR0 3N1 3N6 JN1 JN8 MNT SJN JS2 JS3 MA3 JSA MAL LSJ KPT MMB 3G1 KL1 KL8 LSG MPA MNC 8AF 8AJ 3KP 3TM VF3 1FT LGW'.split()
    for y in (2012,2018):
        for x in lote([(w+'*****',y) for w in W]): print(y,x['VIN'],x['Make'],x['Model'],x['ErrorCode'],x['PossibleValues'][:170])
