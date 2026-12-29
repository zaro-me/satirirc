// SatirIRC: a tela. Liga o motor de IRC (irc.js) às janelas, menus, pop-ups e bobeiras.
// Organização: utilidades → redes e janelas (buffers) → painéis → desenho → menus →
// diálogos → eventos de IRC → comandos → partida.
'use strict';

(function () {
  const Tx = (typeof window !== 'undefined' && window.Tx) || ((s, ...v) => (Array.isArray(s) && s.raw ? s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ''), '') : s));
  const { ClienteIRC, minusculo, transporteElectron, transporteWebSocket } = window.SatirIRC;
  const M = window.SatirMacros;
  const SCR = window.SatirScript;
  const F = window.SatirFormato;
  const PERS = window.SatirPersonagens;
  const SOM = window.SatirSom;
  const P = window.ponte || null;

  const VERSAO_APP = (window.ponte && window.ponte.versao) || '0.1b';
  const MAX_LINHAS = 1500;
  // Acento e Ç valem (o Satirismo usa casemapping precis). Rede só-ASCII recusa com 432.
  const NICK_VALIDO = /^[\p{L}\[\]\\`_^{|}][\p{L}\p{M}\p{N}\[\]\\`_^{|}\-]{0,31}$/u;

  // ---------------------------------------------------------------- redes conhecidas
  // O Satirismo é o padrão. As outras estavam no ar em dez/2026 (testadas uma a uma).
  const REDES_CONHECIDAS = [
    { id: 'satirismo', nome: 'SATIRISMO.ORG', host: 'irc.satirismo.org', porta: 6697, tls: true, padrao: true, ergo: true,
      desc: Tx('A casa. Onde o Satirzinho mora.'),
      // quem usa o app em inglês vai pro canal em inglês (o #SATIRISMO.ORG é em português)
      canais: [window.SatirIdioma && window.SatirIdioma.ingles ? '#satirismo-en' : '#SATIRISMO.ORG'] },
    { id: 'brasirc', nome: 'BrasIRC', host: 'irc.brasirc.com.br', porta: 6697, tls: true,
      desc: Tx('A rede brasileira mais antiga (1996). Caiu em 2008, voltou em 2015. ~350 pessoas.') },
    { id: 'virtualife', nome: 'VirtuaLife', host: 'irc.virtualife.com.br', porta: 6697, tls: true, inseguro: true,
      desc: Tx('Herdeira do velho BrasIRC.net. ~1.200 pessoas. Certificado meia-boca.') },
    { id: 'interirc', nome: 'InterIRC', host: 'irc.interirc.net', porta: 6697, tls: true,
      desc: Tx('Rede brasileira grande, ~1.000 pessoas. Tem até canal em memória da BRASnet.') },
    { id: 'allnetwork', nome: 'AllNetwork', host: 'irc.allnetwork.org', porta: 6697, tls: true, inseguro: true,
      desc: Tx('Rede brasileira, ~1.000 pessoas. Certificado feito em casa.') },
    { id: 'ptnet', nome: 'PTnet', host: 'irc.ptnet.org', porta: 6697, tls: true,
      desc: Tx('Os primos de Portugal, ~350 pessoas. Fala-se português, mas com outro sotaque.') },
  ];


  const MACROS_INICIAIS = [
    { id: 'm1', nome: Tx('Bom dia, grupo'), tecla: 'F2', modo: 'rodizio', texto: [
      Tx('Bom dia, {canal}! Já tomou seu café com ódio hoje?'),
      Tx('Bom dia, grupo! 🌻 Que Deus abençoe o seu dia e o boleto também.'),
      Tx('Bom dia pra quem é de bom dia. Pros outros, bom dia também, fazer o quê.'),
      Tx('Bom dia, {canal}. Acordei, infelizmente.'),
      Tx('Bom dia! Hoje é dia de vencer. Mentira, é dia de pagar conta.'),
      Tx('Bom dia, grupo. O Tiaguinho ainda não chegou.'),
      Tx('Bom dia, {canal}! Bebam água e evitem gente.'),
      Tx('Bom diaaaa! Quem não responder é reptiliano.'),
      Tx('Bom dia, família {canal}! Já compartilhou a Barriguite Pestilenta hoje?'),
      Tx('Bom dia. Só isso. Não vou fingir animação.'),
    ].join('\n') },
    { id: 'm2', nome: Tx('Abraço'), tecla: 'F3', texto: Tx('/me dá um abraço apertado e levemente desconfortável em {alvo}') },
    { id: 'm3', nome: Tx('Saída dramática'), tecla: '', texto: Tx('/me olha pro horizonte, ajeita o saco e vai embora\n/part Então tá, né? Então deu, né?') },
  ];

  // A aba Aliases do editor de script (Alt+R) começa com isso. Quem nunca abriu o editor usa
  // estes; ao salvar, vira o texto da pessoa.
  const ALIASES_INICIAIS = [
    Tx('; Aliases: comandos seus, igual o mIRC. Um por linha:  /nome o que ele faz'),
    Tx('; $1 = a primeira palavra depois do comando, $1- = tudo, $me = você, $chan = o canal.'),
    Tx('; | separa vários comandos. A aba Ajuda tem o resto. Linha com ; na frente é comentário.'),
    '',
    Tx('/kkk /say KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK'),
    Tx('/oi /say Olá, $$1! | /me acena pra $1 com a mão suada'),
    Tx('/sumir /me sai de fininho, sem pagar a conta | /part'),
    Tx('/biscoito /me dá um biscoito pra $$1. Não é recompensa, é suborno.'),
    '',
    Tx('; Alias com nome de tecla vira atalho (sF5 = Shift+F5, cF5 = Ctrl+F5):'),
    Tx('; /F5 /say Tô dando F5 na vida e nada muda'),
    '',
    Tx('; Vários comandos, um por linha, entre chaves:'),
    Tx('; /bomdia {'),
    Tx(';   /say Bom dia, $chan!'),
    Tx(';   /me serve café com ódio pra todo mundo'),
    '; }',
    '',
  ].join('\n');

  // ---------------------------------------------------------------- utilidades

  const $ = (s, raiz = document) => raiz.querySelector(s);

  function el(tag, props = {}, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(e.dataset, v);
      else if (k === 'style') e.style.cssText = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const f of filhos.flat()) if (f != null && f !== false) e.append(f.nodeType ? f : document.createTextNode(String(f)));
    return e;
  }

  const armazenamento = P ? P.config : {
    async ler() { try { return JSON.parse(localStorage.getItem('satirirc-cfg') || '{}'); } catch { return {}; } },
    async salvar(c) { try { localStorage.setItem('satirirc-cfg', JSON.stringify({ ...JSON.parse(localStorage.getItem('satirirc-cfg') || '{}'), ...c })); } catch {} },
    async salvarSenha(s, r = 'satirismo') { try { s ? localStorage.setItem('satirirc-s-' + r, s) : localStorage.removeItem('satirirc-s-' + r); } catch {} },
    async lerSenha(r = 'satirismo') { try { return localStorage.getItem('satirirc-s-' + r); } catch { return null; } },
  };

  let cfg = {};
  async function salvarCfg(mudancas) {
    Object.assign(cfg, mudancas);
    await armazenamento.salvar(mudancas);
  }

  const semFormatacao = (t) => F.tirar(t);
  // Hora pelo fuso do sistema operacional (veja 'sistema:fuso' no main.js). Enquanto
  // não chega a resposta, usa o do Chromium.
  let fusoMin = null;
  const hora = (d, comSegundos = false) => {
    d = d instanceof Date ? d : new Date(d);
    if (fusoMin === null) return d.toTimeString().slice(0, comSegundos ? 8 : 5);
    const t = new Date(d.getTime() + fusoMin * 60000);
    const dd = (n) => String(n).padStart(2, '0');
    return dd(t.getUTCHours()) + ':' + dd(t.getUTCMinutes()) + (comSegundos ? ':' + dd(t.getUTCSeconds()) : '');
  };
  async function acertarFuso() {
    if (!window.ponte || !window.ponte.fusoDoSistema) return;
    try {
      const n = await window.ponte.fusoDoSistema();
      if (Number.isFinite(n)) fusoMin = n;
    } catch { /* fica com o do Chromium */ }
    const st = document.getElementById('st-hora');
    if (st) st.textContent = hora(new Date());
  }
  const primeiroFuso = acertarFuso();
  setInterval(acertarFuso, 15 * 60000); // horário de verão, troca de fuso, viagem

  function formatarDuracao(s) {
    if (s < 60) return `${s}s`;
    if (s < 3600) return Tx`${Math.floor(s / 60)} min`;
    if (s < 86400) return `${Math.floor(s / 3600)}h${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}`;
    return Tx`${Math.floor(s / 86400)} dias`;
  }

  function validarNick(n) {
    if (!n) return Tx('Escreve um apelido, né.');
    if (n.length > 32) return Tx('No máximo 32 letras. Não é redação do ENEM.');
    if (!NICK_VALIDO.test(n)) return Tx('Só letras (acento e Ç valem), números e _-[]{}^`. Não pode começar com número nem hífen.');
    if (n.includes('|')) return Tx('Sem | no apelido: ele é usado pelo modo ausente.');
    return '';
  }

  // ---------------------------------------------------------------- redes e janelas

  const redes = new Map();       // id -> rede
  const buffers = new Map();     // chave -> buffer
  const chaveDe = (redeId, nome) => `${redeId}|${minusculo(nome)}`;

  function todasAsRedes() {
    return [...REDES_CONHECIDAS, ...(cfg.redesExtras || [])];
  }
  function defRede(id) { return todasAsRedes().find((r) => r.id === id); }

  function criarRede(def) {
    if (redes.has(def.id)) return redes.get(def.id);
    const transporte = P ? transporteElectron(def.id) : transporteWebSocket('wss://segredo.satirismo.org/socket');
    const irc = new ClienteIRC(transporte, { host: def.host, porta: def.porta, tls: def.tls !== false, inseguro: !!def.inseguro, padrao: !!def.padrao });
    const r = { id: def.id, def, irc, tentativas: 0, timer: null, segurar: false, senhaErradaAgora: false, registroOferecido: false, estado: 'desconectado', listaCache: [] };
    redes.set(def.id, r);
    buffer(r, def.nome, 'status');
    ligarEventos(r);
    return r;
  }

  function buffer(r, nome, tipo) {
    const k = chaveDe(r.id, tipo === 'status' ? '*status*' : nome);
    if (!buffers.has(k)) {
      buffers.set(k, {
        chave: k, rede: r, nome, tipo: tipo || (r.irc.ehCanal(nome) ? 'canal' : 'pv'),
        linhas: [], naoLidas: 0, mencao: false, ativoNoCanal: true,
      });
      if (buffers.get(k).tipo === 'pv') carregarPv(buffers.get(k));
      desenharNavegacao();
    }
    return buffers.get(k);
  }
  const statusDe = (r) => buffers.get(chaveDe(r.id, '*status*'));

  // ---------------------------------------------------------------- conversas privadas guardadas
  // Um .txt por pessoa, em <dados>/conversas/<rede>/, igual os logs do mIRC. Só no computador.
  const doisDig = (n) => String(n).padStart(2, '0');
  const dataLog = (d) => `${d.getFullYear()}-${doisDig(d.getMonth() + 1)}-${doisDig(d.getDate())} ${doisDig(d.getHours())}:${doisDig(d.getMinutes())}`;
  function guardarPv(b, item) {
    if (cfg.salvarPvs === false || !P || !P.conversas) return;
    const d = new Date(item.tempo);
    const quem = item.nick || b.rede.irc.nick;
    const txt = semFormatacao(item.texto).replace(/[\r\n]+/g, ' ');
    const corpo = item.tipo === 'acao' ? `* ${quem} ${txt}` : item.tipo === 'notice' ? `-${quem}- ${txt}` : `<${quem}> ${txt}`;
    P.conversas.anotar(b.rede.id, b.nome, `[${dataLog(d)}] ${corpo}`);
  }
  const LINHA_LOG = /^\[(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)\] (?:<([^>]+)> |\* (\S+) |-([^-\s]+)- )(.*)$/;
  async function carregarPv(b) {
    if (cfg.salvarPvs === false || !P || !P.conversas) return;
    const ls = await P.conversas.ler(b.rede.id, b.nome, 40);
    if (!ls || !ls.length) return;
    const antigas = [];
    for (const l of ls) {
      const m = LINHA_LOG.exec(l);
      if (!m) continue;
      const tempo = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
      const nick = m[6] || m[7] || m[8];
      antigas.push({ tipo: m[6] ? 'msg' : m[7] ? 'acao' : 'notice', nick, texto: m[9], tempo, antiga: true, proprio: minusculo(nick) === minusculo(b.rede.irc.nick) });
    }
    if (!antigas.length) return;
    antigas.push({ tipo: 'info', texto: Tx`\x0314— até aqui é conversa guardada neste computador —\x0F`, tempo: new Date(), antiga: true });
    b.linhas.unshift(...antigas);
    if (b.linhas.length > MAX_LINHAS) b.linhas.splice(0, b.linhas.length - MAX_LINHAS);
    const j = janelas.get(b.chave);
    if (j) desenharMensagens(j, b);
  }
  const acharBuffer = (r, nome) => buffers.get(chaveDe(r.id, nome));

  // ---------------------------------------------------------------- janelas (MDI, igual o mIRC)
  // Cada conversa pode ter uma janela solta dentro da área: arrasta pela barra de título,
  // redimensiona pelo canto, minimiza, maximiza, fecha. Quantas quiser. O Organizador arruma
  // tudo num modelo (cascata, lado a lado, grade, canal + conversas...).

  const janelas = new Map();   // chave do buffer -> janela
  let focoChave = null;
  let zTopo = 10;
  let ordemCriacao = 0;

  const MODELOS = [
    { id: 'principal', nome: Tx('Canal + conversas'), icone: '◧', desc: Tx('O canal grande à esquerda, o resto empilhado à direita') },
    { id: 'grade', nome: Tx('Grade'), icone: '⊞', desc: Tx('Tudo do mesmo tamanho, em grade') },
    { id: 'colunas', nome: Tx('Lado a lado'), icone: '◫', desc: Tx('Uma coluna pra cada janela') },
    { id: 'linhas', nome: Tx('Empilhadas'), icone: '⊟', desc: Tx('Uma faixa pra cada janela') },
    { id: 'canais-em-cima', nome: Tx('Canais em cima, conversas embaixo'), icone: '⬒', desc: Tx('Canais numa fileira, conversas privadas na outra') },
    { id: 'cascata', nome: Tx('Cascata'), icone: '❐', desc: Tx('Uma por cima da outra, com as barras de título à mostra') },
    { id: 'uma', nome: Tx('Só a janela em foco (maximizada)'), icone: '▣', desc: Tx('Maximiza a janela em foco') },
  ];
  const ordemTipo = (b) => ({ canal: 3, pv: 2, status: 1 }[b && b.tipo] || 0);
  const area = () => $('#mesa'); // onde as janelas flutuam (sem a faixa das minimizadas)
  const visiveis = () => [...janelas.values()].filter((j) => j.estado !== 'min').sort((a, b) => a.ordem - b.ordem);
  const arrumaSozinho = () => cfg.autoOrganizar !== false && cfg.arranjo && cfg.arranjo !== 'livre';

  function criarJanela(chave, geo) {
    const titulo = el('span', { class: 'titulo-texto' });
    const nicks = el('ul', { class: 'nicks' });
    const mensagens = el('div', { class: 'mensagens', role: 'log' });
    const entrada = el('input', { class: 'entrada', type: 'text', spellcheck: 'false', maxlength: '2000', placeholder: Tx('Escreve aqui e aperta Enter.') });
    const topico = el('div', { class: 'topico' });
    const icone = el('span', { class: 'titulo-icone', text: '#' });
    const previa = el('div', { class: 'previa-entrada', hidden: true });
    const j = { chave, titulo, nicks, mensagens, entrada, topico, icone, previa, x: 0, y: 0, w: 0.6, h: 0.6, estado: 'normal', ordem: ++ordemCriacao };
    const barra = el('div', { class: 'barra-titulo' },
      icone, titulo,
      el('span', { class: 'botoes-titulo' },
        el('button', { type: 'button', class: 'bt-titulo bt-min', title: Tx('Minimizar'), text: '_', onclick: (e) => { e.stopPropagation(); minimizar(j.chave); } }),
        el('button', { type: 'button', class: 'bt-titulo bt-max', title: Tx('Maximizar / restaurar'), text: '□', onclick: (e) => { e.stopPropagation(); maximizar(j.chave); } }),
        el('button', { type: 'button', class: 'bt-titulo bt-fechar', title: Tx('Fechar a janela (a conversa continua na árvore)'), text: Tx('×'), onclick: (e) => { e.stopPropagation(); fecharJanela(j.chave); } })));
    const alca = el('div', { class: 'alca', title: Tx('Arraste pra mudar o tamanho') });
    j.sec = el('section', { class: 'painel janela-mdi', dataset: { chave } },
      barra, topico,
      el('div', { class: 'corpo' }, mensagens, nicks),
      previa,
      el('form', { class: 'form-entrada', autocomplete: 'off', onsubmit: (e) => { e.preventDefault(); enviarEntrada(j); } }, entrada),
      alca);
    entrada.addEventListener('input', () => atualizarPrevia(entrada, previa));
    // Botão direito no título ou no assunto: o menu da janela (com "Mudar o assunto" no canal).
    const menuAqui = (e) => { if (e.target.closest('button')) return; e.preventDefault(); const b = buffers.get(j.chave); if (b) menuDaJanela(e, b); };
    barra.addEventListener('contextmenu', menuAqui);
    topico.addEventListener('contextmenu', menuAqui);
    topico.addEventListener('dblclick', () => { const b = buffers.get(j.chave); if (b && b.tipo === 'canal') dialogoTopico(b); });
    j.sec.addEventListener('mousedown', (e) => {
      const lendo = e.target.closest('.mensagens, .nicks, .topico, input, button');
      focar(j.chave, !lendo);
    }, true);
    barra.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) arrastar(e, j, 'mover'); });
    barra.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) maximizar(j.chave); });
    alca.addEventListener('pointerdown', (e) => arrastar(e, j, 'tamanho'));
    ligarTeclado(entrada, j);
    if (geo) Object.assign(j, geo);
    janelas.set(chave, j);
    area().append(j.sec);
    posicionar(j);
    desenharJanela(j);
    return j;
  }

  function posicionar(j) {
    const s = j.sec.style;
    if (j.estado === 'min') suspenderMensagens(j);
    j.sec.hidden = j.estado === 'min';
    if (!j.sec.hidden && j.suspensa && !document.hidden) desenharMensagens(j, buffers.get(j.chave));
    j.sec.classList.toggle('maximizada', j.estado === 'max');
    if (j.estado === 'max') { s.left = '0'; s.top = '0'; s.width = '100%'; s.height = '100%'; return; }
    s.left = (j.x * 100) + '%';
    s.top = (j.y * 100) + '%';
    s.width = (j.w * 100) + '%';
    s.height = (j.h * 100) + '%';
  }

  // Arrastar pela barra (mover) ou pelo canto (tamanho). Tudo em fração da área,
  // pra janela acompanhar quando o SatirIRC muda de tamanho.
  // Com um modelo do Organizador ativo, soltar em cima de outra janela troca as duas
  // de lugar e o arranjo continua. Com Shift (ou no arranjo livre) a janela vai solta.
  const trocaPermitida = () => cfg.arranjo && !['livre', 'cascata', 'uma'].includes(cfg.arranjo);
  let principalEscolhido = null; // janela que o usuário pôs no lugar grande do "Canal + conversas"
  let principalAtual = null;

  function trocarDeLugar(a, b) {
    for (const k of ['x', 'y', 'w', 'h', 'ordem']) [a[k], b[k]] = [b[k], a[k]];
    if (cfg.arranjo === 'principal') {
      if (principalAtual === a.chave) principalEscolhido = b.chave;
      else if (principalAtual === b.chave) principalEscolhido = a.chave;
    }
    posicionar(a);
    posicionar(b);
    salvarJanelas();
  }

  function arrastar(e, j, modo) {
    if (j.estado === 'max' || e.button !== 0) return;
    e.preventDefault(); // isso também cancela o mousedown, então traz pra frente aqui
    focar(j.chave, false);
    const r = area().getBoundingClientRect();
    const ini = { px: e.clientX, py: e.clientY, x: j.x, y: j.y, w: j.w, h: j.h };
    const minW = 220 / r.width, minH = 130 / r.height;
    // Ouve na janela inteira (e não só na barra): mesmo se a captura do ponteiro
    // falhar, o arrastar continua seguindo o mouse.
    const alvo = window;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* segue sem captura */ }
    j.sec.classList.add('arrastando');
    let troca = null;
    const marcarTroca = (nova) => {
      if (troca === nova) return;
      if (troca) troca.sec.classList.remove('alvo-troca');
      troca = nova;
      if (troca) troca.sec.classList.add('alvo-troca');
      j.sec.classList.toggle('vai-trocar', !!troca);
    };
    const mover = (ev) => {
      const dx = (ev.clientX - ini.px) / r.width, dy = (ev.clientY - ini.py) / r.height;
      if (modo === 'mover' && trocaPermitida()) {
        const fx = (ev.clientX - r.left) / r.width, fy = (ev.clientY - r.top) / r.height;
        marcarTroca(ev.shiftKey ? null : visiveis().find((o) => o !== j && fx >= o.x && fx <= o.x + o.w && fy >= o.y && fy <= o.y + o.h) || null);
      }
      if (modo === 'mover') {
        j.x = Math.min(Math.max(ini.x + dx, -j.w + 0.08), 0.95);
        j.y = Math.min(Math.max(ini.y + dy, 0), 0.95);
      } else {
        j.w = Math.min(Math.max(ini.w + dx, minW), 1 - Math.max(j.x, 0));
        j.h = Math.min(Math.max(ini.h + dy, minH), 1 - j.y);
      }
      posicionar(j);
    };
    const soltar = (ev) => {
      alvo.removeEventListener('pointermove', mover);
      alvo.removeEventListener('pointerup', soltar);
      alvo.removeEventListener('pointercancel', soltar);
      j.sec.classList.remove('arrastando', 'vai-trocar');
      if (troca) {
        const outra = troca;
        marcarTroca(null);
        Object.assign(j, { x: ini.x, y: ini.y, w: ini.w, h: ini.h });
        if (ev.type !== 'pointercancel') trocarDeLugar(j, outra); else posicionar(j);
        return;
      }
      if (modo === 'mover' && trocaPermitida() && !ev.shiftKey) {
        // Soltou no próprio lugar (ou fora de tudo): volta pro encaixe do modelo.
        Object.assign(j, { x: ini.x, y: ini.y, w: ini.w, h: ini.h });
        posicionar(j);
        return;
      }
      if (j.x !== ini.x || j.y !== ini.y || j.w !== ini.w || j.h !== ini.h) { cfg.arranjo = 'livre'; salvarJanelas(); }
    };
    alvo.addEventListener('pointermove', mover);
    alvo.addEventListener('pointerup', soltar);
    alvo.addEventListener('pointercancel', soltar);
  }

  let timerSalvar = null;
  function salvarJanelas() {
    clearTimeout(timerSalvar);
    timerSalvar = setTimeout(() => {
      const lista = [...janelas.values()].sort((a, b) => a.ordem - b.ordem).map((j) => {
        const b = buffers.get(j.chave);
        return b && { rede: b.rede.id, nome: b.nome, tipo: b.tipo, x: j.x, y: j.y, w: j.w, h: j.h, estado: j.estado };
      }).filter(Boolean);
      const bf = bufferFoco();
      salvarCfg({ janelas: lista, arranjo: cfg.arranjo || 'principal', foco: bf ? { rede: bf.rede.id, nome: bf.nome, tipo: bf.tipo } : null });
    }, 300);
  }

  // Janela nova: se o arrumar sozinho está ligado, rearruma tudo; senão, entra em cascata.
  function lugarDaNova(j) {
    if (arrumaSozinho()) { organizar(cfg.arranjo, { salvar: false }); return; }
    const r = area().getBoundingClientRect();
    const n = (janelas.size - 1) % 8;
    j.x = (n * 26) / Math.max(r.width, 1);
    j.y = (n * 26) / Math.max(r.height, 1);
    j.w = 0.62; j.h = 0.62;
    posicionar(j);
  }

  // Abre (ou traz pra frente) a janela de uma conversa.
  function abrir(chave, { focarEntrada = true, semFoco = false } = {}) {
    const b = buffers.get(chave);
    if (!b) return;
    let j = janelas.get(chave);
    if (!j) {
      j = criarJanela(chave);
      if (!semFoco || !focoChave) { focoChave = chave; j.sec.style.zIndex = String(++zTopo); }
      lugarDaNova(j);
      salvarJanelas();
    } else if (j.estado === 'min') {
      j.estado = 'normal';
      posicionar(j);
      if (arrumaSozinho()) organizar(cfg.arranjo, { salvar: false });
      salvarJanelas();
    }
    if (semFoco && focoChave && focoChave !== chave && janelas.has(focoChave)) { desenharNavegacao(); return; }
    focar(chave, focarEntrada);
  }

  function fecharJanela(chave) {
    const j = janelas.get(chave);
    if (!j) return;
    j.sec.remove();
    janelas.delete(chave);
    if (focoChave === chave) focoChave = null;
    if (arrumaSozinho()) organizar(cfg.arranjo, { salvar: false });
    if (!focoChave) focarOutra();
    desenharNavegacao();
    salvarJanelas();
  }

  function minimizar(chave) {
    const j = janelas.get(chave);
    if (!j) return;
    j.estado = 'min';
    posicionar(j);
    if (focoChave === chave) focoChave = null;
    if (arrumaSozinho() && cfg.arranjo !== 'uma') organizar(cfg.arranjo, { salvar: false });
    if (!focoChave) focarOutra();
    desenharNavegacao();
    salvarJanelas();
  }

  function maximizar(chave) {
    const j = janelas.get(chave);
    if (!j) return;
    j.estado = j.estado === 'max' ? 'normal' : 'max';
    posicionar(j);
    focar(chave);
    salvarJanelas();
  }

  function focarOutra() {
    const outra = visiveis().sort((a, b) => (Number(b.sec.style.zIndex) || 0) - (Number(a.sec.style.zIndex) || 0))[0];
    if (outra) focar(outra.chave, false);
    else { focoChave = null; for (const x of janelas.values()) x.sec.classList.remove('em-foco'); desenharNavegacao(); atualizarBarra(); }
  }

  function focar(chave, focarEntrada = true) {
    const j = janelas.get(chave);
    if (!j) return;
    focoChave = chave;
    j.sec.style.zIndex = String(++zTopo);
    for (const x of janelas.values()) x.sec.classList.toggle('em-foco', x === j);
    const b = buffers.get(chave);
    if (b) { b.naoLidas = 0; b.mencao = false; }
    desenharNavegacao();
    atualizarBarra();
    if (focarEntrada && !modalAberto) setTimeout(() => j.entrada.focus(), 0);
  }

  function bufferFoco() { return buffers.get(focoChave) || null; }
  function redeFoco() {
    const b = bufferFoco();
    if (b) return b.rede;
    return redes.get('satirismo') || [...redes.values()][0] || null;
  }

  // ---------------------------------------------------------------- organizador

  function organizar(modelo, { salvar = true } = {}) {
    if (!MODELOS.some((m) => m.id === modelo)) modelo = 'principal';
    cfg.arranjo = modelo;
    const lista = visiveis();
    if (!lista.length) { if (salvar) salvarJanelas(); return; }
    const pos = (j, x, y, w, h) => { Object.assign(j, { x, y, w, h }); if (j.estado === 'max') j.estado = 'normal'; posicionar(j); };
    const emColunas = (js, x0, y0, w, h) => js.forEach((j, i) => pos(j, x0 + (w / js.length) * i, y0, w / js.length, h));
    const emLinhas = (js, x0, y0, w, h) => js.forEach((j, i) => pos(j, x0, y0 + (h / js.length) * i, w, h / js.length));
    const emGrade = (js, x0, y0, w, h) => {
      const cols = Math.ceil(Math.sqrt(js.length));
      const rows = Math.ceil(js.length / cols);
      js.forEach((j, i) => {
        const lin = Math.floor(i / cols);
        const naLinha = lin === rows - 1 ? js.length - cols * (rows - 1) : cols;
        const col = i - lin * cols;
        pos(j, x0 + (w / naLinha) * col, y0 + (h / rows) * lin, w / naLinha, h / rows);
      });
    };
    const tipo = (j) => buffers.get(j.chave)?.tipo;
    const focada = janelas.get(focoChave);
    const z = (j) => Number(j.sec.style.zIndex) || 0;

    if (modelo === 'uma') {
      const j = focada && focada.estado !== 'min' ? focada : lista[0];
      j.estado = 'max';
      posicionar(j);
    } else if (modelo === 'cascata') {
      const r = area().getBoundingClientRect();
      const passoX = 26 / Math.max(r.width, 1), passoY = 26 / Math.max(r.height, 1);
      const resto = lista.filter((j) => j !== focada);
      const ordem = focada && focada.estado !== 'min' ? [...resto, focada] : resto;
      const n = Math.min(ordem.length, 10);
      const w = Math.max(0.5, 1 - passoX * (n - 1)), h = Math.max(0.5, 1 - passoY * (n - 1));
      ordem.forEach((j, i) => { pos(j, passoX * (i % 10), passoY * (i % 10), w, h); j.sec.style.zIndex = String(++zTopo); });
    } else if (modelo === 'colunas') {
      emColunas(lista, 0, 0, 1, 1);
    } else if (modelo === 'linhas') {
      emLinhas(lista, 0, 0, 1, 1);
    } else if (modelo === 'grade') {
      emGrade(lista, 0, 0, 1, 1);
    } else if (modelo === 'canais-em-cima') {
      const cima = lista.filter((j) => tipo(j) !== 'pv');
      const baixo = lista.filter((j) => tipo(j) === 'pv');
      if (!cima.length || !baixo.length) emColunas(lista, 0, 0, 1, 1);
      else { emColunas(cima, 0, 0, 1, 0.6); emColunas(baixo, 0, 0.6, 1, 0.4); }
    } else {
      // principal: o canal em foco (ou o último canal usado) fica grande; o resto vai pra direita.
      const escolhida = principalEscolhido && janelas.get(principalEscolhido);
      const principal = (escolhida && escolhida.estado !== 'min' && escolhida)
        || (focada && focada.estado !== 'min' && tipo(focada) === 'canal' && focada)
        || lista.filter((j) => tipo(j) === 'canal').sort((a, b) => z(b) - z(a))[0]
        || (focada && focada.estado !== 'min' ? focada : lista[0]);
      const resto = lista.filter((j) => j !== principal)
        .sort((a, b) => ordemTipo(buffers.get(b.chave)) - ordemTipo(buffers.get(a.chave)) || a.ordem - b.ordem);
      principalAtual = principal.chave;
      if (!resto.length) pos(principal, 0, 0, 1, 1);
      else {
        const larg = resto.length <= 4 ? 0.62 : 0.5;
        pos(principal, 0, 0, larg, 1);
        if (resto.length <= 4) emLinhas(resto, larg, 0, 1 - larg, 1);
        else emGrade(resto, larg, 0, 1 - larg, 1);
      }
    }
    if (salvar) salvarJanelas();
  }

  function minimizarTodas() {
    for (const j of janelas.values()) { j.estado = 'min'; posicionar(j); }
    focarOutra();
    salvarJanelas();
  }
  function restaurarTodas() {
    for (const j of janelas.values()) if (j.estado === 'min') { j.estado = 'normal'; posicionar(j); }
    organizar(cfg.arranjo && cfg.arranjo !== 'livre' ? cfg.arranjo : 'principal');
    if (!focoChave) focarOutra();
    desenharNavegacao();
  }
  function abrirTodas() {
    for (const b of buffers.values()) if (!janelas.has(b.chave)) criarJanela(b.chave);
    restaurarTodas();
  }
  function fecharConversasPrivadas() {
    for (const j of [...janelas.values()]) if (buffers.get(j.chave)?.tipo === 'pv') fecharJanela(j.chave);
  }

  function itensOrganizador() {
    return [
      ...MODELOS.map((m) => [`${m.icone}  ${m.nome}`, () => { principalEscolhido = null; organizar(m.id); }, { marcado: () => cfg.arranjo === m.id }]),
      '-',
      [Tx('Arrumar sozinho ao abrir ou fechar janela'), async () => {
        await salvarCfg({ autoOrganizar: cfg.autoOrganizar === false });
        if (cfg.autoOrganizar !== false) organizar(cfg.arranjo && cfg.arranjo !== 'livre' ? cfg.arranjo : 'principal');
      }, { marcado: () => cfg.autoOrganizar !== false }],
      '-',
      [Tx('Abrir todas as conversas'), abrirTodas],
      [Tx('Restaurar todas'), restaurarTodas],
      [Tx('Minimizar todas'), minimizarTodas],
      [Tx('Fechar as conversas privadas'), fecharConversasPrivadas],
    ];
  }

  // ---------------------------------------------------------------- linhas

  // Enquanto a conversa não aparece, basta o histórico. Solta os elementos
  // da tela e guarda a posição de quem estava lendo mensagens antigas.
  function suspenderMensagens(j) {
    if (j.suspensa) return;
    const caixa = j.mensagens;
    j.rolagem = caixa.scrollHeight - caixa.scrollTop - caixa.clientHeight < 60 ? null : caixa.scrollTop;
    j.suspensa = true;
    caixa.replaceChildren();
  }

  function desenharMensagens(j, b) {
    if (document.hidden || j.estado === 'min') return suspenderMensagens(j);
    j.mensagens.replaceChildren(...b.linhas.map(desenharLinha));
    j.mensagens.scrollTop = j.rolagem ?? j.mensagens.scrollHeight;
    j.rolagem = null;
    j.suspensa = false;
  }

  document.addEventListener('visibilitychange', () => {
    for (const j of janelas.values()) {
      if (document.hidden) suspenderMensagens(j);
      else if (j.suspensa && j.estado !== 'min') desenharMensagens(j, buffers.get(j.chave));
    }
    if (!document.hidden && redes.size) desenharNavegacao();
  });

  function linha(destino, dados) {
    const b = destino;
    if (!b) return;
    const item = { tempo: dados.tempo || new Date(), ...dados };
    b.linhas.push(item);
    if (b.tipo === 'pv' && ['msg', 'acao', 'notice'].includes(item.tipo)) guardarPv(b, item);
    if (b.linhas.length > MAX_LINHAS) b.linhas.splice(0, b.linhas.length - MAX_LINHAS);
    const j = janelas.get(b.chave);
    if (j?.suspensa) {
      if (item.proprio) j.rolagem = null;
    } else if (j) {
      const caixa = j.mensagens;
      const noFundo = caixa.scrollHeight - caixa.scrollTop - caixa.clientHeight < 60;
      caixa.append(desenharLinha(item));
      while (caixa.childElementCount > MAX_LINHAS) caixa.firstElementChild.remove();
      if (noFundo || item.proprio) caixa.scrollTop = caixa.scrollHeight;
    }
    if (['msg', 'acao', 'notice'].includes(item.tipo) && b !== bufferFoco() && !item.antiga) {
      b.naoLidas++;
      if (item.mencao || (b.tipo === 'pv' && !item.proprio)) b.mencao = true;
      desenharNavegacao();
    }
  }
  const info = (b, texto, tipo = 'info') => linha(b || bufferFoco() || statusDe(redeFoco()), { tipo, texto });

  // ---------------------------------------------------------------- desenho

  const CORES_MIRC = ['#ffffff', '#000000', '#00007f', '#009300', '#ff0000', '#7f0000', '#9c009c', '#fc7f00',
    '#ffff00', '#00fc00', '#009393', '#00ffff', '#0000fc', '#ff00ff', '#7f7f7f', '#d2d2d2'];
  const URL_RE = /\b(https?:\/\/[^\s<>"'\x00-\x1f]+[^\s<>"'.,;:!?)\]}\x00-\x1f])/gi;

  // Cores 0-15 por classe (o tema ajusta o tom: preto no fundo preto não rola); as estendidas
  // (16-98) e as em hex (\x04) vão direto no estilo, com a classe "mx" pra opção de esconder cores.
  function pintar(s, p) {
    if (p.b) s.style.fontWeight = 'bold';
    if (p.i) s.style.fontStyle = 'italic';
    if (p.u || p.s) s.style.textDecoration = [p.u && 'underline', p.s && 'line-through'].filter(Boolean).join(' ');
    if (p.mono) s.classList.add('mono');
    let fg = p.fg, bg = p.bg;
    if (p.rev) [fg, bg] = [bg ?? 0, fg ?? 1];
    if (typeof fg === 'number' && fg < 16) s.classList.add('mf' + fg);
    else if (fg != null) { const h = typeof fg === 'number' ? F.corHex(fg) : fg; if (h) { s.style.color = h; s.classList.add('mx'); } }
    if (typeof bg === 'number' && bg < 16) s.classList.add('mb' + bg, 'com-fundo');
    else if (bg != null) { const h = typeof bg === 'number' ? F.corHex(bg) : bg; if (h) { s.style.backgroundColor = h; s.classList.add('mx', 'com-fundo'); } }
  }
  function formatar(texto) {
    const frag = document.createDocumentFragment();
    for (const p of F.pedacos(texto)) {
      const partes = p.texto.split(URL_RE);
      for (let i = 0; i < partes.length; i++) {
        if (!partes[i]) continue;
        const ehLink = i % 2 === 1;
        const s = el(ehLink ? 'a' : 'span', ehLink ? { href: '#', class: 'link', dataset: { url: partes[i] }, title: partes[i] } : {});
        s.textContent = partes[i];
        pintar(s, p);
        frag.append(s);
      }
    }
    return frag;
  }

  // ---------------------------------------------------------------- cor e formatação na linha do chat

  // Com a opção ligada (padrão), a linha mostra os códigos como \c4 \b etc. (dá pra ver e apagar);
  // desligada, os atalhos põem o caractere invisível de verdade, igual o mIRC.
  const usaBarras = () => cfg.codigosBarra !== false;
  const COD = { cor: ['\\c', '\x03'], b: ['\\b', '\x02'], i: ['\\i', '\x1D'], u: ['\\u', '\x1F'], s: ['\\s', '\x1E'], r: ['\\r', '\x16'], o: ['\\o', '\x0F'] };
  const cod = (k) => COD[k][usaBarras() ? 0 : 1];
  const dois = (n) => String(n).padStart(2, '0');

  function trocarTexto(input, ini, fim, novo, cursor) {
    input.setRangeText(novo, ini, fim, 'end');
    if (cursor != null) input.setSelectionRange(cursor, cursor);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }
  // Negrito, itálico...: com texto selecionado, embrulha; sem, põe o código onde está o cursor.
  function inserirEstilo(input, k) {
    const c = cod(k);
    const [a, z] = [input.selectionStart, input.selectionEnd];
    if (a !== z && k !== 'o') trocarTexto(input, a, z, c + input.value.slice(a, z) + c);
    else trocarTexto(input, a, z, c);
  }
  // Cor: se o cursor está logo depois de um \c (\c4, \c04,01...), troca a letra ou o fundo dele;
  // senão põe um código novo. Com seleção, embrulha e deixa o cursor logo depois do código (pra
  // o próximo clique na paleta mexer nele).
  const RE_COR_FIM = () => new RegExp(cod('cor').replace(/\\/g, '\\\\') + '(\\d{0,2})(?:,(\\d{0,2}))?$');
  function corNoCursor(input) {
    const m = RE_COR_FIM().exec(input.value.slice(0, input.selectionStart));
    return m && input.selectionStart === input.selectionEnd ? { ini: m.index, fg: m[1] || '', bg: m[2] || '' } : null;
  }
  function inserirCor(input, n, fundo) {
    const [a, z] = [input.selectionStart, input.selectionEnd];
    const c = cod('cor');
    const novo = (fg, bg) => c + (fg || (bg ? '99' : '')) + (bg ? ',' + bg : '');
    if (a !== z) {
      const abre = fundo ? novo('', dois(n)) : novo(dois(n), '');
      trocarTexto(input, a, z, abre + input.value.slice(a, z) + c, a + abre.length);
      return;
    }
    const m = corNoCursor(input);
    if (m) trocarTexto(input, m.ini, a, fundo ? novo(m.fg, dois(n)) : novo(dois(n), m.bg));
    else trocarTexto(input, a, a, fundo ? novo('', dois(n)) : novo(dois(n), ''));
  }

  // A paleta do Ctrl+K: clique = cor da letra, botão direito = fundo. Fica aberta pra escolher as
  // duas (e o negrito...); fecha com Esc, clique fora, Enter, ou quando a pessoa volta a escrever.
  let paleta = null;
  let fecharPaletaExtra = null;
  function fecharPaleta() { if (paleta) { paleta.remove(); paleta = null; } if (fecharPaletaExtra) { fecharPaletaExtra(); fecharPaletaExtra = null; } }
  function abrirPaleta(input, ancora, { depoisDoK = false } = {}) {
    fecharPaleta();
    const estado = el('div', { class: 'paleta-estado' });
    const nomeCor = (s) => { const n = Number(s); return n === 99 ? Tx('a normal') : `${dois(n)}${n < 16 ? ' ' + F.NOMES[n] : ''}`; };
    const mostrarEstado = () => {
      const m = corNoCursor(input);
      estado.replaceChildren(m && (m.fg || m.bg)
        ? el('span', {}, Tx`Letra: ${m.fg ? nomeCor(m.fg) : Tx('a normal')} · Fundo: ${m.bg ? nomeCor(m.bg) : 'nenhum'} `, el('span', { class: 'amostra-estado' }, formatar('\x03' + (m.fg || '99') + (m.bg ? ',' + m.bg : '') + Tx(' Assim '))))
        : el('span', { text: Tx('Escolha a letra (clique) e o fundo (botão direito).') }));
    };
    const amostra = (n, peq) => el('button', {
      type: 'button', class: `cor-paleta${peq ? ' peq' : ''}`, title: Tx`${n}${n < 16 ? ' ' + F.NOMES[n] : ''} (botão direito: fundo)`,
      style: `background:${F.corHex(n)}`, text: peq ? '' : String(n),
      onmousedown: (e) => e.preventDefault(),
      onclick: () => { inserirCor(input, n, false); mostrarEstado(); },
      oncontextmenu: (e) => { e.preventDefault(); e.stopPropagation(); inserirCor(input, n, true); mostrarEstado(); },
    });
    const botao = (rotulo, titulo, k, estilo = '') => el('button', {
      type: 'button', class: 'bt95 bt-formato-item', title: titulo, style: estilo, text: rotulo,
      onmousedown: (e) => e.preventDefault(), onclick: () => { inserirEstilo(input, k); mostrarEstado(); },
    });
    const mais = el('div', { class: 'cores-mais', hidden: true }, ...Array.from({ length: 83 }, (_, i) => amostra(16 + i, true)));
    const b = usaBarras();
    paleta = el('div', { class: 'paleta janela95', role: 'dialog' },
      el('div', { class: 'paleta-titulo', text: Tx('Clique: cor da letra · Botão direito: fundo') }),
      estado,
      el('div', { class: 'cores-basicas' }, ...Array.from({ length: 16 }, (_, i) => amostra(i))),
      el('button', { type: 'button', class: 'bt-link', text: Tx('mais cores (16 a 98) ▾'), onmousedown: (e) => e.preventDefault(), onclick: (e) => { mais.hidden = !mais.hidden; e.currentTarget.textContent = mais.hidden ? Tx('mais cores (16 a 98) ▾') : Tx('menos cores ▴'); } }),
      mais,
      el('div', { class: 'estilos-paleta' },
        botao('N', Tx('Negrito (Ctrl+B)'), 'b', 'font-weight:bold'), botao('I', Tx('Itálico (Ctrl+I)'), 'i', 'font-style:italic'),
        botao('S', Tx('Sublinhado (Ctrl+U)'), 'u', 'text-decoration:underline'), botao('T', Tx('Tachado'), 's', 'text-decoration:line-through'),
        botao('⇆', Tx('Inverte letra e fundo (Ctrl+R)'), 'r'), botao(Tx('Normal'), Tx('Volta tudo ao normal (Ctrl+O)'), 'o')),
      el('div', { class: 'paleta-dica', text: b
        ? Tx('Na linha: \\c4 cor · \\c4,1 cor e fundo · \\b negrito · \\i itálico · \\u sublinhado · \\s tachado · \\o normal · \\\\ barra')
        : Tx('Os códigos vão invisíveis na linha (opção desligada em Opções → Aparência).') }));
    document.body.append(paleta);
    const r = (ancora || input).getBoundingClientRect();
    const w = paleta.offsetWidth, h = paleta.offsetHeight;
    paleta.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, depoisDoK ? r.left + 20 : r.right - w)) + 'px';
    paleta.style.top = Math.max(4, r.top - h - 4) + 'px';
    mostrarEstado();
    const fora = (e) => { if (paleta && !paleta.contains(e.target) && e.target !== ancora) fecharPaleta(); };
    // Digitou de verdade (não foi a paleta que mexeu): a escolha acabou.
    const digitou = (e) => { if (e.isTrusted) fecharPaleta(); };
    setTimeout(() => document.addEventListener('mousedown', fora, true), 0);
    input.addEventListener('input', digitou);
    fecharPaletaExtra = () => { document.removeEventListener('mousedown', fora, true); input.removeEventListener('input', digitou); };
  }

  // Prévia em cima da linha, quando ela tem código de cor (\c4 ou o invisível).
  function atualizarPrevia(input, previa) {
    const v = input.value;
    const comCodigo = usaBarras() ? F.temBarras(v) || F.temCodigo(v) : F.temCodigo(v);
    previa.hidden = !comCodigo;
    if (comCodigo) previa.replaceChildren(el('span', { class: 'rotulo-previa', text: Tx('prévia: ') }), formatar(usaBarras() ? F.deBarras(v) : v));
  }

  // Atalhos de formatação (os do mIRC) em qualquer caixa de texto que aceite cor.
  function teclaDeFormato(e, input) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return false;
    const k = { KeyB: 'b', KeyI: 'i', KeyU: 'u', KeyO: 'o', KeyR: 'r' }[e.code];
    if (k) { e.preventDefault(); inserirEstilo(input, k); return true; }
    if (e.code === 'KeyK') {
      e.preventDefault();
      const [a, z] = [input.selectionStart, input.selectionEnd];
      // Com seleção: embrulha (\c...texto\c) e deixa o cursor logo depois do primeiro \c, pra paleta pintar.
      if (a !== z) trocarTexto(input, a, z, cod('cor') + input.value.slice(a, z) + cod('cor'), a + cod('cor').length);
      else trocarTexto(input, a, z, cod('cor'));
      abrirPaleta(input, input, { depoisDoK: true });
      return true;
    }
    return false;
  }

  // Minha cor (Opções → Aparência → Minhas mensagens), só no que eu escrevo.
  function comMinhaCor(texto) {
    const p = F.prefixo({ fg: cfg.minhaCor, bg: cfg.meuFundo, negrito: cfg.meuNegrito });
    if (!p || /^[\x02\x03\x04\x0F\x16]/.test(texto)) return texto;
    return p + texto;
  }

  function corNick(nick) {
    const k = minusculo(nick);
    for (const r of redes.values()) if (r.irc && r.irc.nick && minusculo(r.irc.nick) === k) return Tx('cor-eu ') + corAuto(nick);
    return corAuto(nick);
  }
  function corAuto(nick) {
    let h = 0;
    for (const ch of minusculo(nick)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return 'cor' + (h % 12);
  }

  function desenharLinha(item) {
    const div = el('div', { class: `linha t-${item.tipo}${item.mencao ? ' mencao' : ''}${item.proprio ? ' propria' : ''}${item.antiga ? ' antiga' : ''}` });
    div.append(el('span', { class: 'hora', text: `[${hora(item.tempo, cfg.formatoHora === 'hms')}]` }), ' ');
    const nickEl = (n, antes = '', depois = '') => el('span', { class: `nick ${corNick(n)}`, dataset: { nick: n } }, antes + n + depois);
    switch (item.tipo) {
      case 'msg': div.append(nickEl(item.nick, '<', '>'), ' ', formatar(item.texto)); break;
      case 'acao': div.append('* ', nickEl(item.nick), ' ', formatar(item.texto)); break;
      case 'notice': div.append(el('span', { class: 'nick-notice' }, '-', item.nick ? nickEl(item.nick) : '', '-'), ' ', formatar(item.texto)); break;
      case 'transfer': {
        const t = item.t;
        const nome = `"${t.nome}" (${tamBonito(t.tamanho)})`;
        const bt = (txt, fn) => el('button', { type: 'button', class: 'bt95 bt-mini', text: txt, onclick: fn });
        const pct = t.tamanho ? Math.floor((t.feitos * 100) / t.tamanho) : 0;
        const vel = t.inicio && t.feitos ? Tx` a ${tamBonito(t.feitos / Math.max(0.5, (Date.now() - t.inicio) / 1000))}/s` : '';
        const cancelar = bt(Tx('Cancelar'), () => P2P.cancelar(t.id));
        div.append(el('span', { class: 'estrelas', text: '⇄' }), ' ');
        if (t.papel === 'recebe') {
          const perigo = EXT_PROGRAMA.test(t.nome);
          if (t.estado === 'oferta') div.append(nickEl(t.nick), Tx` quer te mandar ${nome} direto, de computador pra computador. `,
            perigo ? el('b', { text: Tx('É um programa: só abre se confiar muito. ') }) : '', bt(Tx('Aceitar'), () => P2P.aceitar(t.id)), ' ', bt(Tx('Recusar'), () => P2P.recusar(t.id)));
          else if (t.estado === 'conectando') div.append(Tx`Conectando direto com ${t.nick} pra receber ${nome}... `, cancelar);
          else if (t.estado === 'transferindo') div.append(Tx`Recebendo ${nome} de ${t.nick}: ${pct}%${vel} `, cancelar);
          else if (t.estado === 'concluido') div.append(Tx`${nome} chegou de ${t.nick}, direto. Está em ${t.caminho} `, bt(Tx('Mostrar na pasta'), () => P.direto.mostrar(t.caminho)));
          else div.append(Tx`${nome} de ${t.nick}: ${fimDaTransferencia(t)}`);
        } else {
          if (t.estado === 'oferecido') div.append(Tx`Oferecendo ${nome} pra ${t.nick}, direto. Esperando aceitar... `, cancelar);
          else if (t.estado === 'conectando') div.append(Tx`${t.nick} aceitou ${nome}. Conectando direto... `, cancelar);
          else if (t.estado === 'transferindo') div.append(Tx`Mandando ${nome} pra ${t.nick}: ${pct}%${vel} `, cancelar);
          else if (t.estado === 'finalizando') div.append(Tx`${nome}: tudo enviado, esperando ${t.nick} confirmar...`);
          else if (t.estado === 'concluido') div.append(Tx`${nome} entregue pra ${t.nick}, direto, sem passar pelo servidor.`);
          else div.append(Tx`${nome} pra ${t.nick}: ${fimDaTransferencia(t)} `);
        }
        div.dataset.transfer = t.id;
        break;
      }
      case 'fserv': {
        // Alguém pediu um arquivo da sua FServ (ui/fserv.js).
        const p = item.p;
        const nome = `"${p.nome}" (${tamBonito(p.tamanho)})`;
        const bt = (txt, fn) => el('button', { type: 'button', class: 'bt95 bt-mini', text: txt, onclick: fn });
        div.append(el('span', { class: 'estrelas', text: '📂' }), ' ');
        if (p.estado === 'pedido') div.append(nickEl(p.nick), Tx` pediu ${nome} da sua FServ. `, EXT_PROGRAMA.test(p.nome) ? el('b', { text: Tx('É um programa. ') }) : '',
          bt(Tx('Mandar'), () => FSERV.aprovar(p.id)), ' ', bt(Tx('Recusar'), () => FSERV.recusar(p.id)));
        else if (p.estado === 'fila') div.append(Tx`${nome} pra ${p.nick}: aprovado, esperando a vez (até 3 envios ao mesmo tempo, 1 por pessoa). `, bt(Tx('Desistir'), () => FSERV.recusar(p.id)));
        else if (p.estado === 'enviando') div.append(Tx`${nome} da sua FServ saindo pra ${p.nick}.`);
        else if (p.estado === 'recusado') div.append(Tx`${nome}: pedido de ${p.nick} recusado.`);
        else if (p.estado === 'expirou') div.append(Tx`${nome}: o pedido de ${p.nick} expirou (10 min sem resposta).`);
        else div.append(Tx`${nome} da sua FServ pra ${p.nick}: ${p.resultado === 'concluido' ? 'entregue.' : Tx`não foi (${p.resultado || 'parou'}).`}`);
        div.dataset.fserv = p.id;
        break;
      }
      case 'oferta-som': {
        const onde = item.onde && item.onde.startsWith('#') ? Tx` em ${item.onde}` : Tx(' pra você');
        div.append(el('span', { class: 'estrelas', text: '♪' }), ' ', nickEl(item.de), Tx` tocou "${item.nome}"${onde}, um som que você ainda não tem na sua pasta de sons. `);
        if (item.url) {
          const baixar = el('button', { type: 'button', class: 'bt95 bt-mini', text: item.guardado ? Tx('✓ Guardado') : Tx('⬇ Baixar pros meus sons'), disabled: !!item.guardado });
          baixar.addEventListener('click', async () => {
            baixar.disabled = true;
            if (await guardarLinkDeSom(item.url)) { item.guardado = true; baixar.textContent = Tx('✓ Guardado'); } else baixar.disabled = false;
          });
          div.append(Tx('Quer? '), el('button', { type: 'button', class: 'bt95 bt-mini', text: Tx('▶ Ouvir'), onclick: () => ouvirLink(item.url) }), ' ', baixar);
        } else div.append(Tx`Peça pra ${item.de} te mandar o arquivo (/enviar).`);
        break;
      }
      default: div.append(el('span', { class: 'estrelas', text: '*' }), ' ', formatar(item.texto));
    }
    return div;
  }

  function nicksOrdenados(r, canal) {
    const c = r.irc.canal(canal);
    if (!c) return [];
    const { simbolos } = r.irc.prefixos();
    const rank = (p) => (p ? simbolos.indexOf(p[0]) : 99);
    return [...c.nicks.values()].sort((a, b) => rank(a.prefixos) - rank(b.prefixos) || minusculo(a.nick).localeCompare(minusculo(b.nick)));
  }

  function tituloDe(b) {
    if (!b) return Tx('Painel vazio');
    const r = b.rede;
    if (b.tipo === 'status') return Tx`Status: ${r.irc.registrado ? Tx`${r.irc.nick} em ${r.def.nome} (${r.def.host}:${r.def.porta})` : `${r.def.nome}, ${r.estado}`}`;
    if (b.tipo === 'canal') {
      const c = r.irc.canal(b.nome);
      const qtd = c ? c.nicks.size : 0;
      const modos = c && (c.modos || c.chave || c.limite) ? ` [+${c.modos}${c.chave ? 'k' : ''}${c.limite ? 'l' : ''}]` : '';
      return `${b.nome} (${r.def.nome}, ${r.irc.nick || '...'}) [${qtd}]${modos}`;
    }
    return Tx`${b.nome} (${r.def.nome}, conversa privada)`;
  }

  function desenharJanela(p) {
    const b = buffers.get(p.chave);
    if (!b) return;
    p.sec.dataset.tipo = b.tipo;
    p.sec.dataset.chave = p.chave;
    p.titulo.textContent = tituloDe(b);
    p.icone.textContent = b.tipo === 'status' ? '🖥' : b.tipo === 'canal' ? '#' : '✉';
    desenharMensagens(p, b);
    desenharTopico(p);
    desenharNicks(p);
    p.entrada.placeholder = b.tipo === 'status' ? Tx('Status: aqui só vão comandos (/join #canal, /server, /ajuda)') : Tx`Falar em ${b.nome}...`;
  }

  function desenharTopico(p) {
    const b = buffers.get(p.chave);
    if (!b) return;
    if (b.tipo === 'canal') {
      const c = b.rede.irc.canal(b.nome);
      const texto = c && c.topico ? c.topico : Tx('(sem assunto)');
      p.topico.replaceChildren(formatar(texto));
      p.topico.title = semFormatacao(texto);
    } else if (b.tipo === 'pv') {
      p.topico.replaceChildren(Tx('Conversa privada com '), el('b', { text: b.nome }));
    } else {
      p.topico.replaceChildren(`${b.rede.def.desc || b.rede.def.host}`);
    }
  }

  function desenharNicks(p) {
    const b = buffers.get(p.chave);
    if (!b || b.tipo !== 'canal') { p.nicks.replaceChildren(); return; }
    const lista = nicksOrdenados(b.rede, b.nome);
    p.nicks.replaceChildren(...lista.map((n) => el('li', {
      class: `nick ${corNick(n.nick)}${n.ausente ? ' ausente' : ''}`,
      dataset: { nick: n.nick },
      title: n.ausente ? Tx`${n.nick} (ausente)` : n.conta ? Tx`${n.nick} (registrado)` : n.nick,
    }, el('span', { class: 'prefixo', text: n.prefixos ? n.prefixos[0] : '' }), n.nick)));
  }

  // Redesenha a janela de um buffer, se ela estiver aberta.
  function redesenhar(b, partes = ['titulo', 'topico', 'nicks']) {
    const p = janelas.get(b.chave);
    if (!p) return;
    if (partes.includes('titulo')) p.titulo.textContent = tituloDe(b);
    if (partes.includes('topico')) desenharTopico(p);
    if (partes.includes('nicks')) desenharNicks(p);
  }
  function redesenharRede(r) {
    for (const b of buffers.values()) if (b.rede === r) redesenhar(b);
    desenharNavegacao();
    atualizarBarra();
  }

  function itemArrastavel(b, props, ...filhos) {
    return el(props.tag || 'li', {
      ...props, tag: null, draggable: 'true',
      ondragstart: (e) => { e.dataTransfer.setData('text/x-satirirc', b.chave); e.dataTransfer.effectAllowed = 'move'; },
      onclick: () => abrir(b.chave),
      oncontextmenu: (e) => { e.preventDefault(); menuDaJanela(e, b); },
      onauxclick: (e) => { if (e.button === 1) fecharBuffer(b.chave); },
    }, ...filhos);
  }

  function desenharNavegacao() {
    if (document.hidden) return;
    const abertas = new Set(visiveis().map((j) => j.chave));
    const focado = focoChave;
    const classes = (b) => [abertas.has(b.chave) && 'visivel', b.chave === focado && 'ativa', b.naoLidas && 'nao-lida', b.mencao && 'com-mencao', !b.ativoNoCanal && 'fora'].filter(Boolean).join(' ');
    // Árvore
    const ul = $('#lista-arvore');
    const itens = [];
    for (const r of redes.values()) {
      const st = statusDe(r);
      const filhos = [...buffers.values()].filter((b) => b.rede === r && b.tipo !== 'status')
        .sort((a, b) => ordemTipo(b) - ordemTipo(a) || minusculo(a.nome).localeCompare(minusculo(b.nome)));
      itens.push(itemArrastavel(st, { class: `no-rede ${classes(st)} est-${r.estado.replace(/\W/g, '')}`, title: `${r.def.nome}: ${r.estado}` },
        el('span', { class: 'ic-rede', text: r.irc.registrado ? '🖧' : '⨯' }), el('span', { class: 'nome', text: `${r.def.nome}${r.irc.nick ? ' ' + r.irc.nick : ''}` })));
      for (const b of filhos) {
        itens.push(itemArrastavel(b, { class: `no-janela ${classes(b)}`, title: b.nome },
          el('span', { class: 'icone', text: b.tipo === 'canal' ? '#' : '✉' }),
          el('span', { class: 'nome', text: b.tipo === 'canal' ? b.nome.replace(/^#/, '') : b.nome }),
          b.naoLidas ? el('span', { class: 'contador', text: b.naoLidas > 99 ? '99+' : b.naoLidas }) : null));
      }
    }
    ul.replaceChildren(...itens);
    // Abas (switchbar)
    const abas = $('#abas');
    abas.replaceChildren(...[...buffers.values()].map((b) => itemArrastavel(b, { tag: 'button', type: 'button', class: `aba ${classes(b)}`, title: `${b.nome} (${b.rede.def.nome})` },
      el('span', { class: 'icone', text: b.tipo === 'status' ? '🖥' : b.tipo === 'canal' ? '#' : '✉' }),
      el('span', { class: 'nome', text: b.tipo === 'status' ? b.rede.def.nome : b.nome.replace(/^#/, '') }))));
    // Janelas minimizadas viram barrinhas no pé da área, igual no mIRC. O CSS só mostra a faixa
    // com as abas escondidas: com elas, a minimizada já está lá em cima.
    const mins = [...janelas.values()].filter((j) => j.estado === 'min').sort((a, b) => a.ordem - b.ordem);
    $('#minimizadas').replaceChildren(...mins.map((j) => {
      const b = buffers.get(j.chave);
      return el('button', { type: 'button', class: `minimizada${b && b.naoLidas ? ' nao-lida' : ''}`, title: Tx('Restaurar'), onclick: () => abrir(j.chave) },
        el('span', { class: 'titulo-icone', text: !b ? '' : b.tipo === 'status' ? '🖥' : b.tipo === 'canal' ? '#' : '✉' }),
        el('span', { class: 'nome', text: !b ? '' : b.tipo === 'status' ? b.rede.def.nome : b.nome }));
    }));
    $('#area-vazia').hidden = janelas.size > 0 && abertas.size > 0;
    atualizarTituloJanela();
  }

  function atualizarTituloJanela() {
    const b = bufferFoco();
    document.title = b ? Tx`SatirIRC - [${tituloDe(b)}]` : 'SatirIRC';
  }

  function atualizarBarra() {
    const r = redeFoco();
    const sc = $('#st-conexao');
    const conta = $('#st-conta');
    if (!r) { sc.textContent = Tx('Desconectado'); conta.textContent = ''; return; }
    sc.textContent = r.irc.registrado ? `● ${r.def.nome}: ${r.irc.nick}` : `○ ${r.def.nome}: ${r.estado}`;
    sc.className = 'campo-st ' + (r.irc.registrado ? 'ok' : 'ruim');
    if (!r.irc.registrado) { conta.textContent = ''; conta.onclick = null; }
    else if (r.irc.conta) { conta.textContent = Tx`✔ conta ${r.irc.conta}`; conta.className = 'campo-st ok'; conta.onclick = null; }
    else if (r.def.ergo) { conta.textContent = Tx('⚠ apelido sem dono: clique pra registrar'); conta.className = 'campo-st alerta clicavel'; conta.onclick = () => popupRegistro(r, true); }
    else { conta.textContent = Tx('sem login'); conta.className = 'campo-st'; conta.onclick = null; }
    $('#st-ausente').textContent = ausencia.ativo ? Tx`💤 ausente (${ausencia.motivo.rotulo})` : '';
    const ba = $('#bt-ausente .rotulo');
    if (ba) ba.textContent = ausencia.ativo ? Tx('Voltei') : Tx('Ausente');
    atualizarTituloJanela();
  }
  setInterval(() => { $('#st-hora').textContent = hora(new Date()); }, 10000);

  // ---------------------------------------------------------------- avisos e modais

  function aviso(texto, tipo = 'info', ms = 4500) {
    const a = el('div', { class: `aviso a-${tipo}`, text: texto });
    $('#avisos').append(a);
    setTimeout(() => a.classList.add('sumindo'), ms);
    setTimeout(() => a.remove(), ms + 600);
  }

  let filaModais = Promise.resolve();
  let modalAberto = 0;
  // Pop-up aberto de dentro de outro (ex.: Adicionar fala) vai por cima, sem entrar na fila.
  function modal(opcoes) {
    if (opcoes.porCima) return abrirModal(opcoes);
    const p = filaModais.then(() => abrirModal(opcoes));
    filaModais = p.catch(() => {});
    return p;
  }
  function abrirModal({ titulo, corpo, botoes = [{ texto: 'OK', valor: 'ok', primario: true }], validar, classe, aoAbrir, cancelar = 'cancelar' }) {
    return new Promise((resolve) => {
      modalAberto++;
      fecharMenus();
      const fundo = $('#fundo-modal');
      const erro = el('div', { class: 'erro-modal', hidden: true });
      const rodape = el('div', { class: 'rodape-modal' });
      const caixa = el('form', { class: `modal janela95 ${classe || ''}`, novalidate: true },
        el('div', { class: 'barra-titulo' }, el('span', { class: 'titulo-texto', text: titulo }),
          el('span', { class: 'botoes-titulo' }, cancelar ? el('button', { type: 'button', class: 'bt-titulo', text: Tx('×'), title: Tx('Fechar'), onclick: () => fechar(cancelar) }) : null)),
        el('div', { class: 'corpo-modal' }, corpo),
        erro, rodape);
      const campos = () => {
        const v = {};
        for (const i of caixa.querySelectorAll('[name]')) {
          if (i.type === 'radio') { if (i.checked) v[i.name] = i.value; }
          else v[i.name] = i.type === 'checkbox' ? i.checked : i.value;
        }
        return v;
      };
      const mostrarErro = (t) => { erro.textContent = t; erro.hidden = !t; };
      let ocupado = false;
      async function fechar(valor) {
        if (ocupado) return;
        const c = campos();
        if (validar && valor !== cancelar) {
          ocupado = true;
          caixa.classList.add('ocupado');
          let ok = false;
          try { ok = await validar(valor, c, mostrarErro); } catch (e) { mostrarErro(String(e.message || e)); }
          ocupado = false;
          caixa.classList.remove('ocupado');
          if (!ok) return;
        }
        caixa.remove();
        modalAberto--;
        if (!fundo.childElementCount) fundo.hidden = true;
        document.removeEventListener('keydown', tecla, true);
        resolve({ botao: valor, campos: c });
        setTimeout(() => { if (!modalAberto && janelas.get(focoChave)) janelas.get(focoChave).entrada.focus(); }, 0);
      }
      function tecla(e) { if (e.key === 'Escape' && cancelar && fundo.lastElementChild === caixa) { e.stopPropagation(); fechar(cancelar); } }
      for (const b of botoes) {
        rodape.append(el('button', { type: b.primario ? 'submit' : 'button', class: `bt95${b.primario ? ' primario' : ''}`, text: b.texto, onclick: (e) => { e.preventDefault(); fechar(b.valor); } }));
      }
      caixa.addEventListener('submit', (e) => {
        e.preventDefault();
        if (e.submitter && e.submitter.tagName === 'BUTTON' && !e.submitter.closest('.rodape-modal')) return;
        const prim = botoes.find((b) => b.primario);
        if (prim) fechar(prim.valor);
      });
      document.addEventListener('keydown', tecla, true);
      fundo.append(caixa);
      fundo.hidden = false;
      if (aoAbrir) aoAbrir(caixa, fechar, mostrarErro);
      const focoInicial = caixa.querySelector('[autofocus]') || caixa.querySelector('.corpo-modal input:not([type=checkbox]):not([type=radio]), .corpo-modal select, .corpo-modal textarea') || caixa.querySelector('button.primario');
      if (focoInicial) setTimeout(() => focoInicial.focus(), 30);
    });
  }

  function campoSenha(nome, rotulo) {
    const input = el('input', { type: 'password', name: nome, autocomplete: 'off', spellcheck: 'false', maxlength: '300' });
    const olho = el('button', { type: 'button', class: 'bt95 olho', title: 'Mostrar/esconder', text: '👁', onclick: () => { input.type = input.type === 'password' ? 'text' : 'password'; } });
    return el('label', { class: 'campo' }, el('span', { text: rotulo }), el('div', { class: 'com-olho' }, input, olho));
  }
  function campoTexto(nome, rotulo, valor = '', extra = {}) {
    return el('label', { class: 'campo' }, el('span', { text: rotulo }), el('input', { type: 'text', name: nome, value: valor, spellcheck: 'false', ...extra }));
  }
  const historicoCanal = () => (Number.isFinite(cfg.historicoCanal) ? cfg.historicoCanal : 10);

  function check(nome, rotulo, marcado) {
    return el('label', { class: 'check' }, el('input', { type: 'checkbox', name: nome, checked: !!marcado }), ' ', rotulo);
  }

  // ---------------------------------------------------------------- modo claro / escuro

  // Temas: claro (Windows 95), suave (grafite, fácil pros olhos), escuro (terminal DOS)
  // e mono (só branco no preto). O formato das janelas vem do data-modo (claro/escuro);
  // as cores, do data-paleta.
  const TEMAS = {
    claro: { modo: 'claro', paleta: '', nome: Tx('Claro: Windows 95') },
    suave: { modo: 'claro', paleta: 'suave', nome: Tx('Escuro suave: grafite, letra normal, mais fácil pros olhos') },
    escuro: { modo: 'escuro', paleta: '', nome: Tx('Escuro: terminal DOS') },
    mono: { modo: 'escuro', paleta: 'mono', nome: Tx('Monocromático: só branco no preto') },
  };
  const temaAtual = () => (cfg && TEMAS[cfg.modo] ? cfg.modo : (document.body.dataset.paleta || document.body.dataset.modo || 'claro'));
  const ehEscuro = (tema) => tema !== 'claro';
  function aplicarModo(tema) {
    if (!TEMAS[tema]) tema = 'claro';
    const T = TEMAS[tema];
    document.body.dataset.modo = T.modo;
    if (T.paleta) document.body.dataset.paleta = T.paleta; else delete document.body.dataset.paleta;
    const escuro = ehEscuro(tema);
    const b = $('#bt-modo');
    if (b) {
      $('.icone', b).textContent = escuro ? '☀' : '☾';
      $('.rotulo', b).textContent = escuro ? Tx('Claro') : Tx('Escuro');
      b.title = escuro ? Tx('Voltar pro Windows 95 (modo claro)') : Tx('Virar o tema escuro (escolha qual em Opções → Aparência)');
    }
  }
  async function alternarModo() {
    const atual = temaAtual();
    const novo = ehEscuro(atual) ? 'claro' : (TEMAS[cfg.ultimoEscuro] ? cfg.ultimoEscuro : 'escuro');
    aplicarModo(novo);
    await salvarCfg(ehEscuro(atual) ? { modo: novo, ultimoEscuro: atual } : { modo: novo });
  }

  // O resto da aparência (Opções → Aparência).
  function aplicarAparencia() {
    const raiz = document.body;
    raiz.classList.toggle('nicks-uma-cor', cfg.coresNicks === 'uma');
    raiz.classList.toggle('sem-cores-mirc', cfg.coresMirc === false);
    raiz.classList.toggle('sem-entradas', cfg.esconderEntradas === true);
    raiz.classList.toggle('sem-hora', cfg.formatoHora === 'nenhuma');
    raiz.classList.toggle('com-cor-meu-nick', !!cfg.corMeuNick);
    if (cfg.corMeuNick) raiz.style.setProperty('--meu-nick', cfg.corMeuNick); else raiz.style.removeProperty('--meu-nick');
    if (cfg.fonteChat) raiz.style.setProperty('--fonte-chat', cfg.fonteChat); else raiz.style.removeProperty('--fonte-chat');
  }

  // ---------------------------------------------------------------- fundo das conversas
  // Papel de parede atrás das mensagens (igual o mIRC deixava). Fundo escuro = letras claras e
  // vice-versa, seja qual for o tema: o CSS troca as cores só dentro da área de conversa.
  const FUNDOS = {
    '': { nome: Tx('Nenhum (a cor do tema)') },
    'satirzinho-claro': { nome: Tx('Satirzinho claro'), url: 'fundos/satirzinho-claro.png', tom: 'claro', cor: '#ffffff' },
    'satirzinho-escuro': { nome: Tx('Satirzinho escuro'), url: 'fundos/satirzinho-escuro.png', tom: 'escuro', cor: '#000000' },
    meu: { nome: Tx('Uma imagem minha') },
  };
  let fundoMeu = null;   // { url, tom }

  // Claro ou escuro: média da luminosidade da imagem reduzida pra 32x32.
  function tomDaImagem(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = 32;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 32, 32);
        const d = ctx.getImageData(0, 0, 32, 32).data;
        let soma = 0;
        for (let i = 0; i < d.length; i += 4) soma += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
        resolve(soma / (d.length / 4) < 0.5 ? 'escuro' : 'claro');
      };
      img.onerror = () => resolve('claro');
      img.src = url;
    });
  }

  async function carregarFundoMeu() {
    if (!P || !P.fundo) return null;
    const r = await P.fundo.ler();
    fundoMeu = r ? { url: r.url, tom: await tomDaImagem(r.url) } : null;
    return fundoMeu;
  }

  function aplicarFundo() {
    const raiz = document.body;
    const qual = cfg.fundoJanelas || '';
    let f = FUNDOS[qual];
    if (qual === 'meu') f = fundoMeu ? { ...fundoMeu, cor: fundoMeu.tom === 'escuro' ? '#000000' : '#ffffff', veu: cfg.fundoVeu !== false } : null;
    if (!f || !f.url) {
      delete raiz.dataset.papel;
      delete raiz.dataset.tomPapel;
      raiz.style.removeProperty('--papel');
      raiz.style.removeProperty('--papel-cor');
      return;
    }
    raiz.dataset.papel = qual;
    raiz.dataset.tomPapel = f.tom;
    const veu = f.tom === 'escuro' ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.62)';
    raiz.style.setProperty('--papel', (f.veu ? Tx`linear-gradient(${veu}, ${veu}), ` : '') + `url("${f.url}")`);
    raiz.style.setProperty('--papel-cor', f.cor);
  }

  // ---------------------------------------------------------------- menus e barra de ferramentas

  let menuAberto = null;
  function fecharMenus() {
    menuAberto = null;
    document.querySelectorAll('.menu-topo.aberto').forEach((m) => m.classList.remove('aberto'));
    $('#menu-flutuante').hidden = true;
  }

  function itensDoMenu(lista) {
    return lista.map((it) => {
      if (it === '-') return el('hr');
      const [texto, acao, opcoes = {}] = it;
      const desabilitado = typeof opcoes.se === 'function' && !opcoes.se();
      return el('button', {
        type: 'button', class: `item-menu${opcoes.marcado ? ' marcado' : ''}`, disabled: desabilitado,
        onclick: () => { fecharMenus(); acao(); },
      }, el('span', { class: 'marca', text: opcoes.marcado && opcoes.marcado() ? '✓' : '' }), el('span', { text: texto }), el('span', { class: 'atalho', text: opcoes.atalho || '' }));
    });
  }

  function abrirMenuFlutuante(x, y, lista, titulo) {
    const m = $('#menu-flutuante');
    m.replaceChildren(...(titulo ? [el('div', { class: 'menu-titulo', text: titulo })] : []), ...itensDoMenu(lista));
    m.hidden = false;
    m.style.left = Math.min(x, innerWidth - m.offsetWidth - 6) + 'px';
    m.style.top = Math.min(y, innerHeight - m.offsetHeight - 6) + 'px';
  }

  const conectada = () => !!(redeFoco() && redeFoco().irc.registrado);
  const emCanalOuPv = () => { const b = bufferFoco(); return !!(b && b.tipo !== 'status'); };
  const emCanal = () => { const b = bufferFoco(); return !!(b && b.tipo === 'canal'); };

  function definicaoMenus() {
    return [
      [Tx('Arquivo'), [
        [Tx('Conectar no SATIRISMO.ORG'), () => conectarRede('satirismo', { manual: true }), { se: () => !redes.get('satirismo')?.irc.conectado }],
        [Tx('Outras redes / servidores...'), () => dialogoServidores()],
        [Tx('Mandar arquivo direto (P2P)...'), () => escolherArquivo(bufferFoco()), { se: () => bufferFoco()?.tipo === 'pv' }],
        [Tx('FServ: compartilhar uma pasta...'), () => dialogoOpcoes('fserv'), { se: () => !!FSERV }],
        '-',
        [Tx('Desconectar desta rede'), () => desconectarRede(redeFoco()), { se: () => !!redeFoco()?.irc.conectado }],
        [Tx('Reconectar esta rede'), () => reconectar(redeFoco()), { se: () => !!redeFoco() }],
        '-',
        [Tx('Opções...'), () => dialogoOpcoes(), { atalho: 'Alt+O' }],
        '-',
        [Tx('Sair'), sairDeVez],
      ]],
      [Tx('Exibir'), [
        [Tx('Tema escuro'), alternarModo, { marcado: () => ehEscuro(temaAtual()) }],
        '-',
        [Tx('Árvore de janelas'), () => alternarParte('arvore'), { marcado: () => cfg.esconderArvore !== true }],
        [Tx('Abas de janelas'), () => alternarParte('abas'), { marcado: () => cfg.esconderAbas !== true }],
        [Tx('Lista de apelidos nos canais'), () => alternarParte('nicks'), { marcado: () => cfg.esconderNicks !== true }],
        '-',
        [Tx('Letra maior'), () => tamanhoLetra(1), { atalho: 'Ctrl++' }],
        [Tx('Letra menor'), () => tamanhoLetra(-1), { atalho: 'Ctrl+-' }],
      ]],
      [Tx('Canais'), [
        [Tx('Explorar canais desta rede...'), () => abrirExplorador(redeFoco()), { se: conectada }],
        [Tx('Entrar num canal...'), () => pedirCanal(), { se: conectada }],
        [Tx('Configurações do canal...'), () => centralDoCanal(), { se: emCanal }],
        [Tx('Sons liberados no canal (sem +C)'), () => { const b = bufferFoco(); const c = b.rede.irc.canal(b.nome); COMANDOS[(c && (c.modos || '').includes('C')) ? 'comsom' : 'semsom']([]); }, { se: emCanal, marcado: () => { const b = bufferFoco(); const c = b && b.tipo === 'canal' && b.rede.irc.canal(b.nome); return !!c && !(c.modos || '').includes('C'); } }],
        '-',
        [Tx('Sair deste canal'), () => { const b = bufferFoco(); if (b && b.tipo === 'canal') b.rede.irc.sairCanal(b.nome, M.saida()); }, { se: emCanal }],
      ]],
      [Tx('Ferramentas'), [
        [Tx('Editor de script (aliases e macros)...'), () => editorScript('aliases'), { atalho: 'Alt+R' }],
        ['Macros...', () => dialogoMacros(), { atalho: 'Alt+M' }],

        [Tx('Personagens do Satirismo...'), () => dialogoPersonagens(), { atalho: 'Alt+P' }],
        ['ASCII emojis...', () => popupAscii()],
        '-',
        [Tx('Tocando agora (/np)'), () => tocandoAgora(), { se: emCanalOuPv }],
        [ausencia.ativo ? Tx('Voltar do modo ausente') : Tx('Ficar ausente...'), () => (ausencia.ativo ? voltar() : popupAusente()), { se: conectada }],
        '-',
        [Tx('Ouvir o modem de novo'), () => SOM.modem(cfg.somModem)],
      ]],
      [Tx('Comandos'), [
        [Tx('Slap (a truta)'), () => COMANDOS.slap([]), { se: emCanalOuPv }],
        [Tx('Zoar alguém'), () => COMANDOS.zoar([]), { se: emCanalOuPv }],
        [Tx('Arco-íris...'), () => dialogoArco(), { se: emCanalOuPv }],
        [Tx('Rolar dado'), () => COMANDOS.dado([]), { se: emCanalOuPv }],
        [Tx('Cara ou coroa'), () => COMANDOS.moeda([]), { se: emCanalOuPv }],
        '-',
        [Tx('Trocar apelido...'), () => pedirNick(), { se: conectada }],
        [Tx('Registrar meu apelido...'), () => popupRegistro(redeFoco(), true), { se: () => conectada() && redeFoco().def.ergo && !redeFoco().irc.conta }],
        [Tx('Identificar no NickServ...'), () => identificarNickServ(redeFoco()), { se: conectada }],
        [Tx('Para nerds (avançado)...'), () => dialogoNerd((redeFoco() || { id: 'satirismo' }).id)],
      ]],
      [Tx('Janela'), [
        ...itensOrganizador(),
        '-',
        [Tx('Minimizar a janela em foco'), () => minimizar(focoChave), { se: () => !!focoChave }],
        [Tx('Fechar a janela em foco'), () => fecharJanela(focoChave), { se: () => !!focoChave }],
        [Tx('Sair do canal / fechar a conversa em foco'), () => { const b = bufferFoco(); if (b) fecharBuffer(b.chave); }, { se: emCanalOuPv }],
        [Tx('Próxima janela'), () => proximaJanela(1), { atalho: 'Ctrl+Tab' }],
        ...(buffers.size ? ['-'] : []),
        ...[...buffers.values()].slice(0, 30).map((b, i) => [`${i < 9 ? i + 1 + '  ' : ''}${b.tipo === 'status' ? Tx('Status: ') + b.rede.def.nome : b.nome}`, () => abrir(b.chave), { marcado: () => b.chave === focoChave }]),
      ]],
      [Tx('Ajuda'), [
        [Tx('Manual do SatirIRC (a wiki)...'), () => abrirManual(), { atalho: 'F1' }],
        [Tx('Comandos e atalhos (resumo)...'), () => popupAjuda()],
        [Tx('Procurar versão nova...'), () => procurarAtualizacao()],
        [Tx('Sobre o SatirIRC...'), () => popupSobre()],
      ]],
    ];
  }

  function montarMenus() {
    const nav = $('#menus');
    nav.querySelectorAll('.menu-topo').forEach((m) => m.remove());
    for (const [nome] of definicaoMenus()) {
      const lista = el('div', { class: 'lista-menu' });
      const topo = el('div', { class: 'menu-topo' },
        el('button', {
          type: 'button', class: 'rotulo-menu', text: nome,
          onclick: (e) => { e.stopPropagation(); if (menuAberto === nome) fecharMenus(); else abrirMenu(topo, nome, lista); },
          onmouseenter: () => { if (menuAberto && menuAberto !== nome) abrirMenu(topo, nome, lista); },
        }), lista);
      nav.append(topo);
    }
  }
  function abrirMenu(topo, nome, lista) {
    fecharMenus();
    menuAberto = nome;
    // Recria na hora: os itens dependem do estado (conectado, ausente...).
    const def = definicaoMenus().find(([n]) => n === nome);
    lista.replaceChildren(...itensDoMenu(def[1]));
    topo.classList.add('aberto');
  }

  function botaoFerramenta(id, icone, rotulo, titulo, acao, comRotulo = true) {
    return el('button', { type: 'button', id, class: `bt-ferramenta${comRotulo ? '' : ' so-icone'}`, title: titulo, onclick: acao },
      el('span', { class: 'icone', text: icone }), comRotulo ? el('span', { class: 'rotulo', text: rotulo }) : null);
  }
  const sep = () => el('span', { class: 'sep-ferramenta' });

  function montarFerramentas() {
    const barra = $('#ferramentas');
    barra.replaceChildren(
      botaoFerramenta('bt-conectar', '⚡', Tx('Conectar'), Tx('Redes e servidores: escolher a rede e conectar'), () => dialogoServidores((redeFoco() || { id: 'satirismo' }).id)),
      botaoFerramenta('bt-canais', '📺', Tx('Canais'), Tx('Explorar os canais desta rede'), () => abrirExplorador(redeFoco())),
      botaoFerramenta('bt-opcoes', '⚙', Tx('Opções'), Tx('Opções (Alt+O)'), () => dialogoOpcoes()),
      sep(),
      botaoFerramenta('bt-ausente', '💤', Tx('Ausente'), Tx('Ficar ausente / voltar'), () => (ausencia.ativo ? voltar() : popupAusente())),
      botaoFerramenta('bt-np', '♫', Tx('Tocando'), Tx('Contar o que você tá ouvindo'), () => tocandoAgora()),
      botaoFerramenta('bt-macros', '⌨', 'Macros', Tx('Seus macros e as zoeiras prontas'), (e) => menuMacros(e.currentTarget)),
      botaoFerramenta('bt-personagens', '🎭', Tx('Personagens'), Tx('Falas dos personagens do Satirismo (Alt+P)'), () => dialogoPersonagens()),
      botaoFerramenta('bt-ascii', '(ツ)', 'ASCII', 'ASCII emojis', () => popupAscii()),
      sep(),
      botaoFerramenta('bt-organizar', '⊞', Tx('Organizar ▾'), Tx('Organizar as janelas: cascata, lado a lado, grade, canal + conversas...'), (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        abrirMenuFlutuante(r.left, r.bottom, itensOrganizador(), Tx('Organizar janelas'));
      }),
      botaoFerramenta('bt-cascata', '❐', Tx('Cascata'), Tx('Cascata'), () => organizar('cascata'), false),
      botaoFerramenta('bt-grade', '⊞', Tx('Grade'), Tx('Grade (lado a lado)'), () => organizar('grade'), false),
      sep(),
      botaoFerramenta('bt-modo', '☾', Tx('Escuro'), '', alternarModo),
      botaoFerramenta('bt-feedback', '📣', 'Feedback', Tx('Deu pau? Quer alguma coisa nova? Manda pro Zaro (com print da tela)'), () => abrirFeedback()),
      botaoFerramenta('bt-ajuda', '?', Tx('Ajuda'), Tx('Manual do SatirIRC (F1)'), () => abrirManual(), false),
    );
    aplicarModo(temaAtual());
  }

  function menuMacros(botao) {
    const r = botao.getBoundingClientRect();
    const meus = (cfg.macros || []).map((m) => [m.nome, () => rodarMacro(m), { atalho: m.tecla || (m.comando ? '/' + m.comando : '') }]);
    abrirMenuFlutuante(r.left, r.bottom, [
      ...(meus.length ? meus : [[Tx('(nenhum macro seu ainda)'), () => dialogoMacros()]]),
      '-',
      [Tx('Criar / editar meus macros...'), () => dialogoMacros(), { atalho: 'Alt+M' }],
      [Tx('Meus comandos (aliases)...'), () => editorScript('aliases'), { atalho: 'Alt+R' }],
      '-',
      [Tx('🐟 Slap'), () => COMANDOS.slap([])],
      [Tx('🔥 Zoar'), () => COMANDOS.zoar([])],
      [Tx('🌈 Arco-íris...'), () => dialogoArco()],
      [Tx('🎲 Dado'), () => COMANDOS.dado([])],
      [Tx('🪙 Cara ou coroa'), () => COMANDOS.moeda([])],
      [Tx('🎱 Bola 8...'), () => pedirTexto(Tx('Bola 8 satírica'), Tx('Qual a pergunta?'), (t) => COMANDOS['8ball']([], t))],
    ], 'Macros');
  }

  function alternarParte(parte) {
    const chave = { arvore: 'esconderArvore', abas: 'esconderAbas', nicks: 'esconderNicks' }[parte];
    salvarCfg({ [chave]: !cfg[chave] });
    aplicarPartes();
  }
  function aplicarPartes() {
    document.body.classList.toggle('sem-arvore', !!cfg.esconderArvore);
    document.body.classList.toggle('sem-abas', !!cfg.esconderAbas);
    document.body.classList.toggle('sem-nicks', !!cfg.esconderNicks);
  }
  function tamanhoLetra(d) {
    const t = Math.min(24, Math.max(11, (cfg.tamLetra || 14) + d));
    salvarCfg({ tamLetra: t });
    document.documentElement.style.setProperty('--tam', t + 'px');
  }

  // ---------------------------------------------------------------- sons

  const velho = (tempo) => tempo && Date.now() - new Date(tempo).getTime() > 15000; // histórico, não é agora

  // Bipe só quando faz sentido:
  // - não durante a conexão (o bot dando oi, o histórico do canal);
  // - não pra mensagem antiga (replay de histórico);
  // - privado só se a pessoa quer bipe em privado, e nunca na conversa que já está aberta na frente.
  function deveBipar(r, destino, { pv, tempo }) {
    if (cfg.som === false) return false;
    if (Date.now() < (r.silencioAte || 0) || velho(tempo)) return false;
    const onde = cfg.bipeOnde || 'tudo';
    if (pv) {
      if (onde === 'canal') return false;
      if (destino && destino.chave === focoChave && document.hasFocus()) return false;
    } else if (onde === 'pv') return false;
    return true;
  }

  let meusSons = [];
  async function listarMeusSons() {
    meusSons = (P && P.sons) ? await P.sons.listar() : [];
    return meusSons;
  }
  // Nome do /som -> chave tocável: primeiro os clipes do Satirismo, depois os da pessoa.
  async function chaveDoSom(nome) {
    if (!nome) return null;
    const clip = SOM.CLIPES.find((c) => c.id === nome);
    if (clip) return 'clip:' + clip.id;
    const meu = (await listarMeusSons()).find((f) => SOM.nomeCurto(f) === nome);
    return meu ? 'meu:' + meu : null;
  }

  // ---------------------------------------------------------------- conexão

  async function conectarRede(id, { manual = false } = {}) {
    const def = defRede(id);
    if (!def) { aviso(Tx('Rede desconhecida: ') + id, 'erro'); return; }
    const r = criarRede(def);
    clearTimeout(r.timer);
    if (manual || !r.jaTocou) { if (cfg.modem !== false) SOM.modem(cfg.somModem); r.jaTocou = true; }
    r.silencioAte = Date.now() + 30000; // bot dando oi e histórico do canal não bipam
    const senha = await armazenamento.lerSenha(r.id);
    r.senhaErradaAgora = false;
    r.estado = 'discando...';
    const st = statusDe(r);
    linha(st, { tipo: 'eu', texto: Tx`Conectando em ${def.host}:${def.porta}${def.tls === false ? '' : Tx(' (TLS)')} como ${cfg.nick}${senha ? Tx(', com senha') : ''}...` });
    if (manual && !janelas.has(st.chave)) abrir(st.chave, { semFoco: true });
    desenharNavegacao();
    atualizarBarra();
    const av = avancadoDe(r.id);
    const senhaServidor = await armazenamento.lerSenha(r.id + ':pass');
    r.altsUsados = new Set();
    r.irc.conectar({
      nick: r.nickTentativa || av.apelido || cfg.nick, senha, nomeReal: av.nomeReal || cfg.nomeReal,
      usuario: av.usuario, senhaServidor, conta: av.conta, login: av.login,
    });
    return r;
  }

  function desconectarRede(r) {
    if (!r) return;
    clearTimeout(r.timer);
    r.irc.sair(M.saida());
  }
  function reconectar(r) {
    if (!r) return;
    clearTimeout(r.timer);
    if (r.irc.conectado) { r.irc.sair(M.saida()); setTimeout(() => conectarRede(r.id, { manual: true }), 900); }
    else conectarRede(r.id, { manual: true });
  }

  function agendarReconexao(r) {
    clearTimeout(r.timer);
    const espera = [3, 8, 20, 45, 90][Math.min(r.tentativas, 4)];
    r.tentativas++;
    r.estado = Tx`caiu, tentando de novo em ${espera}s`;
    linha(statusDe(r), { tipo: 'info', texto: Tx`Tentando de novo em ${espera} segundos...` });
    r.timer = setTimeout(() => conectarRede(r.id), espera * 1000);
    desenharNavegacao();
    atualizarBarra();
  }

  // ---------------------------------------------------------------- eventos de IRC (por rede)

  function ligarEventos(r) {
    const irc = r.irc;
    const st = () => statusDe(r);

    irc.on('estado', (e) => {
      if (e.estado === 'conectando') r.estado = 'discando...';
      else if (e.estado === 'negociando') r.estado = 'entrando...';
      else if (e.estado === 'desconectado') {
        r.estado = 'desconectado';
        for (const b of buffers.values()) {
          if (b.rede !== r) continue;
          if (b.tipo === 'canal') b.ativoNoCanal = false;
          linha(b, { tipo: 'erro', texto: Tx`Desconectado: ${e.motivo || Tx('sem motivo')}` });
        }
        if (/certificado/.test(e.motivo || '') && !r.def.inseguro) {
          linha(st(), { tipo: 'erro', texto: Tx('Dá pra conectar mesmo assim em Redes → editar a rede → "aceitar certificado inválido". A conversa continua cifrada, só não dá pra provar que é o servidor certo.') });
        } else if (!e.deVez && !r.segurar) agendarReconexao(r);
      }
      redesenharRede(r);
    });

    irc.on('registrado', (e) => {
      r.tentativas = 0;
      r.estado = 'conectado';
      linha(st(), { tipo: 'eu', texto: Tx`Pronto! Você entrou em ${r.def.nome} como ${e.nick}.` });
      if (r.def.padrao && !avancadoDe(r.id).apelido && minusculo(e.nick) !== minusculo(cfg.nick) && !e.nick.includes('|')) salvarCfg({ nick: e.nick });
      redesenharRede(r);
    });

    irc.on('motd', (e) => { for (const l of e.linhas) linha(st(), { tipo: 'motd', texto: l }); });

    irc.on('pronto', async () => {
      r.silencioAte = Date.now() + 10000;
      // Coisas de nerd primeiro: NickServ, modos e comandos ao conectar (OPER e afins).
      const av = avancadoDe(r.id);
      if (irc.precisaIdentificar()) {
        linha(st(), { tipo: 'info', texto: Tx`Identificando no NickServ como ${irc.contaLogin || irc.nick}...` });
        irc.identificar(irc.senha);
      }
      if (av.modos) irc.enviar(`MODE ${irc.nick} ${av.modos}`);
      const cmds = await lerComandosAoConectar(r.id);
      if (cmds.length) {
        linha(st(), { tipo: 'info', texto: Tx`Rodando ${cmds.length === 1 ? Tx('1 comando') : cmds.length + Tx(' comandos')} ao conectar.` });
        for (const c of cmds) processar(c.startsWith('/') ? c : Tx('/raw ') + c, st());
      }
      // Em inglês, o servidor também responde em inglês (NickServ, ChanServ, erros): LANGUAGE do Ergo.
      if (window.SatirIdioma && window.SatirIdioma.ingles && irc.isupport.LANGUAGE) irc.enviar('LANGUAGE en');
      const salvos = (cfg.canais && cfg.canais[r.id]) || r.def.canais || [];
      for (const c of salvos) irc.entrar(c);
      if (ausencia.ativo) irc.ficarAusente(ausencia.motivo.msg);
      const abrirLista = !salvos.length || (r.def.padrao && cfg.primeiraVez);
      setTimeout(async () => {
        if (!irc.registrado) return;
        if (r.def.ergo && !irc.conta && !r.registroOferecido) { r.registroOferecido = true; await popupRegistro(r, false); }
        if (r.def.padrao && cfg.primeiraVez) await salvarCfg({ primeiraVez: false });
        if (abrirLista && irc.registrado) abrirExplorador(r);
      }, 1500);
    });

    irc.on('logado', (e) => {
      if (e.conta) linha(st(), { tipo: 'eu', texto: Tx`Logado na conta ${e.conta}. Ninguém usa seu apelido sem a senha.` });
      atualizarBarra();
    });

    irc.on('nick-recusado', async (e) => {
      const pend = ausencia.porRede[r.id];
      if (pend && pend.nickPedido) { falhouNickAusente(r, e.texto); return; }
      if (!e.antesDeEntrar) {
        info(null, Tx`Não deu pra usar o apelido ${e.nick}: ${e.texto}`, 'erro');
        if (!irc.conta || minusculo(irc.conta) !== minusculo(e.nick)) info(null, Tx`Se o ${e.nick} é seu: Ferramentas → Identificar no NickServ com a conta ${e.nick}, e depois /nick ${e.nick} de novo.`);
        return;
      }
      if (!r.def.ergo) {
        // Redes de fora: tenta o apelido alternativo e depois com número, sem encher o saco.
        r.altsUsados = r.altsUsados || new Set();
        r.altsUsados.add(minusculo(e.nick));
        const base = avancadoDe(r.id).apelido || cfg.nick;
        const alt = [...(avancadoDe(r.id).apelidosAlt || []), cfg.nickAlt].find((n) => n && !r.altsUsados.has(minusculo(n)))
          || `${base.slice(0, 26)}${Math.floor(Math.random() * 900 + 100)}`;
        linha(st(), { tipo: 'info', texto: Tx`${e.nick} está ocupado aqui. Tentando ${alt}...` });
        irc.nickDesejado = alt;
        irc.trocarNick(alt);
        return;
      }
      if (r.senhaErradaAgora) return;
      r.segurar = true;
      const res = await modal({
        titulo: Tx`O apelido ${e.nick} já tem dono`,
        cancelar: null,
        corpo: el('div', { class: 'com-icone' }, el('div', { class: 'icone-grande', text: '⚠' }), el('div', {},
          el('p', {}, el('b', { text: e.nick }), Tx(' já está registrado ou tem alguém usando agora.')),
          el('p', { text: Tx('Se é seu, coloca a senha. Se não é, escolhe outro (e para de se passar pelos outros).') }))),
        botoes: [{ texto: Tx('É meu, tenho a senha'), valor: 'meu', primario: true }, { texto: Tx('Usar outro apelido'), valor: 'outro' }],
      });
      if (res.botao === 'meu') await pedirSenhaEReconectar(r, e.nick);
      else await escolherOutroNick(r, e.nick);
      r.segurar = false;
    });

    irc.on('senha-errada', async () => {
      r.senhaErradaAgora = true;
      r.segurar = true;
      if (!r.def.ergo) {
        linha(st(), { tipo: 'erro', texto: Tx('A senha guardada pra esta rede não funcionou. Ferramentas → Identificar no NickServ pra tentar outra.') });
        await armazenamento.salvarSenha(null, r.id);
        r.segurar = false;
        return;
      }
      const res = await modal({
        titulo: Tx('A senha não bateu'),
        cancelar: null,
        corpo: el('div', { class: 'com-icone' }, el('div', { class: 'icone-grande', text: '⛔' }), el('div', {},
          el('p', {}, Tx('O servidor recusou a senha guardada pro apelido '), el('b', { text: cfg.nick }), '.'),
          el('p', { class: 'dica', text: Tx('Cuidado: depois de 3 tentativas erradas o servidor te faz esperar 1 minuto. Esqueceu a senha? Entra com outro apelido e pede pro Zaro.') }))),
        botoes: [{ texto: Tx('Digitar a senha de novo'), valor: 'senha', primario: true }, { texto: Tx('Usar outro apelido'), valor: 'outro' }],
      });
      if (res.botao === 'senha') await pedirSenhaEReconectar(r, cfg.nick);
      else { await armazenamento.salvarSenha(null, r.id); await escolherOutroNick(r, cfg.nick); }
      r.senhaErradaAgora = false;
      r.segurar = false;
    });

    irc.on('registro', (e) => { if (r.esperandoRegistro) r.esperandoRegistro(e); });

    irc.on('satigame', e => {
      if (!velho(e.tempo)) jogosRede(r)?.receber(e.de, e.texto);
    });
    irc.on('msg', (m) => {
      if (m.canal?.toLowerCase() === '#satigames' && !velho(m.tempo) && !irc.souEu(m.de))
        jogosRede(r)?.anuncio(m.de, m.texto);
      if (m.doServidor && /wait .* before you can use \/LIST/i.test(m.texto)) {
        const s = /You have ([\d.]+)s left/i.exec(m.texto);
        esperaLista(r, s ? Math.ceil(Number(s[1])) : 60);
        return;
      }
      let destino;
      const servico = m.tipo === 'notice' && ['nickserv', 'chanserv', 'hostserv', 'histserv', 'global', 'memoserv', 'operserv'].includes(minusculo(m.de));
      if (m.canal) destino = buffer(r, m.canal, 'canal');
      else if (m.doServidor || m.alvo === '*') destino = st();
      else if (m.tipo === 'notice') destino = (bufferFoco() && bufferFoco().rede === r) ? bufferFoco() : st();
      else {
        const nome = m.proprio ? m.alvo : m.de;
        const novo = !acharBuffer(r, nome);
        destino = buffer(r, nome, 'pv');
        // Conversa nova abre janela sozinha (igual o mIRC), sem roubar o foco de quem está digitando.
        if (novo && !m.proprio && cfg.abrirPvSozinho !== false) abrir(destino.chave, { semFoco: true });
      }
      const mencaoCanal = !m.proprio && !!m.canal && !m.doServidor && ehMencao(r, m.texto);
      const pvRecebido = !m.proprio && !m.canal && !m.doServidor && m.tipo !== 'notice' && !servico;
      linha(destino, { tipo: m.tipo === 'privmsg' ? 'msg' : m.tipo, nick: m.doServidor ? '' : m.de, texto: m.texto, tempo: m.tempo, proprio: m.proprio, mencao: mencaoCanal });
      if (mencaoCanal || pvRecebido) {
        if (deveBipar(r, destino, { pv: pvRecebido, tempo: m.tempo })) SOM.bip(cfg.somBip);
        if (P) P.chamarAtencao(m.canal ? Tx`${m.de} em ${m.canal}` : Tx`${m.de} (privado)`, semFormatacao(m.texto));
        if (ausencia.ativo && pvRecebido && !ausencia.respondidos.has(r.id + minusculo(m.de))) {
          ausencia.respondidos.add(r.id + minusculo(m.de));
          irc.mensagem(m.de, Tx`[resposta automática] ${irc.nick.replace(/\|.*/, '')} está ausente: ${ausencia.motivo.msg}`, 'notice');
        }
      }
    });

    irc.on('entrei', (e) => {
      const b = buffer(r, e.canal, 'canal');
      b.nome = e.canal;
      b.ativoNoCanal = true;
      linha(b, { tipo: 'eu', texto: Tx`Agora você está em ${e.canal}` });
      const lista = (cfg.canais && cfg.canais[r.id]) || [];
      if (!lista.map(minusculo).includes(minusculo(e.canal))) salvarCfg({ canais: { ...(cfg.canais || {}), [r.id]: [...lista, e.canal] } });
      if (r.entrarAbrindo.delete(minusculo(e.canal))) abrir(b.chave);
      else if (!janelas.has(b.chave)) abrir(b.chave, { semFoco: !!focoChave && buffers.get(focoChave)?.tipo !== 'status' });
      irc.enviar(`MODE ${e.canal}`);
      irc.pedirHistorico(e.canal, historicoCanal());
      desenharNavegacao();
    });

    // O que rolou no canal antes de entrar (CHATHISTORY). Na reconexão só entra o que ainda não
    // está na tela: o que é mais novo que a última mensagem que a janela já tem.
    irc.on('historico', (e) => {
      const b = buffer(r, e.canal, 'canal');
      let ultima = 0;
      for (let i = b.linhas.length - 1; i >= 0; i--) {
        const l = b.linhas[i];
        if (['msg', 'acao', 'notice'].includes(l.tipo)) { ultima = +l.tempo; break; }
      }
      const novas = e.msgs.filter((m) => !m.doServidor && +m.tempo > ultima).sort((a, b2) => a.tempo - b2.tempo);
      if (!novas.length) return;
      const qual = ultima ? Tx('o que rolou enquanto você estava fora') : (novas.length === 1 ? Tx('a última mensagem') : Tx`as últimas ${novas.length} mensagens`);
      linha(b, { tipo: 'info', texto: Tx`\x0314— ${qual} em ${e.canal} —\x0F`, antiga: true });
      for (const m of novas) linha(b, { tipo: m.tipo === 'privmsg' ? 'msg' : m.tipo, nick: m.de, texto: m.texto, tempo: m.tempo, proprio: m.proprio, antiga: true });
      linha(b, { tipo: 'info', texto: Tx('\x0314— agora —\x0F'), antiga: true });
    });
    r.entrarAbrindo = new Set();

    irc.on('entrou', (e) => {
      if (irc.souEu(e.nick)) return;
      if (e.canal.toLowerCase() === '#satigames') jogosRede(r)?.entrou(e.nick);
      const b = buffer(r, e.canal, 'canal');
      linha(b, { tipo: 'entrou', texto: Tx`${e.nick} entrou${r.def.ergo && !e.conta ? Tx(' (sem registro)') : ''}` });
      redesenhar(b);
    });

    irc.on('saiu', (e) => {
      const b = acharBuffer(r, e.canal);
      if (e.eu) {
        const lista = (cfg.canais && cfg.canais[r.id]) || [];
        salvarCfg({ canais: { ...(cfg.canais || {}), [r.id]: lista.filter((c) => minusculo(c) !== minusculo(e.canal)) } });
        if (b) { b.ativoNoCanal = false; linha(b, { tipo: 'saiu', texto: Tx`Você saiu de ${e.canal}` }); }
      } else if (b) {
        linha(b, { tipo: 'saiu', texto: Tx`${e.nick} saiu${e.motivo ? ` (${e.motivo})` : ''}` });
      }
      if (b) redesenhar(b);
      desenharNavegacao();
    });

    irc.on('chutado', (e) => {
      const b = buffer(r, e.canal, 'canal');
      if (e.eu) {
        b.ativoNoCanal = false;
        linha(b, { tipo: 'erro', texto: Tx`${e.por} te chutou de ${e.canal}${e.motivo ? ` (${e.motivo})` : ''}. Pra voltar: /join ${e.canal}, se tiver coragem.` });
        if (cfg.som !== false) SOM.bip(cfg.somBip);
      } else {
        linha(b, { tipo: 'saiu', texto: Tx`${e.nick} foi chutado por ${e.por}${e.motivo ? ` (${e.motivo})` : ''}` });
      }
      redesenhar(b);
      desenharNavegacao();
    });

    irc.on('quitou', (e) => {
      for (const c of e.canais) { const b = acharBuffer(r, c); if (b) { linha(b, { tipo: 'saiu', texto: Tx`${e.nick} desconectou${e.motivo ? ` (${e.motivo})` : ''}` }); redesenhar(b); } }
      const pv = acharBuffer(r, e.nick);
      if (pv) linha(pv, { tipo: 'saiu', texto: Tx`${e.nick} desconectou${e.motivo ? ` (${e.motivo})` : ''}` });
    });

    irc.on('nick', (e) => {
      const texto = e.eu ? Tx`Agora você é ${e.novo}` : Tx`${e.velho} agora é ${e.novo}`;
      for (const c of e.canais) { const b = acharBuffer(r, c); if (b) { linha(b, { tipo: e.eu ? 'eu' : 'info', texto }); redesenhar(b); } }
      const pv = acharBuffer(r, e.velho);
      if (pv && pv.tipo === 'pv') {
        const velha = pv.chave;
        buffers.delete(velha);
        pv.nome = e.novo;
        pv.chave = chaveDe(r.id, e.novo);
        buffers.set(pv.chave, pv);
        const jv = janelas.get(velha);
        if (jv) { janelas.delete(velha); jv.chave = pv.chave; janelas.set(pv.chave, jv); }
        if (focoChave === velha) focoChave = pv.chave;
        linha(pv, { tipo: 'info', texto });
        redesenhar(pv);
      }
      if (e.eu) {
        const pend = ausencia.porRede[r.id];
        if (pend && pend.nickPedido && minusculo(e.novo) === minusculo(pend.nickPedido)) pend.nickPedido = null;
        else if (!ausencia.ativo && !e.novo.includes('|') && r.def.padrao) salvarCfg({ nick: e.novo });
        if (!e.canais.length) linha(st(), { tipo: 'eu', texto });
      }
      redesenharRede(r);
    });

    irc.on('topico', (e) => {
      const b = buffer(r, e.canal, 'canal');
      linha(b, { tipo: 'topico', texto: e.mudou ? Tx`${e.por} mudou o assunto para: ${e.topico}` : Tx`Assunto: ${e.topico}` });
      redesenhar(b);
    });

    irc.on('modo', (e) => {
      const b = acharBuffer(r, e.canal);
      if (b) { linha(b, { tipo: 'info', texto: Tx`${e.por} mudou os modos: ${e.modos}` }); redesenhar(b); }
    });
    irc.on('modos-canal', (e) => { const b = acharBuffer(r, e.canal); if (b) redesenhar(b, ['titulo']); });
    irc.on('nomes', (e) => { const b = acharBuffer(r, e.canal); if (b) redesenhar(b); });
    irc.on('ausencia', () => { for (const b of buffers.values()) if (b.rede === r && b.tipo === 'canal') redesenhar(b, ['nicks']); });

    irc.on('ele-ausente', (e) => {
      const b = acharBuffer(r, e.nick) || bufferFoco();
      linha(b, { tipo: 'info', texto: Tx`${e.nick} está ausente: ${e.motivo}` });
    });

    irc.on('p2p', (e) => { if (P2P && !velho(e.tempo)) P2P.chegou(r.id, e.de, e.texto); });
    irc.on('fserv', (e) => { if (FSERV && !velho(e.tempo)) FSERV.chegou(r.id, e.de, e.conta, e.texto); });

    irc.on('som', async (e) => {
      const b = e.canal ? buffer(r, e.canal, 'canal') : buffer(r, e.proprio ? e.alvo : e.de, 'pv');
      const nome = SOM.nomeCurto(e.arquivo || '');
      linha(b, { tipo: 'acao', nick: e.de, texto: `14♪ ${nome}${e.texto ? ` ${e.texto}` : ''}`, tempo: e.tempo, proprio: e.proprio });
      if (e.proprio) return;
      const chave = await chaveDoSom(nome);
      if (!chave) return oferecerSom(r, b, e, nome);
      if (cfg.sonsDosOutros === false) return;
      if (Date.now() < (r.silencioAte || 0) || velho(e.tempo)) return;
      // Sem metralhadora: um /som por pessoa a cada 4 segundos.
      r.ultimoSom ||= new Map();
      const k = minusculo(e.de);
      if (Date.now() - (r.ultimoSom.get(k) || 0) < 4000) return;
      r.ultimoSom.set(k, Date.now());
      SOM.tocar(chave, { maxMs: 12000 });
    });

    irc.on('whois', (w) => {
      const partes = [Tx`${w.nick} é ${w.user}@${w.host} (${semFormatacao(w.nome)})`];
      if (w.conta) partes.push(Tx`conta registrada: ${w.conta}`);
      if (w.canais) partes.push(Tx`está em: ${w.canais}`);
      if (w.ocioso != null) partes.push(Tx`parado faz ${formatarDuracao(w.ocioso)}`);
      for (const l of w.linhas) partes.push(l);
      const b = bufferFoco() && bufferFoco().rede === r ? bufferFoco() : st();
      for (const p of partes) linha(b, { tipo: 'info', texto: p });
    });

    irc.on('convite', async (e) => {
      if (cfg.som !== false) SOM.bip(cfg.somBip);
      const res = await modal({
        titulo: Tx('Convite'),
        corpo: el('p', {}, el('b', { text: e.de }), Tx(' te chamou pra '), el('b', { text: e.canal }), Tx` (${r.def.nome}). Bora?`),
        botoes: [{ texto: Tx('Entrar'), valor: 'ok', primario: true }, { texto: Tx('Ignorar'), valor: 'cancelar' }],
      });
      if (res.botao === 'ok') { r.entrarAbrindo.add(minusculo(e.canal)); irc.entrar(e.canal); }
    });

    irc.on('lista', (e) => {
      if (!e.canais.length && r.explorador && r.explorador.esperando) return;
      r.listaCache = e.canais.sort((a, b) => b.pessoas - a.pessoas);
      if (r.explorador) r.explorador.atualizar(r.listaCache);
    });

    irc.on('lista-ban', (e) => { if (r.central && minusculo(r.central.canal) === minusculo(e.canal)) r.central.bans(e.bans); });

    irc.on('erro', (e) => {
      const pend = ausencia.porRede[r.id];
      const ehNick = e.comando === 'NICK' || e.alvo === 'NICK' || ['432', '433', '435', '436', '437', '438', '447'].includes(e.codigo);
      if (ehNick && /account name/i.test(e.texto || '') && irc.conta) {
        // Ergo com force-nick-equals-account: logado, o apelido é a conta e pronto.
        r.nickAmarrado = true;
        if (pend && pend.nickPedido) { falhouNickAusente(r, null); return; }
      }
      if (pend && pend.nickPedido && ehNick) {
        falhouNickAusente(r, e.texto);
        return;
      }
      if (e.codigo === '442' && r.central) return;
      const dicas = {
        '403': Tx(' (esse canal não existe; /join cria um novo)'),
        '404': Tx(' (o canal não deixa você falar; talvez precise registrar o apelido)'),
        '474': Tx(' (você está banido desse canal. Parabéns.)'),
        '475': Tx(' (o canal tem senha: /join #canal senha)'),
        '477': Tx(' (precisa registrar o apelido pra entrar aqui)'),
        '482': Tx(' (precisa ser @ do canal pra isso)'),
        '401': Tx(' (ninguém com esse apelido online)'),
      };
      const b = bufferFoco() && bufferFoco().rede === r ? bufferFoco() : st();
      if (ehNick && /account name as your nickname/i.test(e.texto || '')) {
        // Ergo: conta com "sempre conectado" (always-on) fica presa ao próprio nome, mesmo com a
        // regra geral desligada. A pessoa escolhe: trocar de apelido ou ficar sempre no canal.
        linha(b, { tipo: 'erro', texto: Tx`O servidor não deixou trocar de apelido: logado na conta ${irc.conta || 'sua'}, o apelido tem que ser o nome da conta. Quase sempre é o "sempre conectado" (always-on) ligado. Pra poder trocar: /msg NickServ SET always-on false (aí, fechando o app, você sai do canal). Pra conferir: /msg NickServ GET always-on` });
        return;
      }
      linha(b, { tipo: 'erro', texto: `${e.alvo ? e.alvo + ': ' : ''}${e.texto}${dicas[e.codigo] || ''}` });
    });

    irc.on('status', (e) => linha(st(), { tipo: e.tipo === 'erro' ? 'erro' : 'info', texto: e.texto, tempo: e.tempo }));
    irc.on('eu-ausente', atualizarBarra);
  }

  function ehMencao(r, texto) {
    if (!r.irc.nick) return false;
    const base = r.irc.nick.replace(/\|.*/, '');
    const re = new RegExp(`(^|[^\\w])${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\w]|$)`, 'i');
    return re.test(semFormatacao(texto));
  }

  // ---------------------------------------------------------------- apelido, senha e registro (Satirismo)

  async function pedirSenhaEReconectar(r, nick) {
    const res = await modal({
      titulo: Tx`Senha do ${nick}`,
      corpo: el('div', {}, campoSenha('senha', Tx('Senha')), el('p', { class: 'dica', text: P && P.plataforma === 'mac' ? Tx('Fica guardada no Chaveiro do Mac. Você não vai precisar digitar de novo.') : Tx('Fica guardada cifrada pelo Windows neste PC. Você não vai precisar digitar de novo.') })),
      botoes: [{ texto: Tx('Entrar'), valor: 'ok', primario: true }, { texto: Tx('Voltar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => { if (!c.senha) { erro(Tx('Senha vazia não vale.')); return false; } return true; },
    });
    if (res.botao !== 'ok') return escolherOutroNick(r, nick);
    await salvarCfg({ nick });
    await armazenamento.salvarSenha(res.campos.senha, r.id);
    r.irc.sair(M.saida());
    setTimeout(() => conectarRede(r.id), 900);
  }

  async function escolherOutroNick(r, ocupado) {
    const sugestao = ocupado.replace(/\|.*/, '').slice(0, 28) + '_' + Math.floor(Math.random() * 90 + 10);
    const res = await modal({
      titulo: Tx('Escolhe outro apelido'),
      cancelar: null,
      corpo: el('div', {}, campoTexto('nick', Tx('Novo apelido'), sugestao, { maxlength: '32' })),
      botoes: [{ texto: Tx('Usar esse'), valor: 'ok', primario: true }],
      validar: async (_b, c, erro) => { const e = validarNick(c.nick.trim()); erro(e); return !e; },
    });
    const nick = res.campos.nick.trim();
    await salvarCfg({ nick });
    await armazenamento.salvarSenha(null, r.id);
    if (r.irc.conectado) { r.irc.nickDesejado = nick; r.irc.trocarNick(nick); }
    else conectarRede(r.id);
  }

  function traduzirFalhaRegistro(e) {
    const mapa = {
      ACCOUNT_EXISTS: Tx('Esse apelido já foi registrado por outra pessoa.'),
      WEAK_PASSWORD: Tx('Senha fraca demais. Capricha mais.'),
      UNACCEPTABLE_PASSWORD: Tx('O servidor não aceitou essa senha. Tenta outra, sem espaço.'),
      TEMPORARILY_UNAVAILABLE: Tx('O servidor está segurando registros agora (anti-spam). Tenta daqui a uns minutos.'),
      ALREADY_AUTHENTICATED: Tx('Você já está logado numa conta.'),
      BAD_ACCOUNT_NAME: Tx('Esse apelido não pode virar conta.'),
      NEED_NICK: Tx('Precisa estar com um apelido definido.'),
      VERIFICACAO: Tx('O servidor pediu verificação: ') + (e.texto || ''),
    };
    return mapa[e.codigo] || e.texto || Tx('Deu ruim e o servidor não explicou.');
  }

  async function popupRegistro(r, pedidoPelaPessoa) {
    if (!r || !r.irc.registrado || r.irc.conta || !r.def.ergo) return;
    const nick = r.irc.nick.replace(/\|.*/, '');
    if (minusculo(nick) !== minusculo(r.irc.nick)) { aviso(Tx('Volta do modo ausente antes de registrar o apelido.'), 'erro'); return; }
    const res = await modal({
      titulo: Tx`Registrar o apelido ${nick}`,
      corpo: el('div', { class: 'com-icone' }, el('div', { class: 'icone-grande', text: '🔑' }), el('div', {},
        el('p', { text: Tx`Seu apelido ${nick} ainda não tem dono. Do jeito que está, qualquer um pode entrar como você e falar merda no seu nome.` }),
        el('p', {}, Tx('Registra agora: é só inventar uma senha. '), el('b', { text: Tx('Sem e-mail, sem CPF, sem alma.') })),
        campoSenha('senha', Tx('Senha:')), campoSenha('confirma', Tx('Repete a senha:')),
        el('p', { class: 'dica', text: Tx('Pelo menos 6 caracteres, sem espaço. O app guarda ela cifrada e faz login sozinho das próximas vezes.') }))),
      botoes: [{ texto: Tx('Registrar'), valor: 'ok', primario: true }, { texto: pedidoPelaPessoa ? Tx('Cancelar') : Tx('Agora não'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => {
        if (c.senha.length < 6) { erro(Tx('Pelo menos 6 caracteres. "123" não é senha, é pedido de ajuda.')); return false; }
        if (/\s/.test(c.senha)) { erro(Tx('Sem espaço na senha.')); return false; }
        if (c.senha !== c.confirma) { erro(Tx('As duas senhas não batem.')); return false; }
        if (!r.irc.registrado) { erro(Tx('Caiu a conexão. Espera reconectar e tenta de novo.')); return false; }
        const resposta = await new Promise((res2) => {
          const t = setTimeout(() => { r.esperandoRegistro = null; res2({ ok: false, texto: Tx('O servidor não respondeu. Tenta de novo.') }); }, 15000);
          r.esperandoRegistro = (e) => { clearTimeout(t); r.esperandoRegistro = null; res2(e); };
          r.irc.registrarConta(c.senha);
        });
        if (!resposta.ok) { erro(traduzirFalhaRegistro(resposta)); return false; }
        await armazenamento.salvarSenha(c.senha, r.id);
        r.irc.senha = c.senha;
        return true;
      },
    });
    if (res.botao === 'ok') {
      aviso(Tx`Pronto! ${nick} agora é seu. Ninguém rouba mais.`, 'ok', 6000);
      linha(statusDe(r), { tipo: 'eu', texto: Tx`Apelido ${nick} registrado. A senha ficou guardada neste PC.` });
      atualizarBarra();
      if (r.id === 'satirismo') oferecerE2K(nick);
    } else if (!pedidoPelaPessoa) {
      linha(statusDe(r), { tipo: 'info', texto: Tx('Sem registro por enquanto. Quando quiser: clica no aviso amarelo lá embaixo ou digita /registrar.') });
    }
  }

  // Onboarding do E-2K: registrou no IRC -> ganha um site grátis no SatiCities (a conta é a mesma).
  async function oferecerE2K(nick) {
    if (!P || !P.e2kAberto) return;
    const e2k = await P.e2kAberto();
    if (!e2k) return;
    const res = await modal({
      titulo: Tx('Ganhou um site grátis!'),
      corpo: el('div', { class: 'com-icone' }, el('div', { class: 'icone-grande', text: '🏠' }), el('div', {},
        el('p', {}, Tx('Sua conta '), el('b', { text: nick }), Tx(' já vale no '), el('b', { text: 'E-2K' }),
          Tx(': 15 MB no SatiCities (HTML, GIF e MIDI, igual 1999) e um SatiFlog (uma foto por dia).')),
        el('p', { text: Tx('Mesmo apelido, mesma senha. Não precisa cadastrar nada.') }))),
      botoes: [{ texto: Tx('Quero meu site'), valor: 'ok', primario: true }, { texto: Tx('Agora não'), valor: 'cancelar' }],
    });
    if (res.botao === 'ok') P.abrirLink(e2k.url + '/cidades/painel');
  }

  async function identificarNickServ(r) {
    const res = await modal({
      titulo: Tx`NickServ em ${r.def.nome}`,
      corpo: el('div', {},
        el('p', { text: Tx('Se você já registrou uma conta nesta rede, coloca a conta e a senha. O SatirIRC guarda e usa sozinho da próxima vez (pelo SASL, se a rede tiver).') }),
        campoTexto('conta', Tx('Conta:'), avancadoDe(r.id).conta || r.irc.conta || r.irc.nick, { maxlength: '60' }),
        campoSenha('senha', Tx('Senha:')),
        check('guardar', Tx('Guardar pra próxima vez'), true)),
      botoes: [{ texto: Tx('Identificar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
    });
    if (res.botao !== 'ok' || !res.campos.senha) return;
    const conta = res.campos.conta.trim() || r.irc.nick;
    r.irc.identificar(res.campos.senha, conta);
    if (res.campos.guardar) {
      await armazenamento.salvarSenha(res.campos.senha, r.id);
      if (minusculo(conta) !== minusculo(cfg.nick)) await salvarAvancado(r.id, { av: { ...avancadoDe(r.id), conta } });
    }
  }

  // ---------------------------------------------------------------- modo ausente

  const ausencia = { ativo: false, motivo: null, desde: 0, auto: false, anunciar: false, porRede: {}, respondidos: new Set() };

  function ficarAusente(motivo, { anunciar = false, auto = false } = {}) {
    const conectadas = [...redes.values()].filter((r) => r.irc.registrado);
    if (!conectadas.length) { aviso(Tx('Precisa estar conectado.'), 'erro'); return; }
    if (ausencia.ativo) voltar(true);
    Object.assign(ausencia, { ativo: true, motivo, desde: Date.now(), auto, anunciar, porRede: {} });
    ausencia.respondidos.clear();
    for (const r of conectadas) {
      const pend = { nickBase: r.irc.nick, nickPedido: null };
      ausencia.porRede[r.id] = pend;
      r.irc.ficarAusente(motivo.msg);
      if (cfg.nickAusente !== false && motivo.sufixo && !r.irc.nick.includes('|') && !(r.nickAmarrado && r.irc.conta)) {
        const max = Number(r.irc.isupport.NICKLEN) || 30;
        const base = r.irc.nick.slice(0, Math.max(1, max - motivo.sufixo.length - 1));
        pend.nickPedido = `${base}|${motivo.sufixo}`;
        r.irc.trocarNick(pend.nickPedido);
        setTimeout(() => { if (pend.nickPedido) falhouNickAusente(r, Tx('o servidor não respondeu')); }, 5000);
      }
      if (anunciar) for (const c of r.irc.canais.values()) r.irc.acao(c.nome, Tx`está ausente: ${motivo.msg}`);
    }
    info(null, Tx`Você está ausente (${motivo.rotulo}).${auto ? Tx(' Mexe o mouse pra voltar.') : ''}`, 'eu');
    atualizarBarra();
  }

  function falhouNickAusente(r, texto) {
    const pend = ausencia.porRede[r.id];
    if (!pend || !pend.nickPedido) return;
    pend.nickPedido = null;
    if (r.nickAmarrado) {
      info(null, Tx`${r.def.nome} amarra o apelido à conta: logado como ${r.irc.conta}, só dá pra ser ${r.irc.conta}. Você continua ausente lá com o apelido normal (quem usa o SatirIRC vê seu apelido apagadinho na lista). Nas próximas vezes o SatirIRC nem tenta trocar.`);
      return;
    }
    info(null, Tx`${r.def.nome} não deixou trocar o apelido (${texto}). Você continua ausente lá, só que com o apelido normal.`);
  }

  function voltar(silencioso = false) {
    if (!ausencia.ativo) return;
    const fora = formatarDuracao(Math.round((Date.now() - ausencia.desde) / 1000));
    const motivo = ausencia.motivo;
    for (const [id, pend] of Object.entries(ausencia.porRede)) {
      const r = redes.get(id);
      if (!r || !r.irc.registrado) continue;
      // nickPedido ainda pendente = o servidor nem confirmou o |sufixo; manda o de volta assim mesmo (vai na ordem)
      if (pend.nickBase && (pend.nickPedido || minusculo(r.irc.nick) !== minusculo(pend.nickBase))) r.irc.trocarNick(pend.nickBase);
      r.irc.voltar();
      if (ausencia.anunciar && !silencioso) for (const c of r.irc.canais.values()) r.irc.acao(c.nome, Tx`voltou depois de ${fora} (${motivo.rotulo.toLowerCase()})`);
    }
    Object.assign(ausencia, { ativo: false, motivo: null, auto: false, porRede: {} });
    if (!silencioso) info(null, Tx`Você voltou. Ficou fora ${fora}.`, 'eu');
    atualizarBarra();
  }

  // Sufixo do apelido: sem espaço nem acento (rede de fora só aceita ASCII), até 12.
  const limparSufixo = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 12).toLowerCase();

  async function popupAusente() {
    if (ausencia.ativo) { voltar(); return; }
    const nickAgora = (redeFoco()?.irc.nick || cfg.nick).split('|')[0].slice(0, 20);   // sem o |sufixo de uma ausência anterior
    let meus = Array.isArray(cfg.ausenciasMinhas) ? cfg.ausenciasMinhas.slice(0, 12) : [];
    const opcao = (valor, m, apagar) => el('label', { class: 'motivo' },
      el('input', { type: 'radio', name: 'motivo', value: valor, checked: valor === '0' }),
      el('span', {}, el('b', { text: m.rotulo }), el('small', { text: `${nickAgora}|${m.sufixo}` }), apagar ? el('small', { class: 'msg-motivo', text: m.msg }) : null),
      apagar ? el('button', { type: 'button', class: 'bt-apagar-motivo', title: Tx('Tirar da minha lista'), text: '✕', onclick: async (e) => {
        e.preventDefault();
        meus = meus.filter((x) => x !== m);
        await salvarCfg({ ausenciasMinhas: meus });
        e.target.closest('.motivo').remove();
      } }) : null);
    const lista = el('div', { class: 'motivos' },
      M.MOTIVOS_AUSENCIA.map((m, i) => opcao(String(i), m, false)),
      meus.map((m, i) => opcao('m' + i, m, true)));
    const radioNovo = el('input', { type: 'radio', name: 'motivo', value: 'novo' });
    const sufixo = el('input', { type: 'text', name: 'sufixo', maxlength: '24', placeholder: Tx('malhando'), autocomplete: 'off' });
    const desculpa = el('input', { type: 'text', name: 'outro', maxlength: '200', placeholder: Tx('fui malhar, volto sarado'), autocomplete: 'off' });
    const previa = el('small', { class: 'previa-sufixo', text: `${nickAgora}|...` });
    const marcarNovo = () => { radioNovo.checked = true; previa.textContent = `${nickAgora}|${limparSufixo(sufixo.value) || 'fora'}`; };
    sufixo.addEventListener('input', marcarNovo);
    desculpa.addEventListener('input', marcarNovo);
    const novo = el('fieldset', { class: 'ausente-meu' }, el('legend', {}, el('label', {}, radioNovo, Tx(' O meu (você inventa)'))),
      el('label', { class: 'campo' }, el('span', { text: Tx('Apelido:') }), el('span', { class: 'linha-sufixo' }, el('span', { text: nickAgora + '|' }), sufixo)),
      el('label', { class: 'campo' }, el('span', { text: Tx('Desculpa:') }), desculpa),
      el('p', { class: 'dica' }, Tx('Vai ficar '), previa, Tx('. Sem acento nem espaço no apelido (rede de fora não aceita).')),
      check('guardar', Tx('Guardar na minha lista pra próxima vez'), true));
    const res = await modal({
      titulo: Tx('Ficar ausente'),
      classe: 'ausente',
      corpo: el('div', {}, el('fieldset', {}, el('legend', { text: Tx('Motivo') }), lista), novo,
        check('anunciar', Tx('Avisar nos canais (/me está ausente...)'), cfg.anunciarAusencia),
        check('trocarNick', Tx('Trocar o apelido (Fulano|cagando)'), cfg.nickAusente !== false)),
      botoes: [{ texto: Tx('Sumir'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => {
        if (c.motivo === 'novo' && !limparSufixo(c.sufixo) && !c.outro.trim()) { erro(Tx('Escreve pelo menos o apelido ou a desculpa.')); sufixo.focus(); return false; }
        return true;
      },
    });
    if (res.botao !== 'ok') return;
    const c = res.campos;
    let escolhido;
    if (c.motivo === 'novo') {
      const suf = limparSufixo(c.sufixo) || 'fora';
      escolhido = { rotulo: suf === 'fora' ? Tx('Ausente') : suf[0].toUpperCase() + suf.slice(1), sufixo: suf, msg: c.outro.trim() || suf };
      if (c.guardar && !meus.some((m) => m.sufixo === escolhido.sufixo && m.msg === escolhido.msg)) {
        meus = [...meus.filter((m) => m.sufixo !== escolhido.sufixo), escolhido].slice(-12);
        await salvarCfg({ ausenciasMinhas: meus });
      }
    } else if (String(c.motivo).startsWith('m')) {
      escolhido = meus[Number(c.motivo.slice(1))] || M.MOTIVOS_AUSENCIA[0];
    } else {
      escolhido = M.MOTIVOS_AUSENCIA[Number(c.motivo) || 0];
    }
    await salvarCfg({ anunciarAusencia: c.anunciar, nickAusente: c.trocarNick });
    ficarAusente(escolhido, { anunciar: c.anunciar });
  }

  setInterval(async () => {
    if (!P || ![...redes.values()].some((r) => r.irc.registrado)) return;
    const minutos = cfg.autoAusenteMin ?? 20;
    if (!minutos) return;
    const ocioso = await P.segundosOcioso();
    if (!ausencia.ativo && ocioso >= minutos * 60) ficarAusente(M.AUSENTE_AUTOMATICO, { auto: true });
    else if (ausencia.ativo && ausencia.auto && ocioso < 15) voltar();
  }, 15000);

  // ---------------------------------------------------------------- tocando agora

  function nomeDoPlayer(app) {
    const a = String(app || '').toLowerCase();
    if (a.includes('spotify')) return 'Spotify';
    if (a.includes('msedge')) return 'Edge';
    if (a.includes('chrome')) return 'Chrome';
    if (a.includes('firefox')) return 'Firefox';
    if (a.includes('zune') || a.includes('media')) return Tx('Media Player');
    if (a.includes('winamp')) return Tx('Winamp (respeito)');
    if (a.includes('foobar')) return 'foobar2000';
    if (a.includes('vlc')) return 'VLC';
    return '';
  }

  async function tocandoAgora() {
    const b = precisaConversa();
    if (!b) return;
    if (!P) { aviso(Tx('Só funciona no app (Windows ou Mac).'), 'erro'); return; }
    const t = await P.tocandoAgora();
    if (!t || !t.titulo) { aviso(P.plataforma === 'mac' ? Tx('Não tem nada tocando no Spotify nem no Música (ou o Mac não deixou o SatirIRC perguntar: Ajustes do Sistema → Privacidade e Segurança → Automação).') : Tx('Não tem nada tocando (ou o player não contou pro Windows).'), 'erro'); return; }
    const { C, N, R } = M.codigos;
    const musica = t.artista ? `${t.artista} - ${t.titulo}` : t.titulo;
    const player = nomeDoPlayer(t.app);
    b.rede.irc.acao(b.nome, `${t.tocando ? Tx('tá ouvindo') : Tx('pausou em')} ${C}13♫${R} ${N}${musica}${N} ${C}13♫${R}${player ? ` ${C}14[${player}]${R}` : ''}`);
  }

  // ---------------------------------------------------------------- explorador de canais

  function esperaLista(r, segundos) {
    if (r.explorador) r.explorador.contagem(segundos);
    clearTimeout(r.timerLista);
    r.timerLista = setTimeout(() => r.irc.listar(), (segundos + 1) * 1000);
  }

  function abrirExplorador(r) {
    if (!r || !r.irc.registrado) { aviso(Tx('Conecta numa rede primeiro.'), 'erro'); return; }
    if (r.explorador) return;
    const filtro = el('input', { type: 'search', placeholder: Tx('filtrar por nome ou assunto...'), class: 'filtro' });
    const corpoTabela = el('tbody');
    const avisoLista = el('div', { class: 'aviso-lista' });
    let lista = r.listaCache;
    let fecharExp = () => {};
    let intervalo = null;

    const entrarNo = (canal) => {
      const b = acharBuffer(r, canal);
      if (r.irc.canal(canal) && b) { fecharExp('fechar'); abrir(b.chave); return; }
      r.entrarAbrindo.add(minusculo(canal));
      r.irc.entrar(canal);
      fecharExp('fechar');
    };
    const desenhar = () => {
      const f = minusculo(filtro.value.trim());
      const linhas = lista.filter((c) => !f || minusculo(c.canal).includes(f) || minusculo(semFormatacao(c.topico)).includes(f)).slice(0, 500);
      if (!linhas.length) {
        corpoTabela.replaceChildren(el('tr', {}, el('td', { colspan: '3', class: 'vazio', text: lista.length ? Tx('Nada com esse filtro.') : Tx('Carregando a lista...') })));
        return;
      }
      corpoTabela.replaceChildren(...linhas.map((c) => el('tr', {
        class: r.irc.canal(c.canal) ? 'dentro' : '', title: Tx('Dois cliques pra entrar'), ondblclick: () => entrarNo(c.canal),
      }, el('td', { class: 'canal', text: c.canal }), el('td', { class: 'num', text: String(c.pessoas) }), el('td', { class: 'assunto' }, formatar(c.topico || '')))));
    };
    filtro.addEventListener('input', desenhar);

    r.explorador = {
      esperando: false,
      atualizar(l) { lista = l; this.esperando = false; clearInterval(intervalo); avisoLista.textContent = Tx`${l.length} ${l.length === 1 ? 'canal' : 'canais'} em ${r.def.nome}. Dois cliques num canal pra entrar.`; desenhar(); },
      contagem(s) {
        this.esperando = true;
        let falta = s;
        clearInterval(intervalo);
        const tick = () => {
          avisoLista.textContent = Tx`O servidor só deixa listar os canais 1 minuto depois que você entra (anti-spam). Faltam ${Math.max(0, falta)}s...${lista.length ? Tx(' Enquanto isso, a última lista que eu vi:') : ''}`;
          if (--falta < 0) clearInterval(intervalo);
        };
        tick();
        intervalo = setInterval(tick, 1000);
      },
    };

    const novo = el('input', { type: 'text', placeholder: Tx('#nome-do-canal'), maxlength: '64' });
    modal({
      titulo: Tx`Lista de canais: ${r.def.nome}`,
      classe: 'explorador',
      corpo: el('div', {},
        el('div', { class: 'linha-filtro' }, el('span', { text: Tx('Filtro:') }), filtro, el('button', { type: 'button', class: 'bt95', text: Tx('Atualizar'), onclick: () => r.irc.listar() })),
        avisoLista,
        el('div', { class: 'rolagem afundado' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', { text: Tx('Canal') }), el('th', { text: Tx('Gente') }), el('th', { text: Tx('Assunto') }))), corpoTabela)),
        el('fieldset', {}, el('legend', { text: Tx('Entrar ou criar um canal') }),
          el('div', { class: 'novo-canal' }, novo, el('button', {
            type: 'button', class: 'bt95', text: Tx('Entrar'), onclick: () => {
              let n = novo.value.trim().replace(/\s+/g, '-');
              if (!n) return;
              if (!n.startsWith('#')) n = '#' + n;
              entrarNo(n);
            },
          })),
          el('p', { class: 'dica', text: Tx('Quem cria um canal vira @ (operador). No Satirismo, pra ele ficar seu pra sempre: /cs register #canal') }))),
      botoes: [{ texto: Tx('Fechar'), valor: 'fechar', primario: true }],
      cancelar: 'fechar',
      aoAbrir: (caixa, fechar) => {
        fecharExp = fechar;
        corpoTabela.addEventListener('click', (e) => {
          const tr = e.target.closest('tr');
          corpoTabela.querySelectorAll('tr.selecionada').forEach((x) => x.classList.remove('selecionada'));
          if (tr) { tr.classList.add('selecionada'); novo.value = tr.firstElementChild.textContent; }
        });
      },
    }).then(() => { r.explorador = null; clearInterval(intervalo); });
    desenhar();
    r.irc.listar();
  }

  async function pedirCanal() {
    const r = redeFoco();
    const res = await modal({
      titulo: Tx('Entrar num canal'),
      corpo: el('div', {}, campoTexto('canal', Tx`Canal em ${r.def.nome}:`, '#', { maxlength: '64' }), campoTexto('chave', Tx('Senha do canal (se tiver):'), '')),
      botoes: [{ texto: Tx('Entrar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
    });
    if (res.botao !== 'ok') return;
    let c = res.campos.canal.trim().replace(/\s+/g, '-');
    if (!c || c === '#') return;
    if (!c.startsWith('#')) c = '#' + c;
    r.entrarAbrindo.add(minusculo(c));
    r.irc.entrar(c, res.campos.chave.trim());
  }

  async function pedirNick() {
    const r = redeFoco();
    const res = await modal({
      titulo: Tx('Trocar apelido'),
      corpo: campoTexto('nick', Tx`Novo apelido em ${r.def.nome}:`, r.irc.nick, { maxlength: '32' }),
      botoes: [{ texto: Tx('Trocar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => { const e = validarNick(c.nick.trim()); erro(e); return !e; },
    });
    if (res.botao === 'ok') r.irc.trocarNick(res.campos.nick.trim());
  }

  async function pedirTexto(titulo, rotulo, fn) {
    const res = await modal({
      titulo,
      corpo: campoTexto('texto', rotulo, '', { maxlength: '300' }),
      botoes: [{ texto: Tx('Mandar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
    });
    if (res.botao === 'ok' && res.campos.texto.trim()) fn(res.campos.texto.trim());
  }

  // ---------------------------------------------------------------- configurações do canal
  // (o nome da função ficou centralDoCanal: os roteiros e o S.centralDoCanal usam ele)

  async function centralDoCanal() {
    const b = bufferFoco();
    if (!b || b.tipo !== 'canal') return;
    const r = b.rede;
    const c = r.irc.canal(b.nome);
    if (!c) { aviso(Tx('Você não está nesse canal.'), 'erro'); return; }
    const meu = c.nicks.get(minusculo(r.irc.nick));
    const souOp = !!(meu && /[~&@%]/.test(meu.prefixos));
    const MODOS = [
      ['t', Tx('Só operador muda o assunto')], ['n', Tx('Sem mensagens de quem tá fora')], ['i', Tx('Só entra com convite')],
      ['m', Tx('Moderado (só quem tem voz fala)')], ['s', Tx('Canal secreto (some da lista)')],
    ];
    const listaBans = el('ul', { class: 'lista-bans afundado' }, el('li', { class: 'vazio', text: Tx('Carregando bans...') }));
    const desenharBans = (bans) => {
      listaBans.replaceChildren(...(bans.length ? bans.map((x) => el('li', {},
        el('span', { class: 'mascara', text: x.mascara }), el('small', { text: x.por ? Tx` por ${x.por}` : '' }),
        souOp ? el('button', { type: 'button', class: 'bt95 mini', text: Tx('Tirar'), onclick: () => r.irc.enviar(`MODE ${c.nome} -b ${x.mascara}`) }) : null))
        : [el('li', { class: 'vazio', text: Tx('Ninguém banido. Ainda.') })]));
    };
    r.central = { canal: c.nome, bans: desenharBans };
    r.irc.enviar(`MODE ${c.nome}`);
    r.irc.enviar(`MODE ${c.nome} +b`);
    const dis = souOp ? {} : { disabled: true };
    // ChanServ: o síndico. As respostas dele chegam como recado (NOTICE) na janela de Status.
    const cs = (cmd) => { r.irc.enviar(`PRIVMSG ChanServ :${cmd}`); aviso(Tx`Pedi pro ChanServ: ${cmd}. A resposta aparece no Status.`); };
    const logado = !!r.irc.conta;
    const alvo = el('input', { type: 'text', name: 'csApelido', placeholder: Tx('apelido (conta registrada)'), spellcheck: 'false' });
    const comApelido = (fn) => () => {
      const n = alvo.value.trim();
      if (!n) { aviso(Tx('Escreve o apelido primeiro.'), 'erro'); alvo.focus(); return; }
      fn(n);
    };
    const btCs = (texto, titulo, fn, desligar) => el('button', { type: 'button', class: 'bt95', text: texto, title: titulo, disabled: !!desligar, onclick: fn });
    const caixaChanServ = el('fieldset', { class: 'chanserv-canal' }, el('legend', { text: Tx('ChanServ (o síndico do canal)') }),
      logado ? null : el('p', { class: 'aviso-inline', text: Tx('Pra registrar ou mandar no canal pelo ChanServ você precisa estar logado na sua conta (/ns identify).') }),
      el('div', { class: 'botoes-cs' },
        btCs(Tx('Registrar o canal'), Tx('Vira dono do canal: o @ e as regras ficam guardados mesmo quando todo mundo sai. Precisa ser @ e estar logado.'),
          () => cs(`REGISTER ${c.nome}`), !logado || !souOp),
        btCs(Tx('Pegar o @'), Tx('Se o canal é seu (ou você tem acesso), o ChanServ te devolve o @.'), () => cs(Tx`OP ${c.nome}`), !logado),
        btCs(Tx('Informações'), Tx('Quem é o dono, quando foi registrado e como está configurado.'), () => cs(`INFO ${c.nome}`)),
        btCs(Tx('Lista de acessos'), Tx('Quem ganha @ ou voz sozinho ao entrar.'), () => cs(`AMODE ${c.nome}`), !logado)),
      el('div', { class: 'novo-canal' }, alvo,
        btCs(Tx('@ automático'), Tx('Essa pessoa vira @ sozinha toda vez que entrar.'), comApelido((n) => cs(`AMODE ${c.nome} +o ${n}`)), !logado || !souOp),
        btCs(Tx('Voz automática'), Tx('Essa pessoa ganha voz (+v) sozinha ao entrar.'), comApelido((n) => cs(`AMODE ${c.nome} +v ${n}`)), !logado || !souOp),
        btCs(Tx('Tirar acesso'), Tx('Tira o @ e a voz automáticos dessa pessoa.'), comApelido((n) => { cs(`AMODE ${c.nome} -o ${n}`); r.irc.enviar(`PRIVMSG ChanServ :AMODE ${c.nome} -v ${n}`); }), !logado || !souOp)),
      el('p', { class: 'dica', text: Tx('O resto (passar o canal pra outra pessoa, apagar o registro) é pelo /cs: veja o Manual, F1 → ChanServ.') }));
    const res = await modal({
      titulo: Tx`Configurações do canal ${c.nome}`,
      classe: 'central',
      corpo: el('div', {},
        souOp ? null : el('p', { class: 'aviso-inline', text: Tx('Você não é @ aqui, então só dá pra olhar. Pedir não custa.') }),
        el('label', { class: 'campo' }, el('span', { text: usaBarras() ? Tx('Assunto (cor: \\c4 · negrito: \\b):') : 'Assunto:' }), el('input', { type: 'text', name: 'topico', value: usaBarras() ? F.paraBarras(c.topico || '') : (c.topico || ''), maxlength: '780', spellcheck: 'false', ...(souOp || !c.modos.includes('t') ? {} : { disabled: true }) })),
        el('fieldset', {}, el('legend', { text: 'Bans' }), listaBans,
          souOp ? el('div', { class: 'novo-canal' }, el('input', { type: 'text', name: 'novoBan', placeholder: Tx('apelido ou máscara (ex.: Fulano!*@*)') }),
            el('button', { type: 'button', class: 'bt95', text: Tx('Banir'), onclick: (e) => { const v = e.target.previousElementSibling.value.trim(); if (v) { r.irc.enviar(`MODE ${c.nome} +b ${v.includes('!') || v.includes('@') ? v : v + '!*@*'}`); e.target.previousElementSibling.value = ''; } } })) : null),
        el('div', { class: 'duas-colunas' },
          el('fieldset', {}, el('legend', { text: Tx('Modos') }), MODOS.map(([m, t]) => el('label', { class: 'check' }, el('input', { type: 'checkbox', name: 'm_' + m, checked: c.modos.includes(m), ...dis }), ` ${t} (+${m})`))),
          el('fieldset', {}, el('legend', { text: Tx('Limites') }),
            el('label', { class: 'check' }, el('input', { type: 'checkbox', name: 'temChave', checked: !!c.chave, ...dis }), Tx(' Senha do canal (+k)')),
            el('input', { type: 'text', name: 'chave', value: c.chave || '', ...dis }),
            el('label', { class: 'check' }, el('input', { type: 'checkbox', name: 'temLimite', checked: !!c.limite, ...dis }), Tx(' Máximo de pessoas (+l)')),
            el('input', { type: 'number', name: 'limite', min: '1', value: c.limite || '', ...dis }))),
        caixaChanServ),
      botoes: [{ texto: 'OK', valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
    });
    r.central = null;
    if (res.botao !== 'ok') return;
    const v = res.campos;
    const novoAssunto = v.topico === undefined ? undefined : (usaBarras() ? F.deBarras(v.topico) : v.topico);
    if (novoAssunto !== undefined && novoAssunto !== (c.topico || '') && (souOp || !c.modos.includes('t'))) r.irc.topico(c.nome, novoAssunto);
    if (!souOp) return;
    let mais = '', menos = '';
    const args = [];
    for (const [m] of MODOS) {
      const quer = !!v['m_' + m];
      if (quer && !c.modos.includes(m)) mais += m;
      if (!quer && c.modos.includes(m)) menos += m;
    }
    if (v.temChave && v.chave.trim() && v.chave.trim() !== c.chave) { mais += 'k'; args.push(v.chave.trim()); }
    if (!v.temChave && c.chave) { menos += 'k'; }
    if (v.temLimite && Number(v.limite) > 0 && String(v.limite) !== String(c.limite)) { mais += 'l'; args.push(String(Number(v.limite))); }
    if (!v.temLimite && c.limite) menos += 'l';
    const modos = (mais ? '+' + mais : '') + (menos ? '-' + menos : '');
    if (modos) r.irc.enviar(`MODE ${c.nome} ${modos}${args.length ? ' ' + args.join(' ') : ''}${menos.includes('k') && c.chave ? ' ' + c.chave : ''}`);
  }

  // ---------------------------------------------------------------- servidores

  async function dialogoServidores(inicial = 'satirismo') {
    const lista = el('ul', { class: 'lista-redes afundado' });
    let sel = defRede(inicial) ? inicial : 'satirismo';
    const detalhe = el('div', { class: 'detalhe-rede' });
    const desenhar = () => {
      lista.replaceChildren(...todasAsRedes().map((d) => {
        const r = redes.get(d.id);
        return el('li', {
          class: d.id === sel ? 'selecionada' : '', tabindex: '0',
          onclick: () => { sel = d.id; desenhar(); }, ondblclick: () => { sel = d.id; conectarSel(); },
        }, el('span', { class: 'bolinha', text: r && r.irc.registrado ? '●' : '○' }), el('b', { text: d.nome }), d.padrao ? el('small', { text: Tx(' (padrão)') }) : null, d.extra ? el('small', { text: Tx(' (sua)') }) : null);
      }));
      const d = defRede(sel);
      const r = redes.get(sel);
      detalhe.replaceChildren(
        el('div', { class: 'nome-rede', text: d.nome }),
        el('div', { class: 'host', text: `${d.host}:${d.porta}${d.tls === false ? Tx(' (sem TLS)') : Tx(' (TLS)')}${d.inseguro ? Tx(', aceita certificado inválido') : ''}` }),
        el('p', { text: d.desc || '' }),
        el('p', { class: 'dica', text: r && r.irc.registrado ? Tx`Conectado como ${r.irc.nick}.` : 'Desconectado.' }),
        check('auto_' + d.id, Tx('Conectar sozinho quando abrir o SatirIRC'), (cfg.autoConectar || ['satirismo']).includes(d.id)),
        el('div', { class: 'botoes-rede' },
          el('button', { type: 'button', class: 'bt95 primario', text: r && r.irc.conectado ? Tx('Reconectar') : Tx('Conectar'), onclick: conectarSel }),
          r && r.irc.conectado ? el('button', { type: 'button', class: 'bt95', text: Tx('Desconectar'), onclick: () => { desconectarRede(r); setTimeout(desenhar, 600); } }) : null,
          d.extra ? el('button', { type: 'button', class: 'bt95', text: Tx('Editar'), onclick: () => editarRede(d).then(desenhar) }) : null,
          el('button', { type: 'button', class: 'bt95', text: Tx('Para nerds (avançado)...'), title: Tx('SASL, senha do servidor, ident, modos e comandos ao conectar'), onclick: () => dialogoNerd(d.id).then(desenhar) }),
          d.extra ? el('button', { type: 'button', class: 'bt95', text: Tx('Apagar'), onclick: async () => { await salvarCfg({ redesExtras: (cfg.redesExtras || []).filter((x) => x.id !== d.id) }); sel = 'satirismo'; desenhar(); } }) : null));
      $('input[type=checkbox]', detalhe).addEventListener('change', (e) => {
        const atual = new Set(cfg.autoConectar || ['satirismo']);
        if (e.target.checked) atual.add(d.id); else atual.delete(d.id);
        salvarCfg({ autoConectar: [...atual] });
      });
    };
    let fecharD = () => {};
    const conectarSel = () => {
      const r = redes.get(sel);
      fecharD('fechar');
      if (r && r.irc.conectado) reconectar(r);
      else conectarRede(sel, { manual: true }).then((rr) => rr && abrir(statusDe(rr).chave));
    };
    desenhar();
    await modal({
      titulo: Tx('Redes e servidores'),
      classe: 'dialogo-redes',
      corpo: el('div', {},
        el('p', { class: 'dica', text: Tx('O SATIRISMO.ORG é a casa, mas tem outras redes brasileiras vivas por aí. Dá pra ficar em várias ao mesmo tempo: cada uma aparece na árvore da esquerda.') }),
        el('div', { class: 'duas-colunas larga-dir' }, el('div', { class: 'coluna-redes' }, lista,
          el('button', { type: 'button', class: 'bt95', text: Tx('Adicionar rede...'), onclick: () => editarRede(null).then((d) => { if (d) sel = d.id; desenhar(); }) }),
          el('button', { type: 'button', class: 'bt95', text: Tx('Colar config do Halloy...'), title: Tx('Importa os [servers.*] do config.toml do Halloy'), onclick: () => importarHalloy().then((ids) => { if (ids.length) sel = ids[0]; desenhar(); }) })), detalhe)),
      botoes: [{ texto: Tx('Fechar'), valor: 'fechar', primario: true }],
      cancelar: 'fechar',
      aoAbrir: (_c, f) => { fecharD = f; },
    });
  }

  async function editarRede(d) {
    const res = await abrirModal({
      titulo: d ? Tx`Editar ${d.nome}` : Tx('Adicionar rede'),
      corpo: el('div', {},
        campoTexto('nome', Tx('Nome:'), d ? d.nome : '', { maxlength: '40', placeholder: Tx('ex.: Rede do Primo') }),
        campoTexto('host', Tx('Servidor:'), d ? d.host : '', { maxlength: '200', placeholder: 'irc.exemplo.com.br' }),
        campoTexto('porta', Tx('Porta:'), d ? String(d.porta) : '6697', { maxlength: '5' }),
        check('tls', Tx('Conexão segura (TLS). Quase sempre porta 6697.'), d ? d.tls !== false : true),
        check('inseguro', Tx('Aceitar certificado inválido (só se a rede for meia-boca)'), d ? d.inseguro : false),
        campoTexto('canais', Tx('Canais pra entrar sozinho (separados por espaço):'), d ? (d.canais || []).join(' ') : '')),
      botoes: [{ texto: Tx('Salvar'), valor: 'ok', primario: true }, { texto: Tx('Para nerds (avançado)...'), valor: 'nerd' }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => {
        if (!c.nome.trim() || !/^[\w.-]+$/.test(c.host.trim())) { erro(Tx('Precisa de nome e de um endereço de servidor válido.')); return false; }
        if (!(Number(c.porta) > 0 && Number(c.porta) < 65536)) { erro(Tx('Porta inválida.')); return false; }
        return true;
      },
    });
    if (res.botao !== 'ok' && res.botao !== 'nerd') return null;
    const v = res.campos;
    const nova = {
      id: d ? d.id : 'r' + Date.now().toString(36), extra: true, nome: v.nome.trim(), host: v.host.trim(), porta: Number(v.porta),
      tls: v.tls, inseguro: v.inseguro, canais: v.canais.split(/[\s,]+/).filter(Boolean).map((c) => (c.startsWith('#') ? c : '#' + c)),
    };
    await salvarCfg({ redesExtras: [...(cfg.redesExtras || []).filter((x) => x.id !== nova.id), nova] });
    const r = redes.get(nova.id);
    if (r) { r.def = nova; r.irc.servidor = { host: nova.host, porta: nova.porta, tls: nova.tls, inseguro: nova.inseguro }; }
    if (res.botao === 'nerd') await dialogoNerd(nova.id);
    return nova;
  }

  // ---------------------------------------------------------------- para nerds (avançado)
  // As opções que um cliente "de gente grande" (Halloy, WeeChat, irssi) dá por rede:
  // SASL, senha do servidor, ident, nome real, modos e comandos ao conectar.
  // O que é segredo (senhas e comandos, que podem ter OPER senha) vai cifrado junto
  // com as senhas (DPAPI no Windows, Chaveiro no Mac). O resto fica no config.

  const LOGINS = [
    ['auto', Tx('Automático: SASL se a rede tiver, senão NickServ')],
    ['sasl', Tx('Só SASL PLAIN')],
    ['nickserv', Tx('Só NickServ IDENTIFY (depois de entrar)')],
    ['nenhum', Tx('Nenhum: não manda senha nenhuma')],
  ];
  const avancadoDe = (id) => (cfg.avancado && cfg.avancado[id]) || {};
  async function lerComandosAoConectar(id) {
    const t = await armazenamento.lerSenha(id + ':cmds');
    return (t || '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  }

  async function salvarAvancado(id, { av, senha, pass, cmds }) {
    const limpo = {};
    for (const [k, v] of Object.entries(av || {})) {
      if (Array.isArray(v) ? v.length : v != null && v !== '' && !(k === 'login' && v === 'auto')) limpo[k] = v;
    }
    const todos = { ...(cfg.avancado || {}) };
    if (Object.keys(limpo).length) todos[id] = limpo; else delete todos[id];
    await salvarCfg({ avancado: todos });
    if (senha !== undefined) await armazenamento.salvarSenha(senha || null, id);
    if (pass !== undefined) await armazenamento.salvarSenha(pass || null, id + ':pass');
    if (cmds !== undefined) await armazenamento.salvarSenha((Array.isArray(cmds) ? cmds.join('\n') : cmds || '').trim() || null, id + ':cmds');
  }

  async function dialogoNerd(id) {
    const d = defRede(id);
    if (!d) return;
    const av = avancadoDe(id);
    const [senha, pass, cmds] = await Promise.all([
      armazenamento.lerSenha(id), armazenamento.lerSenha(id + ':pass'), armazenamento.lerSenha(id + ':cmds')]);
    const selLogin = el('select', { name: 'login' }, LOGINS.map(([v, t]) => el('option', { value: v, text: t, selected: (av.login || 'auto') === v })));
    const areaCmds = el('textarea', { name: 'cmds', rows: '4', spellcheck: 'false', maxlength: '4000', placeholder: Tx('/raw OPER usuario senha\n/msg HostServ ON\n/join #canal-secreto') });
    areaCmds.value = cmds || '';
    let caixaNerd = null;
    const preencher = (vals) => {
      const f = caixaNerd;
      for (const [k, v] of Object.entries(vals)) {
        const i = f && f.querySelector(`[name="${k}"]`);
        if (i && v != null) i.value = Array.isArray(v) ? v.join(k === 'cmds' ? '\n' : ' ') : String(v);
      }
    };
    const colarHalloy = async () => {
      const lidas = await pedirHalloy();
      if (!lidas) return;
      const s = lidas.find((x) => minusculo(x.nome) === minusculo(d.nome) || minusculo(x.host || '') === minusculo(d.host)) || lidas[0];
      preencher({ ...s.av, apelidosAlt: s.av.apelidosAlt, senha: s.senha, pass: s.pass, cmds: s.cmds });
      aviso(Tx`Preenchi com o [servers.${s.nome}]. Confere e clica em Salvar.`);
    };
    const res = await abrirModal({
      titulo: Tx`Para nerds: ${d.nome}`,
      classe: 'dialogo-nerd',
      corpo: el('div', {},
        el('p', { class: 'dica' }, Tx('As opções de cliente de gente grande, igual o config do Halloy. Senhas e comandos ficam guardados cifrados. Tudo vale a partir da próxima conexão. '),
          el('button', { type: 'button', class: 'bt95', text: Tx('Colar config do Halloy...'), onclick: colarHalloy })),
        el('fieldset', {}, el('legend', { text: Tx('Identidade') }),
          el('div', { class: 'duas-colunas' },
            campoTexto('apelido', Tx('Apelido nesta rede (vazio = o de sempre):'), av.apelido || '', { maxlength: '32' }),
            campoTexto('apelidosAlt', Tx('Apelidos reserva (separados por espaço):'), (av.apelidosAlt || []).join(' '), { maxlength: '200' }),
            campoTexto('usuario', Tx('Usuário / ident (vazio = satiri):'), av.usuario || '', { maxlength: '20' }),
            campoTexto('nomeReal', Tx('Nome real (vazio = o de sempre):'), av.nomeReal || '', { maxlength: '100' }))),
        el('fieldset', {}, el('legend', { text: Tx('Login (SASL / NickServ)') }),
          el('label', { class: 'campo' }, el('span', { text: Tx('Como logar:') }), selLogin),
          el('div', { class: 'duas-colunas' },
            campoTexto('conta', Tx('Conta (vazio = o apelido):'), av.conta || '', { maxlength: '60' }),
            campoSenha('senha', Tx('Senha da conta:')))),
        el('fieldset', {}, el('legend', { text: Tx('Servidor') }),
          el('div', { class: 'duas-colunas' },
            campoSenha('pass', Tx('Senha do servidor (PASS, quase nunca precisa):')),
            campoTexto('modos', Tx('Modos ao entrar (ex.: +i, +x):'), av.modos || '', { maxlength: '20' }))),
        el('fieldset', {}, el('legend', { text: Tx('Comandos ao conectar (on_connect)') }),
          el('p', { class: 'dica', text: Tx('Um por linha, rodam depois do login e antes de entrar nos canais. Linha sem / vai crua pro servidor. Linha com # na frente é ignorada.') }),
          areaCmds)),
      botoes: [{ texto: Tx('Salvar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      aoAbrir: (caixa) => { caixaNerd = caixa; caixa.querySelector('[name=senha]').value = senha || ''; caixa.querySelector('[name=pass]').value = pass || ''; },
      validar: async (_b, c, erro) => {
        if (c.apelido.trim() && validarNick(c.apelido.trim())) { erro(Tx('Apelido: ') + validarNick(c.apelido.trim())); return false; }
        const ruim = c.apelidosAlt.split(/\s+/).filter(Boolean).find((n) => validarNick(n));
        if (ruim) { erro(Tx`Apelido reserva "${ruim}": ${validarNick(ruim)}`); return false; }
        if (c.modos.trim() && !/^[+-][a-zA-Z+-]*$/.test(c.modos.trim())) { erro(Tx('Modos tipo +i ou +ix-w.')); return false; }
        if (c.login === 'sasl' && !c.senha) { erro('SASL sem senha não rola.'); return false; }
        return true;
      },
    });
    if (res.botao !== 'ok') return;
    const v = res.campos;
    await salvarAvancado(id, {
      av: {
        apelido: v.apelido.trim(), apelidosAlt: v.apelidosAlt.split(/\s+/).filter(Boolean), usuario: v.usuario.trim(),
        nomeReal: v.nomeReal.trim(), conta: v.conta.trim(), login: v.login, modos: v.modos.trim(),
      },
      senha: v.senha, pass: v.pass, cmds: v.cmds,
    });
    const r = redes.get(id);
    aviso(r && r.irc.conectado ? Tx`Salvo. Vale na próxima conexão: Reconectar em ${d.nome} pra usar já.` : 'Salvo.');
  }

  // --- config do Halloy (TOML), só o pedaço [servers.*] que interessa

  function tirarComentarioToml(l) {
    let aspas = null;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (aspas) { if (c === '\\' && aspas === '"') i++; else if (c === aspas) aspas = null; }
      else if (c === '"' || c === "'") aspas = c;
      else if (c === '#') return l.slice(0, i);
    }
    return l;
  }
  const partesChaveToml = (k) => [...k.matchAll(/"((?:[^"\\]|\\.)*)"|'([^']*)'|([^.\s"']+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);
  function valorToml(v) {
    v = v.trim();
    if (v.startsWith('"')) { try { return JSON.parse(v); } catch { return v.slice(1, -1); } }
    if (v.startsWith("'")) return v.slice(1, v.lastIndexOf("'"));
    if (v === 'true' || v === 'false') return v === 'true';
    if (/^[+-]?\d[\d_]*$/.test(v)) return Number(v.replace(/_/g, ''));
    if (v.startsWith('[')) return [...v.slice(1, v.lastIndexOf(']')).matchAll(/"(?:[^"\\]|\\.)*"|'[^']*'|[^,\s]+/g)].map((m) => valorToml(m[0]));
    return v;
  }
  function lerToml(texto) {
    const raiz = {};
    let atual = raiz;
    const linhas = texto.split(/\r?\n/);
    const fechado = (v) => { const s = v.replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, ''); return (s.match(/\[/g) || []).length <= (s.match(/]/g) || []).length; };
    for (let i = 0; i < linhas.length; i++) {
      const l = tirarComentarioToml(linhas[i]).trim();
      if (!l) continue;
      let m = /^\[\[?\s*(.+?)\s*\]?\]$/.exec(l);
      if (m) { atual = raiz; for (const k of partesChaveToml(m[1])) atual = (atual[k] ||= {}); continue; }
      m = /^((?:"(?:[^"\\]|\\.)*"|'[^']*'|[\w-]+)(?:\s*\.\s*(?:"(?:[^"\\]|\\.)*"|'[^']*'|[\w-]+))*)\s*=\s*(.*)$/.exec(l);
      if (!m) continue;
      let v = m[2];
      while (v.trim().startsWith('[') && !fechado(v) && i + 1 < linhas.length) v += ' ' + tirarComentarioToml(linhas[++i]).trim();
      const ks = partesChaveToml(m[1]);
      let alvo = atual;
      for (const k of ks.slice(0, -1)) alvo = (alvo[k] ||= {});
      alvo[ks[ks.length - 1]] = valorToml(v);
    }
    return raiz;
  }
  // Traduz o [servers.X] do Halloy pro jeito do SatirIRC.
  function servidoresDoHalloy(texto) {
    const t = lerToml(texto);
    return Object.entries(t.servers || {}).filter(([, s]) => s && typeof s === 'object').map(([nome, s]) => {
      const plain = s.sasl && s.sasl.plain;
      const tls = s.use_tls !== false;
      const lista = (x) => (Array.isArray(x) ? x : x ? [x] : []).map(String);
      return {
        nome, host: s.server, porta: Number(s.port) || (tls ? 6697 : 6667), tls, inseguro: !!s.dangerously_accept_invalid_certs,
        canais: lista(s.channels),
        av: {
          apelido: s.nickname || '', apelidosAlt: lista(s.alt_nicks), usuario: s.username || '', nomeReal: s.realname || '',
          conta: (plain && plain.username) || '', modos: s.umodes || '',
          login: plain ? 'sasl' : s.nick_password ? 'nickserv' : 'auto',
        },
        senha: (plain && plain.password) || s.nick_password || '',
        pass: s.password || '',
        cmds: lista(s.on_connect),
        ignorado: ['nick_password_file', 'nick_password_command', 'password_file', 'password_command', 'root_cert_path']
          .filter((k) => k in s).concat(s.sasl && s.sasl.external ? ['sasl.external'] : []),
      };
    });
  }
  async function pedirHalloy() {
    const area = el('textarea', { name: 'toml', rows: '14', spellcheck: 'false', class: 'toml',
      placeholder: Tx('[servers.SATIRISMO]\nnickname = "seuapelido"\nserver = "irc.satirismo.org"\nport = 6697\nchannels = ["#SATIRISMO.ORG"]\non_connect = ["/raw OPER usuario senha"]\n\n[servers.SATIRISMO.sasl.plain]\nusername = "seuapelido"\npassword = "senha"') });
    let lidas = null;
    const res = await abrirModal({
      titulo: Tx('Colar config do Halloy'),
      classe: 'dialogo-nerd',
      corpo: el('div', {}, el('p', { class: 'dica', text: Tx('Cola aqui o pedaço [servers.ALGUMACOISA] do config.toml do Halloy (pode ser mais de um). O resto do arquivo é ignorado.') }), area),
      botoes: [{ texto: Tx('Ler'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => {
        try { lidas = servidoresDoHalloy(c.toml); } catch (e) { erro(Tx('Não entendi esse TOML: ') + e.message); return false; }
        if (!lidas.length) { erro(Tx('Não achei nenhum [servers.ALGUMACOISA] aí.')); return false; }
        const semHost = lidas.find((s) => !s.host);
        if (semHost) { erro(Tx`O [servers.${semHost.nome}] está sem server = "...".`); return false; }
        return true;
      },
    });
    if (res.botao !== 'ok') return null;
    const ign = [...new Set(lidas.flatMap((s) => s.ignorado))];
    if (ign.length) aviso(Tx('Ignorei (o SatirIRC ainda não faz): ') + ign.join(', '), 'erro');
    return lidas;
  }
  // Importa redes inteiras: atualiza as que já existem (mesmo nome ou endereço) e cria as novas.
  async function importarHalloy() {
    const lidas = await pedirHalloy();
    if (!lidas) return [];
    const ids = [];
    for (const s of lidas) {
      let d = todasAsRedes().find((x) => minusculo(x.nome) === minusculo(s.nome) || minusculo(x.host) === minusculo(s.host));
      if (!d || d.extra) {
        const nova = { id: d ? d.id : 'r' + Date.now().toString(36) + ids.length, extra: true, nome: s.nome, host: s.host, porta: s.porta, tls: s.tls, inseguro: s.inseguro, canais: s.canais.map((c) => (/^[#&]/.test(c) ? c : '#' + c)) };
        await salvarCfg({ redesExtras: [...(cfg.redesExtras || []).filter((x) => x.id !== nova.id), nova] });
        const r = redes.get(nova.id);
        if (r) { r.def = nova; r.irc.servidor = { host: nova.host, porta: nova.porta, tls: nova.tls, inseguro: nova.inseguro }; }
        d = nova;
      } else if (s.canais.length) {
        await salvarCfg({ canais: { ...(cfg.canais || {}), [d.id]: s.canais } });
      }
      await salvarAvancado(d.id, { av: s.av, senha: s.senha || undefined, pass: s.pass || undefined, cmds: s.cmds.length ? s.cmds : undefined });
      ids.push(d.id);
    }
    aviso(Tx`${ids.length === 1 ? Tx('Uma rede importada') : ids.length + Tx(' redes importadas')} do Halloy.`);
    return ids;
  }

  // ---------------------------------------------------------------- opções

  // Um <select> com os sons agrupados (modem/bipes, Satirismo, os da pessoa).
  function selectSom(nome, tipo, valor) {
    const sel = el('select', { name: nome });
    const preencher = (v) => {
      sel.replaceChildren(...SOM.opcoes(tipo, meusSons).map(([grupo, itens]) => el('optgroup', { label: grupo },
        itens.map(([k, t]) => el('option', { value: k, text: t, selected: k === v })))));
      if (!sel.value) sel.selectedIndex = 0;
    };
    preencher(valor);
    sel.repreencher = () => preencher(sel.value);
    return sel;
  }

  function paginaSons() {
    const selModem = selectSom('somModem', 'modem', cfg.somModem || 'arq:modem');
    const selBip = selectSom('somBip', 'bip', cfg.somBip || 'sint:classico');
    const lista = el('select', { size: '4', class: 'lista-sons' });
    const desenharLista = () => {
      lista.replaceChildren(...(meusSons.length ? meusSons.map((n) => el('option', { value: n, text: n }))
        : [el('option', { value: '', disabled: true, text: Tx('(nenhum ainda)') })]));
      selModem.repreencher();
      selBip.repreencher();
    };
    desenharLista();
    const arquivo = el('input', { type: 'file', accept: 'audio/*,.mp3,.wav,.ogg,.m4a,.opus,.flac', hidden: true });
    arquivo.addEventListener('change', async () => {
      const f = arquivo.files[0];
      arquivo.value = '';
      if (!f || !P || !P.sons) return;
      const r = await P.sons.guardar(f.name, new Uint8Array(await f.arrayBuffer()));
      if (r.erro) { aviso(r.erro, 'erro'); return; }
      await listarMeusSons();
      desenharLista();
      lista.value = r.nome;
      aviso(Tx`${r.nome} guardado. Escolha ele no modem ou no bipe, ou mande com /som ${SOM.nomeCurto(r.nome)}.`, 'ok');
    });
    const radio = (valor, texto) => el('label', { class: 'check' },
      el('input', { type: 'radio', name: 'bipeOnde', value: valor, checked: (cfg.bipeOnde || 'tudo') === valor }), ' ' + texto);
    return el('div', {},
      el('fieldset', {}, el('legend', { text: 'Modem' }),
        check('modem', Tx('Tocar ao conectar (essencial)'), cfg.modem !== false),
        el('div', { class: 'linha-som' }, selModem,
          el('button', { type: 'button', class: 'bt95', text: '▶', title: Tx('Ouvir'), onclick: () => SOM.modem(selModem.value) }),
          el('button', { type: 'button', class: 'bt95', text: '■', title: Tx('Parar'), onclick: () => SOM.pararModem() }))),
      el('fieldset', {}, el('legend', { text: Tx('Bipe') }),
        check('som', Tx('Bipar quando falarem comigo'), cfg.som !== false),
        radio('tudo', Tx('No canal (quando falarem meu nome) e em mensagens privadas')),
        radio('canal', Tx('Só no canal')),
        radio('pv', Tx('Só em mensagens privadas')),
        el('div', { class: 'linha-som' }, selBip,
          el('button', { type: 'button', class: 'bt95', text: '▶', title: Tx('Ouvir'), onclick: () => SOM.tocar(selBip.value, { maxMs: 6000 }) })),
        el('p', { class: 'dica', text: Tx('Conversa privada que já está aberta na sua frente não bipa. E nada bipa enquanto o app está conectando.') })),
      el('fieldset', {}, el('legend', { text: Tx('Meus sons') }),
        el('div', { class: 'linha-som' }, lista,
          el('div', { class: 'coluna-redes' },
            el('button', { type: 'button', class: 'bt95', text: 'Adicionar...', onclick: () => arquivo.click() }),
            el('button', { type: 'button', class: 'bt95', text: Tx('▶ Ouvir'), onclick: () => { if (lista.value) SOM.tocar('meu:' + lista.value, { maxMs: 12000 }); } }),
            el('button', { type: 'button', class: 'bt95', text: Tx('Apagar'), onclick: async () => {
              if (!lista.value) return;
              const n = lista.value;
              await P.sons.apagar(n);
              SOM.esquecerMeu(n);
              await listarMeusSons();
              desenharLista();
            } }))),
        arquivo,
        check('sonsDosOutros', Tx('Tocar os sons que os outros mandarem com /som (igual o mIRC)'), cfg.sonsDosOutros !== false),
        el('p', { class: 'dica', text: Tx('Use essa seção para adicionar sons curtos, memes e outros (mp3, wav, ogg, m4a, opus ou flac, até 5 MB). Com /som nome, quem tiver o mesmo som no SatirIRC ouve junto. Os sons que vêm com o SatirIRC todo mundo já tem.') })));
  }

  async function dialogoOpcoes(categoria = 'conexao') {
    await listarMeusSons();
    if (!fundoMeu) await carregarFundoMeu();
    const CATS = [['conexao', Tx('Conexão')], ['ausente', Tx('Ausente')], ['sons', Tx('Sons')], ['visual', Tx('Aparência')], ...(FSERV ? [['fserv', 'FServ']] : [])];
    const paginas = {
      conexao: el('div', {},
        el('fieldset', {}, el('legend', { text: 'Idioma / Language' }),
          el('select', { name: 'idioma' },
            el('option', { value: 'pt', text: 'Português (Brasil)', selected: !IDIOMA_EN }),
            el('option', { value: 'en', text: 'English', selected: IDIOMA_EN })),
          el('p', { class: 'dica', text: Tx('Trocar o idioma reabre o SatirIRC. Os personagens continuam brasileiros: em inglês, eles vêm com legenda.') })),
        el('fieldset', {}, el('legend', { text: Tx('Quem é você') }),
          campoTexto('nick', Tx('Apelido:'), cfg.nick || '', { maxlength: '32' }),
          campoTexto('nickAlt', Tx('Alternativo (redes de fora):'), cfg.nickAlt || '', { maxlength: '32' }),
          campoTexto('nomeReal', Tx('Nome (aparece no /whois):'), cfg.nomeReal || Tx('Fã do Satirismo (SatirIRC)'), { maxlength: '80' })),
        el('p', { class: 'dica', text: Tx('Trocar o apelido aqui vale da próxima conexão. Pra trocar agora: Comandos → Trocar apelido.') }),
        el('button', { type: 'button', class: 'bt95', text: Tx('Redes e servidores...'), onclick: () => { fecharO('cancelar'); dialogoServidores(); } })),
      ausente: el('div', {},
        el('label', { class: 'campo' }, el('span', { text: Tx('Ficar ausente sozinho depois de (minutos, 0 = nunca):') }), el('input', { type: 'number', name: 'auto', min: '0', max: '600', value: String(cfg.autoAusenteMin ?? 20) })),
        check('trocarNick', Tx('Trocar o apelido quando ausente (Fulano|cagando)'), cfg.nickAusente !== false),
        check('anunciar', Tx('Avisar nos canais quando sair e voltar'), cfg.anunciarAusencia)),
      sons: paginaSons(),
      visual: paginaAparencia(),
      ...(FSERV ? { fserv: paginaFserv() } : {}),
    };
    paginas.visual.append(
        el('fieldset', {}, el('legend', { text: Tx('Mostrar') }),
          check('verArvore', Tx('Árvore de janelas'), !cfg.esconderArvore),
          check('verAbas', Tx('Abas de janelas'), !cfg.esconderAbas),
          check('verNicks', Tx('Lista de apelidos'), !cfg.esconderNicks)),
        el('fieldset', {}, el('legend', { text: Tx('Janelas') }),
          check('autoOrganizar', Tx('Arrumar as janelas sozinho ao abrir ou fechar (usa o último modelo do Organizar)'), cfg.autoOrganizar !== false),
          check('abrirPv', Tx('Abrir janela sozinha quando alguém mandar mensagem privada'), cfg.abrirPvSozinho !== false),
          ...(P && P.plataforma !== 'mac' ? [
            check('bandeja', Tx('O X manda pra bandeja (o bonequinho perto do relógio) e continua conectado'), cfg.fecharPraBandeja !== false),
            el('p', { class: 'dica', text: Tx('Chegou mensagem pra você com o app escondido: o bonequinho ganha uma bolinha vermelha. Pra sair de verdade: Arquivo → Sair, ou clique direito no bonequinho → Sair de verdade.') })] : [])),
        el('fieldset', {}, el('legend', { text: Tx('Canais') }),
          el('label', { class: 'campo' }, el('span', { text: Tx('Ao entrar num canal, mostrar o que rolou antes:') }),
            el('select', { name: 'historicoCanal' }, ...[[0, Tx('nada')], [10, Tx('as últimas 10 mensagens')], [25, Tx('as últimas 25')], [50, Tx('as últimas 50')], [100, Tx('as últimas 100')]]
              .map(([n, rot]) => el('option', { value: String(n), text: rot, selected: n === historicoCanal() })))),
          el('p', { class: 'dica', text: Tx('Quem guarda é o servidor (o do Satirismo guarda; rede de fora, às vezes não). Aparece apagadinho, antes da conversa de agora.') })),
        el('fieldset', {}, el('legend', { text: Tx('Conversas privadas') }),
          check('salvarPvs', Tx('Guardar as conversas privadas neste computador (igual o mIRC fazia)'), cfg.salvarPvs !== false),
          el('p', { class: 'dica', text: Tx('Ficam só aqui, num .txt por pessoa. O servidor não guarda nada. Ao abrir a conversa de novo, as últimas linhas aparecem.') }),
          el('button', { type: 'button', class: 'bt95', text: Tx('Abrir a pasta das conversas'), onclick: () => P && P.conversas && P.conversas.abrirPasta() })));
    const nav = el('ul', { class: 'categorias afundado' });
    const conteudo = el('div', { class: 'conteudo-opcoes' }, ...Object.entries(paginas).map(([k, p]) => { p.dataset.pag = k; return p; }));
    const mostrar = (k) => {
      for (const [id, p] of Object.entries(paginas)) p.hidden = id !== k;
      nav.querySelectorAll('li').forEach((li) => li.classList.toggle('selecionada', li.dataset.cat === k));
    };
    nav.append(...CATS.map(([k, t]) => el('li', { dataset: { cat: k }, onclick: () => mostrar(k), text: t })));
    mostrar(categoria);
    let fecharO = () => {};
    const res = await modal({
      titulo: Tx('Opções do SatirIRC'),
      classe: 'opcoes',
      corpo: el('div', { class: 'opcoes-corpo' }, el('div', {}, el('div', { class: 'rotulo', text: Tx('Categoria:') }), nav), conteudo),
      botoes: [{ texto: 'OK', valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => { const e = validarNick(c.nick.trim()); if (e) { erro(e); mostrar('conexao'); return false; } if (c.nickAlt.trim() && validarNick(c.nickAlt.trim())) { erro(Tx('Apelido alternativo: ') + validarNick(c.nickAlt.trim())); return false; } return true; },
      aoAbrir: (_c, f) => { fecharO = f; },
    });
    if (res.botao !== 'ok') return;
    const v = res.campos;
    const trocouIdioma = (v.idioma === 'en') !== IDIOMA_EN;
    await salvarCfg({
      idioma: v.idioma === 'en' ? 'en' : 'pt',
      nick: v.nick.trim(), nickAlt: v.nickAlt.trim(), nomeReal: v.nomeReal.trim() || Tx('Fã do Satirismo (SatirIRC)'),
      autoAusenteMin: Math.max(0, Number(v.auto) || 0), nickAusente: v.trocarNick, anunciarAusencia: v.anunciar,
      modem: v.modem, som: v.som, somModem: v.somModem, somBip: v.somBip, bipeOnde: v.bipeOnde || 'tudo', sonsDosOutros: v.sonsDosOutros, modo: TEMAS[v.modo] ? v.modo : 'claro', ...(TEMAS[v.modo] && ehEscuro(v.modo) ? { ultimoEscuro: v.modo } : {}), tamLetra: Math.min(24, Math.max(11, Number(v.tamLetra) || 14)),
      corMeuNick: v.usarCorMeuNick ? v.corMeuNick : '', coresNicks: v.coresNicks || 'cores', coresMirc: v.coresMirc, esconderEntradas: !v.verEntradas,
      formatoHora: v.formatoHora || 'hm', fonteChat: v.fonteChat || '', codigosBarra: v.codigosBarra,
      minhaCor: v.minhaCor === '' || v.minhaCor === undefined ? null : Number(v.minhaCor), meuFundo: v.meuFundo === '' || v.meuFundo === undefined ? null : Number(v.meuFundo), meuNegrito: !!v.meuNegrito,
      esconderArvore: !v.verArvore, esconderAbas: !v.verAbas, esconderNicks: !v.verNicks, autoOrganizar: v.autoOrganizar, abrirPvSozinho: v.abrirPv, salvarPvs: v.salvarPvs,
      historicoCanal: Math.min(100, Math.max(0, Number(v.historicoCanal) || 0)),
      ...('fservQuem' in v ? { fservQuem: v.fservQuem === 'todos' ? 'todos' : 'conta', fservCanal: !!v.fservCanal, fservSozinho: !!v.fservSozinho, fservMaxGB: Math.min(4096, Math.max(0.01, Number(v.fservMaxGB) || 4)) } : {}),
      ...('bandeja' in v ? { fecharPraBandeja: v.bandeja } : {}),
      fundoJanelas: FUNDOS[v.fundoJanelas] ? v.fundoJanelas : '', fundoVeu: v.fundoVeu,
    });
    aplicarModo(cfg.modo);
    aplicarAparencia();
    aplicarFundo();
    aplicarPartes();
    document.documentElement.style.setProperty('--tam', cfg.tamLetra + 'px');
    if (trocouIdioma) {
      const r2 = await modal({ titulo: v.idioma === 'en' ? 'Language: English' : 'Idioma: português', corpo: el('p', { text: v.idioma === 'en' ? 'SatirIRC needs to reopen to switch to English. Reopen now?' : 'O SatirIRC precisa reabrir pra ficar em português. Reabrir agora?' }), botoes: [{ texto: v.idioma === 'en' ? 'Reopen now' : 'Reabrir agora', valor: 'ok', primario: true }, { texto: v.idioma === 'en' ? 'Later' : 'Depois', valor: 'depois' }] });
      if (r2.botao === 'ok') { const novo = v.idioma; cfg.idioma = IDIOMA_EN ? 'en' : 'pt'; await trocarIdiomaJa(novo); }
    }
  }

  function paginaAparencia() {
    const tema = temaAtual();
    const radio = (nome, valor, texto, marcado) => el('label', { class: 'check' }, el('input', { type: 'radio', name: nome, value: valor, checked: marcado }), ' ' + texto);
    const CORES = [['#d40000', Tx('Vermelho')], ['#e06c00', Tx('Laranja')], ['#c8a000', Tx('Mostarda')], ['#119911', Tx('Verde')], ['#00a0a0', Tx('Turquesa')],
      ['#2050e0', Tx('Azul')], ['#7a2be0', Tx('Roxo')], ['#d0309a', Tx('Rosa')], ['#8b5a2b', Tx('Marrom')], ['#808080', Tx('Cinza')]];
    const corInput = el('input', { type: 'color', name: 'corMeuNick', value: cfg.corMeuNick || '#d40000', title: Tx('Escolher qualquer cor') });
    const usar = el('input', { type: 'checkbox', name: 'usarCorMeuNick', checked: !!cfg.corMeuNick });
    const exemplo = el('span', { class: 'nick exemplo-nick' });
    const previa = () => { exemplo.textContent = '<' + (cfg.nick || 'eu') + '>'; exemplo.style.color = usar.checked ? corInput.value : ''; };
    const amostras = el('span', { class: 'amostras-cor' }, ...CORES.map(([c, n]) => el('button', {
      type: 'button', class: 'amostra-cor', title: n, style: `background:${c}`,
      onclick: () => { corInput.value = c; usar.checked = true; previa(); },
    })));
    corInput.addEventListener('input', () => { usar.checked = true; previa(); });
    usar.addEventListener('change', previa);
    previa();
    const FONTES = [['', Tx('A do tema')], [Tx('"Lucida Console", monospace'), Tx('Lucida Console')], [Tx('Consolas, monospace'), 'Consolas'],
      [Tx('"Courier New", monospace'), Tx('Courier New')], [Tx('"VT323", monospace'), Tx('VT323 (DOS)')], [Tx('Tahoma, "Segoe UI", sans-serif'), 'Tahoma'],
      [Tx('"Segoe UI", Tahoma, sans-serif'), Tx('Segoe UI')], [Tx('Verdana, sans-serif'), 'Verdana'], [Tx('"Comic Sans MS", cursive'), Tx('Comic Sans (pelo meme)')]];
    const fonte = el('select', { name: 'fonteChat' }, ...FONTES.map(([v, n]) => el('option', { value: v, text: n, selected: (cfg.fonteChat || '') === v })));
    return el('div', {},
      el('fieldset', {}, el('legend', { text: Tx('Tema') }),
        ...Object.entries(TEMAS).map(([k, T]) => radio('modo', k, T.nome, tema === k))),
      el('fieldset', {}, el('legend', { text: Tx('Letra das conversas') }),
        el('div', { class: 'linha-som' }, el('span', { text: Tx('Fonte:') }), fonte,
          el('span', { text: Tx('Tamanho:') }), el('input', { type: 'number', name: 'tamLetra', min: '11', max: '24', value: String(cfg.tamLetra || 14), style: 'width:56px' }))),
      el('fieldset', {}, el('legend', { text: Tx('Apelidos') }),
        el('div', { class: 'linha-som' }, el('label', { class: 'check', style: 'white-space:nowrap' }, usar, Tx(' Minha cor:')), amostras, corInput, exemplo),
        radio('coresNicks', 'cores', Tx('Cada apelido com uma cor (igual o mIRC)'), cfg.coresNicks !== 'uma'),
        radio('coresNicks', 'uma', Tx('Todos os apelidos da mesma cor (menos poluído)'), cfg.coresNicks === 'uma')),
      el('fieldset', {}, el('legend', { text: Tx('Mensagens') }),
        el('div', { class: 'linha-som' }, el('span', { text: Tx('Hora:') }),
          radio('formatoHora', 'hm', '[16:20]', (cfg.formatoHora || 'hm') === 'hm'),
          radio('formatoHora', 'hms', '[16:20:42]', cfg.formatoHora === 'hms'),
          radio('formatoHora', 'nenhuma', Tx('sem hora'), cfg.formatoHora === 'nenhuma')),
        check('coresMirc', Tx('Mostrar as cores que o pessoal manda (códigos do mIRC)'), cfg.coresMirc !== false),
        check('codigosBarra', Tx('Cor com barra na linha do chat: \\c4 vermelho, \\c4,1 no fundo preto, \\b negrito, \\i itálico (\\\\ pra escrever uma barra)'), cfg.codigosBarra !== false),
        check('verEntradas', Tx('Mostrar quem entra e sai dos canais'), cfg.esconderEntradas !== true)),
      paginaMinhaCor(),
      paginaFundo(),
      el('p', { class: 'dica', text: Tx('O botão Escuro da barra alterna entre o Claro e o último tema escuro que você usou.') }));
  }

  // "Minha cor": tudo o que eu escrever sai nessa cor (igual os scripts de mIRC faziam).
  function paginaMinhaCor() {
    const opcoes = (atual, nenhuma) => [el('option', { value: '', text: nenhuma, selected: !Number.isInteger(atual) }),
      ...F.NOMES.map((n, i) => el('option', { value: String(i), text: `${i} ${n}`, selected: atual === i, style: `background:${F.corHex(i)};color:${[0, 8, 9, 11, 15].includes(i) ? '#000' : '#fff'}` }))];
    const letra = el('select', { name: 'minhaCor' }, ...opcoes(cfg.minhaCor, Tx('a normal')));
    const fundo = el('select', { name: 'meuFundo' }, ...opcoes(cfg.meuFundo, 'nenhum'));
    const negrito = el('input', { type: 'checkbox', name: 'meuNegrito', checked: !!cfg.meuNegrito });
    const exemplo = el('span', { class: 'exemplo-minha-cor' });
    const previa = () => {
      const n = (s) => (s.value === '' ? null : Number(s.value));
      exemplo.replaceChildren(formatar(F.prefixo({ fg: n(letra), bg: n(fundo), negrito: negrito.checked }) + Tx('Bom dia, grupo! Já tomou seu café com ódio?')));
    };
    for (const x of [letra, fundo, negrito]) x.addEventListener('change', previa);
    previa();
    return el('fieldset', {}, el('legend', { text: Tx('Minhas mensagens') }),
      el('div', { class: 'linha-som' }, el('span', { text: Tx('Cor da letra:') }), letra, el('span', { text: Tx('Fundo:') }), fundo,
        el('label', { class: 'check' }, negrito, Tx(' Negrito'))),
      el('div', { class: 'linha-som' }, el('span', { text: Tx('Fica assim:') }), exemplo),
      el('p', { class: 'dica', text: Tx('Vale pro que você escreve na caixa de texto e no /me (macro e alias saem como estão). Cor dentro da mensagem (\\c) ganha da sua.') }));
  }

  function paginaFundo() {
    const atual = cfg.fundoJanelas || '';
    const tomMeu = el('span', { class: 'dica' });
    const contarTom = () => { tomMeu.textContent = fundoMeu ? (fundoMeu.tom === 'escuro' ? Tx(' (escura: as letras ficam claras)') : Tx(' (clara: as letras ficam escuras)')) : Tx(' (nenhuma escolhida ainda)'); };
    contarTom();
    const amostra = (k) => {
      const f = k === 'meu' ? fundoMeu : FUNDOS[k];
      return el('span', { class: 'amostra-fundo', style: f && f.url ? `background-image:url("${f.url}");background-color:${f.cor || '#fff'}` : '' });
    };
    const radios = Object.entries(FUNDOS).map(([k, f]) => el('label', { class: 'check opcao-fundo' },
      el('input', { type: 'radio', name: 'fundoJanelas', value: k, checked: atual === k }), ' ', k ? amostra(k) : null, ' ' + f.nome, k === 'meu' ? tomMeu : null));
    const arquivo = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp', hidden: true });
    arquivo.addEventListener('change', async () => {
      const f = arquivo.files[0];
      arquivo.value = '';
      if (!f || !P || !P.fundo) return;
      const r = await P.fundo.guardar(new Uint8Array(await f.arrayBuffer()));
      if (r.erro) { aviso(r.erro, 'erro'); return; }
      fundoMeu = { url: r.url, tom: await tomDaImagem(r.url) };
      contarTom();
      const radioMeu = radios[radios.length - 1].querySelector('input');
      radioMeu.checked = true;
      const velha = radios[radios.length - 1].querySelector('.amostra-fundo');
      const nova = amostra('meu');
      if (velha) velha.replaceWith(nova); else radioMeu.after(' ', nova);
    });
    return el('fieldset', {}, el('legend', { text: Tx('Fundo das conversas') }),
      ...radios,
      el('div', { class: 'linha-som' },
        el('button', { type: 'button', class: 'bt95', text: Tx('Escolher imagem...'), onclick: () => arquivo.click() }), arquivo),
      check('fundoVeu', Tx('Na imagem minha, clarear ou escurecer um pouco pra dar pra ler'), cfg.fundoVeu !== false),
      el('p', { class: 'dica', text: Tx('Fundo escuro deixa as letras claras sozinho (e vice-versa), em qualquer tema.') }));
  }

  // ---------------------------------------------------------------- macros do usuário

  // Rodízio: cada vez sai uma linha, embaralhada, sem repetir até passar por todas
  // (igual os personagens). Ex.: F2 = um "Bom dia, grupo" diferente por dia.
  const sacolasMacro = new Map();
  function linhaDoRodizio(m) {
    const linhas = m.texto.split(/\r?\n/).filter((l) => l.trim());
    const chave = m.id + '|' + linhas.join('\n');
    let sac = sacolasMacro.get(chave);
    if (!sac || !sac.length) {
      sac = linhas.map((_, i) => i);
      for (let i = sac.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sac[i], sac[j]] = [sac[j], sac[i]]; }
      sacolasMacro.set(chave, sac);
    }
    return linhas[sac.pop()] || '';
  }

  async function rodarMacro(m, onde) {
    const b = precisaConversa(onde || bufferFoco());
    if (!b) return;
    const escolhido = m.modo === 'rodizio' ? linhaDoRodizio(m) : m.texto;
    let alvo = null;
    if (escolhido.includes('{alvo}')) {
      alvo = await escolherAlvo(m.nome, 'aplicar');
      if (!alvo) return;
    }
    const vars = { alvo: alvo || '', canal: b.nome, eu: b.rede.irc.nick, hora: hora(new Date()), rede: b.rede.def.nome };
    const texto = escolhido.replace(/\{(alvo|canal|eu|hora|rede)\}/g, (_, k) => vars[k]);
    for (const l of texto.split(/\r?\n/)) {
      if (!l.trim()) continue;
      await b.rede.irc.esperarFila();
      await processar(l, b);
    }
  }

  // ---------------------------------------------------------------- teclas de atalho livres

  // "Ctrl+Shift+B", "Alt+7", "Shift+F5"... (no Mac o Cmd conta como Ctrl, igual o Ctrl+1..9).
  // Letra e número pelo lugar da tecla (e.code), pra o atalho não mudar com o layout.
  function teclaDoEvento(e) {
    if (['Control', 'Shift', 'Alt', 'Meta', 'AltGraph'].includes(e.key)) return null;
    let base = null;
    if (/^F([1-9]|1[0-2])$/.test(e.key)) base = e.key;
    else if (/^Key[A-Z]$/.test(e.code || '')) base = e.code.slice(3);
    else if (/^Digit\d$/.test(e.code || '')) base = e.code.slice(5);
    if (!base) return null;
    const mods = [];
    if (e.ctrlKey || e.metaKey) mods.push('Ctrl');
    if (e.altKey) mods.push('Alt');
    if (e.shiftKey) mods.push('Shift');
    return [...mods, base].join('+');
  }
  const TECLAS_DA_CASA = {
    F1: Tx('é a Ajuda'),
    'Alt+O': Tx('abre as Opções'), 'Alt+M': Tx('abre os Macros'), 'Alt+P': Tx('abre os Personagens'), 'Alt+R': Tx('abre o editor de script'), 'Alt+F4': Tx('fecha o programa'),
    'Ctrl+K': Tx('é a cor'), 'Ctrl+B': Tx('é o negrito'), 'Ctrl+I': Tx('é o itálico'), 'Ctrl+U': Tx('é o sublinhado'), 'Ctrl+O': Tx('volta a letra ao normal'),
    'Ctrl+C': Tx('é copiar'), 'Ctrl+V': Tx('é colar'), 'Ctrl+X': Tx('é recortar'),
    'Ctrl+A': Tx('é selecionar tudo'), 'Ctrl+Z': Tx('é desfazer'), 'Ctrl+Y': Tx('é refazer'), 'Ctrl+Shift+Z': Tx('é refazer'),
    'Ctrl+R': Tx('é o inverter (letra e fundo)'), 'Ctrl+W': Tx('fecha coisa'),
 'Ctrl+Q': Tx('sai do programa no Mac'), 'Ctrl+H': Tx('esconde o programa no Mac'), 'Ctrl+M': Tx('minimiza no Mac'),
    'Ctrl+Shift+I': Tx('é a ferramenta de programador'),
  };
  // Devolve o motivo de não poder, ou null se pode.
  function teclaProibida(t) {
    if (TECLAS_DA_CASA[t]) return TECLAS_DA_CASA[t];
    if (/^Ctrl\+[1-9]$/.test(t)) return Tx('pula de janela');
    const base = t.split('+').pop();
    if (/^F\d/.test(base)) return null;
    if (/^Ctrl\+Alt\+/.test(t)) return Tx('Ctrl+Alt é o AltGr do teclado (é com ele que sai / e ? no ABNT2)');
    if (!/^(Ctrl|Alt)\+/.test(t)) return Tx('letra e número sem Ctrl ou Alt atrapalham a digitação');
    return null;
  }
  // Campo "clique e aperte a tecla".
  function campoTecla(aoMudar) {
    const inp = el('input', { type: 'text', readonly: true, class: 'campo-tecla', placeholder: Tx('clique aqui e aperte') });
    const msg = el('small', { class: 'dica-tecla' });
    const definir = (v, aviso = '') => { inp.value = v || ''; msg.textContent = aviso; };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' || e.key === 'Escape' || e.key === 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Backspace' || e.key === 'Delete') { definir(''); aoMudar(''); return; }
      const t = teclaDoEvento(e);
      if (!t) return;
      const ruim = teclaProibida(t);
      if (ruim) { msg.textContent = Tx`${t} não dá: ${ruim}.`; return; }
      definir(t);
      aoMudar(t);
    });
    const limpar = el('button', { type: 'button', class: 'bt95', text: Tx('Sem tecla'), onclick: () => { definir(''); aoMudar(''); } });
    return { el: el('span', { class: 'linha-tecla' }, inp, limpar, msg), definir };
  }

  // A aba Macros do editor de script.
  function montarMacros() {
    let macros = (cfg.macros || []).map((m) => ({ ...m }));
    let sel = macros[0] ? macros[0].id : null;
    const lista = el('ul', { class: 'lista-macros afundado' });
    const nome = el('input', { type: 'text', maxlength: '40' });
    const tecla = campoTecla((t) => { guardar(t); desenharLista(); });
    const comando = el('input', { type: 'text', maxlength: '32', placeholder: '(nenhum)', spellcheck: 'false', class: 'campo-comando' });
    const texto = el('textarea', { rows: '6', spellcheck: 'false', maxlength: '8000' });
    const modo = el('select', {},
      el('option', { value: 'tudo', text: Tx('Manda todas as linhas, uma depois da outra') }),
      el('option', { value: 'rodizio', text: Tx('Rodízio: sorteia uma linha por vez, sem repetir até acabar') }));
    const editor = el('div', { class: 'editor-macro' },
      el('label', { class: 'campo' }, el('span', { text: Tx('Nome:') }), nome),
      el('div', { class: 'campo' }, el('span', { text: Tx('Tecla de atalho (F2 a F12, ou Ctrl/Alt + letra ou número):') }), tecla.el),
      el('label', { class: 'campo' }, el('span', { text: Tx('Comando (opcional, roda o macro escrevendo /isso):') }), el('span', { class: 'linha-tecla' }, el('b', { text: '/' }), comando)),
      el('label', { class: 'campo' }, el('span', { text: Tx('Cada vez que rodar:') }), modo),
      el('label', { class: 'campo' }, el('span', { text: Tx('O que manda (uma linha por mensagem, ou uma frase por linha no rodízio; pode usar /me, /join, qualquer comando):') }), texto),
      el('p', { class: 'dica', text: Tx('Variáveis: {alvo} (pergunta em quem), {canal}, {eu}, {hora}, {rede}. Ex.: /me joga um balde de água fria em {alvo}. No rodízio, escreva vários "Bom dia, grupo" diferentes, um por linha, e cada F2 manda um.') }));
    const limparComando = (v) => v.trim().replace(/^\/+/, '').toLowerCase().replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 32);
    function guardar(novaTecla) {
      const m = macros.find((x) => x.id === sel);
      if (!m) return;
      m.nome = nome.value.trim() || Tx('Sem nome');
      if (novaTecla !== undefined) {
        // Uma tecla só pode ter um dono: quem tinha perde.
        for (const x of macros) if (x !== m && novaTecla && x.tecla === novaTecla) x.tecla = '';
        m.tecla = novaTecla;
      }
      m.comando = limparComando(comando.value);
      m.texto = texto.value;
      m.modo = modo.value;
    }
    function desenharLista() {
      lista.replaceChildren(...macros.map((m) => el('li', { class: m.id === sel ? 'selecionada' : '', onclick: () => { guardar(); sel = m.id; desenhar(); } },
        el('span', { text: m.nome }), m.tecla ? el('small', { text: ' ' + m.tecla }) : null, m.comando ? el('small', { text: ' /' + m.comando }) : null,
        m.modo === 'rodizio' ? el('small', { text: ' ↻', title: Tx('Rodízio') }) : null)));
    }
    function desenhar() {
      desenharLista();
      const m = macros.find((x) => x.id === sel);
      editor.hidden = !m;
      if (m) { nome.value = m.nome; tecla.definir(m.tecla || ''); comando.value = m.comando || ''; texto.value = m.texto; modo.value = m.modo || 'tudo'; }
    }
    for (const campo of [nome, comando, texto, modo]) campo.addEventListener('input', () => { guardar(); if (campo === nome || campo === comando) desenharLista(); });
    desenhar();
    const corpo = el('div', { class: 'pagina-script' }, el('div', { class: 'duas-colunas larga-dir' },
      el('div', {}, lista,
        el('div', { class: 'botoes-lista' },
          el('button', { type: 'button', class: 'bt95', text: Tx('Novo'), onclick: () => { guardar(); const m = { id: 'm' + Date.now().toString(36), nome: Tx('Macro novo'), tecla: '', texto: '' }; macros.push(m); sel = m.id; desenhar(); nome.select(); } }),
          el('button', { type: 'button', class: 'bt95', text: Tx('Apagar'), onclick: () => { macros = macros.filter((x) => x.id !== sel); sel = macros[0] ? macros[0].id : null; desenhar(); } }),
          el('button', { type: 'button', class: 'bt95', text: Tx('Testar'), onclick: () => { guardar(); const m = macros.find((x) => x.id === sel); if (m) rodarMacro(m); } }))),
      editor));
    return {
      el: corpo,
      coletar() {
        guardar();
        const usadas = new Set();
        const cmds = new Set();
        for (const m of macros) {
          if (m.tecla && (usadas.has(m.tecla) || teclaProibida(m.tecla))) m.tecla = '';
          if (m.tecla) usadas.add(m.tecla);
          if (m.comando && cmds.has(m.comando)) m.comando = '';
          if (m.comando) cmds.add(m.comando);
        }
        return macros;
      },
    };
  }

  // ---------------------------------------------------------------- editor de script (Alt+R)

  const AJUDA_SCRIPT = [
    [Tx('/rs /say aohAOHoahOAHOha'), Tx('/rs manda o texto no canal ou conversa')],
    [Tx('/oi /say Olá, $1! | /me acena'), Tx('| separa comandos (com espaço dos dois lados)')],
    [Tx('/j /join #$1'), Tx('#$1 põe o # se você esquecer: /j satirismo')],
    [Tx('/F5 /say ...  ·  /sF5  ·  /cF5'), Tx('alias com nome de tecla vira atalho (F5, Shift+F5, Ctrl+F5)')],
    [Tx('/bomdia {\n  /say Bom dia!\n  /me boceja\n}'), Tx('vários comandos, um por linha, entre chaves')],
    [Tx('; qualquer coisa'), Tx('comentário (o SatirIRC ignora)')],
    ['$1  $2  ...  $9', Tx('a 1ª, 2ª... palavra depois do comando')],
    ['$1-  ·  $2-  ·  $1-3', Tx('da 1ª até o fim · da 2ª até o fim · da 1ª à 3ª')],
    ['$$1', Tx('obrigatório: sem ele o comando não roda e avisa')],
    ['$0', Tx('quantas palavras vieram')],
    [Tx('$me  ·  $chan  ·  #'), Tx('seu apelido · o canal atual (# sozinho também)')],
    ['$nick', Tx('a pessoa da conversa privada')],
    [Tx('$network  ·  $server'), Tx('nome da rede · endereço do servidor')],
    [Tx('$time  ·  $date'), Tx('hora (13:37:00) · data (14/12/2026)')],
    ['$rand(1,6)', Tx('número sorteado')],
    [Tx('$?="Qual a pergunta?"'), Tx('pergunta na hora, numa janelinha')],
    ['$alvo', Tx('pergunta em quem (a lista do canal)')],
    ['$1 $+ !', Tx('$+ cola os dois lados: fulano!')],
    [Tx('$eu $canal $rede $hora $data'), Tx('os mesmos, em português')],
    [Tx('say oi  ·  msg $chan oi'), Tx('sem a barra, só os comandos clássicos do mIRC (say, msg, me, join, part...) valem; o resto vira fala')],
    [Tx('/say texto'), Tx('fala o texto (mesmo começando com /)')],
    [Tx('/echo texto'), Tx('escreve só na sua tela, ninguém vê')],
    ['/!join', Tx('o /join de fábrica, mesmo se você criou um alias /join')],
    [Tx('/alias nome comandos'), Tx('cria ou troca um alias sem abrir o editor (/alias nome sozinho apaga)')],
  ];

  async function editorScript(aba = 'aliases') {
    const area = el('textarea', { class: 'area-script', spellcheck: 'false', wrap: 'off', maxlength: '60000' });
    area.value = meuScript().texto;
    const estado = el('div', { class: 'estado-script afundado' });
    const irParaLinha = (n) => {
      const ls = area.value.split('\n');
      const ini = ls.slice(0, n - 1).reduce((s, l) => s + l.length + 1, 0);
      area.focus();
      area.setSelectionRange(ini, ini + (ls[n - 1] || '').length);
    };
    const conferir = () => {
      const { aliases, erros } = SCR.ler(area.value);
      const todos = [...aliases.values()];
      const fabrica = todos.filter((a) => COMANDOS[minusculo(a.nome)]).map((a) => a.nome);
      estado.replaceChildren(
        el('div', { text: todos.length ? Tx`${todos.length} comando${todos.length > 1 ? 's' : ''}: ${todos.map((a) => a.tecla || '/' + a.nome).join('  ')}` : Tx('Nenhum alias ainda.') }),
        fabrica.length ? el('div', { class: 'aviso-script', text: Tx`${fabrica.map((n) => '/' + n).join(', ')} troca o comando de fábrica (o original continua em /!${fabrica[0]}).` }) : null,
        ...erros.map((e) => el('div', { class: 'erro-script', title: Tx('Clique pra ir na linha'), text: Tx`Linha ${e.linha}: ${e.msg}`, onclick: () => irParaLinha(e.linha) })));
    };
    let espera;
    area.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(conferir, 250); });
    area.addEventListener('keydown', (e) => { if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.shiftKey) { e.preventDefault(); inserir(area, '  '); } });
    conferir();
    const macrosEd = montarMacros();
    const paginas = {
      aliases: el('div', { class: 'pagina-script' }, area, estado),
      macros: macrosEd.el,
      ajuda: el('div', { class: 'pagina-script ajuda-script' },
        el('p', { text: Tx('Aliases são comandos seus, escritos igual no mIRC: um por linha, o nome e o que ele faz. Macros são textos prontos com tecla de atalho (e agora também com comando). Os dois salvam juntos.') }),
        el('table', {}, AJUDA_SCRIPT.map(([c, d]) => el('tr', {}, el('td', {}, el('code', { text: c })), el('td', { text: d }))))),
    };
    const guias = el('div', { class: 'guias' });
    const mostrar = (k) => {
      for (const [id, p] of Object.entries(paginas)) p.hidden = id !== k;
      guias.querySelectorAll('button').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === k));
      if (k === 'aliases') setTimeout(() => area.focus(), 40);
    };
    guias.append(...[['aliases', 'Aliases'], ['macros', 'Macros'], ['ajuda', Tx('Ajuda')]].map(([k, t]) => el('button', { type: 'button', class: 'guia', dataset: { aba: k }, text: t, onclick: () => mostrar(k) })));
    const res = await modal({
      titulo: Tx('Editor de script do SatirIRC'),
      classe: 'editor-script',
      corpo: el('div', {}, guias, el('div', { class: 'paginas-script janela-guia' }, ...Object.values(paginas))),
      botoes: [{ texto: Tx('Salvar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      aoAbrir: () => mostrar(aba),
    });
    if (res.botao !== 'ok') return;
    const macros = macrosEd.coletar();
    await salvarCfg({ macros, aliases: area.value });
    const { erros } = meuScript();
    if (erros.length) aviso(Tx`Salvo, mas o script tem ${erros.length} linha${erros.length > 1 ? 's' : ''} com problema (Alt+R mostra onde).`, 'erro', 7000);
    else aviso(Tx('Script e macros salvos.'), 'ok');
  }
  const dialogoMacros = () => editorScript('macros');


  // ---------------------------------------------------------------- personagens

  // A coleção pessoal mora no cfg; o personagens.js só recebe a lista.
  function personagens() { PERS.definirColecao(cfg.falasProprias || []); return PERS.todos(); }

  async function dialogoPersonagens() {
    const ultimo = el('div', { class: 'ultimo-dito afundado', text: Tx('Clique num personagem pra ele falar na conversa em foco.') });
    const grade = el('div', { class: 'grade-personagens' });
    const desenhar = () => grade.replaceChildren(
      ...personagens().map((p) => el('button', {
        type: 'button', class: 'bt95 personagem' + (p.meu ? ' meu' : ''), title: Tx`Mandar uma fala (assina: ${p.nome}). ${PERS.quantas(p)} falas.`,
        onclick: () => mandarPersonagem(p, ultimo),
      }, el('b', { text: p.titulo || p.nome }), el('small', { text: p.serie + (p.temMeus ? Tx` +${p.temMeus} suas` : '') }))),
      el('button', { type: 'button', class: 'bt95 personagem adicionar', title: Tx('Guardar uma fala na sua coleção'), onclick: async () => { if (await dialogoNovaFala()) desenhar(); } },
        el('b', { text: Tx('+ Adicionar fala') }), el('small', { text: Tx('Sua coleção pessoal') })));
    desenhar();
    await modal({
      titulo: Tx('Personagens do Satirismo'),
      classe: 'dialogo-personagens',
      corpo: el('div', {}, grade, ultimo),
      botoes: [
        { texto: Tx('Fechar'), valor: 'fechar', primario: true },
        { texto: Tx('🎲 Qualquer um'), valor: 'sortear' },
      ],
      cancelar: 'fechar',
      validar: async (botao) => {
        if (botao === 'sortear') { const t = personagens(); mandarPersonagem(t[Math.floor(Math.random() * t.length)], ultimo); return false; }
        return true;
      },
    });
  }
  function mandarPersonagem(p, mostrador) {
    const b = precisaConversa();
    if (!b) return;
    const linhas = PERS.falar(p);
    for (const l of linhas) b.rede.irc.mensagem(b.nome, l);
    if (mostrador) mostrador.replaceChildren(...linhas.map((l) => el('div', {}, formatar(l))));
  }

  // Frase + autor entram na coleção pessoal. Autor que já é da casa ganha a fala na sacola dele.
  async function dialogoNovaFala() {
    const autores = [...new Set([...PERS.PERSONAGENS.map((p) => p.nome), ...(cfg.falasProprias || []).map((f) => f.autor)])];
    const lista = el('ul', { class: 'lista-falas afundado' });
    let falas = (cfg.falasProprias || []).map((f) => ({ ...f }));
    const desenharLista = () => lista.replaceChildren(...(falas.length ? falas.map((f, i) => el('li', {},
      el('span', { class: 'frase', text: `“${f.frase}” — ${f.autor}` }),
      el('button', { type: 'button', class: 'bt95 mini', text: Tx('×'), title: Tx('Tirar da coleção'), onclick: () => { falas.splice(i, 1); desenharLista(); } })))
      : [el('li', { class: 'vazio', text: Tx('Nenhuma fala sua ainda.') })]));
    desenharLista();
    const res = await modal({
      titulo: Tx('Adicionar fala'),
      classe: 'dialogo-nova-fala',
      porCima: true,
      corpo: el('div', {},
        el('label', { class: 'campo' }, el('span', { text: Tx('Frase:') }), el('textarea', { name: 'frase', rows: '3', maxlength: '400', spellcheck: 'false' })),
        el('label', { class: 'campo' }, el('span', { text: Tx('Autor (quem assina):') }),
          el('input', { type: 'text', name: 'autor', maxlength: '40', list: 'autores-falas' }),
          el('datalist', { id: 'autores-falas' }, autores.map((a) => el('option', { value: a })))),
        el('p', { class: 'dica', text: Tx('Se o autor for um personagem da casa (ex.: Paçé), a fala entra na sacola dele. Se não, o autor vira um botão novo.') }),
        el('div', { class: 'rotulo', text: Tx('Sua coleção:') }), lista),
      botoes: [{ texto: Tx('Guardar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => {
        const frase = c.frase.trim(), autor = c.autor.trim();
        if (!frase && !autor) return true; // só quis apagar
        if (!frase) { erro(Tx('Falta a frase.')); return false; }
        if (!autor) { erro(Tx('Falta o autor. Toda fala tem dono, nem que seja "Anônimo do ônibus".')); return false; }
        return true;
      },
    });
    if (res.botao !== 'ok') return false;
    const frase = res.campos.frase.trim().replace(/\s+/g, ' '), autor = res.campos.autor.trim();
    if (frase && autor) {
      const casa = PERS.daCasa(autor);
      falas.push({ frase, autor: casa ? casa.nome : autor });
    }
    await salvarCfg({ falasProprias: falas });
    if (frase && autor) aviso(Tx`Guardada na coleção: ${autor}.`, 'ok');
    return true;
  }

  // ---------------------------------------------------------------- outros pop-ups

  async function escolherAlvo(titulo, verbo) {
    const b = bufferFoco();
    if (b && b.tipo === 'pv') return b.nome;
    if (!b || b.tipo !== 'canal') { aviso(Tx('Abre um canal primeiro.'), 'erro'); return null; }
    const nicks = nicksOrdenados(b.rede, b.nome).map((n) => n.nick).filter((n) => !b.rede.irc.souEu(n));
    if (!nicks.length) { aviso(Tx('Não tem ninguém aqui além de você. Triste.'), 'erro'); return null; }
    const sel = el('select', { name: 'alvo', size: String(Math.min(10, Math.max(4, nicks.length))) }, nicks.map((n, i) => el('option', { value: n, selected: i === 0, text: n })));
    const res = await modal({
      titulo,
      corpo: el('label', { class: 'campo' }, el('span', { text: Tx`Em quem ${verbo}?` }), sel),
      botoes: [{ texto: Tx('Vai'), valor: 'ok', primario: true }, { texto: Tx('Deixa quieto'), valor: 'cancelar' }],
      aoAbrir: (_c, fechar) => sel.addEventListener('dblclick', () => fechar('ok')),
    });
    return res.botao === 'ok' ? res.campos.alvo : null;
  }

  function mandarAscii(a, b = conversaAtual()) {
    if (!b) return;
    for (const l of a.linhas) b.rede.irc.mensagem(b.nome, l);
  }

  async function popupAscii() {
    const b = precisaConversa();
    if (!b) return;
    const lista = el('div', { class: 'ascii-lista' });
    let fecharA = () => {};
    const desenhar = () => {
      const meus = cfg.asciiProprios || [];
      lista.replaceChildren(
        ...[...meus.map((a) => ({ ...a, meu: true })), ...M.ASCII].map((a) => el('button', {
          type: 'button', class: 'bt95 ascii' + (a.meu ? ' meu' : ''), title: a.nome + (a.comando ? ` (/${a.comando})` : ''),
          onclick: () => { mandarAscii(a, b); fecharA('fechar'); },
        }, el('pre', {}, formatar(a.linhas.join('\n'))), el('small', { text: a.nome + (a.comando ? ` · /${a.comando}` : '') }))),
        el('button', { type: 'button', class: 'bt95 ascii ascii-novo', title: Tx('Guardar um ASCII seu'), onclick: async () => { if (await dialogoNovoAscii()) desenhar(); } },
          el('pre', { text: '+' }), el('small', { text: Tx('Adicionar ASCII') })));
    };
    desenhar();
    await modal({ titulo: 'ASCII emojis', classe: 'dialogo-ascii', corpo: lista, botoes: [{ texto: Tx('Fechar'), valor: 'fechar', primario: true }], cancelar: 'fechar', aoAbrir: (_c, f) => { fecharA = f; } });
  }

  // ASCII da pessoa, com comando (/nome) e tecla de atalho opcionais.
  async function dialogoNovoAscii() {
    let meus = (cfg.asciiProprios || []).map((a) => ({ ...a }));
    const lista = el('ul', { class: 'lista-falas afundado' });
    const desenharLista = () => lista.replaceChildren(...(meus.length ? meus.map((a, i) => el('li', {},
      el('span', { class: 'frase', text: `${a.linhas.join(' ')}  — ${a.nome}${a.comando ? ` (/${a.comando})` : ''}` }),
      el('button', { type: 'button', class: 'bt95 mini', text: Tx('×'), title: Tx('Apagar'), onclick: () => { meus.splice(i, 1); desenharLista(); } })))
      : [el('li', { class: 'vazio', text: Tx('Nenhum ASCII seu ainda.') })]));
    desenharLista();
    const teclas = ['F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];
    const ocupadas = new Set((cfg.macros || []).map((m) => m.tecla).filter(Boolean));
    const res = await modal({
      titulo: Tx('Adicionar ASCII'),
      classe: 'dialogo-nova-fala',
      porCima: true,
      corpo: el('div', {},
        el('label', { class: 'campo' }, el('span', { text: Tx('O ASCII (pode ter mais de uma linha, mas o canal agradece se for uma):') }),
          el('textarea', { name: 'arte', rows: '3', maxlength: '600', spellcheck: 'false', class: 'arte-ascii' })),
        el('label', { class: 'campo' }, el('span', { text: Tx('Nome:') }), el('input', { type: 'text', name: 'nome', maxlength: '40', placeholder: Tx('ex.: Cara de segunda-feira') })),
        el('div', { class: 'duas-colunas' },
          el('label', { class: 'campo' }, el('span', { text: Tx('Comando (opcional):') }), el('input', { type: 'text', name: 'comando', maxlength: '20', placeholder: Tx('ex.: segunda → /segunda') })),
          el('label', { class: 'campo' }, el('span', { text: Tx('Tecla (opcional, vira macro):') }),
            el('select', { name: 'tecla' }, el('option', { value: '', text: '(nenhuma)' }), ...teclas.map((t) => el('option', { value: t, text: t + (ocupadas.has(t) ? Tx(' (troca a atual)') : '') }))))),
        el('div', { class: 'rotulo', text: Tx('Seus ASCII:') }), lista),
      botoes: [{ texto: Tx('Guardar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => {
        const arte = c.arte.replace(/\s+$/, '');
        if (!arte.trim() && !c.nome.trim()) return true; // só quis apagar
        if (!arte.trim()) { erro(Tx('Falta o ASCII.')); return false; }
        const cmd = minusculo(c.comando.trim().replace(/^\//, ''));
        if (cmd && !/^[a-z0-9_-]{1,20}$/.test(cmd)) { erro(Tx('Comando: só letras sem acento, números, - e _.')); return false; }
        if (cmd && COMANDOS[cmd]) { erro(Tx`/${cmd} já é um comando do SatirIRC. Escolhe outro.`); return false; }
        if (cmd && meus.some((a) => a.comando === cmd)) { erro(Tx`/${cmd} já é de outro ASCII seu.`); return false; }
        return true;
      },
    });
    if (res.botao !== 'ok') return false;
    const v = res.campos;
    const linhas = v.arte.replace(/\s+$/, '').split(/\r?\n/).filter((l) => l.trim()).slice(0, 8);
    let macros = cfg.macros || [];
    if (linhas.length) {
      const novo = { id: 'a' + Date.now().toString(36), nome: v.nome.trim() || linhas[0].slice(0, 30), linhas, comando: minusculo(v.comando.trim().replace(/^\//, '')) || '' };
      meus.push(novo);
      if (v.tecla) {
        // Vira um macro de verdade (Meus macros), pra tecla funcionar igual às outras.
        macros = macros.map((m) => (m.tecla === v.tecla ? { ...m, tecla: '' } : m));
        macros.push({ id: 'm' + Date.now().toString(36), nome: Tx('ASCII: ') + novo.nome, tecla: v.tecla, texto: linhas.map((l) => (l.startsWith('/') ? '/' + l : l)).join('\n') });
      }
      aviso(`ASCII guardado${novo.comando ? Tx`. Use /${novo.comando}` : ''}${v.tecla ? Tx` ou ${v.tecla}` : ''}.`, 'ok');
    }
    await salvarCfg({ asciiProprios: meus, macros });
    return true;
  }

  async function dialogoArco() {
    const b = precisaConversa();
    if (!b) return;
    const entrada = janelas.get(focoChave).entrada;
    const res = await modal({
      titulo: Tx('Arco-íris'),
      corpo: campoTexto('texto', Tx('O que escrever colorido?'), entrada.value, { maxlength: '120' }),
      botoes: [{ texto: Tx('Mandar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
    });
    if (res.botao === 'ok' && res.campos.texto.trim()) { b.rede.irc.mensagem(b.nome, M.arcoIris(res.campos.texto.trim())); entrada.value = ''; }
  }

  const AJUDA = [
    [Tx('/join #canal'), Tx('entra num canal (se não existe, cria)')],
    ['/part', Tx('sai do canal')],
    [Tx('/msg apelido texto'), Tx('mensagem privada')],
    [Tx('/me faz algo'), Tx('ação: "* Fulano faz algo"')],
    [Tx('/nick NovoApelido'), Tx('troca de apelido')],
    [Tx('/away motivo · /back'), Tx('fica ausente / volta')],
    ['/np', Tx('conta o que você tá ouvindo')],
    [Tx('/slap · /zoar apelido'), Tx('a truta / zoação aleatória')],
    [Tx('/fala louco'), Tx('fala de personagem (hipster, tiozaro, paze, saro, louco, mansur, ernesto, coppelli, satanboy, magalzao, sessenta3, screw, bielfael, esfregar, satirzinho, ou o autor de uma fala sua)')],
    [Tx('/som nome [texto]'), Tx('toca um som pra todo mundo que tem o mesmo (ex.: /som legal-demais)')],
    [Tx('/semsom  /comsom'), Tx('desliga/liga os /som no canal pra todo mundo (modo +C, precisa ser @)')],
    [Tx('/direto apelido'), Tx('manda um arquivo direto pro computador da pessoa (sem limite de tamanho, não passa pelo servidor; ela precisa aceitar). Ou arrasta o arquivo na conversa privada')],
    [Tx('/fserv apelido'), Tx('abre a pasta que a pessoa compartilha (FServ) pra navegar e pedir arquivo. /fserv on · /fserv off liga e desliga a sua')],
    [Tx('/arco texto'), Tx('texto colorido')],
    [Tx('/dado · /moeda · /8ball pergunta'), Tx('sorte e azar')],
    [Tx('/whois apelido'), Tx('quem é a pessoa')],
    [Tx('/topic texto'), Tx('muda o assunto do canal')],
    [Tx('/server endereco[:porta]'), Tx('conecta em outra rede')],
    ['/registrar', Tx('registra seu apelido no Satirismo')],
    ['/canais', Tx('lista de canais da rede')],
    [Tx('/ns ... · /cs ...'), Tx('fala com o NickServ / ChanServ')],
    [Tx('/say texto · /echo texto'), Tx('fala o texto como está · escreve só na sua tela')],
    [Tx('\\c4,1 \\b \\i \\u \\s \\o'), Tx('cor (letra,fundo), negrito, itálico, sublinhado, tachado, normal. Ou Ctrl+K e o botão A')],
    ['/assunto', Tx('muda o assunto do canal (ou botão direito no título da janela)')],
    [Tx('/alias nome comandos'), Tx('cria um comando seu (Alt+R abre o editor de script, igual o mIRC)')],
    ['/clear', Tx('limpa a janela')],
    [Tx('/quote LINHA'), Tx('comando IRC cru')],
  ];
  const ATALHOS = [
    [Tx('Ctrl+Tab'), Tx('próxima janela')], [Tx('Ctrl+1 a 9'), Tx('pula pra 1ª, 2ª... janela da árvore')], ['F1', Tx('o manual completo')], [Tx('F2 a F12, Ctrl/Alt+tecla'), Tx('seus macros e aliases de tecla')],
    [Tx('Alt+R'), Tx('editor de script (aliases e macros)')],
    [Tx('Alt+O / Alt+M / Alt+P'), Tx('opções / macros / personagens')], ['Tab', Tx('completa apelido')], ['↑ ↓', Tx('repete o que você escreveu')],
    [Tx('Ctrl+K'), Tx('cor (abre a paleta: clique = letra, botão direito = fundo)')], [Tx('Ctrl+B / I / U / R / O'), Tx('negrito / itálico / sublinhado / inverte / normal')],
    [Tx('Ctrl + / Ctrl -'), Tx('letra maior / menor')],

  ];
  function popupAjuda() {
    modal({
      titulo: Tx('Ajuda do SatirIRC'),
      classe: 'ajuda',
      corpo: el('div', {},
        el('p', { text: Tx('Escreve e aperta Enter. Clica numa conversa na árvore ou nas abas pra abrir a janela dela. As janelas se arrastam pela barra de título e mudam de tamanho pelo canto de baixo. O botão Organizar arruma tudo de uma vez (cascata, lado a lado, grade, canal + conversas). Dois cliques num apelido abre conversa privada; botão direito mostra mais opções.') }),
        el('fieldset', {}, el('legend', { text: Tx('Comandos') }), el('table', {}, AJUDA.map(([c, d]) => el('tr', {}, el('td', {}, el('code', { text: c })), el('td', { text: d }))))),
        el('fieldset', {}, el('legend', { text: Tx('Atalhos') }), el('table', {}, ATALHOS.map(([c, d]) => el('tr', {}, el('td', {}, el('code', { text: c })), el('td', { text: d })))))),
      botoes: [{ texto: Tx('Abrir o manual completo'), valor: 'manual' }, { texto: Tx('Entendi'), valor: 'ok', primario: true }],
      cancelar: 'ok',
    }).then((r) => { if (r && r.botao === 'manual') abrirManual(); });
  }
  // ---------------------------------------------------------------- o Manual (a wiki do Satirzinho)

  const semAcento = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // «código», **negrito**, *itálico*, [[id|link]], [^1] nota, [texto](https://link de fora)
  const INLINE_RE = /«([^»]*)»|\*\*([^*]+)\*\*|\*([^*\s][^*]*?)\*|\[\[([^|\]]+)\|([^\]]+)\]\]|\[\^(\d+)\]|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
  function manualInline(texto, ir) {
    const out = [];
    let ult = 0;
    for (const m of texto.matchAll(INLINE_RE)) {
      if (m.index > ult) out.push(texto.slice(ult, m.index));
      if (m[1] !== undefined) out.push(el('code', { text: m[1] }));
      else if (m[2] !== undefined) out.push(el('b', {}, ...manualInline(m[2], ir)));
      else if (m[3] !== undefined) out.push(el('i', {}, ...manualInline(m[3], ir)));
      else if (m[4] !== undefined) out.push(el('a', { href: '#', class: 'link-manual', text: m[5], dataset: { secao: m[4] }, onclick: (e) => { e.preventDefault(); ir(m[4]); } }));
      else if (m[6] !== undefined) out.push(el('sup', { class: 'nota-ref', text: m[6] }));
      else out.push(el('a', { href: '#', class: 'link link-fora', text: m[7], title: m[8], dataset: { url: m[8] } }));
      ult = m.index + m[0].length;
    }
    if (ult < texto.length) out.push(texto.slice(ult));
    return out;
  }
  // Divide a linha da tabela pelos "|" de fora do «código» e do [[link|texto]].
  function celulas(linha) {
    const cs = [];
    let atual = '', em = 0;
    const s = linha.trim().replace(/^\||\|$/g, '');
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '«' || (c === '[' && s[i + 1] === '[')) em++;
      if ((c === '»' || (c === ']' && s[i - 1] === ']')) && em > 0) em--;
      if (c === '|' && em === 0) { cs.push(atual.trim()); atual = ''; } else atual += c;
    }
    cs.push(atual.trim());
    return cs;
  }
  function tabelaDeCores() {
    const contraste = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 140 ? '#000' : '#fff'; };
    return el('div', { class: 'tabela-cores' }, ...Array.from({ length: 99 }, (_, n) => {
      const h = n === 99 ? null : F.corHex(n);
      return el('div', { class: 'cor-manual', style: `background:${h};color:${contraste(h)}`, title: n < 16 ? `${n} ${F.NOMES[n]}` : String(n) },
        el('b', { text: String(n) }), n < 16 ? el('span', { text: F.NOMES[n] }) : null);
    }), el('div', { class: 'cor-manual cor-99', title: Tx('99: a cor normal') }, el('b', { text: '99' }), el('span', { text: Tx('a normal') })));
  }
  function renderSecao(s, ir) {
    const art = el('article', { class: 'secao-manual' }, el('h2', { text: s.titulo }));
    const notas = [];
    const linhas = s.texto.replace(/^\n+|\s+$/g, '').split('\n');
    let par = [], lista = null, tabela = null, epigrafe = null;
    const fecharTudo = () => {
      if (par.length) { art.append(el('p', {}, ...manualInline(par.join(' '), ir))); par = []; }
      if (lista) { art.append(lista); lista = null; }
      if (tabela) { art.append(el('div', { class: 'rolar-tabela' }, tabela)); tabela = null; }
      if (epigrafe) { art.append(epigrafe); epigrafe = null; }
    };
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i];
      if (l.trim() === '<<<') {
        fecharTudo();
        const bloco = [];
        while (++i < linhas.length && linhas[i].trim() !== '>>>') bloco.push(linhas[i]);
        art.append(el('pre', { class: 'codigo-manual', text: bloco.join('\n') }));
      } else if (!l.trim()) fecharTudo();
      else if (l.startsWith('### ')) { fecharTudo(); art.append(el('h3', {}, ...manualInline(l.slice(4), ir))); }
      else if (l.startsWith('## ')) { fecharTudo(); art.append(el('h3', {}, ...manualInline(l.slice(3), ir))); }
      else if (l.startsWith('> ')) {
        if (!epigrafe) { fecharTudo(); epigrafe = el('blockquote', { class: 'epigrafe' }); }
        epigrafe.append(el('div', {}, ...manualInline(l.slice(2), ir)));
      } else if (/^\[\^\d+\]: /.test(l)) { fecharTudo(); const m = /^\[\^(\d+)\]: (.*)$/.exec(l); notas.push([m[1], m[2]]); }
      else if (l.trim() === '{{cores}}') { fecharTudo(); art.append(tabelaDeCores()); }
      else if (l.startsWith('|')) {
        if (/^\|[\s|:-]+\|$/.test(l.trim())) continue;
        if (!tabela) { fecharTudo(); tabela = el('table', { class: 'tabela-manual' }); tabela.append(el('tr', {}, ...celulas(l).map((c) => el('th', {}, ...manualInline(c, ir))))); }
        else tabela.append(el('tr', {}, ...celulas(l).map((c) => el('td', {}, ...manualInline(c, ir)))));
      } else if (l.startsWith('- ')) {
        if (par.length || tabela || epigrafe) { const lst = lista; lista = null; fecharTudo(); lista = lst; }
        if (!lista) lista = el('ul');
        lista.append(el('li', {}, ...manualInline(l.slice(2), ir)));
      } else {
        if (lista || tabela || epigrafe) fecharTudo();
        par.push(l.trim());
      }
    }
    fecharTudo();
    if (notas.length) art.append(el('ol', { class: 'notas-manual' }, ...notas.map(([n, t]) => el('li', { value: n }, ...manualInline(t, ir)))));
    return art;
  }
  // Pinta as ocorrências da busca dentro do artigo (só nos textos, sem mexer na estrutura).
  function marcarBusca(raiz, termo) {
    if (!termo) return null;
    const alvo = semAcento(termo);
    const andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const nos = [];
    while (andar.nextNode()) nos.push(andar.currentNode);
    let primeira = null;
    for (const no of nos) {
      const t = no.nodeValue, base = semAcento(t);
      // semAcento mantém o tamanho do texto (só tira os acentos combinados), então os índices batem.
      if (base.length !== t.length) continue;
      let i = base.indexOf(alvo);
      if (i < 0) continue;
      const frag = document.createDocumentFragment();
      let ult = 0;
      while (i >= 0) {
        frag.append(t.slice(ult, i));
        const mk = el('mark', { text: t.slice(i, i + alvo.length) });
        if (!primeira) primeira = mk;
        frag.append(mk);
        ult = i + alvo.length;
        i = base.indexOf(alvo, ult);
      }
      frag.append(t.slice(ult));
      no.replaceWith(frag);
    }
    return primeira;
  }

  // O Manual é uma janela de verdade, não um pop-up: não trava o chat, minimiza (vira um
  // botãozinho embaixo, pra testar o comando que acabou de ler), maximiza, arrasta e muda de
  // tamanho. Só existe uma; F1 com ela aberta traz de volta e vai pra seção pedida.
  let manualAberto = null;
  function abrirManual(inicial) {
    // Em inglês, a edição inglesa (manual.en.js, mesmos ids); sem ela, o original.
    const SECOES = (IDIOMA_EN && window.SatirManualEN && window.SatirManualEN.length ? window.SatirManualEN : window.SatirManual) || [];
    if (!SECOES.length) return popupAjuda();
    if (manualAberto) { manualAberto.mostrar(inicial); return; }
    const indice = el('nav', { class: 'indice-manual' });
    const leitura = el('div', { class: 'leitura-manual', tabindex: '0' });
    const busca = el('input', { type: 'search', class: 'busca-manual', placeholder: Tx('Procurar no manual...'), spellcheck: 'false' });
    const contagem = el('div', { class: 'dica contagem-manual' });
    let atual = SECOES.find((s) => s.id === inicial) ? inicial : SECOES[0].id;
    const casa = (s, q) => !q || semAcento(s.titulo + '\n' + s.texto).includes(q);
    function mostrarIndice() {
      const q = semAcento(busca.value.trim());
      const achadas = SECOES.filter((s) => casa(s, q));
      contagem.textContent = q ? (achadas.length ? Tx`${achadas.length} ${achadas.length === 1 ? Tx('seção fala') : Tx('seções falam')} disso` : Tx('Nada. Nem o Satirzinho sabe.')) : '';
      const grupos = [];
      for (const s of achadas) { let g = grupos.find((x) => x[0] === s.grupo); if (!g) grupos.push(g = [s.grupo, []]); g[1].push(s); }
      indice.replaceChildren(...grupos.flatMap(([g, ss]) => [el('div', { class: 'grupo-manual', text: g }),
        ...ss.map((s) => el('a', { href: '#', class: `item-manual${s.id === atual ? ' atual' : ''}`, text: s.titulo, dataset: { secao: s.id }, onclick: (e) => { e.preventDefault(); ir(s.id); } }))]));
      return achadas;
    }
    function ir(id) {
      const s = SECOES.find((x) => x.id === id);
      if (!s) return;
      atual = id;
      leitura.replaceChildren(renderSecao(s, ir));
      leitura.scrollTop = 0;
      const mk = marcarBusca(leitura, busca.value.trim());
      if (mk) mk.scrollIntoView({ block: 'center' });
      mostrarIndice();
      const marcado = indice.querySelector('.item-manual.atual');
      if (marcado) marcado.scrollIntoView({ block: 'nearest' });
    }
    busca.addEventListener('input', () => {
      const achadas = mostrarIndice();
      if (achadas.length && !achadas.some((s) => s.id === atual)) ir(achadas[0].id);
      else ir(atual);
    });
    busca.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const achadas = SECOES.filter((s) => casa(s, semAcento(busca.value.trim())));
      if (achadas.length) ir(achadas[(achadas.findIndex((s) => s.id === atual) + 1) % achadas.length].id);
    });
    ir(atual);
    fecharMenus();
    const TITULO = Tx('Manual do SatirIRC: a wiki do Satirzinho');
    const bt = (classe, titulo, texto, fn) => el('button', { type: 'button', class: `bt-titulo ${classe}`, title: titulo, text: texto,
      onmousedown: (e) => e.stopPropagation(), onclick: (e) => { e.stopPropagation(); fn(); } });
    const barra = el('div', { class: 'barra-titulo' }, el('span', { class: 'titulo-icone', text: '📖' }), el('span', { class: 'titulo-texto', text: TITULO }),
      el('span', { class: 'botoes-titulo' },
        bt('bt-min', Tx('Minimizar (o manual fica num botão lá embaixo)'), '_', () => minimizarManual()),
        bt('bt-max', Tx('Maximizar / restaurar'), '□', () => maximizarManual()),
        bt('bt-fechar', Tx('Fechar'), Tx('×'), () => fecharManual())));
    const janela = el('div', { class: 'modal manual manual-solto janela95', role: 'dialog', 'aria-label': TITULO },
      barra, el('div', { class: 'corpo-modal' }, el('div', { class: 'corpo-manual' }, el('div', { class: 'lado-manual' }, busca, contagem, indice), leitura)));
    const tituloSecao = () => (SECOES.find((s) => s.id === atual) || {}).titulo || '';
    const botaoMin = el('button', { type: 'button', class: 'bt95 manual-minimizado', hidden: true, title: Tx('Voltar pro Manual'),
      onclick: () => restaurarManual() });
    document.body.append(janela, botaoMin);
    // Começa no meio da tela; daí em diante a pessoa arrasta pra onde quiser.
    const L = Math.min(1000, innerWidth - 24), A = Math.min(700, innerHeight - 60);
    Object.assign(janela.style, { left: `${Math.max(8, (innerWidth - L) / 2)}px`, top: `${Math.max(8, (innerHeight - A) / 2)}px`, width: `${L}px`, height: `${A}px` });
    function minimizarManual() {
      janela.hidden = true;
      botaoMin.textContent = Tx`📖 Manual: ${tituloSecao()}`;
      botaoMin.hidden = false;
      const j = janelas.get(focoChave);
      if (j) j.entrada.focus();
    }
    function restaurarManual() {
      botaoMin.hidden = true;
      janela.hidden = false;
      leitura.focus({ preventScroll: true });
    }
    function maximizarManual() { janela.classList.toggle('maximizado'); }
    function fecharManual() {
      janela.remove();
      botaoMin.remove();
      document.removeEventListener('keydown', tecla, true);
      manualAberto = null;
      const j = janelas.get(focoChave);
      if (j) j.entrada.focus();
    }
    function tecla(e) {
      if (e.key === 'Escape' && !janela.hidden && janela.contains(document.activeElement) && !modalAberto) { e.stopPropagation(); fecharManual(); }
    }
    document.addEventListener('keydown', tecla, true);
    // Arrastar pela barra; dois cliques nela maximiza, igual janela do Windows.
    barra.addEventListener('dblclick', maximizarManual);
    barra.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || janela.classList.contains('maximizado')) return;
      e.preventDefault();
      const x0 = e.clientX - janela.offsetLeft, y0 = e.clientY - janela.offsetTop;
      const mover = (ev) => {
        janela.style.left = `${Math.min(innerWidth - 80, Math.max(-janela.offsetWidth + 80, ev.clientX - x0))}px`;
        janela.style.top = `${Math.min(innerHeight - 30, Math.max(0, ev.clientY - y0))}px`;
      };
      const soltar = () => { removeEventListener('mousemove', mover); removeEventListener('mouseup', soltar); };
      addEventListener('mousemove', mover);
      addEventListener('mouseup', soltar);
    });
    manualAberto = {
      janela,
      mostrar(id) { restaurarManual(); if (id && SECOES.some((s) => s.id === id)) ir(id); busca.focus(); },
      minimizar: minimizarManual, maximizar: maximizarManual, fechar: fecharManual,
    };
    setTimeout(() => { busca.focus(); const m = indice.querySelector('.item-manual.atual'); if (m) m.scrollIntoView({ block: 'center' }); }, 30);
  }

  const linkFora = (url, texto) => el('a', { href: url, text: texto, onclick: (e) => { e.preventDefault(); e.stopPropagation(); if (P) P.abrirLink(url); else window.open(url, '_blank', 'noopener'); } });
  // Sobre, com o Aviso de maiores de 18 numa aba: a pessoa já concordou no primeiro uso, então
  // ele não precisa de lugar próprio no menu. popupSobre('aviso') abre direto na aba do aviso.
  function popupSobre(aba = 'sobre') {
    let fecharSobre = () => {};
    const noManual = (id) => (e) => { e.preventDefault(); fecharSobre(); setTimeout(() => abrirManual(id), 0); };
    const quando = cfg.maior18 ? new Date(cfg.maior18) : null;
    const paginas = {
      sobre: el('div', { class: 'com-icone sobre' }, el('img', { src: 'logo.png', class: 'logo-sobre', alt: '' }), el('div', {},
        el('p', {}, el('b', { text: Tx`SatirIRC ${VERSAO_APP}` })),
        el('p', { text: Tx('O cliente de IRC oficial do Satirismo.org. Herdeiro espiritual de um tempo aonde RastaScript e NinjaScript eram moeda de troca e quando todo script vinha com vírus de brinde (este não vem).') }),
        el('p', { text: Tx('Resgatando conexões humanalógicas em tempos de psicose I.A.') }),
        el('p', { text: Tx('Castigat Ridendo Mores.') }),
        el('p', { class: 'dica' }, Tx('satirismo.org + '), linkFora('https://x.com/zaro', '@zaro'), ' · ', linkFora('https://zaro.me', 'zaro.me'), ' · ',
          linkFora('https://github.com/zaro-me/satirirc', Tx('código no GitHub (GPL-3.0)')), Tx(' · versão dev. 2026')),
        el('p', { class: 'dica' },
          el('a', { href: '#', text: Tx`O que mudou na ${VERSAO_APP} (Patch Notes)`, onclick: noManual('patch-notes') }), ' · ',
          el('a', { href: '#', text: Tx('Créditos e a instalação artística'), onclick: noManual('creditos') })))),
      aviso: el('div', { class: 'sobre-aviso' },
        el('p', {}, el('b', { text: Tx('Aviso: só pra maiores de 18') })),
        ...TEXTO_AVISO.map((p) => el('p', { text: p })), ...responsabilidade(),
        el('p', { class: 'dica', text: quando && !isNaN(quando) ? Tx`Você confirmou que tem 18 anos ou mais em ${quando.toLocaleDateString('pt-BR')}. A gente guardou o recibo.` : Tx('Você concordou com isto no primeiro uso.') })),
    };
    const guias = el('div', { class: 'guias' });
    const folha = el('div', { class: 'janela-guia folha-sobre' });
    const mostrar = (k) => {
      for (const g of guias.children) g.classList.toggle('ativa', g.dataset.aba === k);
      folha.replaceChildren(paginas[k]);
      folha.scrollTop = 0;
    };
    guias.append(...[['sobre', Tx('Sobre')], ['aviso', Tx('Aviso (18+)')]].map(([k, txt]) =>
      el('button', { type: 'button', class: 'guia', dataset: { aba: k }, text: txt, onclick: () => mostrar(k) })));
    mostrar(paginas[aba] ? aba : 'sobre');
    return modal({
      titulo: Tx('Sobre o SatirIRC'),
      classe: 'aviso-idade sobre-com-abas',
      corpo: el('div', {}, guias, folha),
      botoes: [{ texto: 'OK', valor: 'ok', primario: true }],
      cancelar: 'ok',
      aoAbrir: (_c, fechar) => { fecharSobre = () => fechar('ok'); },
    });
  }

  // ---------------------------------------------------------------- menus de contexto

  function menuDaJanela(e, b) {
    const j = janelas.get(b.chave);
    const itens = [[Tx('Abrir'), () => abrir(b.chave)]];
    if (j && j.estado !== 'min') itens.push([Tx('Minimizar'), () => minimizar(b.chave)]);
    if (j) itens.push([Tx('Fechar a janela'), () => fecharJanela(b.chave)]);
    itens.push('-');
    if (b.tipo === 'status') {
      itens.push([Tx('Lista de canais...'), () => abrirExplorador(b.rede), { se: () => b.rede.irc.registrado }]);
      itens.push([b.rede.irc.conectado ? Tx('Desconectar') : Tx('Conectar'), () => (b.rede.irc.conectado ? desconectarRede(b.rede) : conectarRede(b.rede.id, { manual: true }))]);
      if (!b.rede.def.padrao) itens.push([Tx('Fechar esta rede'), () => fecharRede(b.rede)]);
    } else {
      if (b.tipo === 'canal' && b.rede.irc.canal(b.nome)) {
        const pode = podeMudarAssunto(b);
        itens.push([pode ? Tx('Mudar o assunto...') : Tx('Mudar o assunto (só operador, +t)'), () => dialogoTopico(b), { se: () => pode }]);
        itens.push([Tx('Copiar o assunto'), () => navigator.clipboard.writeText(semFormatacao((b.rede.irc.canal(b.nome) || {}).topico || ''))]);
        itens.push([Tx('Configurações do canal...'), () => { abrir(b.chave); centralDoCanal(); }]);
        itens.push('-');
      }
      if (b.tipo === 'canal' && !b.ativoNoCanal && b.rede.irc.registrado) itens.push([Tx('Entrar de novo'), () => b.rede.irc.entrar(b.nome)]);
      itens.push([b.tipo === 'canal' ? Tx('Sair do canal') : Tx('Fechar a conversa'), () => fecharBuffer(b.chave)]);
    }
    abrirMenuFlutuante(e.clientX, e.clientY, itens, b.tipo === 'status' ? b.rede.def.nome : b.nome);
  }

  // ---------------------------------------------------------------- assunto (tópico) do canal

  function podeMudarAssunto(b) {
    const c = b && b.tipo === 'canal' && b.rede.irc.canal(b.nome);
    if (!c) return false;
    const meu = c.nicks.get(minusculo(b.rede.irc.nick));
    return !!(meu && /[~&@%]/.test(meu.prefixos)) || !(c.modos || '').includes('t');
  }
  const bytes = (t) => new TextEncoder().encode(t).length;

  async function dialogoTopico(b) {
    if (!b || b.tipo !== 'canal') return aviso(Tx('Assunto é coisa de canal.'), 'erro');
    const c = b.rede.irc.canal(b.nome);
    if (!c) return aviso(Tx('Você não está nesse canal.'), 'erro');
    if (!podeMudarAssunto(b)) return aviso(Tx`Só operador muda o assunto de ${b.nome} (o canal está com +t).`, 'erro');
    const max = Number(b.rede.irc.isupport.TOPICLEN) || 390;
    const atual = c.topico || '';
    const deCampo = (v) => (usaBarras() ? F.deBarras(v) : v);
    const inp = el('input', { type: 'text', name: 'topico', value: usaBarras() ? F.paraBarras(atual) : atual, maxlength: String(max * 2), spellcheck: 'false', class: 'campo-topico' });
    const previa = el('div', { class: 'previa-topico afundado' });
    const conta = el('small', { class: 'dica conta-topico' });
    const atualizar = () => {
      const t = deCampo(inp.value);
      previa.replaceChildren(t ? formatar(t) : el('i', { text: Tx('(sem assunto)') }));
      const n = bytes(t);
      conta.textContent = Tx`${n} de ${max} letras${n > max ? Tx(': grande demais, o servidor corta o fim') : ''}`;
      conta.classList.toggle('estourou', n > max);
    };
    inp.addEventListener('input', atualizar);
    inp.addEventListener('keydown', (e) => teclaDeFormato(e, inp));
    atualizar();
    const res = await modal({
      titulo: Tx`Assunto de ${b.nome}`,
      classe: 'dialogo-topico',
      corpo: el('div', {},
        el('label', { class: 'campo' }, el('span', { text: usaBarras() ? Tx('Novo assunto (cor: \\c4 ou \\c4,1 · negrito: \\b · itálico: \\i · ou Ctrl+K pra paleta):') : Tx('Novo assunto (Ctrl+K cor, Ctrl+B negrito):') }),
          inp),
        el('div', { class: 'rotulo', text: Tx('Vai ficar assim:') }), previa, conta),
      botoes: [{ texto: Tx('Mudar'), valor: 'ok', primario: true }, { texto: Tx('Apagar o assunto'), valor: 'apagar' }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      aoAbrir: () => setTimeout(() => { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }, 40),
    });
    fecharPaleta();
    if (res.botao === 'apagar') { b.rede.irc.topico(b.nome, ''); return; }
    if (res.botao !== 'ok') return;
    const novo = deCampo(res.campos.topico);
    if (novo !== atual) b.rede.irc.topico(b.nome, novo);
  }

  function menuDoNick(e, nick) {
    const b = bufferFoco();
    if (!b) return;
    const r = b.rede;
    const c = b.tipo === 'canal' ? r.irc.canal(b.nome) : null;
    const meu = c && c.nicks.get(minusculo(r.irc.nick));
    const souOp = meu && /[~&@%]/.test(meu.prefixos);
    const itens = [
      ...(jogosWeb() ? [['Desafiar • Chutambô', () => desafiar('chutambo', nick)],
        ['Desafiar • Chutebolas', () => desafiar('chutebolas', nick)]] : []),
      [Tx('✉ Conversa privada'), () => abrirPv(r, nick)],
      [Tx('🔎 Quem é (whois)'), () => r.irc.whois(nick)],
      ...(FSERV ? [[Tx('📂 FServ (pasta compartilhada)'), () => abrirFserv(r, nick)]] : []),
      [Tx('🐟 Slap'), () => b.tipo !== 'status' && r.irc.acao(b.nome, M.slap(nick))],
      [Tx('🔥 Zoar'), () => b.tipo !== 'status' && r.irc.mensagem(b.nome, M.zoar(nick))],
    ];
    if (souOp) {
      itens.push('-', [Tx('⬆ Dar @'), () => r.irc.enviar(`MODE ${b.nome} +o ${nick}`)], [Tx('⬇ Tirar @'), () => r.irc.enviar(`MODE ${b.nome} -o ${nick}`)],
        [Tx('🗣 Dar voz'), () => r.irc.enviar(`MODE ${b.nome} +v ${nick}`)],
        [Tx('👢 Chutar'), () => r.irc.enviar(`KICK ${b.nome} ${nick} :chutado pelo SatirIRC. Vai com Deus.`)],
        [Tx('🔨 Banir e chutar'), () => { r.irc.enviar(`MODE ${b.nome} +b ${nick}!*@*`); r.irc.enviar(`KICK ${b.nome} ${nick} :banido. Volta em outra encarnação.`); }]);
    }
    abrirMenuFlutuante(e.clientX, e.clientY, itens, nick);
  }

  function fecharBuffer(chave) {
    const b = buffers.get(chave);
    if (!b || b.tipo === 'status') return;
    if (b.tipo === 'canal' && b.rede.irc.canal(b.nome)) b.rede.irc.sairCanal(b.nome, M.saida());
    fecharJanela(chave);
    buffers.delete(chave);
    desenharNavegacao();
  }

  function fecharRede(r) {
    if (r.def.padrao) return;
    clearTimeout(r.timer);
    r.irc.sair(M.saida());
    for (const [k, b] of [...buffers]) if (b.rede === r) { fecharJanela(k); buffers.delete(k); }
    redes.delete(r.id);
    desenharNavegacao();
  }

  function abrirPv(r, nick) { const b = buffer(r, nick, 'pv'); abrir(b.chave); }

  function proximaJanela(d) {
    const todas = [...buffers.values()];
    if (!todas.length) return;
    const i = todas.findIndex((b) => b.chave === focoChave);
    const prox = todas[(i + d + todas.length) % todas.length];
    abrir(prox.chave);
  }

  // ---------------------------------------------------------------- arquivos (satirismo.org/arq)
  // Só na rede do Satirismo e logado numa conta: o Ergo assina um JWT (EXTJWT) que prova
  // a conta, o processo principal sobe o arquivo e o link vai pra conversa.
  const tamBonito = (n) => n < 1024 ? n + Tx(' B') : n < 1048576 ? Math.round(n / 1024) + Tx(' KB') : (n / 1048576).toFixed(1).replace('.', ',') + Tx(' MB');
  const LINK_SOM = /\/arq\/[a-z0-9]{12}\/[^/?#]+\.(mp3|ogg|oga|opus|wav|m4a|flac)$/i;

  // ---------------------------------------------------------------- transferência direta (ui/p2p.js)
  // Em conversa privada o arquivo vai direto (WebRTC), sem limite de tamanho e sem passar pelo
  // servidor. Não tem plano B pelo servidor: desde a 0.2 o satirismo.org/arq só guarda os sons do /som
  // (arquivo qualquer no servidor ficava no ar até alguém perceber se era impróprio).
  const transferencias = new Map();   // id -> item da linha
  const P2P = (window.SatirP2P && P && P.direto) ? window.SatirP2P.criar({
    mandar: (redeId, nick, texto) => {
      const r = redes.get(redeId);
      if (r && r.irc.registrado) r.irc.enfileirar(() => r.irc.enviar(`PRIVMSG ${nick} :\x01SATIRP2P ${texto}\x01`));
    },
    evento: (t) => mostrarTransferencia(t),
    disco: P.direto,
    aceitarSozinho: (t) => !!FSERV && FSERV.foiPedido(t),   // o que a gente pediu na FServ de alguém
  }) : null;

  function fimDaTransferencia(t) {
    const planoB = t.papel === 'envia' && (t.estado === 'falhou' || t.estado === 'expirou') ? Tx(' Se não passar de jeito nenhum: Drive, WeTransfer ou similar, e manda o link.') : '';
    if (t.estado === 'expirou') return Tx`a oferta expirou (${t.papel === 'envia' ? Tx`${t.nick} não aceitou; talvez não use SatirIRC` : Tx('você não respondeu')}).${planoB}`;
    if (t.estado === 'falhou') return Tx`não rolou: ${t.motivo}.${planoB}`;
    return `${t.motivo || t.estado}.${planoB}`;
  }

  function mostrarTransferencia(t) {
    const r = redes.get(t.rede);
    if (!r) return;
    if (FSERV) FSERV.p2pMudou(t);
    let item = transferencias.get(t.id);
    if (!item) {
      const b = buffer(r, t.nick, 'pv');
      linha(b, { tipo: 'transfer', t });
      item = b.linhas[b.linhas.length - 1];
      transferencias.set(t.id, item);
      if (t.papel === 'recebe' && !t.daFserv) {
        if (cfg.abrirPvSozinho !== false && !janelas.has(b.chave)) abrir(b.chave, { semFoco: true });
        if (deveBipar(r, b, { pv: true })) SOM.bip(cfg.somBip);
        if (P) P.chamarAtencao(Tx`${t.nick} quer te mandar um arquivo`, `${t.nome} (${tamBonito(t.tamanho)})`);
      }
    }
    for (const velha of document.querySelectorAll(`.linha[data-transfer="${t.id}"]`)) velha.replaceWith(desenharLinha(item));
    if (t.estado === 'falhou' && t.falhaDeRede && !t.avisouFalha) { t.avisouFalha = true; popupFalhaP2P(t); }
  }

  // A conexão direta não abriu: explica o que costuma ser e o que dá pra fazer.
  async function popupFalhaP2P(t) {
    const r = redes.get(t.rede);
    const envio = t.papel === 'envia';
    const dicas = el('ul', { class: 'dicas-p2p' },
      el('li', {}, el('b', { text: Tx('Um dos dois troca de rede') }), Tx(': rotear o 4G do celular, ou outro Wi-Fi. Quase sempre resolve. '),
        Tx('Celular e Wi-Fi de condomínio/empresa/faculdade costumam ser os mais fechados.')),
      el('li', {}, el('b', { text: Tx('Firewall do Windows') }), Tx(': se apareceu um aviso do Firewall e alguém clicou em Cancelar, libera o SatirIRC em '),
        Tx('Segurança do Windows → Firewall → Permitir um aplicativo pelo firewall.')),
      el('li', {}, el('b', { text: 'VPN ou antivírus com "proteção de rede"' }), Tx(': desliga um minutinho e tenta de novo.')),
      envio ? el('li', {}, el('b', { text: Tx('Não passou mesmo?') }), Tx(': sobe no Google Drive, WeTransfer ou similar e manda o link aqui.')) : null);
    const botoes = [];
    if (envio && t.arquivo) botoes.push({ texto: Tx('Tentar de novo'), valor: 'denovo', primario: !botoes.length });
    botoes.push({ texto: Tx('Fechar'), valor: 'fechar', primario: !botoes.length });
    const res = await modal({
      titulo: Tx('A conexão direta não passou'),
      classe: 'falha-p2p',
      corpo: el('div', {},
        el('p', {}, envio ? Tx`O ${t.nome} não chegou no ${t.nick}. ` : Tx`O ${t.nome} do ${t.nick} não chegou. `,
          Tx('O SatirIRC liga os dois computadores direto, sem passar pelo servidor, e aqui alguma das pontas está atrás de um roteador, firewall ou 4G que não deixa.')),
        el('p', { text: Tx('O que costuma resolver:') }), dicas,
        envio ? null : el('p', { class: 'dica', text: Tx`Quem tenta de novo é o ${t.nick}: troca de rede de um dos lados e pede pra ele mandar outra vez.` })),
      botoes,
      cancelar: 'fechar',
    });
    if (res.botao === 'denovo' && r && t.arquivo && r.irc.registrado) P2P.oferecer(r.id, t.nick, t.arquivo);
  }

  function enviarDireto(b, f) {
    if (!b.rede.irc.registrado) return info(b, Tx('Não está conectado.'), 'erro');
    if (!f.size) return info(b, Tx`${f.name} está vazio.`, 'erro');
    if (!P2P) return info(b, Tx('Mandar arquivo só funciona no app.'), 'erro');
    P2P.oferecer(b.rede.id, b.nome, f);
  }
  const AVISO_SEM_CANAL = Tx('Arquivo no canal foi aposentado: coisa imprópria ficava no ar até alguém perceber. Manda direto pra pessoa: /direto apelido (ou arrasta o arquivo na conversa privada com ela).');

  async function enviarArquivo(b, f) {
    if (!b || b.tipo === 'status') return aviso(Tx('Abre a conversa privada com a pessoa pra mandar o arquivo.'), 'erro');
    if (b.tipo !== 'pv') return info(b, AVISO_SEM_CANAL, 'erro');
    return enviarDireto(b, f);
  }
  function escolherArquivo(b) {
    if (!b || b.tipo === 'status') return aviso(Tx('Abre a conversa privada com a pessoa pra mandar o arquivo.'), 'erro');
    if (b.tipo !== 'pv') return info(b, AVISO_SEM_CANAL, 'erro');
    const inp = el('input', { type: 'file', multiple: true, hidden: true });
    inp.addEventListener('change', async () => { const fs = [...inp.files]; inp.remove(); for (const f of fs) await enviarArquivo(b, f); });
    document.body.append(inp);
    inp.click();
  }
  let somDeLink = null;
  async function ouvirLink(url) {
    if (somDeLink) { somDeLink.pause(); URL.revokeObjectURL(somDeLink.src); somDeLink = null; }
    const r = await P.arquivos.ouvir(url);
    if (r.erro) return aviso(r.erro, 'erro');
    somDeLink = new Audio(URL.createObjectURL(new Blob([r.bytes])));
    somDeLink.volume = 0.9;
    somDeLink.play().catch(() => aviso(Tx('Não consegui tocar esse formato.'), 'erro'));
  }
  async function guardarLinkDeSom(url) {
    const r = await P.arquivos.guardarSom(url);
    if (r.erro) { aviso(r.erro, 'erro'); return false; }
    await listarMeusSons();
    aviso(Tx`${r.nome} guardado. Agora você toca junto com /som ${SOM.nomeCurto(r.nome)}.`, 'ok', 6000);
    return true;
  }
  // Link do meu som no satirismo.org/arq: sobe uma vez e reaproveita por 25 dias (o servidor guarda 30).
  async function linkDoSom(b, arquivo) {
    const irc = b.rede.irc;
    if (!b.rede.def.padrao || !irc.conta || !P || !P.arquivos || !irc.caps.has('message-tags')) return null;
    const guardado = (cfg.sonsNoServidor || {})[arquivo];
    if (guardado && Date.now() - guardado.quando < 25 * 86400000) return guardado.url;
    try {
      const bytes = await P.sons.ler(arquivo);
      if (!bytes) return null;
      const r = await P.arquivos.enviar(arquivo, bytes, await irc.pedirJwt());
      if (r.erro || !r.url) { console.warn('linkDoSom: ' + (r.erro || 'sem url')); return null; }
      await salvarCfg({ sonsNoServidor: { ...(cfg.sonsNoServidor || {}), [arquivo]: { url: r.url, quando: Date.now() } } });
      return r.url;
    } catch (e) { console.warn('linkDoSom: ' + e.message); return null; }
  }
  // Alguém tocou um som que eu não tenho: oferece baixar (uma vez por som em cada sessão).
  function oferecerSom(r, b, e, nome) {
    r.sonsOferecidos ||= new Set();
    if (r.sonsOferecidos.has(nome)) return;
    r.sonsOferecidos.add(nome);
    const url = e.url && LINK_SOM.test(e.url) && P && P.arquivos ? e.url : null;
    linha(b, { tipo: 'oferta-som', nome, url, de: e.de, onde: e.canal || e.de, tempo: e.tempo });
  }
  function menuLinkDeSom(x, y, url) {
    const nome = decodeURIComponent(url.split('/').pop());
    abrirMenuFlutuante(x, y, [
      [Tx('▶ Ouvir aqui'), () => ouvirLink(url)],
      [Tx('■ Parar'), () => { if (somDeLink) somDeLink.pause(); }, { se: () => !!(somDeLink && !somDeLink.paused) }],
      [Tx('Guardar em Meus sons'), () => guardarLinkDeSom(url)],
      '-',
      [Tx('Abrir no navegador'), () => P.abrirLink(url)],
    ], nome);
  }

  // ---------------------------------------------------------------- comandos

  function precisaConversa(b = bufferFoco()) {
    if (!b || b.tipo === 'status') { aviso(Tx('Abre um canal ou uma conversa primeiro.'), 'erro'); return null; }
    if (!b.rede.irc.registrado) { aviso(Tx('Essa rede não está conectada.'), 'erro'); return null; }
    return b;
  }

  let ctxBuffer = null; // buffer de onde o comando veio
  const alvoAtual = () => ctxBuffer || bufferFoco();
  const redeAtual = () => (alvoAtual() ? alvoAtual().rede : redeFoco());
  function conversaAtual() {
    const b = alvoAtual();
    if (!b || b.tipo === 'status') { info(b, Tx('Isso aqui é o Status, ninguém te ouve. Entra num canal ou abre uma conversa.'), 'erro'); return null; }
    return b;
  }


  // ---------------------------------------------------------------- FServ (ui/fserv.js)
  // Uma pasta, só leitura, servida deste computador. A lista vai pelo IRC; o arquivo, pelo P2P,
  // depois que o dono aprova. Desligada de fábrica. Só responde na rede do Satirismo.
  const MOTD_FSERV = [
    Tx('Tudo o que aparece numa FServ está no computador de quem compartilha e é responsabilidade dessa pessoa. O servidor do Satirismo não guarda, não confere e não hospeda nada disso.'),
    Tx('Não é aceitável distribuir conteúdo ilícito de nenhum tipo: pirataria, abuso de menores, imagem íntima sem consentimento, vírus, dado roubado e por aí vai. Quem for pego leva ban imediato do servidor.'),
  ];
  const motdFserv = () => el('div', { class: 'motd-fserv' }, el('b', { text: 'MOTD da FServ' }), ...MOTD_FSERV.map((t) => el('p', { text: t })));
  const EXT_PROGRAMA = /\.(exe|msi|msix|msp|appx|appxbundle|bat|cmd|com|scr|pif|cpl|ps1|psm1|vbs|vbe|js|jse|wsf|wsh|jar|lnk|url|scf|reg|hta|chm|iso|img|vhd|vhdx|docm|xlsm|pptm|dmg|pkg|app|command|sh|apk)$/i;
  const MOTIVOS_FSERV = {
    desligada: (n) => Tx`${n} não está com a FServ ligada.`,
    conta: (n) => Tx`A FServ de ${n} só abre pra quem tem conta registrada. Registre o seu apelido (Comandos → Registrar meu apelido) e tente de novo.`,
    canal: (n) => Tx`A FServ de ${n} só abre pra quem está num canal junto.`,
    limite: (n) => Tx`Pedidos demais pra FServ de ${n} (ou o arquivo passou do tamanho que ${n} libera). Espera um pouco.`,
    ocupada: (n) => Tx`A FServ de ${n} está mandando uma lista pra outra pessoa. Tenta de novo em alguns segundos.`,
    naoexiste: () => Tx('Isso não existe mais na FServ (ou nunca existiu).'),
    semresposta: (n) => Tx`${n} não respondeu. Pode não usar SatirIRC, ter desconectado, ou você passou do limite de pedidos por minuto.`,
    recusou: (n) => Tx`${n} recusou.`,
    expirou: (n) => Tx`${n} não respondeu o pedido em 10 minutos.`,
  };
  const motivoFserv = (m, nick) => (MOTIVOS_FSERV[m] || MOTIVOS_FSERV.naoexiste)(nick);
  const fservMaxBytes = () => Math.round((Number(cfg.fservMaxGB) > 0 ? Number(cfg.fservMaxGB) : 4) * 1024 ** 3);
  let fservEstado = { ligada: false, pasta: '', nome: '' };
  const infoFserv = (texto) => { const r = redes.get('satirismo'); if (r) info(statusDe(r), texto); else aviso(texto, 'info', 7000); };
  const pedidosFserv = new Map();   // id -> item da linha

  const FSERV = (window.SatirFServ && P2P && P && P.fserv) ? window.SatirFServ.criar({
    mandar: (redeId, nick, texto) => {
      const r = redes.get(redeId);
      if (r && r.irc.registrado) r.irc.enfileirar(() => r.irc.enviar(`PRIVMSG ${nick} :\x01SATIRFSERV ${texto}\x01`));
    },
    evento: (tipo, d) => (tipo === 'pedido' ? mostrarPedidoFserv(d) : negadoFserv(d)),
    disco: P.fserv,
    p2p: P2P,
    regras: (redeId, nick, conta) => {
      const r = redes.get(redeId);
      if (!r || redeId !== 'satirismo' || !fservEstado.ligada) return 'desligada';
      if (cfg.fservQuem !== 'todos' && !conta) return 'conta';
      if (cfg.fservCanal && ![...r.irc.canais.values()].some((c) => c.nicks.has(minusculo(nick)))) return 'canal';
      return '';
    },
    opcoes: () => ({ sozinho: !!cfg.fservSozinho, maxBytes: fservMaxBytes() }),
    limparNome: window.SatirP2P.limparNome,
    novoId: window.SatirP2P.novoId,
  }) : null;

  // Quem compartilha: a linha do pedido, na conversa privada com quem pediu.
  function mostrarPedidoFserv(p) {
    const r = redes.get(p.rede);
    if (!r || p.estado === 'abrindo') return;
    let item = pedidosFserv.get(p.id);
    if (!item) {
      const b = buffer(r, p.nick, 'pv');
      linha(b, { tipo: 'fserv', p });
      item = b.linhas[b.linhas.length - 1];
      pedidosFserv.set(p.id, item);
      if (p.estado === 'pedido') {
        if (cfg.abrirPvSozinho !== false && !janelas.has(b.chave)) abrir(b.chave, { semFoco: true });
        if (deveBipar(r, b, { pv: true })) SOM.bip(cfg.somBip);
        if (P) P.chamarAtencao(Tx`${p.nick} pediu um arquivo da sua FServ`, `${p.nome} (${tamBonito(p.tamanho)})`);
      }
    }
    for (const velha of document.querySelectorAll(`.linha[data-fserv="${p.id}"]`)) velha.replaceWith(desenharLinha(item));
  }
  // Quem pediu: o dono não mandou.
  function negadoFserv(e) {
    const r = redes.get(e.rede);
    if (!r) return;
    info(buffer(r, e.nick, 'pv'), Tx`"${e.nome}" da FServ de ${e.nick} não vem: ${motivoFserv(e.motivo, e.nick)}`, 'erro');
  }

  async function lerEstadoFserv() {
    if (!P || !P.fserv) return;
    try { fservEstado = await P.fserv.estado(); } catch { return; }
    if (fservEstado.sumiu) aviso(Tx('A pasta da sua FServ sumiu (pendrive fora? apagou?). Ela fica desligada até você escolher outra: Opções → FServ.'), 'erro', 9000);
  }

  // Ligar: aviso claro primeiro, depois escolhe a pasta.
  async function ligarFserv() {
    if (!FSERV) return aviso(Tx('FServ só funciona no app.'), 'erro');
    const res = await modal({
      titulo: Tx('Ligar a FServ'),
      classe: 'aviso-fserv',
      porCima: modalAberto > 0,
      corpo: el('div', {},
        el('p', {}, Tx('Você vai escolher '), el('b', { text: Tx('uma pasta') }), Tx(' deste computador pra compartilhar. Quem você liberar vai poder '),
          el('b', { text: Tx('ver o nome de tudo') }), Tx(' que estiver nela (e nas subpastas) e pedir os arquivos.')),
        el('ul', {},
          el('li', { text: Tx('Só leitura: ninguém apaga, troca nem manda nada pra sua pasta.') }),
          el('li', { text: Tx('Não põe nada pessoal ali. Ocultos, de sistema e atalhos ficam de fora, mas o resto aparece.') }),
          el('li', { text: Tx('Os nomes passam pelo IRC na hora; o servidor do Satirismo não guarda. O arquivo vai direto do seu computador pro da pessoa.') }),
          el('li', { text: Tx('Quando um arquivo vai, a pessoa vê o seu IP público (é assim que conexão direta funciona). Por isso, de fábrica, você aprova cada pedido.') })),
        motdFserv(),
        check('entendi', Tx('Li, entendi, e o que eu puser lá é responsabilidade minha'), false)),
      botoes: [{ texto: Tx('Escolher a pasta...'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
      validar: async (_b, c, erro) => { if (!c.entendi) { erro(Tx('Marca que leu e entendeu.')); return false; } return true; },
    });
    if (res.botao !== 'ok') return false;
    const r = await P.fserv.escolher();
    if (r.cancelou) return false;
    if (r.erro) { aviso(r.erro, 'erro', 9000); return false; }
    fservEstado = r;
    infoFserv(Tx`FServ ligada: a pasta "${r.nome}" está compartilhada (só leitura). ${MOTD_FSERV[1]} Pra desligar: /fserv off.`);
    return true;
  }
  async function desligarFserv() {
    if (!P || !P.fserv) return;
    await P.fserv.desligar();
    if (FSERV) FSERV.desligou();
    fservEstado = { ligada: false, pasta: '', nome: '' };
    infoFserv(Tx('FServ desligada. Ninguém mais vê a sua pasta.'));
  }

  // Quem visita: a janela de navegar na pasta dos outros.
  const janelasFserv = new Map();
  function abrirFserv(r, nick) {
    if (!FSERV) return aviso(Tx('FServ só funciona no app.'), 'erro');
    if (!r || !r.irc.registrado) return aviso(Tx('Conecta primeiro.'), 'erro');
    if (minusculo(nick) === minusculo(r.irc.nick)) return dialogoOpcoes('fserv');
    const chave = r.id + ' ' + minusculo(nick);
    if (janelasFserv.has(chave)) return;
    let caminho = '', pagina = 1, paginas = 1, sel = null, ocupado = false;
    const corpoTabela = el('tbody');
    const onde = el('span', { class: 'fserv-onde', text: '/' });
    const situacao = el('div', { class: 'aviso-lista' });
    const btSubir = el('button', { type: 'button', class: 'bt95', text: Tx('↑ Subir'), onclick: () => ir(caminho.split('/').slice(0, -1).join('/')) });
    const btAtualizar = el('button', { type: 'button', class: 'bt95', text: Tx('Atualizar'), onclick: () => ir(caminho, pagina) });
    const btAnt = el('button', { type: 'button', class: 'bt95', text: '◀', title: Tx('Página anterior'), onclick: () => ir(caminho, pagina - 1) });
    const btProx = el('button', { type: 'button', class: 'bt95', text: '▶', title: Tx('Próxima página'), onclick: () => ir(caminho, pagina + 1) });
    const btPedir = el('button', { type: 'button', class: 'bt95', text: Tx('⬇ Pedir'), onclick: () => sel && (sel.pasta ? ir(junto(sel.nome)) : pedir(sel)) });
    const junto = (n) => (caminho ? caminho + '/' + n : n);
    const acertarBotoes = () => {
      btSubir.disabled = ocupado || !caminho;
      btAnt.disabled = ocupado || pagina <= 1;
      btProx.disabled = ocupado || pagina >= paginas;
      btAtualizar.disabled = ocupado;
      btPedir.disabled = ocupado || !sel;
      btPedir.textContent = sel && sel.pasta ? Tx('📂 Abrir') : Tx('⬇ Pedir');
    };

    async function ir(novo, pag = 1) {
      if (ocupado) return;
      ocupado = true;
      sel = null;
      acertarBotoes();
      situacao.textContent = Tx`Pedindo a lista pra ${nick}...`;
      try {
        // "ocupada": está mandando lista pra outra pessoa. Espera um tiquinho e tenta de novo, sozinho.
        let res;
        for (let vez = 1; ; vez++) {
          try { res = await FSERV.pedirLista(r.id, nick, novo, Math.max(1, pag)); break; }
          catch (e) { if (e.message !== 'ocupada' || vez >= 3) throw e; situacao.textContent = Tx`A FServ de ${nick} está atendendo outra pessoa; tentando de novo...`; await new Promise((ok) => setTimeout(ok, 2500 * vez)); }
        }
        caminho = novo;
        pagina = res.pagina;
        paginas = res.paginas;
        onde.textContent = '/' + caminho;
        const extra = [res.paginas > 1 ? Tx`página ${res.pagina} de ${res.paginas}` : '', res.grandes ? Tx`${res.grandes} acima do tamanho que ${nick} libera, escondidos` : ''].filter(Boolean).join('; ');
        situacao.textContent = Tx`${res.total} ${res.total === 1 ? 'item' : 'itens'}${extra ? ` (${extra})` : ''}. Dois cliques: pasta abre, arquivo é pedido.`;
        desenhar(res.itens);
      } catch (e) {
        situacao.textContent = motivoFserv(e.message, nick);
      } finally {
        ocupado = false;
        acertarBotoes();
      }
    }
    function desenhar(itens) {
      if (!itens.length) {
        corpoTabela.replaceChildren(el('tr', {}, el('td', { colspan: '2', class: 'vazio', text: Tx('Pasta vazia.') })));
        return;
      }
      corpoTabela.replaceChildren(...itens.map((it) => {
        const programa = !it.pasta && EXT_PROGRAMA.test(it.nome);
        const tr = el('tr', {
          class: it.pasta ? 'pasta' : '',
          title: it.pasta ? Tx('Dois cliques pra abrir') : Tx('Dois cliques pra pedir'),
          onclick: () => { sel = it; for (const x of corpoTabela.children) x.classList.toggle('selecionada', x === tr); acertarBotoes(); },
          ondblclick: () => (it.pasta ? ir(junto(it.nome)) : pedir(it)),
        }, el('td', {}, it.pasta ? '📁 ' : programa ? '⚠ ' : '📄 ', it.nome, programa ? el('b', { text: Tx(' (programa)') }) : ''),
        el('td', { class: 'num', text: it.pasta ? '' : tamBonito(it.tamanho) }));
        return tr;
      }));
    }
    async function pedir(it) {
      if (EXT_PROGRAMA.test(it.nome)) {
        const c = await modal({
          titulo: Tx('É um programa'), porCima: true,
          corpo: el('p', {}, Tx`"${it.nome}" é um programa (ou abre como um). `, el('b', { text: Tx('Só abre se confiar muito em ') + nick + '.' }), Tx(' O Windows ainda vai perguntar antes de rodar.')),
          botoes: [{ texto: Tx('Pedir mesmo assim'), valor: 'ok' }, { texto: Tx('Cancelar'), valor: 'cancelar', primario: true }],
        });
        if (c.botao !== 'ok') return;
      }
      FSERV.pedirArquivo(r.id, nick, junto(it.nome), it);
      info(buffer(r, nick, 'pv'), Tx`Você pediu "${it.nome}" (${tamBonito(it.tamanho)}) da FServ de ${nick}. Quando ${nick} aprovar, chega sozinho, direto (Downloads/SatirIRC).`);
      situacao.textContent = Tx`Pedido mandado: "${it.nome}". Acompanhe na conversa privada com ${nick}.`;
    }

    janelasFserv.set(chave, true);
    acertarBotoes();
    modal({
      titulo: Tx`FServ de ${nick}`,
      classe: 'explorador fserv',
      corpo: el('div', {},
        motdFserv(),
        el('div', { class: 'linha-filtro' }, btSubir, el('span', { text: Tx('Pasta:') }), onde, el('span', { class: 'espaco' }), btAnt, btProx, btAtualizar, btPedir),
        situacao,
        el('div', { class: 'rolagem afundado' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', { text: Tx('Nome') }), el('th', { text: Tx('Tamanho') }))), corpoTabela))),
      botoes: [{ texto: Tx('Fechar'), valor: 'fechar', primario: true }],
      cancelar: 'fechar',
      aoAbrir: () => ir(''),
    }).then(() => janelasFserv.delete(chave));
  }

  // A página "FServ" das Opções.
  function paginaFserv() {
    const situacao = el('p', { class: 'situacao-fserv' });
    const botoes = el('div', { class: 'linha-filtro' });
    const desenhar = () => {
      situacao.replaceChildren(fservEstado.ligada
        ? el('span', {}, el('b', { text: Tx('Ligada. ') }), Tx('Pasta: '), el('code', { text: fservEstado.pasta }), Tx('. Pra quem visita, aparece só como "/".'))
        : el('span', {}, el('b', { text: 'Desligada.' }), Tx(' Ninguém vê nada deste computador.')));
      botoes.replaceChildren(
        el('button', { type: 'button', class: 'bt95', text: fservEstado.ligada ? Tx('Trocar a pasta...') : Tx('Ligar e escolher a pasta...'), onclick: async () => { await ligarFserv(); desenhar(); } }),
        fservEstado.ligada ? el('button', { type: 'button', class: 'bt95', text: Tx('Desligar'), onclick: async () => { await desligarFserv(); desenhar(); } }) : '');
    };
    desenhar();
    return el('div', {},
      el('fieldset', {}, el('legend', { text: Tx('Compartilhar uma pasta (FServ)') }), situacao, botoes,
        el('p', { class: 'dica', text: Tx('Os outros abrem com /fserv seuapelido (ou clique direito no seu apelido → FServ). O arquivo vai direto daqui, sem passar pelo servidor.') })),
      el('fieldset', {}, el('legend', { text: Tx('Quem pode ver') }),
        el('label', { class: 'campo' }, el('span', { text: Tx('Ver a lista e pedir:') }),
          el('select', { name: 'fservQuem' }, ...[['conta', Tx('só quem tem conta registrada')], ['todos', Tx('todo mundo')]]
            .map(([v, t]) => el('option', { value: v, text: t, selected: (cfg.fservQuem || 'conta') === v })))),
        check('fservCanal', Tx('E só quem estiver num canal junto comigo'), cfg.fservCanal)),
      el('fieldset', {}, el('legend', { text: Tx('Pedidos') }),
        check('fservSozinho', Tx('Mandar sozinho, sem eu aprovar cada pedido'), cfg.fservSozinho),
        el('p', { class: 'dica', text: Tx('Cuidado: quem recebe um arquivo vê o seu IP público. Mandando sozinho, qualquer um que puder ver a lista consegue o seu IP pedindo um arquivo.') }),
        el('label', { class: 'campo' }, el('span', { text: Tx('Tamanho máximo de cada arquivo (GB):') }),
          el('input', { type: 'number', name: 'fservMaxGB', min: '0.01', max: '4096', step: 'any', value: String(Number(cfg.fservMaxGB) > 0 ? cfg.fservMaxGB : 4) })),
        el('p', { class: 'dica', text: Tx('Limites fixos: 300 itens por pasta, 8 níveis de subpasta, 3 pedidos na fila por pessoa, 3 envios ao mesmo tempo (1 por pessoa).') })),
      motdFserv());
  }

  // Só a janela web do próprio desktop participa. Reutiliza o nick e a fila do IRC.
  const jogosWeb = () => document.getElementById('satirirc-web') && parent !== window &&
    parent.S95?.janelas.get('satirirc')?.corpo.querySelector('iframe')?.contentWindow === window
      ? parent.S95.redeJogos : null;
  const jogosRede = r => {
    if (!P?.jogos) return jogosWeb();
    if (r.id !== 'satirismo') return null;
    return {
      receber: (de, texto) => P.jogos.enviar(['receber',de,texto]),
      anuncio: (de, texto) => { if (texto.startsWith('SatiGames • ')) P.jogos.enviar(['anuncio',de,texto]); },
      entrou: de => P.jogos.enviar(['entrou',de]),
    };
  };
  if (P?.jogos) {
    let anterior;
    const atualizar = () => {
      const irc = redes.get('satirismo')?.irc;
      const nome = irc?.registrado ? irc.nick : null;
      if (anterior !== nome) P.jogos.enviar(['estado',anterior = nome]);
    };
    setInterval(atualizar,1000);
    P.jogos.aoComando(([tipo,de,texto])=>{
      atualizar();
      const r = redes.get('satirismo');
      if (!r?.irc.registrado) return;
      const sala = salaJogos(r);
      if (tipo === 'entrar') sala.entrar();
      if (tipo === 'anuncio') sala.anunciar(texto);
      if (tipo === 'receber') sala.privado(de,texto);
    });
  }
  if (document.getElementById('satirirc-web')) window.salaIRC = () => {
    const r = [...redes.values()].find(r => r.irc?.registrado);
    if (!r) return null;
    return salaJogos(r);
  };
  function salaJogos(r) {
    const irc = r.irc, canal = '#satigames';
    return {
      nick: irc.nick,
      entrar() { if (!acharBuffer(r, canal)?.ativoNoCanal) irc.entrar(canal); },
      anunciar(texto) { irc.mensagem(canal, texto); },
      privado(nick, texto) {
        if (!/^[\p{L}\d_|\\[\]{}^~\x60-]{1,32}$/u.test(nick) || /[\r\n\x00\x01]/.test(texto)) return;
        irc.enfileirar(() => irc.registrado && irc.enviar('PRIVMSG ' + nick + ' :\x01SATIGAME ' + texto + '\x01'));
      },
    };
  };
  function desafiar(jogo, nick) {
    if (!jogosWeb()?.abrir(jogo, nick)) info(alvoAtual(), 'No desktop web use /lfg chutambo ou /desafiar nick chutebolas.');
  }
  const COMANDOS = {
    lfg: a => desafiar(a[0] || 'chutambo'),
    desafiar: a => desafiar(a[1] || 'chutambo', a[0]),
    join: (a) => { const r = redeAtual(); if (!a[0]) return info(alvoAtual(), Tx('Uso: /join #canal')); const c = a[0].startsWith('#') ? a[0] : '#' + a[0]; r.entrarAbrindo.add(minusculo(c)); r.irc.entrar(c, a[1]); },
    part: (a, resto) => { const b = alvoAtual(); const canal = a[0] && a[0].startsWith('#') ? a[0] : b && b.nome; const motivo = a[0] && a[0].startsWith('#') ? a.slice(1).join(' ') : resto; if (!canal || !redeAtual().irc.ehCanal(canal)) return info(b, Tx('Você não está num canal.')); redeAtual().irc.sairCanal(canal, motivo || M.saida()); },
    msg: (a) => { if (a.length < 2) return info(alvoAtual(), Tx('Uso: /msg apelido texto')); const r = redeAtual(); r.irc.mensagem(a[0], a.slice(1).join(' ')); if (!r.irc.ehCanal(a[0])) abrirPv(r, a[0]); },
    query: (a) => { if (!a[0]) return info(alvoAtual(), Tx('Uso: /query apelido')); const r = redeAtual(); abrirPv(r, a[0]); if (a[1]) r.irc.mensagem(a[0], a.slice(1).join(' ')); },
    notice: (a) => { if (a.length < 2) return info(alvoAtual(), Tx('Uso: /notice alvo texto')); redeAtual().irc.mensagem(a[0], a.slice(1).join(' '), 'notice'); },
    me: (_a, resto) => { const b = conversaAtual(); if (b && resto) b.rede.irc.acao(b.nome, ctxDigitado ? comMinhaCor(resto) : resto); },
    cores: () => { const b = alvoAtual(); const j = b && janelas.get(b.chave); if (j) { j.entrada.focus(); abrirPaleta(j.entrada, j.entrada, { depoisDoK: true }); } },
    assunto: () => { const b = conversaAtual(); if (b) dialogoTopico(b); },
    // /say: fala o texto como está, mesmo começando com / (é o que os aliases usam).
    say: (_a, resto) => {
      const b = conversaAtual();
      if (!b || !resto) return;
      if (!b.rede.irc.registrado) return info(b, Tx('Não está conectado. Espera reconectar.'), 'erro');
      b.rede.irc.mensagem(b.nome, resto);
    },
    echo: (_a, resto) => info(alvoAtual(), resto || ''),
    alias: (a, resto) => mudarAlias(a[0], a[0] ? resto.slice(a[0].length).trim() : '', alvoAtual()),
    script: () => editorScript('aliases'),
    nick: (a) => { const e = validarNick(a[0] || ''); if (e) return info(alvoAtual(), e, 'erro'); redeAtual().irc.trocarNick(a[0]); },
    away: (_a, resto) => ficarAusente(resto ? { rotulo: Tx('Ausente'), sufixo: 'fora', msg: resto } : M.MOTIVOS_AUSENCIA[M.MOTIVOS_AUSENCIA.length - 1]),
    back: () => voltar(),
    np: () => tocandoAgora(),
    // /som nome [texto]: igual o /sound do mIRC. Quem tem o mesmo som ouve junto.
    som: async (a) => {
      const b = conversaAtual();
      if (!b) return;
      const nomes = [...SOM.CLIPES.map((c) => c.id), ...(await listarMeusSons()).map(SOM.nomeCurto)];
      if (!a[0]) return info(b, Tx('Uso: /som nome [texto]. Sons: ') + nomes.join(', '));
      const nome = SOM.nomeCurto(a[0]);
      const chave = await chaveDoSom(nome);
      if (!chave) return info(b, Tx`Não tenho o som "${nome}". Tenho: ${nomes.join(', ')}. Pra pôr os seus: Opções → Sons.`);
      const canalSom = b.tipo === 'canal' ? b.rede.irc.canal(b.nome) : null;
      if (canalSom && (canalSom.modos || '').includes('C')) return info(b, Tx`${b.nome} está sem som (+C). Um @ libera com /comsom.`, 'erro');
      const arquivo = chave.startsWith('meu:') ? chave.slice(4).replace(/\s+/g, '_') : nome + '.mp3';
      const texto = a.slice(1).join(' ');
      // Som que só você tem: sobe pro satirismo.org/arq (uma vez a cada 25 dias) e o link vai
      // numa tag, invisível; quem não tem o som recebe a oferta de baixar.
      const url = chave.startsWith('meu:') ? await linkDoSom(b, chave.slice(4)) : null;
      const tag = url && b.rede.irc.caps.has('message-tags') ? Tx`@+satirismo.org/som=${url} ` : '';
      b.rede.irc.enviar(`${tag}PRIVMSG ${b.nome} :\x01SOUND ${arquivo}${texto ? ' ' + texto : ''}\x01`);
      linha(b, { tipo: 'acao', nick: b.rede.irc.nick, texto: `\x0314♪ ${nome}${texto ? ` \x0F${texto}` : ''}`, proprio: true });
      SOM.tocar(chave, { maxMs: 12000 });
    },
    sound: (a, resto) => COMANDOS.som(a, resto),
    semsom: () => { const b = conversaAtual(); if (!b) return; if (b.tipo !== 'canal') return info(b, Tx('Isso é pra canal. Em conversa privada, desliga nas Opções → Sons.')); b.rede.irc.enviar(`MODE ${b.nome} +C`); },
    comsom: () => { const b = conversaAtual(); if (!b) return; if (b.tipo !== 'canal') return info(b, Tx('Isso é pra canal.')); b.rede.irc.enviar(`MODE ${b.nome} -C`); },
    enviar: () => escolherArquivo(alvoAtual()),
    direto: (a) => {
      const r = redeAtual();
      if (a[0]) { if (!r || !r.irc.registrado) return info(alvoAtual(), Tx('Não está conectado.'), 'erro'); return escolherArquivo(buffer(r, a[0], 'pv')); }
      const b = alvoAtual();
      if (!b || b.tipo !== 'pv') return info(b, Tx('Uso: /direto apelido (ou dentro da conversa privada com a pessoa).'));
      escolherArquivo(b);
    },
    // /fserv: a sua (on/off/estado) ou a dos outros (/fserv apelido). /trigger, de homenagem ao mIRC.
    fserv: async (a) => {
      const x = minusculo(a[0] || '');
      if (['on', 'ligar', 'liga'].includes(x)) return ligarFserv();
      if (['off', 'desligar', 'desliga'].includes(x)) return desligarFserv();
      if (x) return abrirFserv(redeAtual(), a[0]);
      return info(alvoAtual(), fservEstado.ligada
        ? Tx`Sua FServ está ligada (pasta "${fservEstado.nome}"). /fserv off desliga; Opções → FServ muda quem vê. Pra ver a dos outros: /fserv apelido.`
        : Tx('Sua FServ está desligada. /fserv on liga (escolhe uma pasta). Pra ver a dos outros: /fserv apelido.'));
    },
    trigger: (a) => (a[0] ? abrirFserv(redeAtual(), a[0]) : info(alvoAtual(), Tx('Uso: /trigger apelido (abre a FServ da pessoa)'))),
    slap: async (a) => { const b = conversaAtual(); if (!b) return; const quem = a[0] || await escolherAlvo(Tx('Slap!'), Tx('bater')); if (quem) b.rede.irc.acao(b.nome, M.slap(quem)); },
    zoar: async (a) => { const b = conversaAtual(); if (!b) return; const quem = a[0] || await escolherAlvo(Tx('Zoar'), Tx('botar fogo')); if (quem) b.rede.irc.mensagem(b.nome, M.zoar(quem)); },
    arco: (_a, resto) => { const b = conversaAtual(); if (b && resto) b.rede.irc.mensagem(b.nome, M.arcoIris(resto)); },
    dado: (a) => { const b = conversaAtual(); if (!b) return; const lados = Math.min(1000, Math.max(2, Number(a[0]) || 6)); b.rede.irc.acao(b.nome, Tx`rolou um dado de ${lados} lados e tirou ${M.codigos.N}${M.dado(lados)}${M.codigos.N}`); },
    moeda: () => { const b = conversaAtual(); if (b) b.rede.irc.acao(b.nome, Tx`jogou uma moeda pro alto: deu ${M.codigos.N}${Tx(M.moeda())}${M.codigos.N}`); },
    '8ball': (_a, resto) => { const b = conversaAtual(); if (!b) return; if (!resto) return info(b, Tx('Uso: /8ball sua pergunta')); b.rede.irc.mensagem(b.nome, `🎱 "${resto}" → ${M.bola8()}`); },
    fala: (a) => {
      const b = conversaAtual();
      if (!b) return;
      const q = minusculo(a.join(' '));
      const t = personagens();
      const p = q ? PERS.achar(q) : t[Math.floor(Math.random() * t.length)];
      if (!p) return info(b, Tx('Personagem não achado. Tenta: ') + t.map((x) => x.id.startsWith('meu:') ? x.nome : x.id).join(', '));
      for (const l of PERS.falar(p)) b.rede.irc.mensagem(b.nome, l);
    },
    whois: (a) => { if (!a[0]) return info(alvoAtual(), Tx('Uso: /whois apelido')); redeAtual().irc.whois(a[0]); },
    topic: (_a, resto) => { const b = conversaAtual(); if (b) b.rede.irc.topico(b.nome, resto || null); },
    kick: (a) => { const b = conversaAtual(); if (!b || !a[0]) return info(b, Tx('Uso: /kick apelido motivo')); b.rede.irc.enviar(`KICK ${b.nome} ${a[0]} :${a.slice(1).join(' ') || 'chutado pelo SatirIRC. Vai com Deus.'}`); },
    ban: (a) => { const b = conversaAtual(); if (b && a[0]) b.rede.irc.enviar(`MODE ${b.nome} +b ${a[0].includes('!') ? a[0] : a[0] + '!*@*'}`); },
    op: (a) => { const b = conversaAtual(); if (b && a[0]) b.rede.irc.enviar(`MODE ${b.nome} +o ${a[0]}`); },
    deop: (a) => { const b = conversaAtual(); if (b && a[0]) b.rede.irc.enviar(`MODE ${b.nome} -o ${a[0]}`); },
    voice: (a) => { const b = conversaAtual(); if (b && a[0]) b.rede.irc.enviar(`MODE ${b.nome} +v ${a[0]}`); },
    mode: (a) => { if (a.length) redeAtual().irc.enviar('MODE ' + a.join(' ')); },
    invite: (a) => { const b = alvoAtual(); const canal = a[1] || (b && b.nome); if (a[0] && canal) redeAtual().irc.enviar(`INVITE ${a[0]} ${canal}`); },
    ns: (_a, resto) => redeAtual().irc.enviar(`PRIVMSG NickServ :${resto}`),
    cs: (_a, resto) => redeAtual().irc.enviar(`PRIVMSG ChanServ :${resto}`),
    registrar: () => { const r = redeAtual(); if (r.irc.conta) info(alvoAtual(), Tx`Você já está logado na conta ${r.irc.conta}.`); else popupRegistro(r, true); },
    canais: () => abrirExplorador(redeAtual()),
    list: () => abrirExplorador(redeAtual()),
    server: async (a) => {
      if (!a[0]) return dialogoServidores();
      const [host, porta] = a[0].split(':');
      const conhecida = todasAsRedes().find((d) => minusculo(d.host) === minusculo(host) || minusculo(d.nome) === minusculo(host) || d.id === minusculo(host));
      if (conhecida) { const r = await conectarRede(conhecida.id, { manual: true }); if (r) abrir(statusDe(r).chave); return; }
      const nova = { id: 'r' + Date.now().toString(36), extra: true, nome: host, host, porta: Number(porta) || 6697, tls: (Number(porta) || 6697) !== 6667, canais: [] };
      await salvarCfg({ redesExtras: [...(cfg.redesExtras || []), nova] });
      const r = await conectarRede(nova.id, { manual: true });
      if (r) abrir(statusDe(r).chave);
    },
    clear: () => { const b = alvoAtual(); if (!b) return; b.linhas = []; const j = janelas.get(b.chave); if (j) j.mensagens.replaceChildren(); },
    quote: (_a, resto) => { if (resto) redeAtual().irc.enviar(resto); },
    raw: (_a, resto) => { if (resto) redeAtual().irc.enviar(resto); },
    quit: (_a, resto) => { for (const r of redes.values()) if (r.irc.conectado) r.irc.sair(resto || M.saida()); },
    reconectar: () => reconectar(redeAtual()),
    ajuda: () => popupAjuda(),
    help: () => popupAjuda(),
    macros: () => dialogoMacros(),
    personagens: () => dialogoPersonagens(),
    organizar: (a) => organizar(a[0] || 'principal'),
    cascata: () => organizar('cascata'),
    grade: () => organizar('grade'),
  };
  Object.assign(COMANDOS, { j: COMANDOS.join, leave: COMANDOS.part, q: COMANDOS.query, ausente: COMANDOS.away, voltei: COMANDOS.back, k: COMANDOS.kick, arquivo: COMANDOS.enviar, upload: COMANDOS.enviar, dcc: COMANDOS.direto,
    // os mesmos em inglês (os dois valem pra todo mundo, em qualquer idioma)
    roast: COMANDOS.zoar, rainbow: COMANDOS.arco, dice: COMANDOS.dado, roll: COMANDOS.dado, coin: COMANDOS.moeda, flip: COMANDOS.moeda,
    char: COMANDOS.fala, send: COMANDOS.enviar, p2p: COMANDOS.direto, nosound: COMANDOS.semsom, soundon: COMANDOS.comsom,
    register: COMANDOS.registrar, channels: COMANDOS.canais, colors: COMANDOS.cores, characters: COMANDOS.personagens,
    arrange: COMANDOS.organizar, cascade: COMANDOS.cascata, grid: COMANDOS.grade, reconnect: COMANDOS.reconectar, brb: COMANDOS.away });

  // ---------------------------------------------------------------- aliases (o script do Alt+R)

  let scriptLido = null;
  function meuScript() {
    const texto = typeof cfg.aliases === 'string' ? cfg.aliases : ALIASES_INICIAIS;
    if (!scriptLido || scriptLido.texto !== texto) scriptLido = { texto, ...SCR.ler(texto) };
    return scriptLido;
  }
  const MAX_COMANDOS_ALIAS = 40; // por vez, somando os aliases que um chama do outro
  const MAX_FUNDO_ALIAS = 10;

  async function perguntarTexto(titulo, rotulo) {
    const res = await modal({
      titulo,
      corpo: campoTexto('texto', rotulo, '', { maxlength: '400' }),
      botoes: [{ texto: 'OK', valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
    });
    return res.botao === 'ok' ? res.campos.texto : null;
  }

  // No script o comando vem com barra. Sem a barra, só os clássicos do mIRC contam como comando
  // (pra script colado do mIRC funcionar: "msg $chan oi", "join #$1"); o resto vira fala.
  // Os nossos ficam de fora de propósito: "fala sério", "dado curioso" e "som na caixa" são frase.
  const CLASSICOS_MIRC = new Set(['say', 'msg', 'me', 'describe', 'notice', 'echo', 'join', 'part', 'query', 'nick', 'mode', 'kick', 'ban', 'topic', 'invite', 'whois', 'away', 'quit', 'quote', 'raw', 'op', 'deop', 'voice', 'clear']);
  function linhaDeScript(l) {
    const t = l.trim();
    if (t.startsWith('/')) return '/' + t.replace(/^\/+/, '');
    if (CLASSICOS_MIRC.has(t.split(' ')[0].toLowerCase().replace(/^!/, ''))) return '/' + t;
    return Tx('/say ') + t;
  }

  async function rodarAlias(a, params, b, exec) {
    const chave = a.nome.toLowerCase();
    const pilha = exec ? exec.pilha : [];
    const conta = exec ? exec.conta : { n: 0 };
    if (pilha.length >= MAX_FUNDO_ALIAS) { info(b, Tx`/${a.nome}: um alias chamando outro sem parar. Parei.`, 'erro'); return; }
    const dentro = { pilha: [...pilha, chave], conta };
    const r = b ? b.rede : redeFoco();
    const ctx = {
      params,
      me: r ? r.irc.nick : cfg.nick || '',
      chan: b && b.tipo === 'canal' ? b.nome : '',
      active: b ? b.nome : '',
      network: r ? r.def.nome : '',
      server: r ? r.def.host : '',
      nick: b && b.tipo === 'pv' ? b.nome : '',
      perguntar: (t) => perguntarTexto('/' + a.nome, t),
      alvo: () => escolherAlvo('/' + a.nome, 'aplicar'),
    };
    for (const cmd of a.comandos) {
      let l;
      try { l = await SCR.avaliar(cmd, ctx); } catch (e) {
        if (e.faltou) info(b, Tx`/${a.nome} precisa de alguma coisa depois (ex.: /${a.nome} fulano).`, 'erro');
        else if (!e.cancelou) info(b, `/${a.nome}: ${e.message}`, 'erro');
        return;
      }
      if (!l.trim()) continue;
      if (++conta.n > MAX_COMANDOS_ALIAS) { info(b, Tx`/${a.nome}: mais de ${MAX_COMANDOS_ALIAS} comandos de uma vez. Parei, senão o servidor te chuta por flood.`, 'erro'); return; }
      if (r) await r.irc.esperarFila();
      await processar(linhaDeScript(l), b, dentro);
    }
  }

  // /alias nome comandos (cria ou troca) e /alias nome (apaga), sem abrir o editor.
  async function mudarAlias(nome, corpo, b) {
    if (!nome) return editorScript('aliases');
    nome = nome.replace(/^\/+/, '');
    const { texto, aliases } = meuScript();
    const atual = aliases.get(nome.toLowerCase());
    const linhas = texto.split(/\r?\n/);
    if (atual && /\{\s*$/.test(linhas[atual.linha - 1])) return info(b, Tx`/${nome} tem várias linhas; muda ele no editor (Alt+R).`, 'erro');
    if (!corpo) {
      if (!atual) return info(b, Tx`Não tem alias /${nome}.`, 'erro');
      linhas.splice(atual.linha - 1, 1);
      await salvarCfg({ aliases: linhas.join('\n') });
      return info(b, Tx`Alias /${nome} apagado.`);
    }
    const nova = `/${nome} ${corpo}`;
    const teste = SCR.ler(nova);
    if (teste.erros.length) return info(b, teste.erros[0].msg, 'erro');
    if (atual) linhas[atual.linha - 1] = nova;
    else { while (linhas.length && !linhas[linhas.length - 1].trim()) linhas.pop(); linhas.push(nova, ''); }
    await salvarCfg({ aliases: linhas.join('\n') });
    info(b, `${atual ? Tx('Trocado') : Tx('Criado')}: ${nova}`);
  }

  let ctxDigitado = false; // a linha veio da caixa de texto (pra "minha cor" não pintar macro nem alias)
  function processar(texto, b, exec) {
    if (!texto.trim()) return;
    ctxBuffer = b || bufferFoco();
    // \c4 \b \i... viram os códigos de verdade (menos no /quote e /alias, que vão como estão).
    if (usaBarras() && !/^\/(quote|raw|alias|!alias)\b/i.test(texto)) texto = F.deBarras(texto);
    try {
      if (texto.startsWith('/') && !texto.startsWith('//')) {
        const [cmd, ...args] = texto.slice(1).split(' ');
        const resto = texto.slice(cmd.length + 2).trim();
        // Ordem: alias seu → macro com comando → comando de fábrica. /!join pula direto pro de fábrica.
        // Dentro do próprio alias /join, o /join é o de fábrica (igual o mIRC), senão nunca acaba.
        const deFabrica = cmd.startsWith('!');
        const nome = deFabrica ? cmd.slice(1) : cmd;
        if (!deFabrica && nome) {
          const a = meuScript().aliases.get(nome.toLowerCase());
          if (a && !(exec && exec.pilha[exec.pilha.length - 1] === nome.toLowerCase())) return rodarAlias(a, args.filter(Boolean), ctxBuffer, exec);
          const mc = (cfg.macros || []).find((m) => m.comando && m.comando === nome.toLowerCase());
          if (mc) return rodarMacro(mc, ctxBuffer);
        }
        const fn = COMANDOS[minusculo(nome)];
        if (fn) return fn(args.filter(Boolean), resto);
        const asc = (cfg.asciiProprios || []).find((x) => x.comando && x.comando === minusculo(nome));
        if (asc) { mandarAscii(asc); return; }
        const r = redeAtual();
        if (!r || !r.irc.registrado) { info(ctxBuffer, Tx('Não está conectado.'), 'erro'); return; }
        r.irc.enviar(nome.toUpperCase() + (resto ? ' ' + resto : ''));
        return;
      }
      const alvo = conversaAtual();
      if (!alvo) return;
      if (!alvo.rede.irc.registrado) { info(alvo, Tx('Não está conectado. Espera reconectar.'), 'erro'); return; }
      const fala = texto.startsWith('//') ? texto.slice(1) : texto;
      alvo.rede.irc.mensagem(alvo.nome, ctxDigitado ? comMinhaCor(fala) : fala);
    } finally {
      ctxBuffer = null;
    }
  }

  // ---------------------------------------------------------------- teclado das caixas de texto

  const historico = [];
  function enviarEntrada(p) {
    const texto = p.entrada.value;
    p.entrada.value = '';
    p.posHist = -1;
    if (p.previa) p.previa.hidden = true;
    fecharPaleta();
    if (texto.trim()) { historico.unshift(texto); historico.length = Math.min(historico.length, 100); }
    const b = buffers.get(p.chave);
    if (!b) return;
    ctxDigitado = true;
    try { processar(texto, b); } finally { ctxDigitado = false; }
  }

  function ligarTeclado(entrada, p) {
    let completar = null;
    entrada.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && historico.length) {
        e.preventDefault();
        p.posHist = Math.min((p.posHist ?? -1) + 1, historico.length - 1);
        entrada.value = historico[p.posHist];
        if (p.previa) atualizarPrevia(entrada, p.previa);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        p.posHist = Math.max((p.posHist ?? -1) - 1, -1);
        entrada.value = p.posHist < 0 ? '' : historico[p.posHist];
        if (p.previa) atualizarPrevia(entrada, p.previa);
      } else if (e.key === 'Tab' && !e.ctrlKey) {
        e.preventDefault();
        const b = buffers.get(p.chave);
        if (!b || b.tipo !== 'canal') return;
        if (!completar) {
          const pos = entrada.selectionStart;
          const antes = entrada.value.slice(0, pos);
          const m = /(\S*)$/.exec(antes);
          const parcial = minusculo(m[1]);
          const opcoes = nicksOrdenados(b.rede, b.nome).map((n) => n.nick).filter((n) => minusculo(n).startsWith(parcial) && !b.rede.irc.souEu(n));
          if (!opcoes.length) return;
          completar = { inicio: pos - m[1].length, fim: pos, opcoes, i: -1, comeco: antes.length === m[1].length };
        }
        completar.i = (completar.i + 1) % completar.opcoes.length;
        const nick = completar.opcoes[completar.i] + (completar.comeco ? ': ' : ' ');
        entrada.value = entrada.value.slice(0, completar.inicio) + nick + entrada.value.slice(completar.fim);
        completar.fim = completar.inicio + nick.length;
        entrada.setSelectionRange(completar.fim, completar.fim);
      } else if (teclaDeFormato(e, entrada)) { completar = null; }
      else if (e.key === 'Escape' && paleta) { fecharPaleta(); }
      else completar = null;
    });
  }
  function inserir(entrada, txt) {
    const p = entrada.selectionStart;
    entrada.value = entrada.value.slice(0, p) + txt + entrada.value.slice(entrada.selectionEnd);
    entrada.setSelectionRange(p + txt.length, p + txt.length);
  }

  document.addEventListener('keydown', (e) => {
    if (modalAberto) return;
    if (e.key === 'Tab' && e.ctrlKey) { e.preventDefault(); proximaJanela(e.shiftKey ? -1 : 1); return; }
    if ((e.ctrlKey || e.metaKey) && /^[1-9]$/.test(e.key)) { const b = [...buffers.values()][Number(e.key) - 1]; if (b) { e.preventDefault(); abrir(b.chave); } return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '=')) { e.preventDefault(); tamanhoLetra(1); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === '-') { e.preventDefault(); tamanhoLetra(-1); return; }
    if (e.key === 'F1') { e.preventDefault(); abrirManual(); return; }
    if (e.altKey && minusculo(e.key) === 'o') { e.preventDefault(); dialogoOpcoes(); return; }
    if (e.altKey && minusculo(e.key) === 'm') { e.preventDefault(); dialogoMacros(); return; }
    if (e.altKey && minusculo(e.key) === 'p') { e.preventDefault(); dialogoPersonagens(); return; }
    if (e.altKey && !e.ctrlKey && e.code === 'KeyR') { e.preventDefault(); editorScript('aliases'); return; }
    // Teclas suas: alias com nome de tecla (/F5, /sF5, /cF5) primeiro, depois os macros.
    const t = teclaDoEvento(e);
    if (t && !teclaProibida(t)) {
      const a = [...meuScript().aliases.values()].find((x) => x.tecla === t);
      if (a) { e.preventDefault(); rodarAlias(a, [], bufferFoco()); return; }
      const m = (cfg.macros || []).find((x) => x.tecla === t);
      if (m) { e.preventDefault(); rodarMacro(m); return; }
    }
    if (e.key === 'Escape') fecharMenus();
  });

  // ---------------------------------------------------------------- cliques gerais

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a.link');
    if (link) {
      e.preventDefault();
      if (P && P.arquivos && LINK_SOM.test(link.dataset.url)) { e.stopPropagation(); menuLinkDeSom(e.clientX, e.clientY, link.dataset.url); return; }
      if (P) P.abrirLink(link.dataset.url); else window.open(link.dataset.url, '_blank', 'noopener');
      return;
    }
    if (!e.target.closest('#menu-flutuante') && !e.target.closest('.menu-topo') && !e.target.closest('#bt-macros') && !e.target.closest('#bt-organizar')) fecharMenus();
  });

  document.addEventListener('dblclick', (e) => {
    const n = e.target.closest('.painel [data-nick]');
    if (!n) return;
    const b = buffers.get(n.closest('.painel').dataset.chave);
    if (b && !b.rede.irc.souEu(n.dataset.nick)) abrirPv(b.rede, n.dataset.nick);
  });

  document.addEventListener('contextmenu', (e) => {
    const n = e.target.closest('.painel [data-nick]');
    if (!n) return;
    e.preventDefault();
    focar(n.closest('.painel').dataset.chave, false);
    menuDoNick(e, n.dataset.nick);
  });

  // Fechando o app: despedida do Satirismo em todas as redes, e só então a janela fecha.
  if (P && P.aoIrFechar) P.aoIrFechar(() => {
    for (const r of redes.values()) if (r.irc.conectado) { clearTimeout(r.timer); r.saindoDeVez = true; r.irc.enviar('QUIT :' + M.saida()); }
    P.podeFechar();
  });
  // Sair de verdade (não vai pra bandeja): menu Arquivo → Sair e o "NÃO" dos 18.
  function sairDeVez() {
    if (P && P.sair) P.sair(); else window.close();
  }
  window.addEventListener('beforeunload', () => { for (const r of redes.values()) if (r.irc.conectado && !r.saindoDeVez) r.irc.sair(M.saida()); });

  // ---------------------------------------------------------------- primeira vez

  // Idioma: quem decide é o main.js antes da página abrir (ver ui/idioma.js). Trocar = reabrir.
  const IDIOMA_EN = !!(window.SatirIdioma && window.SatirIdioma.ingles);
  async function trocarIdiomaJa(novo) {
    if ((novo === 'en') === IDIOMA_EN) return;
    await salvarCfg({ idioma: novo === 'en' ? 'en' : 'pt' });
    for (const r of redes.values()) if (r.irc.conectado) { r.saindoDeVez = true; r.irc.sair(M.saida()); }
    setTimeout(() => (P && P.reiniciar ? P.reiniciar() : location.reload()), 400);
  }

  async function assistente() {
    const r = await modal({
      titulo: Tx('Bem-vinde ao SatirIRC'),
      classe: 'boas-vindas',
      cancelar: null,
      corpo: el('div', { class: 'com-icone' },
        el('img', { src: 'logo.png', class: 'logo-sobre', alt: '' }),
        el('div', {},
          el('p', {}, Tx('Isso aqui é um '), el('b', { text: Tx('chat raiz, de verdade') }), Tx('. Aqui o influencer afoga e a mãe não sabe nadar. Não tem algoritmo pra te alienar, nem curtida pra te dopaminar. Só escolhe um apelido e passa a bola, Romário.')),
          campoTexto('nick', Tx('Seu apelido:'), '', { maxlength: '32', placeholder: Tx('ex.: FulanoDaSilva'), autofocus: true }),
          el('p', { class: 'dica', text: Tx('Dá pra trocar depois. Não use seu nome de verdade se você tem um chefe, ou uma família.') }),
          el('label', { class: 'campo' }, el('span', { text: 'Idioma / Language:' }),
            el('select', { name: 'idioma', onchange: (e) => trocarIdiomaJa(e.target.value) },
              el('option', { value: 'pt', text: 'Português (Brasil)', selected: !IDIOMA_EN }),
              el('option', { value: 'en', text: 'English', selected: IDIOMA_EN }))),
          el('fieldset', {}, el('legend', { text: Tx('Visual') }),
            el('label', { class: 'check' }, el('input', { type: 'radio', name: 'modo', value: 'claro', checked: true, onchange: () => aplicarModo('claro') }), Tx(' Claro: Windows 95')),
            el('label', { class: 'check' }, el('input', { type: 'radio', name: 'modo', value: 'escuro', onchange: () => aplicarModo('escuro') }), Tx(' Escuro: terminal DOS'))),
          check('modem', Tx('Tocar o barulho do modem ao conectar (recomendado pela nostalgia)'), true))),
      botoes: [{ texto: Tx('Conectar'), valor: 'ok', primario: true }],
      validar: async (_b, c, erro) => { const e = validarNick(c.nick.trim()); erro(e); return !e; },
    });
    await salvarCfg({ nick: r.campos.nick.trim(), modo: r.campos.modo || 'claro', modem: r.campos.modem, primeiraVez: true, layout: '1' });
    aplicarModo(cfg.modo);
  }

  // ---------------------------------------------------------------- aviso de 18+
  // Aparece até a pessoa confirmar que tem 18; depois só pelo menu Ajuda.
  const TEXTO_AVISO = [
    Tx('O SatirIRC é um cliente de IRC recheado de piada de cunho maduro e intelectual (às vezes só maduro): humor ácido, palavrão, sátira de política, de religião, da internet e de qualquer um que estiver de bobeira, inclusive você.'),
    Tx('Os personagens do Satirismo não têm filtro. E as pessoas nos canais são gente de verdade, escrevendo o que der na telha: o app não modera o que os outros escrevem.'),
  ];
  // O "não se responsabiliza": aparece no aviso de 18+ e no Sobre.
  const responsabilidade = () => [
    el('p', { text: Tx('O satirismo.org não se responsabiliza por nada disso. Tudo isso, e tudo que todos os personagens dizem, é apenas uma ressuscitação artística em forma de instalação digital: uma homenagem completamente regida por inteligência artificial e robôs futuristas do passado.') }),
    el('p', { text: Tx('O que deixa ainda mais clara a total falta de responsabilidade de qualquer humano que tenha, por um acaso, caído dentro desse loop. Como todo e qualquer usuário que tenha aberto este aplicativo em qualquer momento da vida.') }),
    el('p', {}, el('b', { text: Tx('PRONTO: agora quem se responsabiliza é você, não o satirismo.org.') })),
    el('p', { text: Tx('Mas se você é o satirismo.org e eu sou o satirismo.org, quem ficou em casa cuidando do fogão aceso?') }),
  ];
  const corpoDoAviso = (...mais) => el('div', { class: 'com-icone' },
    el('img', { src: 'logo.png', class: 'logo-sobre', alt: '' }),
    el('div', {}, ...TEXTO_AVISO.map((p) => el('p', { text: p })), ...responsabilidade(),
      el('p', {}, el('b', { text: Tx('Só pra maiores de 18 anos. Aperte em Concordar.') })), ...mais));

  async function avisoDeIdade() {
    const r = await modal({
      titulo: Tx('Aviso: só pra maiores de 18'),
      classe: 'boas-vindas aviso-idade',
      cancelar: null,
      corpo: corpoDoAviso(check('maior18', Tx('Confirmo que tenho 18 anos ou mais'), false)),
      botoes: [{ texto: Tx('Concordar'), valor: 'sim', primario: true }, { texto: Tx('NÃO, tenho menos de 18'), valor: 'nao' }],
      validar: async (botao, c, erro) => {
        if (botao === 'sim' && !c.maior18) { erro(Tx('Marca a caixinha confirmando que tem 18 anos antes de concordar. Ou aperta o NÃO, se for o caso.')); return false; }
        return true;
      },
    });
    if (r.botao === 'sim') return salvarCfg({ maior18: new Date().toISOString() });
    await modal({
      titulo: Tx('Volta pro berço'),
      classe: 'boas-vindas aviso-idade',
      cancelar: null,
      corpo: el('div', { class: 'xingamento' },
        el('p', { class: 'grito', text: Tx('CRIANÇA. FEDELHO. MULEKE. PIVETE.') }),
        el('p', { text: Tx('Vai lá no site da Playmobil brincar de dinossauro e de Power Ranger, que aqui é coisa de gente madura, velha, esquisita e roqueirinha.') }),
        el('p', { text: Tx('Gente que esperava 40 minutos pra baixar um MP3 de 3 MB, rezando pra ninguém tirar o telefone do gancho. Você nem sabe o que é gancho.') }),
        el('p', { class: 'dica', text: Tx('Volta quando fizer 18. A gente vai estar aqui, mais velho e mais esquisito ainda.') })),
      botoes: [{ texto: Tx('Tá bom, vou brincar de dinossauro'), valor: 'tchau', primario: true }],
    });
    if (P) P.abrirLink('https://www.playmobil.com/');
    sairDeVez();
    return new Promise(() => {});   // não segue: a janela está fechando
  }

  // ---------------------------------------------------------------- feedback
  // Botão Feedback: o que deu errado ou o que a pessoa queria, com o print da tela (tirado antes
  // desta janela abrir) e até 3 arquivos. Vai pro satirismo.org/feedback/, que só o Zaro vê.
  const MAX_ANEXOS_FB = 3;
  let mandandoFeedback = false;
  async function abrirFeedback() {
    if (!P || !P.feedback || mandandoFeedback) return;
    mandandoFeedback = true;
    try {
      const png = await P.feedback.print().catch(() => null);
      const urlPrint = png ? URL.createObjectURL(new Blob([png], { type: 'image/png' })) : null;
      const extras = [];   // { nome, bytes }
      const listaExtras = el('ul', { class: 'anexos-fb' });
      const desenharExtras = () => listaExtras.replaceChildren(...extras.map((a, i) => el('li', {},
        `📎 ${a.nome} (${tamBonito(a.bytes.length)}) `,
        el('button', { type: 'button', class: 'bt-apagar-motivo', text: '✕', title: Tx('Tirar'), onclick: () => { extras.splice(i, 1); desenharExtras(); } }))));
      const usarPrint = el('input', { type: 'checkbox', name: 'print', checked: !!png });
      const arquivo = el('input', { type: 'file', multiple: true, accept: 'image/png,image/jpeg,image/gif,image/webp,.txt,.log', hidden: true });
      arquivo.addEventListener('change', async () => {
        for (const f of [...arquivo.files]) {
          if (extras.length + (usarPrint.checked ? 1 : 0) >= MAX_ANEXOS_FB) { aviso(Tx`No máximo ${MAX_ANEXOS_FB} arquivos (o print conta).`, 'erro'); break; }
          if (f.size > 5 * 1024 * 1024) { aviso(Tx`${f.name} passa de 5 MB.`, 'erro'); continue; }
          extras.push({ nome: f.name, bytes: new Uint8Array(await f.arrayBuffer()) });
        }
        arquivo.value = '';
        desenharExtras();
      });
      const r = redes.get('satirismo');
      const nick = (r && r.irc.registrado && r.irc.nick) || cfg.nick || Tx('anônimo');
      const conta = r && r.irc.registrado && r.irc.conta;
      const tipo = (v, rot, marcado) => el('label', { class: 'check' }, el('input', { type: 'radio', name: 'tipo', value: v, checked: marcado }), ' ' + rot);
      const res = await modal({
        titulo: Tx('Mandar feedback pro Zaro'),
        classe: 'feedback',
        corpo: el('div', {},
          el('div', { class: 'linha-som tipos-fb' }, tipo('bug', Tx('🐛 Deu pau'), true), tipo('ideia', Tx('💡 Ideia / pedido'), false), tipo('outro', Tx('💬 Outro'), false)),
          el('label', { class: 'campo' }, el('span', { text: Tx('O que aconteceu (ou o que você queria):') }),
            el('textarea', { name: 'texto', rows: '6', maxlength: '4000', autofocus: true, placeholder: Tx('Ex.: cliquei em Opções → Sons e a janela ficou cortada.\nOu: queria um botão pra mandar figurinha do Satirzinho.') })),
          png ? el('div', { class: 'print-fb' },
            el('label', { class: 'check' }, usarPrint, Tx(' Mandar este print da tela')),
            el('img', { src: urlPrint, alt: Tx('print da tela'), title: Tx('Clique pra ver maior'), onclick: (e) => e.target.classList.toggle('grande') }),
            el('p', { class: 'dica', text: Tx('O print mostra o que está na tela agora. Aparece conversa privada de alguém? Desmarca, ou fecha a conversa e abre o Feedback de novo.') })) : null,
          el('div', { class: 'linha-som' }, el('button', { type: 'button', class: 'bt95', text: Tx('Anexar arquivos...'), onclick: () => arquivo.click() }), arquivo,
            el('span', { class: 'dica', text: Tx('imagem ou .txt/.log, até 5 MB cada') })),
          listaExtras,
          el('p', { class: 'dica', text: Tx`Vai como ${nick}${conta ? Tx` (conta ${conta}, verificada)` : Tx(' (sem conta logada no SATIRISMO.ORG)')}. Só o Zaro lê. Junto vai a versão do SatirIRC (${VERSAO_APP}) e o sistema.` })),
        botoes: [{ texto: Tx('Mandar'), valor: 'ok', primario: true }, { texto: Tx('Cancelar'), valor: 'cancelar' }],
        validar: async (_b, c, erro) => {
          if (c.texto.trim().length < 3) { erro(Tx('Escreve alguma coisa (umas palavras já ajudam).')); return false; }
          const anexos = [...(usarPrint.checked && png ? [{ nome: 'print-satirirc.png', bytes: png }] : []), ...extras].slice(0, MAX_ANEXOS_FB);
          let token = '';
          if (conta) token = await r.irc.pedirJwt().catch(() => '');
          const x = await P.feedback.enviar({ nick, tipo: c.tipo, texto: c.texto.trim(), token, anexos });
          if (x.erro) { erro(Tx('Não foi: ') + x.erro + '.'); return false; }
          aviso(Tx`Valeu! O feedback #${x.id} chegou. O Zaro lê tudo (mesmo os xingamentos).`, 'ok', 6000);
          return true;
        },
      });
      if (urlPrint) URL.revokeObjectURL(urlPrint);
      return res;
    } finally {
      mandandoFeedback = false;
    }
  }

  // ---------------------------------------------------------------- versão nova
  // O main.js olha o satirismo.org 15 s depois de abrir e a cada 6 h. Aqui a pessoa escolhe:
  // atualizar agora, depois (pergunta de novo na próxima vez que abrir) ou pular essa versão.

  let perguntandoAtualizacao = false;
  function procurarAtualizacao() {
    if (!P || !P.atualizacao) return;
    aviso(Tx('Perguntando pro satirismo.org se saiu coisa nova...'));
    P.atualizacao.procurar();
  }

  async function oferecerAtualizacao(r) {
    if (perguntandoAtualizacao) return;
    if (!r.manual && cfg.pularVersao === r.versao) return;
    perguntandoAtualizacao = true;
    const andamento = el('p', { class: 'dica', hidden: true });
    const tirarOuvinte = P.atualizacao.aoAndar(({ feito, total }) => {
      andamento.hidden = false;
      const mb = (n) => (n / 1048576).toFixed(1);
      andamento.textContent = total ? Tx`Baixando: ${mb(feito)} de ${mb(total)} MB (${Math.floor(feito * 100 / total)}%)` : Tx`Baixando: ${mb(feito)} MB`;
    });
    try {
      const res = await modal({
        titulo: Tx('Saiu versão nova do SatirIRC!'),
        classe: 'atualizacao',
        corpo: el('div', {},
          el('p', {}, Tx('Você está na '), el('b', { text: r.atual }), Tx('. Já saiu a '), el('b', { text: r.versao }), r.mb ? Tx` (${r.mb} MB).` : '.'),
          r.novidades ? el('div', {}, el('p', { text: Tx('O que mudou:') }), el('pre', { class: 'novidades afundado', text: r.novidades })) : null,
          el('p', { class: 'dica', text: r.tipo === 'portatil'
            ? Tx('O portátil baixa a versão nova, fecha, troca o .exe e abre de novo sozinho.')
            : r.tipo === 'win' ? Tx('Baixa, fecha, instala e abre de novo sozinho. Suas conversas, senhas e configurações ficam.')
              : Tx('Baixa, fecha, troca o SatirIRC.app e abre de novo sozinho.') }),
          andamento),
        botoes: [{ texto: Tx('Atualizar agora'), valor: 'atualizar', primario: true }, { texto: Tx('Depois'), valor: 'depois' }, { texto: Tx('Pular esta versão'), valor: 'pular' }],
        cancelar: 'depois',
        validar: async (botao, _c, erro) => {
          if (botao !== 'atualizar') return true;
          erro('');
          andamento.hidden = false;
          andamento.textContent = Tx('Começando...');
          const x = await P.atualizacao.baixarEInstalar({ versao: r.versao });
          if (x.erro) { andamento.hidden = true; erro(Tx('Não deu: ') + x.erro + Tx('. Dá pra baixar na mão em ') + (x.site || 'satirismo.org') + '.'); return false; }
          if (x.seco) { andamento.textContent = Tx('Baixado e conferido (teste: não instalei).'); return false; }
          andamento.textContent = Tx('Conferido! Fechando pra trocar. Volto já.');
          return new Promise(() => {});   // o app fecha sozinho
        },
      });
      if (res.botao === 'pular') {
        await salvarCfg({ pularVersao: r.versao });
        aviso(Tx`Beleza, a ${r.versao} fica pra lá. Quando sair a próxima eu aviso. (Ajuda → Procurar versão nova, se mudar de ideia.)`);
      }
    } finally {
      tirarOuvinte();
      perguntandoAtualizacao = false;
    }
  }

  if (P && P.atualizacao) {
    P.atualizacao.aoTer(oferecerAtualizacao);
    P.atualizacao.aoNada(({ atual, motivo }) => aviso(motivo ? Tx`Versão ${atual} (${motivo}): não se atualiza sozinho.` : Tx`Você já está na última versão (${atual}).`));
    P.atualizacao.aoErro(({ erro }) => aviso(Tx('Não consegui perguntar pro satirismo.org: ') + erro, 'erro', 7000));
  }

  function mostrarAvisoDeIdade() { return popupSobre('aviso'); }

  // ---------------------------------------------------------------- partida

  function migrarConfig() {
    const m = {};
    if (Array.isArray(cfg.canais)) m.canais = { satirismo: cfg.canais };
    if (cfg.tema && !cfg.modo) m.modo = 'claro';
    if (!cfg.macros) m.macros = MACROS_INICIAIS;
    // O "Bom dia, grupo" de fábrica virou rodízio; só troca se a pessoa não mexeu nele.
    else if (cfg.macros.some((x) => x.id === 'm1' && !x.modo && x.texto === 'Bom dia, {canal}! Já tomou seu café com ódio hoje?')) {
      m.macros = cfg.macros.map((x) => (x.id === 'm1' && !x.modo ? { ...x, modo: 'rodizio', texto: MACROS_INICIAIS[0].texto } : x));
    }
    if (!cfg.autoConectar) m.autoConectar = ['satirismo'];
    if (Object.keys(m).length) return salvarCfg(m);
  }

  async function iniciar() {
    cfg = await armazenamento.ler();
    if (cfg.idioma !== 'pt' && cfg.idioma !== 'en' && window.SatirIdioma) await salvarCfg({ idioma: window.SatirIdioma.idioma });
    await primeiroFuso; // antes da primeira linha com [hora]
    await migrarConfig();
    await lerEstadoFserv();
    aplicarModo(cfg.modo || 'claro');
    aplicarAparencia();
    if (cfg.fundoJanelas === 'meu') await carregarFundoMeu();
    aplicarFundo();
    aplicarPartes();
    if (cfg.tamLetra) document.documentElement.style.setProperty('--tam', cfg.tamLetra + 'px');
    montarMenus();
    montarFerramentas();
    const ar = $('#area');
    // Arquivo solto em qualquer lugar não pode virar navegação (o Electron abriria o arquivo).
    document.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); });
    document.addEventListener('drop', (e) => {
      if (!e.dataTransfer.files.length) return;
      e.preventDefault();
      const painel = e.target.closest && e.target.closest('.painel');
      const b = (painel && buffers.get(painel.dataset.chave)) || bufferFoco();
      (async () => { for (const f of [...e.dataTransfer.files]) await enviarArquivo(b, f); })();
    });
    ar.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('text/x-satirirc')) e.preventDefault(); });
    ar.addEventListener('drop', (e) => {
      const k = e.dataTransfer.getData('text/x-satirirc');
      if (!k || !buffers.has(k)) return;
      e.preventDefault();
      const novo = !janelas.has(k);
      abrir(k);
      // Solta numa posição livre: a janela nasce onde o mouse soltou.
      if (novo && !arrumaSozinho()) {
        const r = area().getBoundingClientRect();
        const j = janelas.get(k);
        j.x = Math.min(Math.max((e.clientX - r.left) / r.width - 0.05, 0), 1 - j.w);
        j.y = Math.min(Math.max((e.clientY - r.top) / r.height - 0.02, 0), 1 - j.h);
        posicionar(j);
        salvarJanelas();
      }
    });
    new ResizeObserver(() => { for (const j of janelas.values()) posicionar(j); }).observe(area());
    $('#st-hora').textContent = hora(new Date());
    // Cria as redes que conectam sozinhas (o Satirismo sempre primeiro).
    const auto = [...new Set(['satirismo', ...(cfg.autoConectar || [])])].filter((id) => id === 'satirismo' || (cfg.autoConectar || []).includes(id));
    for (const id of auto) { const d = defRede(id); if (d) criarRede(d); }
    // Janelas como estavam da última vez.
    if (!cfg.arranjo) cfg.arranjo = 'principal';
    for (const s of cfg.janelas || []) {
      if (!s || !redes.has(s.rede)) continue;
      const r = redes.get(s.rede);
      const b = buffer(r, s.tipo === 'status' ? r.def.nome : s.nome, s.tipo);
      if (!janelas.has(b.chave)) criarJanela(b.chave, { x: s.x, y: s.y, w: s.w, h: s.h, estado: s.estado || 'normal' });
    }
    const st0 = statusDe(redes.get('satirismo'));
    if (!janelas.size) abrir(st0.chave);
    const f = cfg.foco && redes.has(cfg.foco.rede) && acharBuffer(redes.get(cfg.foco.rede), cfg.foco.tipo === 'status' ? '*status*' : cfg.foco.nome);
    if (f && janelas.has(f.chave)) focar(f.chave); else focarOutra();
    linha(statusDe(redes.get('satirismo')), { tipo: 'eu', texto: Tx`SatirIRC ${VERSAO_APP}: o cliente de IRC oficial do Satirismo. F1 abre o manual.` });

    if (!cfg.maior18) await avisoDeIdade();
    if (!cfg.nick) await assistente();
    if (!cfg.macros) await salvarCfg({ macros: MACROS_INICIAIS });
    for (const id of auto) conectarRede(id);
  }

  // Pros testes automáticos.
  window.__satirirc = {
    dialogoNerd, importarHalloy, servidoresDoHalloy, lerToml, avancadoDe,
    redes, buffers, janelas, cfg: () => cfg, processar, abrir, organizar, minimizar, maximizar, fecharJanela, focar, abrirExplorador,
    minimizarTodas, restaurarTodas, abrirTodas,
    ficarAusente, voltar, ausencia, M, PERS, dialogoMacros, editorScript, meuScript, abrirManual, dialogoTopico, dialogoPersonagens,
 dialogoOpcoes, dialogoServidores, centralDoCanal,
    alternarModo, rodarMacro, statusDe, acharBuffer, bufferFoco, conectarRede,
    popupAscii, deveBipar, personagens, SOM, P2P, FSERV, abrirFserv, ligarFserv, desligarFserv, fservEstado: () => fservEstado, enviarArquivo, buffer, mostrarAvisoDeIdade, procurarAtualizacao, abrirFeedback, popupFalhaP2P, popupAusente,
  };

  iniciar();
})();
