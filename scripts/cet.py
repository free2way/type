"""python3 scripts/cet.py /path/to/ecdict.csv"""
import csv, sys
from pathlib import Path
# Reuse the installed translations for words shared between CET and IELTS.
words = {line.split('|')[0] for line in Path('src/ielts.txt').read_text().splitlines()}
with open(sys.argv[1],encoding='utf8') as source:
    selected = [row['word'] for row in csv.DictReader(source)
                if row['word'] in words and row['word'].isalpha()
                and ('cet4' in row['tag'] or 'cet6' in row['tag'])
                and 'gk' not in row['tag'] and 'zk' not in row['tag']]
print(len(selected))
Path('src/cet.txt').write_text(' '.join(selected)+'\n')
