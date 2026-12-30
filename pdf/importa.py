# Legge i PDF dei risultati e AGGIUNGE a dati.js i tempi che mancano.
# Non cancella e non modifica mai i tempi gia presenti: le differenze le segnala.
import re, json, glob, os, subprocess, unicodedata, collections

# PDF con data mancante o diversa da quella del meeting nel sito
DATE = {'13 TROFEO PAOLO PINTO 50m 2025': '2025-05-04',
        'CAMPIONATO REGIONALE NUOTO MASTER puglia 2025': '2025-02-23',
        'DONATO PARADISO 50m 2025': '2025-06-06'}
ST = {'stile': 'SL', 'farfalla': 'FA', 'delfino': 'FA', 'dorso': 'DO', 'rana': 'RA', 'misti': 'MI', 'misto': 'MI'}
EV = re.compile(r'(?<![x\d])\b(50|100|200|400|800|1500)\s*m?\s+(stile|farfalla|delfino|dorso|rana|misti|misto)', re.I)
TEMPO = re.compile(r"(?<![\d.,:'])(?:(\d{1,2})[:'])?(\d{1,2})\.(\d\d)(?!\d)")
MESI = 'gen feb mar apr mag giu lug ago set ott nov dic'.split()

def norm(t):
    t = ' '.join(unicodedata.normalize('NFKD', t).upper().split())
    return re.sub(r'TAGARIELLO GIUSEPPINA( A\.| ANTONIA| ANT(?= ))', 'TAGARIELLO GIUSEPPINA ANTONIA', t)

def blocco(s, inizio, fine):
    i = s.index(inizio) + len(inizio) - 1
    return i, s.index(fine, i)

def data(testo):
    h = testo[:1500].lower()
    m = re.search(r'(\d{1,2})[/.](\d{1,2})[/.](20\d\d)', h)
    if m: return f'{m[3]}-{int(m[2]):02}-{int(m[1]):02}'
    m = re.search(r'(\d{1,2})\s+(%s)\w*\s+(20\d\d)' % '|'.join(MESI), h)
    if m: return f'{m[3]}-{MESI.index(m[2]) + 1:02}-{int(m[1]):02}'

def leggi(testo, nomi):
    gara, tempi, ignoti = None, {}, set()
    righe = testo.split('\n')
    for r, riga in enumerate(righe):
        if re.search(r'\d\s*x\s*\d{2}|staffetta', riga, re.I):
            gara = None
            continue
        m = EV.search(riga)
        if m: gara = ST[m[2].lower()] + m[1]
        u = norm(riga)
        if 'VALENZANO' not in norm(riga + ' ' + ''.join(righe[r + 1:r + 2])): continue
        if re.search(r'\b(SQ|NP|NF)\b', riga): continue
        t = [int(a or 0) * 6000 + int(b) * 100 + int(c) for a, b, c in TEMPO.findall(riga)]
        if not (gara and t): continue
        trovati = [i for n, i in nomi.items() if n + ' ' in u or u.endswith(n)]
        for i in trovati: tempi[i, gara] = t[-1]
        nome = re.search(r"([A-Z][A-Z'’]+(?: [A-Z][A-Z'’]+)* [A-Z][A-Za-z'’]+)", riga)
        if not trovati and 'VALENZANO' in norm(riga) and nome:
            x = nome[1].upper()
            if 'VALENZANO' not in x and 'MASTER' not in x: ignoti.add(x)
    return tempi, ignoti

s = open('dati.js', encoding='utf-8').read()
a0, a1 = blocco(s, 'const A=[', ',\nM=[')
m0, m1 = blocco(s, 'M=[', ',\nR=[')
r0, r1 = blocco(s, 'R=[', ',N=[')
A, M, R = json.loads(s[a0:a1]), json.loads(s[m0:m1]), json.loads(s[r0:r1])
nomi = {norm(a['n']): i for i, a in enumerate(A)}

letti, titoli, note, fuori = collections.defaultdict(dict), {}, [], set()
pdf = collections.defaultdict(list)
for f in sorted(glob.glob('pdf/20*/*.pdf')):
    nome = os.path.basename(f)[:-4]
    testo = subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True).stdout
    tempi, ignoti = leggi(testo, nomi)
    fuori |= ignoti
    if not tempi: continue
    d = next((v for k, v in DATE.items() if k in nome), None) or data(testo)
    if not d:
        note.append(f'Data non trovata, PDF saltato: {nome}')
        continue
    letti[d].update(tempi)
    pdf[d].append(f.replace(os.sep, '/'))
    vasca = re.search(r'V\.\s*(25|50)\s*m|\b(50)m\b', testo[:1500] + ' ' + nome)
    titolo = next(' '.join(x.split()) for x in testo.split('\n') if x.strip())
    titoli.setdefault(d, (titolo, int(vasca[1] or vasca[2]) if vasca else None))

nuovi = link = 0
manuali = open('index.html', encoding='utf-8').read()
for d, tempi in sorted(letti.items()):
    j = next((k for k, m in enumerate(M) if m['d'] == d), None)
    if j is None:
        titolo, vasca = titoli[d]
        if not vasca:
            note.append(f'Vasca (25/50) non trovata, meeting del {d} saltato')
            continue
        M.append({'n': titolo, 'd': d, 'v': vasca})
        j = len(M) - 1
        note.append(f'NUOVO MEETING: {titolo}, {d}, vasca {vasca} m')
    presenti = {(a, e): t for a, m, e, t in R if m == j}
    for (i, e), t in tempi.items():
        if (i, e) not in presenti:
            R.append([i, j, e, t])
            nuovi += 1
            note.append(f"Aggiunto: {A[i]['n']} {e} {t / 100:.2f} s ({d})")
        elif presenti[i, e] != t:
            note.append(f"DA CONTROLLARE: {A[i]['n']} {e} {d}: sito {presenti[i, e] / 100:.2f}, PDF {t / 100:.2f}")
    # link nell'Archivio per i PDF non ancora elencati a mano in index.html
    for p in pdf[d]:
        if os.path.basename(p) not in manuali and p[4:] not in M[j].get('f', []):
            M[j].setdefault('f', []).append(p[4:])
            link += 1
            note.append(f'Link in Archivio: {p[4:]}')

if nuovi or link:
    R.sort(key=lambda x: (x[0], x[1], x[2]))
    s = (s[:m0] + json.dumps(M, ensure_ascii=False) + s[m1:r0]
         + json.dumps(R, ensure_ascii=False) + s[r1:])
    open('dati.js', 'w', encoding='utf-8').write(s)

if fuori:
    note.append('Atleti Valenzano non presenti nel sito (ignorati): ' + ', '.join(sorted(fuori)))

rapporto = f'Tempi aggiunti: {nuovi}\n' + '\n'.join('- ' + x for x in note)
print(rapporto)
if os.environ.get('GITHUB_STEP_SUMMARY'):
    open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8').write(rapporto + '\n')
