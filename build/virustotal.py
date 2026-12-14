# Manda os instaladores de uma versão pro VirusTotal, espera a análise e escreve o resultado
# (quantos antivírus reclamaram + link) na página da versão no GitHub.
#
# Roda sozinho no fim do build (.github/workflows/lancar.yml). Pra uma versão que já existe:
# Actions → "VirusTotal" → Run workflow → v0.1f.
#
# Uso: python build/virustotal.py v0.1f pasta-com-os-arquivos
# Precisa de VT_API_KEY (segredo do repositório) e GH_TOKEN (pra editar a Release).
# A API grátis deixa 4 pedidos por minuto, então ele vai devagar de propósito.

import hashlib, json, os, re, subprocess, sys, time, urllib.error, urllib.request, uuid

API = 'https://www.virustotal.com/api/v3'
CHAVE = os.environ.get('VT_API_KEY', '').strip()
INTERVALO = 16  # segundos entre pedidos (4 por minuto)
ESPERA_MAX = 20 * 60
INICIO, FIM = '<!-- virustotal -->', '<!-- /virustotal -->'
_ultimo = [0.0]


def pedir(url, dados=None, tipo=None):
    falta = _ultimo[0] + INTERVALO - time.time()
    if falta > 0:
        time.sleep(falta)
    for tentativa in range(5):
        _ultimo[0] = time.time()
        req = urllib.request.Request(url, data=dados, headers={'x-apikey': CHAVE, 'accept': 'application/json'})
        if tipo:
            req.add_header('content-type', tipo)
        try:
            with urllib.request.urlopen(req, timeout=900) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429 and tentativa < 4:  # cota do minuto: espera e tenta de novo
                time.sleep(65)
                continue
            raise SystemExit(f'VirusTotal respondeu {e.code}: {e.read()[:300]!r}')


def enviar(caminho):
    url = pedir(f'{API}/files/upload_url')['data']  # arquivo > 32 MB tem que ir por aqui
    limite = uuid.uuid4().hex
    nome = os.path.basename(caminho)
    corpo = (f'--{limite}\r\nContent-Disposition: form-data; name="file"; filename="{nome}"\r\n'
             f'Content-Type: application/octet-stream\r\n\r\n').encode() + open(caminho, 'rb').read() + f'\r\n--{limite}--\r\n'.encode()
    return pedir(url, corpo, f'multipart/form-data; boundary={limite}')['data']['id']


def main():
    # O Windows do GitHub imprime em cp1252, que não tem o ✅.
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if len(sys.argv) != 3:
        sys.exit('Uso: python build/virustotal.py v0.1f pasta')
    tag, pasta = sys.argv[1], sys.argv[2]
    if not CHAVE:
        print('Sem VT_API_KEY: pulando o VirusTotal.')
        return
    arquivos = sorted(f for f in os.listdir(pasta) if re.match(r'SatirIRC-.*\.(exe|zip)$', f))
    if not arquivos:
        sys.exit(f'Nenhum instalador em {pasta}')

    analises = {}
    for f in arquivos:
        caminho = os.path.join(pasta, f)
        sha = hashlib.sha256(open(caminho, 'rb').read()).hexdigest()
        print(f'enviando {f} ({os.path.getsize(caminho) / 1048576:.1f} MB)', flush=True)
        analises[f] = {'sha': sha, 'id': enviar(caminho), 'stats': None}

    limite_tempo = time.time() + ESPERA_MAX
    while time.time() < limite_tempo and any(a['stats'] is None for a in analises.values()):
        for f, a in analises.items():
            if a['stats'] is None:
                attr = pedir(f"{API}/analyses/{a['id']}")['data']['attributes']
                if attr.get('status') == 'completed':
                    a['stats'] = attr.get('stats', {})
                    print(f"pronto {f}: {a['stats']}", flush=True)

    linhas = [INICIO, '## VirusTotal', '', '| Arquivo | Resultado |', '|---|---|']
    for f, a in analises.items():
        link = f"https://www.virustotal.com/gui/file/{a['sha']}"
        s = a['stats']
        if s is None:
            res = f'[ainda analisando]({link})'
        else:
            ruins = s.get('malicious', 0) + s.get('suspicious', 0)
            total = ruins + s.get('undetected', 0) + s.get('harmless', 0)
            res = f'[{ruins} de {total} antivírus reclamaram]({link})' + (' ✅' if ruins == 0 else ' ⚠️')
        linhas.append(f'| {f} | {res} |')
    linhas.append(FIM)
    bloco = '\n'.join(linhas)

    corpo = subprocess.run(['gh', 'release', 'view', tag, '--json', 'body', '--jq', '.body'],
                           check=True, capture_output=True, text=True, encoding='utf-8').stdout.rstrip()
    if INICIO in corpo and FIM in corpo:
        corpo = corpo[:corpo.index(INICIO)] + bloco + corpo[corpo.index(FIM) + len(FIM):]
    else:
        corpo = corpo + '\n\n' + bloco
    notas = os.path.join(pasta, 'notas-vt.md')
    open(notas, 'w', encoding='utf-8').write(corpo + '\n')
    subprocess.run(['gh', 'release', 'edit', tag, '--notes-file', notas], check=True)
    print(bloco)


if __name__ == '__main__':
    main()
