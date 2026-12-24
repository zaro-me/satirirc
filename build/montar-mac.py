# Monta o SatirIRC.app pro Mac a partir do Electron oficial, direto no Windows.
#
# O electron-builder se recusa a gerar app de Mac fora do Mac, e extrair o Electron
# de Mac no Windows quebra os atalhos (symlinks) do Electron.framework. Então a
# gente faz cirurgia no próprio .zip: copia as entradas como estão (com os symlinks
# intactos), troca o nome, o ícone e o Info.plist, e enfia o nosso código em
# Contents/Resources/app. Sai um .zip que o Finder do Mac abre normal.
#
# O app sai sem assinatura da Apple. No Mac é preciso rodar uma linha no Terminal
# (está no LEIA-ME que vai dentro do zip) pra o macOS deixar abrir.
#
# Uso: python build/montar-mac.py   (na pasta satirirc)
# Precisa do electron-vX-darwin-{arm64,x64}.zip em %LOCALAPPDATA%\electron\Cache\mac
# (ou na pasta de SATIRIRC_CACHE_MAC: o build automático do GitHub baixa pra lá)

import io, json, os, plistlib, re, sys, zipfile
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pacote = json.load(open(os.path.join(RAIZ, 'package.json'), encoding='utf-8'))
VERSAO_APP = pacote.get('versaoExibida', pacote['version'])  # vai no nome do zip e no LEIA-ME
VERSAO_PLIST = pacote['version'].split('-')[0]  # o macOS quer só números aqui
VERSAO_ELECTRON = json.load(open(os.path.join(RAIZ, 'node_modules', 'electron', 'package.json')))['version']
# No GitHub (build automático) a pasta vem em SATIRIRC_CACHE_MAC; no Windows, o cache do Electron.
CACHE = os.environ.get('SATIRIRC_CACHE_MAC') or os.path.join(os.environ.get('LOCALAPPDATA', ''), 'electron', 'Cache', 'mac')
SAIDA = os.path.join(RAIZ, 'dist')

ARQUITETURAS = {'arm64': 'AppleSilicon', 'x64': 'Intel'}
IDIOMAS = {'en', 'pt_BR', 'pt', 'Base'}
ARQUIVOS_DO_APP = ['main.js', 'preload.js', 'atualizador.js', 'satigames.js']  # + ui/ inteira

LEIA_ME = """SatirIRC {versao} pro Mac ({nome_arq})
==============================================

O app não tem a assinatura paga da Apple (US$ 99 por ano pra Tim Cook), então o
macOS vai dizer que ele "está danificado" ou que "não pode ser aberto". Não está.
Pra liberar, uma vez só:

1. Arraste o SatirIRC pra pasta Aplicativos.

2. Abra o Terminal (Cmd+Espaço, digite Terminal, Enter) e cole esta linha:

   xattr -cr /Applications/SatirIRC.app && codesign --force --deep --sign - /Applications/SatirIRC.app

   Aperte Enter. Não aparece nada, e é assim mesmo.

3. Abra o SatirIRC pelo Launchpad ou pela pasta Aplicativos. Pronto, pode
   apagar este LEIA-ME e o zip.

Se baixou a versão errada: Mac com chip M1, M2, M3, M4... é AppleSilicon.
Mac com processador Intel é Intel. Tá no menu  → Sobre Este Mac.

Coisas do Mac:
- A senha do apelido fica guardada no Chaveiro. Na primeira vez o macOS pode
  perguntar se o SatirIRC pode usar o Chaveiro: clique em "Sempre Permitir".
- O /np (tocando agora) lê o Spotify e o app Música. Na primeira vez o macOS
  pergunta se o SatirIRC pode controlar o player: clique em OK.
- Os atalhos Ctrl+1..9 também funcionam com Cmd+1..9.
"""


def icns():
    img = Image.open(os.path.join(RAIZ, 'build', 'icon.png')).convert('RGBA')
    if img.size[0] < 1024:
        img = img.resize((1024, 1024), Image.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, format='ICNS')
    return buf.getvalue()


def plist(original):
    p = plistlib.loads(original)
    p['CFBundleDisplayName'] = 'SatirIRC'
    p['CFBundleName'] = 'SatirIRC'
    p['CFBundleExecutable'] = 'SatirIRC'
    p['CFBundleIdentifier'] = pacote['build']['appId']
    p['CFBundleShortVersionString'] = VERSAO_APP
    p['CFBundleVersion'] = VERSAO_PLIST
    p['LSApplicationCategoryType'] = 'public.app-category.social-networking'
    p['NSAppleEventsUsageDescription'] = 'O SatirIRC pergunta pro Spotify ou pro Música o que está tocando, pro comando /np.'
    p['NSHumanReadableCopyright'] = 'satirismo.org'
    p.pop('ElectronAsarIntegrity', None)  # era do default_app.asar, que sai
    for k in ('NSBluetoothAlwaysUsageDescription', 'NSBluetoothPeripheralUsageDescription',
              'NSCameraUsageDescription', 'NSMicrophoneUsageDescription'):
        p.pop(k, None)
    return plistlib.dumps(p)


def nova_entrada(nome, modo=0o100644):
    zi = zipfile.ZipInfo(nome, date_time=(2026, 12, 2, 0, 0, 0))
    zi.create_system = 3  # Unix, pra o Finder respeitar as permissões
    zi.external_attr = modo << 16
    zi.compress_type = zipfile.ZIP_DEFLATED
    return zi


def montar(arq, nome_arq):
    origem = os.path.join(CACHE, f'electron-v{VERSAO_ELECTRON}-darwin-{arq}.zip')
    if not os.path.exists(origem):
        sys.exit(f'Falta {origem}')
    destino = os.path.join(SAIDA, f'SatirIRC-Mac-{nome_arq}-{VERSAO_APP}.zip')
    os.makedirs(SAIDA, exist_ok=True)
    icone = icns()
    with zipfile.ZipFile(origem) as zo, zipfile.ZipFile(destino, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zd:
        for info in zo.infolist():
            n = info.filename
            if not n.startswith('Electron.app/'):
                continue  # LICENSE, version etc. ficam de fora
            if n == 'Electron.app/Contents/Resources/default_app.asar':
                continue
            # Só português e inglês (os outros ~50 idiomas do Chromium são peso morto).
            m = re.search(r'/([^/]+)\.lproj/', n)
            if m and m.group(1) not in IDIOMAS:
                continue
            dados = zo.read(info)
            novo = 'SatirIRC.app/' + n[len('Electron.app/'):]
            if n == 'Electron.app/Contents/MacOS/Electron':
                novo = 'SatirIRC.app/Contents/MacOS/SatirIRC'
            elif n == 'Electron.app/Contents/Info.plist':
                dados = plist(dados)
            elif n == 'Electron.app/Contents/Resources/electron.icns':
                dados = icone
            zi = zipfile.ZipInfo(novo, date_time=info.date_time)
            zi.create_system = info.create_system
            zi.external_attr = info.external_attr  # guarda modo de execução e symlink
            zi.compress_type = zipfile.ZIP_STORED if info.filename.endswith('/') else zipfile.ZIP_DEFLATED
            zd.writestr(zi, dados)

        # O nosso código, solto em Resources/app (o Electron carrega sozinho).
        base = 'SatirIRC.app/Contents/Resources/app/'
        pj = {k: pacote[k] for k in ('name', 'productName', 'version', 'versaoExibida', 'description', 'main', 'author')}
        zd.writestr(nova_entrada(base + 'package.json'), json.dumps(pj, ensure_ascii=False, indent=2))
        for f in ARQUIVOS_DO_APP:
            zd.writestr(nova_entrada(base + f), open(os.path.join(RAIZ, f), 'rb').read())
        for pasta, _, arquivos in os.walk(os.path.join(RAIZ, 'ui')):
            for f in sorted(arquivos):
                caminho = os.path.join(pasta, f)
                rel = os.path.relpath(caminho, RAIZ).replace(os.sep, '/')
                zd.writestr(nova_entrada(base + rel), open(caminho, 'rb').read())

        zd.writestr(nova_entrada('LEIA-ME ANTES DE ABRIR.txt'),
                    LEIA_ME.format(versao=VERSAO_APP, nome_arq=nome_arq).encode('utf-8'))
    print(destino, round(os.path.getsize(destino) / 1e6, 1), 'MB')


if __name__ == '__main__':
    for arq, nome in ARQUITETURAS.items():
        montar(arq, nome)
