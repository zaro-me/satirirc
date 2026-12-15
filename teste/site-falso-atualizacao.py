"""Site falso pro teste do atualizador: imita o satirismo.org/baixar depois do update-baixar.sh.

Uso: python teste/site-falso-atualizacao.py <pasta-com-instaladores> [porta]
  - /baixar/versao.json é montado na hora com o que tiver na pasta (igual o update-baixar.sh).
  - .exe/.zip sem o cabeçalho X-SatirIRC-Atualizar (nem o cookie): 302 pro site, igual a trava do Caddy.
  - MENTIR_SHA=1 anuncia um SHA-256 errado (pra testar a recusa).
  - TRAVA_VELHA=1 imita o Caddy de antes de 10/12: 302 até com o cabeçalho do app.
  - /releases/download/v<versão>/<arquivo> imita o GitHub: 302 pro /deposito/<arquivo>, que serve.
"""
import glob, hashlib, http.server, json, os, re, sys

PASTA = os.path.abspath(sys.argv[1])
PORTA = int(sys.argv[2]) if len(sys.argv) > 2 else 18777
TIPOS = {"win": "SatirIRC-Instalar-*.exe", "portatil": "SatirIRC-Portatil-*.exe",
         "mac_arm": "SatirIRC-Mac-AppleSilicon-*.zip", "mac_intel": "SatirIRC-Mac-Intel-*.zip"}


def versoes():
    v = {}
    for tipo, padrao in TIPOS.items():
        achados = sorted(glob.glob(os.path.join(PASTA, padrao)), key=os.path.getmtime)
        if not achados:
            continue
        novo = achados[-1]
        sha = hashlib.sha256(open(novo, "rb").read()).hexdigest()
        if os.environ.get("MENTIR_SHA") == "1":
            sha = "0" * 64
        x = {"arquivo": os.path.basename(novo), "mb": round(os.path.getsize(novo) / 1048576), "sha256": sha}
        m = re.search(r"-(\d[\w.]*)\.(exe|zip)$", novo)
        if m:
            x["versao"] = m.group(1)
            notas = os.path.join(PASTA, f"SatirIRC-novidades-{m.group(1)}.txt")
            if os.path.exists(notas):
                x["novidades"] = open(notas, encoding="utf-8").read().strip()[:2000]
            if tipo == "win":
                v["versao"] = m.group(1)
        v[tipo] = x
    return v


class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        print("[site]", self.command, self.path, "->", a[1] if len(a) > 1 else "", flush=True)

    def do_GET(self):
        caminho = self.path.split("?")[0]
        if caminho == "/baixar/versao.json":
            corpo = json.dumps(versoes()).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(corpo)))
            self.end_headers()
            self.wfile.write(corpo)
            return
        nome = os.path.basename(caminho)
        arq = os.path.join(PASTA, nome)
        if caminho.startswith("/releases/download/v") and os.path.isfile(arq):
            self.send_response(302)
            self.send_header("Location", f"http://127.0.0.1:{PORTA}/deposito/{nome}?token=x")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        deposito = caminho.startswith("/deposito/")
        if (caminho.startswith("/baixar/") or deposito) and nome.endswith((".exe", ".zip")) and os.path.isfile(arq):
            if not deposito and (not self.headers.get("X-SatirIRC-Atualizar") or os.environ.get("TRAVA_VELHA") == "1"):
                self.send_response(302)
                self.send_header("Location", "/?baixar=1")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            self.send_response(200)
            self.send_header("Content-Length", str(os.path.getsize(arq)))
            self.end_headers()
            with open(arq, "rb") as f:
                while True:
                    b = f.read(1 << 20)
                    if not b:
                        break
                    self.wfile.write(b)
            return
        self.send_response(404)
        self.send_header("Content-Length", "0")
        self.end_headers()


print(f"[site] falso em http://127.0.0.1:{PORTA} servindo {PASTA}", flush=True)
http.server.ThreadingHTTPServer(("127.0.0.1", PORTA), H).serve_forever()
