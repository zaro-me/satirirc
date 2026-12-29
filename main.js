// SatirIRC: processo principal do Electron.
// Aqui só ficam as coisas que a página não pode fazer sozinha: abrir o socket TLS
// do IRC, guardar a config e a senha (cifrada pelo Windows), perguntar ao Windows o
// que está tocando e piscar a janela. Toda a lógica de IRC fica em ui/irc.js, que
// assim também serve pra uma futura versão web/iOS (é só trocar o transporte por WebSocket).

const { app, BrowserWindow, ipcMain, safeStorage, shell, powerMonitor, Notification, Menu, Tray, nativeImage, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const tls = require('tls');
const net = require('net');
const { execFile, spawnSync } = require('child_process');

// Variáveis de teste: permitem apontar o app pra um servidor falso sem mexer em nada.
const SERVIDOR = {
  host: process.env.SATIRIRC_HOST || 'irc.satirismo.org',
  porta: Number(process.env.SATIRIRC_PORTA || 6697),
  tls: process.env.SATIRIRC_TLS !== '0',
};
if (process.env.SATIRIRC_DADOS) app.setPath('userData', path.resolve(process.env.SATIRIRC_DADOS));

if (!app.requestSingleInstanceLock()) app.quit();

// No Windows o compositor acelerado reserva bastante memória mesmo com o IRC
// parado. SATIRIRC_GPU=1 permite voltar à aceleração em máquinas que precisem.
if (process.platform === 'win32' && process.env.SATIRIRC_GPU !== '1') app.disableHardwareAcceleration();

const atualizador = require('./atualizador');
const VERSAO = atualizador.VERSAO;
ipcMain.on('app:versao', (e) => { e.returnValue = VERSAO; });

let janela = null;
let socket = null;

const arquivoConfig = () => path.join(app.getPath('userData'), 'config.json');

function lerConfig() {
  try { return JSON.parse(fs.readFileSync(arquivoConfig(), 'utf8')); } catch { return {}; }
}
function salvarConfig(cfg) {
  fs.mkdirSync(path.dirname(arquivoConfig()), { recursive: true });
  fs.writeFileSync(arquivoConfig(), JSON.stringify(cfg, null, 2));
}

// Idioma da interface, decidido ANTES da página abrir (a página traduz enquanto monta):
// 1. o que a pessoa escolheu (Opções); 2. quem já usava o SatirIRC continua em português
// (tem config.json: ninguém troca de idioma sozinho numa atualização); 3. o idioma do sistema.
// SATIRIRC_IDIOMA força (testes).
function idiomaDaInterface() {
  const forcado = (process.env.SATIRIRC_IDIOMA || '').toLowerCase();
  if (forcado === 'pt' || forcado === 'en') return forcado;
  const cfg = lerConfig();
  if (cfg.idioma === 'pt' || cfg.idioma === 'en') return cfg.idioma;
  if (fs.existsSync(arquivoConfig())) return 'pt';
  const sistema = [...(app.getPreferredSystemLanguages ? app.getPreferredSystemLanguages() : []), app.getLocale()].filter(Boolean);
  return sistema.length && /^pt\b/i.test(sistema[0]) ? 'pt' : 'en';
}
let idiomaEscolhido = null;
const idiomaAgora = () => idiomaEscolhido || (app.isReady() ? (idiomaEscolhido = idiomaDaInterface()) : idiomaDaInterface());
ipcMain.on('app:idioma', (e) => { e.returnValue = idiomaAgora(); });
// Os textos daqui (bandeja, menu do Mac, erros) usam o mesmo dicionário da página: ui/lang/en.js.
let dicEN = null;
function Tx(s, ...v) {
  const tpl = Array.isArray(s) && s.raw;
  const chave = tpl ? s.join('{}') : s;
  let saida = chave;
  if (idiomaAgora() === 'en') {
    if (!dicEN) {
      try { const w = {}; new Function('window', fs.readFileSync(path.join(__dirname, 'ui', 'lang', 'en.js'), 'utf8'))(w); dicEN = w.SatirEN || {}; } catch { dicEN = {}; }
    }
    if (typeof dicEN[chave] === 'string') saida = dicEN[chave];
  }
  if (!tpl) return saida;
  let i = 0;
  return saida.replace(/\{(\d*)\}/g, (_m, n) => { const x = n === '' ? v[i++] : v[Number(n)]; return x === undefined || x === null ? '' : String(x); });
}
global.SatirTx = Tx;
global.SatirIdiomaAgora = idiomaAgora;

const favicon = path.join(__dirname, 'ui', 'favicon.png');

function criarJanela() {
  janela = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 720,
    minHeight: 480,
    title: 'SatirIRC',
    backgroundColor: '#c0c0c0',
    icon: favicon,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      // Nos roteiros de teste a janela pode ficar atrás de outras; sem isso o Chromium
      // para de desenhar e os testes de arrastar falham à toa. O teste da bandeja
      // pode pedir o comportamento normal para receber visibilitychange.
      backgroundThrottling: !process.env.SATIRIRC_ROTEIRO || process.env.SATIRIRC_TESTE_VISIBILIDADE === '1',
    },
  });
  janela.setMenuBarVisibility(false);
  janela.loadFile(path.join(__dirname, 'ui', 'index.html'));

  // Link nenhum abre dentro do app: vai pro navegador de verdade.
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  janela.webContents.on('will-navigate', (e) => e.preventDefault());
  // A página não pede câmera, microfone, localização nem nada: nega tudo. (Também mantém o
  // WebRTC do P2P escondendo os IPs da rede de casa atrás de nomes .local.)
  const PERMITIDAS = new Set(['clipboard-sanitized-write', 'fullscreen']);
  janela.webContents.session.setPermissionRequestHandler((_wc, perm, ok) => ok(PERMITIDAS.has(perm)));
  janela.webContents.session.setPermissionCheckHandler((_wc, perm) => PERMITIDAS.has(perm));

  // Fechar com gente conectada: a página manda o QUIT de despedida (com a frase do
  // Satirismo) antes; se ela travar, fecha do mesmo jeito em 2 segundos.
  let podeFechar = false;
  janela.on('close', (e) => {
    // X com a bandeja ligada: some da tela e continua conectado. Sair de verdade é pelo
    // menu Arquivo → Sair ou pelo clique direito no bonequinho perto do relógio.
    if (!saindoDeVez && bandeja && lerConfig().fecharPraBandeja !== false) {
      e.preventDefault();
      janela.hide();
      avisarQueFoiPraBandeja();
      return;
    }
    if (podeFechar || !sockets.size) return;
    e.preventDefault();
    mandarPraPagina('app:vai-fechar');
    const w = janela;
    setTimeout(() => { podeFechar = true; if (w && !w.isDestroyed()) w.close(); }, 2000);
  });
  ipcMain.removeAllListeners('app:pode-fechar');
  ipcMain.on('app:pode-fechar', () => {
    setTimeout(() => { podeFechar = true; if (janela && !janela.isDestroyed()) janela.close(); }, 450);
  });

  janela.on('closed', () => { janela = null; fecharTodos(Tx('janela fechada')); });
  janela.on('focus', limparRecado);
  janela.on('show', limparRecado);
  // Windows desligando ou trocando de usuário: não segura a janela na bandeja.
  janela.on('query-session-end', () => { saindoDeVez = true; });
  janela.on('session-end', () => { saindoDeVez = true; });

  if (process.env.SATIRIRC_ROTEIRO) rodarRoteiroDeTeste(process.env.SATIRIRC_ROTEIRO);
}

app.on('second-instance', () => mostrarJanela());

function mostrarJanela() {
  if (!janela) { criarJanela(); return; }
  if (janela.isMinimized()) janela.restore();
  janela.show();
  janela.focus();
}

// ---------------------------------------------------------------- bandeja (perto do relógio)
// Só no Windows (e Linux). No Mac quem faz esse papel é o Dock.

let bandeja = null;
let saindoDeVez = false;
let temRecado = false;
let iconeNormal, iconeRecado;

function criarBandeja() {
  if (process.platform === 'darwin' || bandeja) return;
  iconeNormal = nativeImage.createFromPath(favicon);
  iconeRecado = nativeImage.createFromPath(path.join(__dirname, 'ui', 'bandeja', 'bandeja-msg.png'));
  bandeja = new Tray(iconeNormal);
  bandeja.setToolTip('SatirIRC');
  bandeja.on('click', mostrarJanela);
  bandeja.on('double-click', mostrarJanela);
  bandeja.setContextMenu(Menu.buildFromTemplate([
    { label: Tx('Abrir o SatirIRC'), click: mostrarJanela },
    { type: 'separator' },
    { label: Tx('Sair de verdade'), click: sairDeVez },
  ]));
}

function marcarRecado(quem) {
  if (!bandeja) return;
  if (!temRecado) bandeja.setImage(iconeRecado);
  temRecado = true;
  bandeja.setToolTip(('SatirIRC: ' + quem).slice(0, 120));
}

function limparRecado() {
  if (!bandeja || !temRecado) return;
  temRecado = false;
  bandeja.setImage(iconeNormal);
  bandeja.setToolTip('SatirIRC');
}

// Na primeira vez que o X manda pra bandeja, avisa (senão a pessoa acha que fechou).
function avisarQueFoiPraBandeja() {
  const cfg = lerConfig();
  if (cfg.avisouBandeja) return;
  salvarConfig({ ...cfg, avisouBandeja: true });
  if (process.platform === 'win32') {
    bandeja.displayBalloon({
      iconType: 'info',
      title: Tx('O SatirIRC continua aqui'),
      content: Tx('Fechou a janela, mas segue conectado aqui no bonequinho. Pra sair de verdade: clique direito nele → Sair de verdade. (Dá pra mudar isso em Opções → Aparência.)'),
    });
  }
}

function sairDeVez() {
  saindoDeVez = true;
  if (janela && !janela.isDestroyed()) janela.close();
  else app.quit();
}
ipcMain.on('app:sair', sairDeVez);
// Trocar de idioma: fecha e abre de novo (a página traduz enquanto monta). O portátil roda de
// uma cópia temporária; reabre o .exe de verdade.
ipcMain.on('app:reiniciar', () => {
  const exe = process.env.PORTABLE_EXECUTABLE_FILE;
  app.relaunch(exe ? { execPath: exe, args: [] } : undefined);
  saindoDeVez = true;
  app.quit();
});
app.on('before-quit', () => { saindoDeVez = true; });
app.on('will-quit', () => { if (bandeja) { bandeja.destroy(); bandeja = null; } });

const NO_MAC = process.platform === 'darwin';

// No Mac a barra de menu do sistema é obrigatória, e sem os papéis de "Editar" o
// Cmd+C / Cmd+V nem funcionam. No Windows os menus são os do próprio app (estilo mIRC).
function montarMenuDoMac() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'SatirIRC', submenu: [
      { role: 'about', label: Tx('Sobre o SatirIRC') },
      { type: 'separator' },
      { role: 'hide', label: Tx('Ocultar o SatirIRC') },
      { role: 'hideOthers', label: Tx('Ocultar os outros') },
      { role: 'unhide', label: Tx('Mostrar tudo') },
      { type: 'separator' },
      { role: 'quit', label: Tx('Sair do SatirIRC') },
    ] },
    { label: Tx('Editar'), submenu: [
      { role: 'undo', label: Tx('Desfazer') },
      { role: 'redo', label: Tx('Refazer') },
      { type: 'separator' },
      { role: 'cut', label: Tx('Recortar') },
      { role: 'copy', label: Tx('Copiar') },
      { role: 'paste', label: Tx('Colar') },
      { role: 'selectAll', label: Tx('Selecionar tudo') },
    ] },
    { label: Tx('Janela'), submenu: [
      { role: 'minimize', label: Tx('Minimizar') },
      { role: 'zoom', label: Tx('Zoom') },
      { role: 'togglefullscreen', label: Tx('Tela cheia') },
    ] },
  ]));
}

app.whenReady().then(() => {
  if (NO_MAC) {
    montarMenuDoMac();
    app.setAboutPanelOptions({ applicationName: 'SatirIRC', applicationVersion: VERSAO, copyright: Tx('satirismo.org. Sem vírus, por enquanto.') });
  }
  if (process.platform === 'win32') app.setAppUserModelId('org.satirismo.satirirc');
  criarJanela();
  criarBandeja();
  const jogos = require('./satigames')(dados => mandarPraPagina('jogos:comando',dados), async nick => {
    if (!janela || janela.isDestroyed()) return false;
    const escolha = await dialog.showMessageBox({
      title:'SatirIRC • SatiGames', type:'question', buttons:['Permitir','Cancelar'], defaultId:1, cancelId:1,
      message:'Usar ' + nick + ' no SatiGames?',
      detail:'Só permita se acabou de escolher o programa no satirismo.org. O SatirIRC vai entrar no #satigames e combinar partidas com esse apelido.'
    });
    return escolha.response === 0;
  });
  ipcMain.on('jogos:evento',(e,dados)=>{
    if (e.sender !== janela?.webContents || !Array.isArray(dados)) return;
    if (dados[0]==='estado') jogos.estado(dados[1]);
    else jogos.receber(dados);
  });
  janela.webContents.on('did-start-navigation',()=>jogos.estado(null));
  janela.webContents.on('render-process-gone',()=>jogos.estado(null));
  app.on('before-quit',()=>{jogos.estado(null); jogos.servidor.close();});
  atualizador.iniciar({ mandarPraPagina, sairDeVez });
});
app.on('activate', () => { if (!janela) criarJanela(); else janela.show(); });
app.on('window-all-closed', () => app.quit());

// ---------------------------------------------------------------- IRC (transporte)
// Um socket por rede (id escolhido pela página). Assim dá pra ficar no Satirismo e,
// ao mesmo tempo, dar um rolê na BrasIRC.

const sockets = new Map();

function mandarPraPagina(canal, dados) {
  if (janela && !janela.isDestroyed()) janela.webContents.send(canal, dados);
}

function fecharSocket(id, motivo) {
  const s = sockets.get(id);
  if (!s) return;
  sockets.delete(id);
  s.removeAllListeners();
  s.on('error', () => {});
  s.destroy();
  mandarPraPagina('irc:estado', { id, estado: 'desconectado', motivo });
}
function fecharTodos(motivo) { for (const id of [...sockets.keys()]) fecharSocket(id, motivo); }

ipcMain.handle('irc:conectar', (_e, id, pedido = {}) => {
  id = String(id);
  fecharSocket(id, 'reconectando');
  // O servidor padrão pode ser trocado por variável de ambiente (testes).
  const padrao = pedido.padrao;
  const host = padrao && process.env.SATIRIRC_HOST ? SERVIDOR.host : String(pedido.host || SERVIDOR.host);
  const porta = padrao && process.env.SATIRIRC_HOST ? SERVIDOR.porta : Number(pedido.porta || 6697);
  const usaTls = padrao && process.env.SATIRIRC_HOST ? SERVIDOR.tls : pedido.tls !== false;
  let resto = '';
  const opcoes = { host, port: porta, servername: host, rejectUnauthorized: !pedido.inseguro };
  const s = usaTls ? tls.connect(opcoes) : net.connect(opcoes);
  sockets.set(id, s);
  s.setEncoding('utf8');
  s.setKeepAlive(true, 60000);

  s.on(usaTls ? 'secureConnect' : 'connect', () => {
    if (sockets.get(id) !== s) return;
    mandarPraPagina('irc:estado', { id, estado: 'conectado', servidor: host, verificado: usaTls ? s.authorized !== false : false, tls: usaTls });
  });
  s.on('data', (pedaco) => {
    if (sockets.get(id) !== s) return;
    resto += pedaco;
    if (resto.length > 1_000_000) resto = '';
    const linhas = resto.split(/\r?\n/);
    resto = linhas.pop();
    for (const linha of linhas) if (linha) mandarPraPagina('irc:linha', { id, linha });
  });
  s.on('error', (e) => {
    if (sockets.get(id) !== s) return;
    sockets.delete(id);
    mandarPraPagina('irc:estado', { id, estado: 'desconectado', motivo: traduzirErro(e), codigo: e.code });
  });
  s.on('close', () => {
    if (sockets.get(id) !== s) return;
    sockets.delete(id);
    mandarPraPagina('irc:estado', { id, estado: 'desconectado', motivo: Tx('o servidor fechou a conexão') });
  });
  return { host, porta };
});

ipcMain.on('irc:enviar', (_e, id, linha) => {
  const s = sockets.get(String(id));
  if (!s || typeof linha !== 'string') return;
  s.write(linha.replace(/[\r\n]+/g, ' ').slice(0, 4000) + '\r\n');
});

ipcMain.on('irc:desconectar', (_e, id) => fecharSocket(String(id), Tx('você saiu')));

function traduzirErro(e) {
  if (/CERT|SELF_SIGNED|UNABLE_TO_VERIFY|ALTNAME/.test(e.code || '')) return Tx('o certificado de segurança do servidor não confere');
  const mapa = {
    ENOTFOUND: Tx('não achei o servidor (sem internet?)'),
    ECONNREFUSED: Tx('o servidor recusou a conexão'),
    ECONNRESET: Tx('a conexão caiu'),
    ETIMEDOUT: Tx('o servidor não respondeu'),
    ENETUNREACH: Tx('sem rede'),
  };
  return mapa[e.code] || e.message || String(e);
}

// ---------------------------------------------------------------- config e senha

ipcMain.handle('cfg:ler', () => {
  const cfg = lerConfig();
  delete cfg.senhas;
  delete cfg.senhaCifrada;
  delete cfg.fservPasta;   // a pasta da FServ só muda pelo fserv:escolher
  return cfg;
});
ipcMain.handle('cfg:salvar', (_e, novo) => {
  const atual = lerConfig();
  const cfg = { ...atual, ...novo };
  if (atual.senhas) cfg.senhas = atual.senhas;
  if (atual.fservPasta) cfg.fservPasta = atual.fservPasta; else delete cfg.fservPasta;
  delete cfg.senhaCifrada;
  salvarConfig(cfg);
  return true;
});

// Senhas por rede, cifradas pelo Windows (DPAPI). Nunca voltam pra config "aberta".
function senhasDe(cfg) {
  const s = { ...(cfg.senhas || {}) };
  if (cfg.senhaCifrada && !s.satirismo) s.satirismo = cfg.senhaCifrada; // config da v0.1
  return s;
}
ipcMain.handle('senha:salvar', (_e, senha, rede = 'satirismo') => {
  const cfg = lerConfig();
  const senhas = senhasDe(cfg);
  if (!senha) delete senhas[rede];
  else if (safeStorage.isEncryptionAvailable()) senhas[rede] = 'dpapi:' + safeStorage.encryptString(senha).toString('base64');
  else senhas[rede] = 'puro:' + Buffer.from(senha, 'utf8').toString('base64');
  cfg.senhas = senhas;
  delete cfg.senhaCifrada;
  salvarConfig(cfg);
  return true;
});
ipcMain.handle('senha:ler', (_e, rede = 'satirismo') => {
  const c = senhasDe(lerConfig())[rede];
  if (!c) return null;
  try {
    if (c.startsWith('dpapi:')) return safeStorage.decryptString(Buffer.from(c.slice(6), 'base64'));
    if (c.startsWith('puro:')) return Buffer.from(c.slice(5), 'base64').toString('utf8');
  } catch { /* senha de outro usuário do Windows: esquece */ }
  return null;
});

// ---------------------------------------------------------------- sons do usuário
// Arquivos de áudio que a pessoa escolheu (modem, bipe, /som). Ficam numa pasta própria
// dentro dos dados do app; a página só conhece o nome.

const pastaSons = () => path.join(app.getPath('userData'), 'sons');
const EXT_SOM = /\.(mp3|wav|ogg|oga|m4a|aac|opus|flac|webm)$/i;
function nomeDeSom(nome) {
  const base = path.basename(String(nome || '')).replace(/[^\w.\- ()À-ÿ]/g, '_').slice(0, 80);
  return EXT_SOM.test(base) ? base : null;
}
// ---------------------------------------------------------------- fundo das conversas (imagem do usuário)
// Uma imagem só, em <dados>/fundo-meu. Volta pra página como data: URL (a página não lê disco).
const arquivoFundo = () => path.join(app.getPath('userData'), 'fundo-meu');
function tipoDaImagem(b) {
  if (b.length > 8 && b.readUInt32BE(0) === 0x89504e47) return 'image/png';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 6 && b.toString('ascii', 0, 4) === 'GIF8') return 'image/gif';
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}
ipcMain.handle('fundo:guardar', (_e, bytes) => {
  const buf = Buffer.from(bytes);
  if (buf.length > 8 * 1024 * 1024) return { erro: Tx('Imagem grande demais (máximo 8 MB).') };
  const tipo = tipoDaImagem(buf);
  if (!tipo) return { erro: Tx('Isso não parece imagem. Use PNG, JPG, GIF ou WEBP.') };
  fs.mkdirSync(path.dirname(arquivoFundo()), { recursive: true });
  fs.writeFileSync(arquivoFundo(), buf);
  return { url: `data:${tipo};base64,${buf.toString('base64')}` };
});
ipcMain.handle('fundo:ler', () => {
  try {
    const buf = fs.readFileSync(arquivoFundo());
    const tipo = tipoDaImagem(buf);
    return tipo ? { url: `data:${tipo};base64,${buf.toString('base64')}` } : null;
  } catch { return null; }
});

ipcMain.handle('sons:guardar', (_e, nome, bytes) => {
  const n = nomeDeSom(nome);
  if (!n) return { erro: Tx('Formato não suportado. Use mp3, wav, ogg, m4a, opus ou flac.') };
  const buf = Buffer.from(bytes);
  if (buf.length > 5 * 1024 * 1024) return { erro: Tx('Arquivo grande demais (máximo 5 MB). É bipe, não álbum.') };
  fs.mkdirSync(pastaSons(), { recursive: true });
  fs.writeFileSync(path.join(pastaSons(), n), buf);
  return { nome: n };
});
ipcMain.handle('sons:ler', (_e, nome) => {
  const n = nomeDeSom(nome);
  if (!n) return null;
  try { return fs.readFileSync(path.join(pastaSons(), n)); } catch { return null; }
});
ipcMain.handle('sons:listar', () => {
  try { return fs.readdirSync(pastaSons()).filter((f) => EXT_SOM.test(f)); } catch { return []; }
});
ipcMain.handle('sons:apagar', (_e, nome) => {
  const n = nomeDeSom(nome);
  if (n) try { fs.unlinkSync(path.join(pastaSons(), n)); } catch { /* já foi */ }
  return true;
});

// ---------------------------------------------------------------- conversas privadas guardadas
// Um .txt por pessoa em <dados>/conversas/<rede>/ (igual os logs do mIRC). Nada vai pro servidor.
const pastaConversas = () => path.join(app.getPath('userData'), 'conversas');
function arquivoConversa(rede, nome) {
  const limpa = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}_\-[\]{}^`.]/gu, '_').replace(/^\.+/, '_').slice(0, 64);
  const r = limpa(rede), n = limpa(nome);
  return r && n ? path.join(pastaConversas(), r, n + '.txt') : null;
}
ipcMain.on('conversas:anotar', (_e, rede, nome, linha) => {
  const f = arquivoConversa(rede, nome);
  if (!f || typeof linha !== 'string') return;
  try {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.appendFileSync(f, linha.replace(/[\r\n]+/g, ' ').slice(0, 4000) + '\r\n');
  } catch { /* disco cheio, pasta travada: a conversa segue sem guardar */ }
});
ipcMain.handle('conversas:ler', (_e, rede, nome, quantas = 40) => {
  const f = arquivoConversa(rede, nome);
  if (!f) return [];
  try {
    const tam = fs.statSync(f).size;
    const fd = fs.openSync(f, 'r');
    const ler = Math.min(tam, 64 * 1024);   // só o fim do arquivo, mesmo que tenha anos de conversa
    const buf = Buffer.alloc(ler);
    fs.readSync(fd, buf, 0, ler, tam - ler);
    fs.closeSync(fd);
    const ls = buf.toString('utf8').split(/\r?\n/).filter(Boolean);
    if (ler < tam) ls.shift();               // a primeira pode ter vindo cortada
    return ls.slice(-Math.max(1, Math.min(500, Number(quantas) || 40)));
  } catch { return []; }
});
ipcMain.on('conversas:abrir-pasta', () => {
  fs.mkdirSync(pastaConversas(), { recursive: true });
  shell.openPath(pastaConversas());
});

// ---------------------------------------------------------------- arquivos recebidos direto (P2P)
// Chegam em pedaços pelo WebRTC; vão direto pro disco (Downloads/SatirIRC), sem segurar na memória.
const pastaRecebidos = () => process.env.SATIRIRC_RECEBIDOS || path.join(app.getPath('downloads'), 'SatirIRC');
const recebendo = new Map();   // h -> { fd, parcial, final, bytes, max, hash }
let proximoH = 1;
// CON, NUL, COM1... são aparelhos no Windows, não arquivos.
const RESERVADO_NO_WINDOWS = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³]|conin\$|conout\$)(\.|$)/i;
function nomeLivre(pasta, nome) {
  let base = String(nome || 'arquivo')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '')   // os que invertem o texto
    .replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g, '_')
    .replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 120) || 'arquivo';
  if (RESERVADO_NO_WINDOWS.test(base)) base = '_' + base;
  const ext = path.extname(base), raiz = base.slice(0, base.length - ext.length);
  for (let i = 0; ; i++) {
    const n = i ? `${raiz} (${i})${ext}` : base;
    if (!fs.existsSync(path.join(pasta, n)) && !fs.existsSync(path.join(pasta, n + '.parcial'))) return path.join(pasta, n);
  }
}
ipcMain.handle('p2p:abrir', (_e, nome, tamanho) => {
  const max = Number(tamanho);
  if (!Number.isSafeInteger(max) || max <= 0) throw new Error(Tx('tamanho inválido'));
  if (recebendo.size >= 8) throw new Error(Tx('já tem 8 arquivos chegando ao mesmo tempo'));
  const pasta = pastaRecebidos();
  fs.mkdirSync(pasta, { recursive: true });
  // Não deixa ninguém lotar o seu disco: sobra pelo menos 1 GB livre depois do arquivo.
  let livre = Infinity;
  try { const s = fs.statfsSync(pasta); livre = s.bavail * s.bsize; } catch { /* sem como saber: deixa */ }
  if (livre - max < 1024 ** 3) throw new Error(Tx`não cabe no disco (${(max / 1024 ** 3).toFixed(1)} GB, e precisa sobrar 1 GB livre)`);
  const final = nomeLivre(pasta, nome);
  const parcial = final + '.parcial';
  const h = proximoH++;
  recebendo.set(h, { fd: fs.openSync(parcial, 'wx'), parcial, final, bytes: 0, max, hash: require('crypto').createHash('sha256') });
  return h;
});
ipcMain.on('p2p:escrever', (_e, h, bytes) => {
  const r = recebendo.get(h);
  if (!r || r.erro) return;
  const buf = Buffer.from(bytes);
  if (r.bytes + buf.length > r.max) { r.erro = true; return; }
  try { fs.writeSync(r.fd, buf); r.hash.update(buf); r.bytes += buf.length; } catch { r.erro = true; }
});
ipcMain.handle('p2p:fechar', (_e, h) => {
  const r = recebendo.get(h);
  if (!r) throw new Error(Tx('transferência desconhecida'));
  recebendo.delete(h);
  fs.closeSync(r.fd);
  if (r.erro || r.bytes !== r.max) { try { fs.unlinkSync(r.parcial); } catch {} throw new Error(Tx('arquivo incompleto')); }
  fs.renameSync(r.parcial, r.final);
  // "Veio da internet": o Windows avisa antes de abrir programa (SmartScreen), igual faz com download do navegador.
  if (process.platform === 'win32') try { fs.writeFileSync(r.final + ':Zone.Identifier', '[ZoneTransfer]\r\nZoneId=3\r\n'); } catch { /* disco que não é NTFS */ }
  return { caminho: r.final, bytes: r.bytes, sha256: r.hash.digest('hex') };
});
ipcMain.on('p2p:descartar', (_e, h) => {
  const r = recebendo.get(h);
  if (!r) return;
  recebendo.delete(h);
  try { fs.closeSync(r.fd); } catch {}
  try { fs.unlinkSync(r.parcial); } catch {}
});
ipcMain.on('p2p:mostrar', (_e, caminho) => {
  const p = path.resolve(String(caminho || ''));
  if (p.startsWith(path.resolve(pastaRecebidos()) + path.sep) && fs.existsSync(p)) shell.showItemInFolder(p);
});

// ---------------------------------------------------------------- FServ: a pasta que a pessoa compartilha
// Só leitura, servida daqui direto pro computador de quem pediu (pelo P2P). Quem está do outro
// lado manda um caminho relativo ("fotos/praia.jpg"); este pedaço garante que ele nunca saia da
// pasta escolhida: sem "..", sem atalho (symlink/junction), sem nome curto 8.3, sem ":" (os dados
// escondidos dentro do arquivo no NTFS), sem nome de aparelho (CON, NUL...), sem oculto nem de sistema.
// O caminho completo da pasta fica só aqui: pra página vai o nome dela, pra fora nem isso.
const FSERV_MAX_ITENS = 300;
const FSERV_MAX_NIVEIS = 8;
const ehWindows = process.platform === 'win32';
const fservLendo = new Map();   // h -> { fd, tamanho }
let proximoL = 1;
const mesmoCaminho = (a, b) => (ehWindows ? a.toLowerCase() === b.toLowerCase() : a === b);
const dentroDe = (raiz, p) => mesmoCaminho(p, raiz) || (ehWindows ? p.toLowerCase().startsWith(raiz.toLowerCase() + path.sep) : p.startsWith(raiz + path.sep));

function fservRaiz() {
  const p = lerConfig().fservPasta;
  if (!p) return null;
  try { const r = fs.realpathSync.native(p); if (fs.statSync(r).isDirectory()) return r; } catch { /* sumiu, pendrive fora... */ }
  return null;
}
// Um pedaço do caminho que veio de fora (ou um nome da pasta que vai pra fora).
function pedacoValido(n) {
  return typeof n === 'string' && n.length > 0 && n.length <= 200
    && !n.startsWith('.')                    // ".", "..", e os ocultos do Mac/Linux
    && !/[<>:"/\\|?*\x00-\x1f\x7f​-‏‪-‮⁠-⁩﻿]/.test(n)
    && !/^\s|[.\s]$/.test(n)                 // o Windows ignora ponto e espaço no fim: "a.txt." = "a.txt"
    && !RESERVADO_NO_WINDOWS.test(n);
}
// Ocultos e de sistema: o Node não enxerga esses atributos, então pergunta pro próprio Windows.
// O caminho vai no cwd, não no comando: nome de pasta com % ou & não vira comando nem variável.
// Se não der pra perguntar, não lista (melhor esconder tudo do que mostrar o que era oculto).
const escondidosCache = new Map();   // pasta -> { quando, nomes }
function escondidosEm(pasta) {
  if (!ehWindows) return new Set();
  const c = escondidosCache.get(pasta);
  if (c && Date.now() - c.quando < 30000) return c.nomes;
  const r = spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/u', '/c', 'dir /a:h /b & dir /a:s /b'], { cwd: pasta, windowsHide: true, timeout: 10000 });
  if (r.error || r.status === null) throw new Error(Tx('não consegui conferir os arquivos ocultos'));
  const nomes = new Set(r.stdout.toString('utf16le').split(/\r?\n/).map((x) => x.trim().toLowerCase()).filter(Boolean));
  if (escondidosCache.size > 300) escondidosCache.clear();
  escondidosCache.set(pasta, { quando: Date.now(), nomes });
  return nomes;
}
function fservResolver(rel) {
  const raiz = fservRaiz();
  if (!raiz) throw new Error('desligada');
  const s = String(rel ?? '');
  if (s.length > 1500) throw new Error(Tx('caminho inválido'));
  const pedacos = s.split('/').filter((x) => x !== '');
  if (pedacos.length > FSERV_MAX_NIVEIS) throw new Error(Tx('caminho inválido'));
  let atual = raiz;
  for (const n of pedacos) {
    if (!pedacoValido(n) || escondidosEm(atual).has(n.toLowerCase())) throw new Error(Tx('caminho inválido'));
    const prox = path.join(atual, n);
    let st;
    try { st = fs.lstatSync(prox); } catch { throw new Error(Tx('não existe')); }
    if (st.isSymbolicLink()) throw new Error(Tx('caminho inválido'));   // symlink e junction
    atual = prox;
  }
  // Segunda parede: o caminho de verdade tem que ser exatamente o que montamos (pega nome
  // curto 8.3 tipo ARQUIV~1, atalho que escapou do lstat) e ficar dentro da pasta.
  let real;
  try { real = fs.realpathSync.native(atual); } catch { throw new Error(Tx('não existe')); }
  if (!mesmoCaminho(real, atual) || !dentroDe(raiz, real)) throw new Error(Tx('caminho inválido'));
  return { raiz, alvo: real, pedacos };
}

ipcMain.handle('fserv:estado', () => {
  const raiz = fservRaiz();
  const guardada = lerConfig().fservPasta;
  return { ligada: !!raiz, pasta: raiz || guardada || '', nome: raiz ? path.basename(raiz) : '', sumiu: !!guardada && !raiz };
});
ipcMain.handle('fserv:escolher', async () => {
  let escolhida = process.env.SATIRIRC_ROTEIRO && process.env.SATIRIRC_TESTE_FSERV_PASTA;
  if (!escolhida) {
    const r = await dialog.showOpenDialog(janela, { title: Tx('Pasta da FServ (os outros só vão poder ler)'), properties: ['openDirectory'] });
    if (r.canceled || !r.filePaths[0]) return { cancelou: true };
    escolhida = r.filePaths[0];
  }
  let real;
  try { real = fs.realpathSync.native(escolhida); if (!fs.statSync(real).isDirectory()) throw 0; } catch { return { erro: Tx('Essa pasta não existe.') }; }
  if (path.parse(real).root === real) return { erro: Tx('Um disco inteiro, não. Cria uma pasta só pro que você quer compartilhar.') };
  const casa = app.getPath('home'), dados = app.getPath('userData');
  if (mesmoCaminho(real, casa) || dentroDe(real, casa)) return { erro: Tx('Sua pasta de usuário inteira, não (tem Documentos, Área de Trabalho, tudo). Cria uma pasta só pro que você quer compartilhar.') };
  if (dentroDe(real, dados) || dentroDe(dados, real)) return { erro: Tx('Essa pasta tem os dados do SatirIRC (senha cifrada, conversas). Escolhe outra.') };
  const cfg = lerConfig();
  cfg.fservPasta = real;
  salvarConfig(cfg);
  return { ligada: true, pasta: real, nome: path.basename(real) };
});
ipcMain.handle('fserv:desligar', () => {
  const cfg = lerConfig();
  delete cfg.fservPasta;
  salvarConfig(cfg);
  for (const [h, l] of fservLendo) { try { fs.closeSync(l.fd); } catch {} fservLendo.delete(h); }
  return true;
});
ipcMain.handle('fserv:listar', (_e, rel, maxBytes) => {
  const { alvo, pedacos } = fservResolver(rel);
  if (!fs.statSync(alvo).isDirectory()) throw new Error(Tx('não é pasta'));
  const esc = escondidosEm(alvo);
  const max = Number(maxBytes) > 0 ? Number(maxBytes) : Infinity;
  const itens = [];
  let grandes = 0;
  for (const d of fs.readdirSync(alvo, { withFileTypes: true })) {
    const n = d.name;
    if (!pedacoValido(n) || esc.has(n.toLowerCase()) || d.isSymbolicLink()) continue;
    if (d.isDirectory()) { if (pedacos.length < FSERV_MAX_NIVEIS) itens.push({ nome: n, pasta: true }); continue; }
    if (!d.isFile()) continue;
    let st;
    try { st = fs.statSync(path.join(alvo, n)); } catch { continue; }
    if (st.size <= 0) continue;
    if (st.size > max) { grandes++; continue; }
    itens.push({ nome: n, tamanho: st.size });
  }
  itens.sort((a, b) => (a.pasta === b.pasta ? a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }) : a.pasta ? -1 : 1));
  return { itens: itens.slice(0, FSERV_MAX_ITENS), total: itens.length, grandes };
});
ipcMain.handle('fserv:abrir', (_e, rel, maxBytes) => {
  const { alvo, pedacos } = fservResolver(rel);
  if (!pedacos.length) throw new Error(Tx('não é arquivo'));
  const st = fs.statSync(alvo);
  if (!st.isFile() || st.size <= 0) throw new Error(Tx('não é arquivo'));
  if (Number(maxBytes) > 0 && st.size > Number(maxBytes)) throw new Error(Tx('grande demais'));
  if (fservLendo.size >= 16) throw new Error(Tx('arquivos demais abertos'));
  const h = proximoL++;
  fservLendo.set(h, { fd: fs.openSync(alvo, 'r'), tamanho: st.size });
  return { h, nome: path.basename(alvo), tamanho: st.size };
});
ipcMain.handle('fserv:ler', (_e, h, pos, n) => {
  const l = fservLendo.get(h);
  if (!l) throw new Error(Tx('arquivo fechado'));
  pos = Number(pos); n = Math.min(Number(n), 1024 * 1024, l.tamanho - pos);
  if (!Number.isSafeInteger(pos) || pos < 0 || !(n > 0)) return new Uint8Array(0);
  const buf = Buffer.alloc(n);
  const lidos = fs.readSync(l.fd, buf, 0, n, pos);
  return new Uint8Array(buf.buffer, buf.byteOffset, lidos);
});
ipcMain.on('fserv:fechar', (_e, h) => {
  const l = fservLendo.get(h);
  if (!l) return;
  fservLendo.delete(h);
  try { fs.closeSync(l.fd); } catch {}
});

// ---------------------------------------------------------------- arquivos do IRC (satirismo.org/arq)
// O upload sai daqui (não da página), com o JWT que o Ergo assinou via EXTJWT.
const ARQUIVOS = (process.env.SATIRIRC_ARQUIVOS || 'https://satirismo.org').replace(/\/+$/, '');
const MAX_ENVIO = 5 * 1024 * 1024;
const ehLinkDeArquivo = (url) => typeof url === 'string' && url.startsWith(ARQUIVOS + '/arq/') && /^\/arq\/[a-z0-9]{12}\/[^/?#]+$/.test(url.slice(ARQUIVOS.length));

ipcMain.handle('arquivos:enviar', async (_e, nome, bytes, token) => {
  try {
    const buf = Buffer.from(bytes || []);
    if (!buf.length) return { erro: Tx('arquivo vazio') };
    if (buf.length > MAX_ENVIO) return { erro: Tx('grande demais (máximo 5 MB)') };
    const r = await fetch(`${ARQUIVOS}/arq/enviar?nome=${encodeURIComponent(String(nome || 'arquivo'))}`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + String(token || ''), 'Content-Type': 'application/octet-stream' },
      body: buf,
      signal: AbortSignal.timeout(180000),
    });
    let j = {};
    try { j = await r.json(); } catch { /* resposta sem JSON */ }
    if (!r.ok) return { erro: j.erro || Tx`o servidor de arquivos respondeu ${r.status}` };
    return j;
  } catch (e) {
    return { erro: e.name === 'TimeoutError' ? Tx('demorou demais (internet lenta?)') : Tx('não consegui falar com o servidor de arquivos') };
  }
});

// ---------------------------------------------------------------- feedback (botão Feedback)
// O print é da janela inteira, tirado ANTES da janela de feedback abrir. Vai pro
// satirismo.org/feedback/ (só o Zaro vê), com o JWT da conta se a pessoa estiver logada.
ipcMain.handle('feedback:print', async () => {
  if (!janela) return null;
  const img = await janela.webContents.capturePage();
  return img.toPNG();
});
ipcMain.handle('feedback:enviar', async (_e, d) => {
  try {
    const anexos = (Array.isArray(d && d.anexos) ? d.anexos : []).slice(0, 3).map((a) => ({ nome: String(a.nome || 'anexo').slice(0, 80), dados: Buffer.from(a.bytes || []) }));
    if (anexos.reduce((s, a) => s + a.dados.length, 0) > 10 * 1024 * 1024) return { erro: Tx('os arquivos juntos passam de 10 MB') };
    const corpo = JSON.stringify({
      nick: String(d.nick || '').slice(0, 40), tipo: String(d.tipo || 'outro'), texto: String(d.texto || '').slice(0, 4000),
      token: d.token ? String(d.token) : '', versao: VERSAO, so: `${process.platform === 'darwin' ? 'Mac' : process.platform === 'win32' ? 'Windows' : process.platform} ${require('os').release()}`,
      anexos: anexos.map((a) => ({ nome: a.nome, dados: a.dados.toString('base64') })),
    });
    const r = await fetch(`${atualizador.SITE}/feedback/enviar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-SatirIRC-Versao': VERSAO },
      body: corpo,
      signal: AbortSignal.timeout(120000),
    });
    let j = {};
    try { j = await r.json(); } catch { /* sem JSON */ }
    if (!r.ok) return { erro: j.erro || Tx`o site respondeu ${r.status}` };
    return j;
  } catch (e) {
    return { erro: e.name === 'TimeoutError' ? Tx('demorou demais (internet lenta?)') : Tx('não consegui falar com o satirismo.org') };
  }
});

// E-2K (SatiFlog + SatiCities): o portal já abriu pro público? Antes de abrir, só entra quem passou
// no jogo, então o app não oferece site grátis pra quem não vai conseguir entrar.
const E2K = (process.env.SATIRIRC_E2K || 'https://satirismo.org').replace(/\/+$/, '');
ipcMain.handle('e2k:aberto', async () => {
  try {
    const r = await fetch(E2K + '/e2k/aberto', { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.aberto === true ? { aberto: true, url: E2K } : null;
  } catch { return null; }
});

// Baixa um arquivo de áudio do satirismo.org/arq (pra ouvir aqui ou guardar em Meus sons).
async function baixarArquivo(url, max) {
  if (!ehLinkDeArquivo(url)) return { erro: Tx('esse link não é do satirismo.org/arq') };
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!r.ok) return { erro: r.status === 404 ? Tx('esse arquivo não existe mais (expirou?)') : Tx`erro ${r.status}` };
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > max) return { erro: Tx`grande demais (máximo ${Math.round(max / 1048576)} MB)` };
    return { buf, nome: decodeURIComponent(url.split('/').pop()) };
  } catch { return { erro: Tx('não consegui baixar') }; }
}
ipcMain.handle('arquivos:ouvir', async (_e, url) => {
  const r = await baixarArquivo(url, MAX_ENVIO);
  return r.erro ? r : { bytes: r.buf };
});
ipcMain.handle('arquivos:guardar-som', async (_e, url) => {
  const r = await baixarArquivo(url, 5 * 1024 * 1024);
  if (r.erro) return r;
  const n = nomeDeSom(r.nome);
  if (!n) return { erro: Tx('não é um formato de som (mp3, wav, ogg, m4a, opus, flac)') };
  fs.mkdirSync(pastaSons(), { recursive: true });
  fs.writeFileSync(path.join(pastaSons(), n), r.buf);
  return { nome: n };
});

// ---------------------------------------------------------------- firulas do sistema

// No Mac pergunta pro Spotify e pro Música (ou iTunes, nos Macs velhos) via AppleScript
// em JavaScript. Na primeira vez o macOS pede licença pra "controlar" o player.
const TOCANDO_NO_MAC = `
function run() {
  for (const nome of ['Spotify', 'Music', 'iTunes']) {
    try {
      const a = Application(nome);
      if (!a.running() || a.playerState() !== 'playing') continue;
      const t = a.currentTrack();
      return JSON.stringify({ titulo: t.name(), artista: t.artist(), album: t.album(), app: nome, tocando: true });
    } catch (e) {}
  }
  return 'null';
}`;

ipcMain.handle('tocando-agora', () => new Promise((resolve) => {
  if (NO_MAC) {
    execFile('osascript', ['-l', 'JavaScript', '-e', TOCANDO_NO_MAC], { timeout: 8000 }, (erro, saida) => {
      if (erro) return resolve(null);
      try { resolve(JSON.parse(saida.trim() || 'null')); } catch { resolve(null); }
    });
    return;
  }
  const script = app.isPackaged
    ? path.join(process.resourcesPath, 'tocando-agora.ps1')
    : path.join(__dirname, 'tocando-agora.ps1');
  execFile('powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script],
    { windowsHide: true, timeout: 8000 },
    (erro, saida) => {
      if (erro) return resolve(null);
      try { resolve(JSON.parse(saida.trim() || 'null')); } catch { resolve(null); }
    });
}));

ipcMain.handle('ocioso', () => powerMonitor.getSystemIdleTime());

// Fuso de verdade do sistema, em minutos a leste do UTC. O Chromium usa a tabela de
// fusos dele, que nem sempre conhece fuso que mudou há pouco (região que largou o horário
// de verão, por exemplo: o Chromium continua achando que ela muda o relógio).
// O .NET lê o registro do Windows, então pergunta pra ele. No Mac (e Linux) quem sabe é o
// `date +%z`, que usa o banco de fusos do sistema (atualizado pela Apple), não o do Chromium.
function fusoDoDate(saida) {
  const m = /^([+-])(\d{2})(\d{2})$/.exec(String(saida || '').trim());
  if (!m) return null;
  const n = (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]));
  return Math.abs(n) <= 14 * 60 ? n : null;
}
function perguntarFuso() {
  return new Promise((resolve) => {
    const doChromium = -new Date().getTimezoneOffset();
    if (process.platform !== 'win32') {
      const date = fs.existsSync('/bin/date') ? '/bin/date' : 'date';
      execFile(date, ['+%z'], { timeout: 5000, env: { ...process.env, LC_ALL: 'C' } }, (erro, saida) => {
        const n = erro ? null : fusoDoDate(saida);
        resolve(n === null ? doChromium : n);
      });
      return;
    }
    execFile('powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', '[int][TimeZoneInfo]::Local.GetUtcOffset([DateTime]::UtcNow).TotalMinutes'],
      { windowsHide: true, timeout: 8000 },
      (erro, saida) => {
        const n = parseInt(String(saida || '').trim(), 10);
        resolve(!erro && Number.isFinite(n) && Math.abs(n) <= 14 * 60 ? n : doChromium);
      });
  });
}
// Já pergunta na largada, pra resposta estar pronta quando a janela pedir.
let fusoGuardado = perguntarFuso();
ipcMain.handle('sistema:fuso', async () => {
  const n = await fusoGuardado;
  fusoGuardado = perguntarFuso(); // a próxima pergunta já sai atualizada
  return n;
});

ipcMain.on('abrir-link', (_e, url) => {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) shell.openExternal(url);
});

ipcMain.on('chamar-atencao', (_e, { titulo, corpo }) => {
  if (!janela || (janela.isVisible() && janela.isFocused())) return;
  if (janela.isVisible()) janela.flashFrame(true);
  marcarRecado(String(titulo));
  if (Notification.isSupported()) {
    const n = new Notification({ icon: favicon, title: String(titulo).slice(0, 80), body: String(corpo).slice(0, 200), silent: true });
    n.on('click', mostrarJanela);
    n.show();
  }
});

// ---------------------------------------------------------------- testes automáticos
// SATIRIRC_ROTEIRO=arquivo.js roda um roteiro de teste dentro da página e deixa ele tirar
// fotos da janela. Só existe com a variável ligada; o app normal nunca passa por aqui.

function rodarRoteiroDeTeste(arquivo) {
  const pastaFotos = path.resolve(process.env.SATIRIRC_FOTOS || 'fotos-teste');
  fs.mkdirSync(pastaFotos, { recursive: true });
  ipcMain.handle('teste:foto', async (_e, nome) => {
    const img = await janela.webContents.capturePage();
    const destino = path.join(pastaFotos, String(nome).replace(/[^\w-]/g, '_') + '.png');
    fs.writeFileSync(destino, img.toPNG());
    return destino;
  });
  // Mouse "de verdade": passa pelo Chromium igual um mouse físico, não é evento de mentirinha do DOM.
  ipcMain.handle('teste:mouse', async (_e, passos) => {
    for (const p of passos) {
      const botao = p.button || 'left';
      const mods = [...(p.modifiers || []), ...((p.type === 'mouseMove' && p.segurando) || p.type === 'mouseDown' ? [botao + 'ButtonDown'] : [])];
      janela.webContents.sendInputEvent({ type: p.type, x: Math.round(p.x), y: Math.round(p.y), button: botao, clickCount: 1, modifiers: mods });
      await new Promise((r) => setTimeout(r, p.espera ?? 20));
    }
    return true;
  });
  ipcMain.handle('teste:janela', (_e, acao) => {
    if (acao === 'mostrar') mostrarJanela();
    if (acao === 'fechar') janela.close();             // = clicar no X da janela
    return { visivel: !!janela && janela.isVisible(), bandeja: !!bandeja, recado: temRecado, avisou: !!lerConfig().avisouBandeja };
  });
  ipcMain.handle('teste:env', (_e, nome) => (/^SATIRIRC_TESTE_\w+$/.test(String(nome)) ? process.env[nome] || '' : ''));
  ipcMain.on('teste:log', (_e, msg) => console.log('[roteiro]', msg));
  ipcMain.on('teste:fim', (_e, codigo) => { console.log('[roteiro] fim', codigo); app.exit(codigo || 0); });
  janela.webContents.on('console-message', (_e, _nivel, msg) => console.log('[pagina]', msg));
  janela.webContents.once('did-finish-load', () => {
    const ajudantes = path.join(path.dirname(path.resolve(arquivo)), 'ajudantes.js');
    const codigo = (fs.existsSync(ajudantes) ? fs.readFileSync(ajudantes, 'utf8') + '\n' : '')
      + fs.readFileSync(path.resolve(arquivo), 'utf8');
    janela.webContents.executeJavaScript(codigo).catch((e) => {
      console.log('[roteiro] erro', e && e.message);
      app.exit(1);
    });
  });
}
