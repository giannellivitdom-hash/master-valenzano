# Legge il PDF FIN "gare individuali" in tempi-base/ e aggiorna i tempi base in punti.js.
# Se qualcosa non torna si ferma con un errore e punti.js resta com'era.
import re, json, glob, subprocess, sys

STILI = {'STILE LIBERO': 'SL', 'DORSO': 'DO', 'RANA': 'RA', 'FARFALLA': 'FA', 'MISTI': 'MI'}
def stop(msg): sys.exit('ERRORE: ' + msg)

trovati = []
for f in glob.glob('tempi-base/*.pdf'):
    t = subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True, check=True).stdout
    anno = re.search(r'TEMPI BASE\s+(\d{4})-(\d{4})', t)
    if anno and 'GARE INDIVIDUALI' in t: trovati.append((anno.group(1) + '-' + anno.group(2), t))
if not trovati: stop('nessun PDF delle gare individuali in tempi-base/')
stagione, testo = max(trovati)

valori, vasca, gara, cat = {}, None, None, None
for riga in testo.splitlines():
    if 'VASCA LUNGA' in riga: vasca = '50'
    if 'VASCA CORTA' in riga: vasca = '25'
    g = re.match(r'\s*(\d+) (STILE LIBERO|DORSO|RANA|FARFALLA|MISTI)\s+M(\d+)', riga)
    if g: gara, cat = STILI[g.group(2)] + g.group(1), int(g.group(3))
    v = re.search(r'(?:^|\s)([FM])\s+(?:(\d+):)?(\d+)\.(\d+)\s+(\d+)\.(\d{3})\s*$', riga)
    if not v: continue
    sesso, m, s, c, a, b = v.groups()
    if sesso == 'F' and not g: stop('riga senza gara: ' + riga.strip())
    cent = int(a + b)
    if abs(int(m or 0) * 6000 + int(s) * 100 + int(c) - cent) > 1: stop('tempo e centesimi diversi: ' + riga.strip())
    if 20 <= cat <= 75: valori[(vasca, sesso, gara, cat)] = cent

js = open('punti.js', encoding='utf-8').read()
m = re.search(r'const TB=(\{.*?\});', js, re.S)
if not m: stop('non trovo i tempi base in punti.js')
vecchi = json.loads(re.sub(r'([{,]\s*)(\w+):', r'\1"\2":', m.group(1)))

cambiati, blocchi = 0, []
for v, sessi in vecchi.items():
    parti = []
    for s, gare in sessi.items():
        righe = []
        for k, prima in gare.items():
            nuovi = [valori.get((v, s, k, c)) for c in range(20, 80, 5)]
            if None in nuovi: stop(f'mancano tempi: vasca {v}, {s}, {k}')
            if any(abs(n - p) > p * 0.10 for n, p in zip(nuovi, prima)): stop(f'valore anomalo: vasca {v}, {s}, {k}')
            cambiati += sum(n != p for n, p in zip(nuovi, prima))
            righe.append(k + ':[' + ','.join(map(str, nuovi)) + ']')
        parti.append(s + ':{' + ','.join(righe) + '}')
    blocchi.append(v + ':{' + ',\n'.join(parti) + '}')

print(f'Stagione {stagione}: {cambiati} valori cambiati')
if cambiati:
    js = js[:m.start()] + 'const TB={\n' + ',\n'.join(blocchi) + '};' + js[m.end():]
    js = re.sub(r'(Tempi base FIN Master )\d{4}-\d{4}', r'\g<1>' + stagione, js)
    open('punti.js', 'w', encoding='utf-8').write(js)
