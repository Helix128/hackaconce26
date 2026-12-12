import csv,glob,collections as C
import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
D={}
for f in sorted(glob.glob('*.csv')):
    y=int(f[:4]); D[y]=list(csv.DictReader(open(f,encoding='utf-8-sig'),delimiter=';'))
NIV={'1':'parvularia','2':'basica','4':'especial','5':'media HC','7':'media TP','0':'sin dato','3':'basica adultos','6':'media adultos','8':'media TP adultos'}
def ene_sep(rows): return [r for r in rows if int(r['DEN_MES_CREACION'])<=9]
print("== A. ene-sep por nivel del afectado, todas las denuncias")
for y in range(2022,2027):
    r=ene_sep(D[y]); c=C.Counter(NIV.get(x['AFEC_COD_ENSE2'],x['AFEC_COD_ENSE2']) for x in r)
    print(y,len(r),dict(c.most_common()))
print("== B. ene-sep, convivencia, por nivel")
for y in range(2022,2027):
    r=[x for x in ene_sep(D[y]) if x['DEN_AMBITO']=='CONVIVENCIA']; c=C.Counter(NIV.get(x['AFEC_COD_ENSE2']) for x in r)
    print(y,len(r),dict(c.most_common(5)))
def sub(rows,key): return [x for x in rows if key in x['DEN_SUBTEMA'].upper() or key in x['DEN_TEMA'].upper()]
print("== C. basica ene-sep: temas top 2025 vs 2026")
for y in (2025,2026):
    r=[x for x in ene_sep(D[y]) if x['AFEC_COD_ENSE2']=='2']
    print(y,len(r),C.Counter(x['DEN_TEMA'] for x in r).most_common(6))
print("== D. basica ene-sep: subtemas de maltrato y connotacion sexual")
for y in (2023,2024,2025,2026):
    r=[x for x in ene_sep(D[y]) if x['AFEC_COD_ENSE2']=='2']
    print(y,C.Counter(x['DEN_SUBTEMA'][:70] for x in r if x['DEN_TEMA'].startswith('SITUACIONES DE CONNOT')).most_common(6))
print("== E. ciberbullying (flag=1) por nivel, ene-sep")
for y in range(2022,2027):
    r=[x for x in ene_sep(D[y]) if x['DEN_CIBERBULLYING']=='1']; c=C.Counter(NIV.get(x['AFEC_COD_ENSE2']) for x in r)
    print(y,len(r),dict(c.most_common(4)))
print("== F. connotacion sexual por nivel, ene-sep")
for y in range(2022,2027):
    r=[x for x in ene_sep(D[y]) if x['DEN_TEMA'].startswith('SITUACIONES DE CONNOT')]; c=C.Counter(NIV.get(x['AFEC_COD_ENSE2']) for x in r)
    print(y,len(r),dict(c.most_common(4)))
print("== G. basica: sexo afectado y quien denuncia, 2025 completo")
r=[x for x in D[2025] if x['AFEC_COD_ENSE2']=='2']
print(len(r),'sexo',C.Counter(x['AFEC_SEXO'] for x in r),'denunciante',C.Counter(x['DEN_TIPO'] for x in r).most_common(4))
print("== H. basica, maltrato entre est. por sexo afectado 2025 y canal/mes")
e=[x for x in r if 'ENTRE ESTUDIANTES' in x['DEN_SUBTEMA'].upper()]
print(len(e),C.Counter(x['AFEC_SEXO'] for x in e),'ciberbull',C.Counter(x['DEN_CIBERBULLYING'] for x in e))
print("== I. ciberbullying en entre-estudiantes: % por nivel 2025")
for n in ('2','5','7'):
    k=[x for x in D[2025] if 'ENTRE ESTUDIANTES' in x['DEN_SUBTEMA'].upper() and x['AFEC_COD_ENSE2']==n]
    print(NIV[n],len(k),sum(x['DEN_CIBERBULLYING']=='1' for x in k), round(100*sum(x['DEN_CIBERBULLYING']=='1' for x in k)/len(k),1))
print("== J. serie anual basica entre estudiantes + ciber (2022-2025) y %")
for y in range(2022,2026):
    k=[x for x in D[y] if 'ENTRE ESTUDIANTES' in x['DEN_SUBTEMA'].upper() and x['AFEC_COD_ENSE2']=='2']
    print(y,len(k),sum(x['DEN_CIBERBULLYING']=='1' for x in k))
print("== K. connotacion sexual en basica por anio (completo)")
for y in range(2022,2026):
    k=[x for x in D[y] if x['DEN_TEMA'].startswith('SITUACIONES DE CONNOT') and x['AFEC_COD_ENSE2']=='2']
    print(y,len(k))
