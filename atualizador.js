// Atualizador do SatirIRC: pergunta pro satirismo.org/baixar/versao.json se saiu versão nova
// do MESMO tipo deste app (instalado, portátil, Mac M ou Mac Intel), baixa, confere o SHA-256
// e troca. Quem decide é a pessoa: atualizar, depois ou pular aquela versão (isso é na página).
//
// Por tipo:
//   win       roda o instalador novo (NSIS) com --updated --force-run: ele troca e reabre o app.
//   portatil  um PowerShell escondido espera o .exe soltar, copia o novo por cima e reabre.
//   mac_*     um sh espera o app fechar, troca o SatirIRC.app, tira a quarentena, reabre.
const { app, ipcMain, shell } = require('electron');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
// Textos que a pessoa vê: traduzidos pelo main.js (global.SatirTx), se ele já tiver carregado.
const Tx = (s, ...v) => (global.SatirTx ? global.SatirTx(s, ...v) : (Array.isArray(s) && s.raw ? s.reduce((a, x, k) => a + x + (k < v.length ? v[k] : ''), '') : s));
const { spawn } = require('child_process');

const SITE = (process.env.SATIRIRC_SITE || 'https://satirismo.org').replace(/\/+$/, '');
const VERSAO = require('./package.json').versaoExibida;
const MAX_JSON = 64 * 1024;
const MAX_ARQUIVO = 400 * 1024 * 1024;
const PRIMEIRA_OLHADA_MS = Number(process.env.SATIRIRC_ATUALIZAR_ESPERA_MS || 15000);
const DE_TEMPOS_EM_TEMPOS_MS = 6 * 60 * 60 * 1000;

// "0.1b" < "0.1c" < "0.1" < "0.2". Letra no fim = beta daquela versão.
function partes(v) {
  const m = String(v || '').trim().match(/^(\d+(?:\.\d+)*)([a-z]*)$/i);
  return m ? { n: m[1].split('.').map(Number), s: m[2].toLowerCase() } : null;
}
function maisNova(a, b) {
  const x = partes(a), y = partes(b);
  if (!x || !y) return false;
  for (let i = 0; i < Math.max(x.n.length, y.n.length); i++) {
    const d = (x.n[i] || 0) - (y.n[i] || 0);
    if (d) return d > 0;
  }
  if (x.s === y.s) return false;
  if (!x.s) return true;
  if (!y.s) return false;
  return x.s.length !== y.s.length ? x.s.length > y.s.length : x.s > y.s;
}

function tipoDesteApp() {
  if (process.env.SATIRIRC_TIPO) return process.env.SATIRIRC_TIPO;   // testes
  if (!app.isPackaged) return null;                                     // rodando do código: não se atualiza
  if (process.platform === 'darwin') return process.arch === 'arm64' ? 'mac_arm' : 'mac_intel';
  if (process.platform === 'win32') return process.env.PORTABLE_EXECUTABLE_FILE ? 'portatil' : 'win';
  return null;
}

// O GitHub manda o arquivo de uma release pra outro endereço (o depósito dele): esses
// redirecionamentos a gente segue, e só eles.
const GITHUB = (process.env.SATIRIRC_GITHUB || 'https://github.com/zaro-me/satirirc').replace(/\/+$/, '');
const podeSeguir = (de, pra) => {
  try {
    const u = new URL(pra, de);
    if (process.env.SATIRIRC_GITHUB) return u.origin === new URL(GITHUB).origin;   // testes
    return u.protocol === 'https:' && /(^|\.)(github\.com|githubusercontent\.com)$/.test(u.hostname);
  } catch { return false; }
};

function pedir(url, { cabecalhos = {}, limite, seguir = 0 } = {}) {
  const mod = url.startsWith('https:') ? require('https') : require('http');
  return new Promise((resolve, reject) => {
    const req = mod.get(url, {
      headers: { 'User-Agent': `SatirIRC/${VERSAO}`, 'X-SatirIRC-Atualizar': VERSAO, ...cabecalhos },
      timeout: 30000,
    }, (res) => {
      const para = res.headers.location;
      if (seguir > 0 && res.statusCode >= 300 && res.statusCode < 400 && para && podeSeguir(url, para)) {
        res.resume();
        resolve(pedir(new URL(para, url).href, { cabecalhos, limite, seguir: seguir - 1 }));
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(res.statusCode >= 300 && res.statusCode < 400
          ? Tx('o site mandou pra outro lugar (a trava do e-mail não reconheceu o app)')
          : Tx`o site respondeu ${res.statusCode}`));
        return;
      }
      const total = Number(res.headers['content-length']) || 0;
      if (total > limite) { res.destroy(); reject(new Error(Tx('arquivo grande demais'))); return; }
      resolve({ res, total });
    });
    req.on('timeout', () => req.destroy(new Error(Tx('o site demorou demais pra responder'))));
    req.on('error', reject);
  });
}

async function lerVersoes() {
  const { res } = await pedir(`${SITE}/baixar/versao.json?_=${Date.now()}`, { limite: MAX_JSON });
  let texto = '';
  for await (const pedaco of res) {
    texto += pedaco;
    if (texto.length > MAX_JSON) throw new Error(Tx('versao.json grande demais'));
  }
  return JSON.parse(texto);
}

// O que o site tem pra este tipo de app, se for mais novo. null = nada novo (ou não dá pra saber).
async function procurar() {
  const tipo = tipoDesteApp();
  if (!tipo) return { atual: VERSAO, nada: true, motivo: Tx('rodando do código-fonte') };
  const v = await lerVersoes();
  const x = v && v[tipo];
  if (!x || typeof x !== 'object') return { atual: VERSAO, nada: true };
  const versao = String(x.versao || (tipo === 'win' ? v.versao : '') || '');
  if (!/^SatirIRC-[\w.-]+\.(exe|zip)$/.test(String(x.arquivo || '')) || !/^[0-9a-f]{64}$/.test(String(x.sha256 || ''))) {
    return { atual: VERSAO, nada: true };
  }
  if (!maisNova(versao, VERSAO)) return { atual: VERSAO, nada: true };
  let novidades = typeof x.novidades === 'string' ? x.novidades : (typeof v.novidades === 'string' && versao === v.versao ? v.novidades : '');
  // App em inglês: as novidades em inglês, quando o site tiver (versão velha do site não tem: fica o português).
  if (typeof global.SatirIdiomaAgora === 'function' && global.SatirIdiomaAgora() === 'en' && typeof x.novidades_en === 'string' && x.novidades_en) novidades = x.novidades_en;
  return { atual: VERSAO, versao, tipo, arquivo: x.arquivo, sha256: x.sha256, mb: x.mb, novidades: novidades.slice(0, 2000) };
}

async function baixar(info, aoAndar) {
  const pasta = path.join(os.tmpdir(), 'satirirc-atualizacao');
  fs.rmSync(pasta, { recursive: true, force: true });
  fs.mkdirSync(pasta, { recursive: true });
  const destino = path.join(pasta, info.arquivo);
  // Primeiro o satirismo.org; se ele recusar (trava do e-mail, fora do ar...), o mesmo arquivo
  // na página da versão no GitHub. Tanto faz de onde vem: o SHA-256 do versao.json confere.
  let r;
  try {
    r = await pedir(`${SITE}/baixar/${encodeURIComponent(info.arquivo)}`, { limite: MAX_ARQUIVO });
  } catch (e) {
    try {
      r = await pedir(`${GITHUB}/releases/download/v${encodeURIComponent(info.versao)}/${encodeURIComponent(info.arquivo)}`,
        { limite: MAX_ARQUIVO, seguir: 5 });
    } catch { throw e; }
  }
  const { res, total } = r;
  const h = crypto.createHash('sha256');
  const out = fs.createWriteStream(destino);
  let feito = 0, ultimo = 0;
  await new Promise((resolve, reject) => {
    res.on('data', (b) => {
      feito += b.length;
      if (feito > MAX_ARQUIVO) { res.destroy(new Error(Tx('arquivo grande demais'))); return; }
      h.update(b);
      if (Date.now() - ultimo > 200) { ultimo = Date.now(); aoAndar(feito, total); }
    });
    res.on('error', reject);
    out.on('error', reject);
    out.on('finish', resolve);
    res.pipe(out);
  });
  aoAndar(feito, total);
  if (h.digest('hex') !== info.sha256) {
    fs.rmSync(destino, { force: true });
    throw new Error(Tx('o arquivo chegou diferente do que o site anunciou (código de conferência não bate). Nada foi trocado'));
  }
  return destino;
}

const aspasPS = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const aspasSh = (s) => "'" + String(s).replace(/'/g, "'\\''") + "'";

// Roda um PowerShell "por fora" do app, nascido pelo WMI: o lançador do portátil derruba tudo
// o que o app abriu quando ele fecha. Por isso o script não herda o ambiente: as pastas do
// usuário (e as variáveis dos testes) vão escritas nele.
function powershellPorFora(pasta, corpo) {
  const script = path.join(pasta, 'trocar.ps1');
  const ambiente = Object.entries(process.env)
    .filter(([k]) => /^(APPDATA|LOCALAPPDATA|USERPROFILE|TEMP|TMP|SATIRIRC_\w+)$/i.test(k) && k !== 'SATIRIRC_ATUALIZAR_SECO')
    .map(([k, v]) => `$env:${k} = ${aspasPS(v)}`);
  fs.writeFileSync(script, [...ambiente, ...corpo].join('\r\n'), 'utf8');
  const linha = `powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "${script}"`;
  const lancar = path.join(pasta, 'lancar.ps1');
  fs.writeFileSync(lancar, [
    '$si = New-CimInstance -Namespace root/cimv2 -ClassName Win32_ProcessStartup -Property @{ ShowWindow = [uint16]0 } -ClientOnly',
    `$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = ${aspasPS(linha)}; ProcessStartupInformation = $si }`,
    'exit [int]$r.ReturnValue',
  ].join('\r\n'), 'utf8');
  return new Promise((resolve) => {
    const p = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', lancar], { stdio: 'ignore', windowsHide: true });
    const planoB = () => {   // sem WMI: do jeito simples
      spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', script],
        { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      resolve(true);
    };
    const t = setTimeout(() => { p.kill(); planoB(); }, 20000);
    p.on('error', () => { clearTimeout(t); planoB(); });
    p.on('exit', (codigo) => { clearTimeout(t); if (codigo === 0) resolve(true); else planoB(); });
  });
}

// Deixa o "trocador" rodando por fora; quem chamou fecha o app.
async function instalar(tipo, arquivo) {
  const pasta = path.dirname(arquivo);
  if (tipo === 'win') {
    // O instalador (NSIS) com --updated fecha o que sobrar do app, troca e reabre (--force-run).
    return powershellPorFora(pasta, [
      'Start-Sleep -Seconds 2',
      `Start-Process -FilePath ${aspasPS(arquivo)} -ArgumentList '--updated','--force-run'`,
    ]);
  }
  if (tipo === 'portatil') {
    const alvo = process.env.PORTABLE_EXECUTABLE_FILE;
    if (!alvo) throw new Error(Tx('não achei onde o portátil mora'));
    return powershellPorFora(pasta, [
      `$alvo = ${aspasPS(alvo)}`,
      `$novo = ${aspasPS(arquivo)}`,
      '$ok = $false',
      'for ($i = 0; $i -lt 120; $i++) {',
      '  try { Copy-Item -LiteralPath $novo -Destination $alvo -Force -ErrorAction Stop; $ok = $true; break }',
      '  catch { Start-Sleep -Milliseconds 500 }',
      '}',
      'Start-Process -FilePath $alvo',
      'if ($ok) { Remove-Item -LiteralPath $novo -Force -ErrorAction SilentlyContinue }',
    ]);
  }
  if (tipo === 'mac_arm' || tipo === 'mac_intel') {
    const exe = app.getPath('exe');
    const i = exe.indexOf('.app/');
    if (i < 0) throw new Error(Tx('não achei o SatirIRC.app'));
    const bundle = exe.slice(0, i + 4);
    const script = path.join(path.dirname(arquivo), 'trocar.sh');
    fs.writeFileSync(script, [
      '#!/bin/sh',
      `APP=${aspasSh(bundle)}`,
      `ZIP=${aspasSh(arquivo)}`,
      `while kill -0 ${process.pid} 2>/dev/null; do sleep 0.5; done`,
      'T=$(mktemp -d) || exit 1',
      'if ditto -x -k "$ZIP" "$T" && NOVO=$(find "$T" -maxdepth 2 -name SatirIRC.app -type d | head -1) && [ -n "$NOVO" ]; then',
      '  rm -rf "$APP.velho"',
      '  if mv "$APP" "$APP.velho" && ditto "$NOVO" "$APP"; then',
      '    xattr -cr "$APP"; codesign --force --deep --sign - "$APP" 2>/dev/null',
      '    rm -rf "$APP.velho"',
      '  else',
      '    rm -rf "$APP"; mv "$APP.velho" "$APP"',
      '  fi',
      'fi',
      'rm -rf "$T" "$ZIP"',
      'open "$APP"',
    ].join('\n'), { mode: 0o755 });
    spawn('/bin/sh', [script], { detached: true, stdio: 'ignore' }).unref();
    return true;
  }
  throw new Error(Tx('este tipo de app não se atualiza sozinho'));
}

function iniciar({ mandarPraPagina, sairDeVez }) {
  let ultimaOferecida = null;

  async function olhar(manual) {
    try {
      const r = await procurar();
      if (r.nada) {
        if (manual) mandarPraPagina('atualizacao:nada', { atual: VERSAO, motivo: r.motivo || '' });
        return;
      }
      if (!manual && ultimaOferecida === r.versao) return;   // "Depois": só pergunta de novo na próxima vez que abrir
      ultimaOferecida = r.versao;
      mandarPraPagina('atualizacao:tem', { ...r, manual: !!manual });
    } catch (e) {
      if (manual) mandarPraPagina('atualizacao:erro', { erro: e.message });
    }
  }

  ipcMain.on('atualizacao:procurar', () => olhar(true));
  ipcMain.handle('atualizacao:versao', () => VERSAO);
  ipcMain.handle('atualizacao:baixar-e-instalar', async (_e, info) => {
    try {
      const r = await procurar();                 // confere de novo no site: a página não escolhe arquivo
      if (r.nada || r.versao !== info.versao) return { erro: Tx('essa versão não está mais no site') };
      const arquivo = await baixar(r, (feito, total) => mandarPraPagina('atualizacao:andamento', { feito, total }));
      if (process.env.SATIRIRC_ATUALIZAR_SECO === '1') return { ok: true, seco: true, arquivo };
      await instalar(r.tipo, arquivo);
      setTimeout(sairDeVez, 600);
      return { ok: true };
    } catch (e) {
      return { erro: e.message, site: `${SITE}/` };
    }
  });

  setTimeout(() => olhar(false), PRIMEIRA_OLHADA_MS);
  setInterval(() => olhar(false), DE_TEMPOS_EM_TEMPOS_MS).unref();
}

module.exports = { iniciar, maisNova, VERSAO, SITE };
