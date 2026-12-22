"""Usage: python3 scripts/build-dictionary.py ecdict.csv en_US.txt"""
import csv, re, sys
from pathlib import Path

ipa = {w:p.split(',')[0].strip('/') for w,p in
       (line.rstrip().split('\t') for line in open(sys.argv[2], encoding='utf8'))}
# Entries with no US transcript, including British spellings and compounds.
extra = """account for|əˈkaʊnt fɔr
antonym|ˈæntənɪm
bedsit|ˈbedsɪt
booklist|ˈbʊklɪst
bring about|brɪŋ əˈbaʊt
carcase|ˈkɑrkəs
cd-rom|ˌsiːdiːˈrɑm
co-operation|koʊˌɑpəˈreɪʃən
coeducation|ˌkoʊedʒəˈkeɪʃən
combustible|kəmˈbʌstəbəl
defile|dɪˈfaɪl
despatch|dɪˈspætʃ
destine|ˈdestɪn
drop-out|ˈdrɑpaʊt
drowse|draʊz
enrolment|ɪnˈroʊlmənt
entreat|ɪnˈtriːt
first-aid|ˌfɜrst ˈeɪd
flavour|ˈfleɪvər
flourishment|ˈflɜrɪʃmənt
flyover|ˈflaɪoʊvər
fund-raising|ˈfʌndˌreɪzɪŋ
gaol|dʒeɪl
granary|ˈɡrænəri
helpline|ˈhelplaɪn
high-rise|ˈhaɪraɪz
inapt|ɪnˈæpt
instalment|ɪnˈstɔlmənt
invigilate|ɪnˈvɪdʒəleɪt
low-risk|ˌloʊˈrɪsk
maltreat|mælˈtriːt
manacle|ˈmænəkəl
meagre|ˈmiːɡər
memorise|ˈmeməraɪz
mischance|ˌmɪsˈtʃæns
non-drinker|ˌnɑnˈdrɪŋkər
nought|nɔt
offence|əˈfens
ohp|ˌoʊeɪtʃˈpiː
open-book|ˌoʊpənˈbʊk
paralyse|ˈpærəlaɪz
phone-in|ˈfoʊnɪn
photojournalism|ˌfoʊtoʊˈdʒɜrnəlɪzəm
postcode|ˈpoʊstkoʊd
postgraduate|ˌpoʊstˈɡrædʒuət
preposition|ˌprepəˈzɪʃən
psycholinguistics|ˌsaɪkoʊlɪŋˈɡwɪstɪks
reflectance|rɪˈflektəns
sceptical|ˈskeptɪkəl
second-hand|ˌsekəndˈhænd
self-discipline|ˌselfˈdɪsəplɪn
shoal|ʃoʊl
soundproof|ˈsaʊndpruːf
superintend|ˌsuːpərɪnˈtend
tumour|ˈtuːmər
unsocial|ʌnˈsoʊʃəl
up-to-date|ˌʌptəˈdeɪt
waggon|ˈwæɡən
water-clock|ˈwɔtərklɑk
water-proof|ˈwɔtərpruːf
water-skiing|ˈwɔtərˌskiːɪŋ
wollongong|ˈwʊlənɡɑŋ
wreathe|riːð"""
ipa.update(line.split('|') for line in extra.splitlines())
manual = set(re.findall(r'^([a-z]+)\|',Path('src/words.ts').read_text().split('const travel')[0],re.M))
more = 'allocate abstract appropriate establish incentive infrastructure extract integrate proportion relevant resource sector visible criterion dimension authority outcome participate evaluate framework legislation policy welfare priority migration transport habitat funding deforestation endangered greenhouse vegetation landfill ecosystem fossil efficiency urbanization suburb pedestrian congestion recycling sustainability glacier irrigation vulnerability domestication'.split()
rows = {r['word']:r for r in csv.DictReader(open(sys.argv[1],encoding='utf8')) if 'ielts' in r['tag'] or r['word'] in more}
selected = {w for w,r in rows.items() if 'ielts' in r['tag']}
assert len(selected)==5040
for w in more:
    if len(selected | manual)>=5080: break
    selected.add(w)
assert len(selected | manual)==5080
preferred = {w:(p,c) for w,p,c in (line.split('|') for line in Path('scripts/definitions.txt').read_text().splitlines())}
lines=[]
for w in sorted(selected-manual, key=lambda w:(int(rows[w]['frq']) or 999999,w.lower())):
    r=rows[w]
    trans=next(x for x in r['translation'].split('\\n') if re.search('[一-龥]',x))
    m=re.match(r'^([a-z.]+\.)\s*',trans)
    pos=m[1] if m else ''
    cn=re.sub(r'^\[.*?\]\s*','',trans[m.end():] if m else trans)
    cn=re.sub(r'[(（]\s*[a-zA-Z]+\s*的?(名词)?复数(形式)?\s*[)）]', '', cn)
    cn='，'.join(re.split(r'[,，;；、]\s*',cn)[:3])
    pos,cn=preferred.get(w,(pos,cn))
    if len(cn)>22 and '，' in cn: cn=cn.split('，')[0]
    assert pos, (w,cn)
    assert re.search('[一-龥]',cn) and '|' not in cn, (w,cn)
    lines.append('|'.join([w,ipa[w.lower()],{'a.':'adj.','ad.':'adv.'}.get(pos,pos),cn,'']))
Path('src/ielts.txt').write_text('\n'.join(lines)+'\n')
print(len(lines)+len(manual))
