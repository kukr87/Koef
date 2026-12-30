"""Refresh offline subdivisions after tools/world.py. Inputs: Unicode CLDR ru.xml en.xml and GeoNames admin1CodesASCII.txt."""
import json,sys,re,xml.etree.ElementTree as ET
from pathlib import Path
def dump(d):return json.dumps(d,ensure_ascii=False,separators=(',',':'))
def cldr(path):return {r.get('type'):r.text for r in ET.parse(path).iter('subdivision') if not r.get('alt')}
ru,en=map(cldr,sys.argv[1:3])
admin={l.split('\t')[0]:l.split('\t')[1] for l in open(sys.argv[3])}
p=Path('public/countries.js')
world=json.loads(p.read_text().split('const countries=')[1].splitlines()[0])
labels={}
for code,country in world.items():
 regions=country['regions']
 def clean(s):return re.sub(r'\s*\[[A-Z]+-\w+\]|\*','',s).strip()
 for iso,n in regions.items():
  key=iso.replace('-','').lower()
  n[1]=en.get(key,n[1])
  n[0]=ru.get(key,n[0] if re.search('[А-Яа-я]',n[0]) else n[1])
  n[:]=list(map(clean,n))
  n[:]=[re.sub('[¹²³⁴⁵⁶⁷⁸⁹]|, 2017','',v) for v in n]
  if iso=='ES-MC':n[0]='Регион Мурсия'
  if iso=='ES-MU':n[0]='Провинция Мурсия'
  if iso in 'EE-661 EE-714 EE-796 EE-899 EE-917'.split():
   n[0]+=' (волость)'
   n[1]+=' Parish'
  if iso=='EE-74':n[0]='Сааремаа (уезд)'
  replacements={'IT-34':'Венето','HU-VE':'Веспрем (медье)','EE-39':'Хийумаа (уезд)',
   'AR-B':'Буэнос-Айрес (провинция)','PE-LIM':'Лима (регион)','US-DC':'Вашингтон, округ Колумбия',
   'MX-MEX':'Мехико (штат)','IR-22':'Хормозган','IR-30':'Альборз','UG-116':'Накасеке',
   'UG-220':'Букво','UG-221':'Буталеджа','UG-315':'Амолатар','UG-317':'Доколо',
   'UG-319':'Кобоко','UG-417':'Ибанда'}
  if iso in replacements:n[0]=replacements[iso]
  if iso=='UG-219':n[0]='Букедеа'
  if iso=='UG-224':n[0]='Намутумба'
  if iso=='UG-416':n[0]='Булиса'
  if code=='IR':
   # CLDR still uses legacy Iranian province identifiers in some locales.
   i=int(iso[3:])
   n[0]='Центральный остан|Гилян|Мазендеран|Восточный Азербайджан|Западный Азербайджан|Керманшах|Хузестан|Фарс|Керман|Хорасан-Резави|Исфахан|Систан и Белуджистан|Курдистан|Хамадан|Чехармехаль и Бахтиария|Лурестан|Илам|Кохгилуйе и Бойерахмед|Бушир|Зенджан|Семнан|Йезд|Хормозган|Тегеран|Ардебиль|Кум|Казвин|Голестан|Северный Хорасан|Южный Хорасан|Альборз'.split('|')[i]
   n[1]='Markazi|Gilan|Mazandaran|East Azerbaijan|West Azerbaijan|Kermanshah|Khuzestan|Fars|Kerman|Razavi Khorasan|Isfahan|Sistan and Baluchestan|Kurdistan|Hamadan|Chaharmahal and Bakhtiari|Lorestan|Ilam|Kohgiluyeh and Boyer-Ahmad|Bushehr|Zanjan|Semnan|Yazd|Hormozgan|Tehran|Ardabil|Qom|Qazvin|Golestan|North Khorasan|South Khorasan|Alborz'.split('|')[i]
  if iso=='UG-331':n[:2]=['Оморо','Omoro']
  if iso=='EE-84':n[1]='Viljandi County'
  if iso in 'ES-LO ES-M ES-NA ES-O ES-PM ES-S ES-V'.split():n[0]+=' (провинция)'
  if code=='GN' and len(iso)==4:n[0]+=' (регион)'
  assert all(n)
 byname={n[1].casefold():n for n in regions.values()}
 labels[code]={}
 for suffix in {r[2] for r in json.load(open('public/cities-'+code+'.txt')) if r[2]}:
  name=admin.get(code+'.'+suffix,'')
  if not name:continue
  row=byname.get(name.casefold())
  if code=='BY':row=regions['BY-'+dict(zip('01 02 03 04 05 06 07'.split(),'BR HO HR HM MI MA VI'.split()))[suffix]]
  labels[code][suffix]=[name,row[0] if row else name]
p.write_text('// ISO 3166-2, Debian iso-codes LGPL-2.1+, Unicode CLDR (UNICODE-LICENSE.txt). tools/world.py + tools/regions292.py\nconst countries='+dump(world)+'\nif(typeof module!=="undefined")module.exports=countries\n')
Path('public/adminNames292.js').write_text('// GeoNames admin1CodesASCII (CC BY 4.0), Unicode CLDR (UNICODE-LICENSE.txt)\nconst adminNames292='+dump(labels)+'\n')
