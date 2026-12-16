// Servidor IRC falso pra testar o SatirIRC sem encostar no irc.satirismo.org.
// Imita o que importa do Ergo de lá: nick-reservation strict, force-nick-equals-account,
// SASL PLAIN, REGISTER (draft/account-registration), espera de 1 min pro LIST (aqui 5s),
// away-notify e um Satirzinho de mentira que cumprimenta quem entra.
// Uso: node teste/servidor-falso.js [porta]   (sem TLS; o app usa SATIRI_TLS=0)
'use strict';
const net = require('net');

const PORTA = Number(process.argv[2] || 16667);
const SRV = 'irc.falso.test';
const ESPERA_LIST_MS = 5000;
// FALSO_AMARRA=1 imita o Ergo antigo (force-nick-equals-account: true). Sem ele, igual o
// servidor depois do update-irc.sh: logado troca de apelido à vontade (menos pro de outra conta).
const AMARRA = process.env.FALSO_AMARRA === '1';
// EXTJWT assinado com esta chave (a mesma que o arquivos.py do teste usa).
const CHAVE_JWT = process.env.FALSO_CHAVE_JWT || 'chave-de-teste-satirirc-1234567890';
const crypto = require('crypto');
function jwt(cli) {
  const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const corpo = `${b({ alg: 'HS256', typ: 'JWT' })}.${b({ exp: Math.floor(Date.now() / 1000) + 60, iss: SRV, sub: cli.nick, account: cli.conta || '', umodes: [] })}`;
  return corpo + '.' + crypto.createHmac('sha256', CHAVE_JWT).update(corpo).digest('base64url');
}

const contas = new Map([['zaro', 'segredo123']]);
const canais = new Map(); // minúsculo -> { nome, topico, membros: Map(nickMin -> {cli, prefixo}) }
const clientes = new Set();
const min = (s) => String(s).toLowerCase();

function canal(nome) {
  if (!canais.has(min(nome))) canais.set(min(nome), { nome, topico: '', membros: new Map() });
  return canais.get(min(nome));
}
canal('#SATIRISMO.ORG').topico = 'Bem-vindes ao \x02SATIRISMO.ORG\x02. Regras: não tem. Links: https://satirismo.org';
canal('#zoeira').topico = 'Aqui pode tudo, menos ser chato';
canal('#satirismo-en').topico = 'Welcome to \x02#satirismo-en\x02, the English-speaking corner of SATIRISMO.ORG';
canal('#musica').topico = 'Mande seu /np e seja julgado';

// #historia e #historia2: canais com conversa de antes (pro roteiro-historico).
for (const nome of ['#historia', '#historia2']) {
  const c = canal(nome);
  const base = Date.now() - 3600e3;
  for (let i = 1; i <= 15; i++) {
    const quem = i % 2 ? 'Hebe!u@falso.test' : 'Pazé!u@falso.test';
    const texto = i === 7 ? '\x01ACTION dança a mensagem 7\x01' : i === 9 ? '\x01VERSION\x01' : `mensagem ${i} de ${nome}`;
    (c.historico = c.historico || []).push({ time: new Date(base + i * 60e3).toISOString(), msgid: 'velha' + nome + i, prefixo: quem, cmd: 'PRIVMSG', texto });
  }
}

// Bot fixo no canal principal.
const bot = { nick: 'Satirzinho', user: 'bot', host: 'satirismo.org', conta: 'Satirzinho', away: '', caps: new Set(), enviar() {}, falso: true };
canal('#SATIRISMO.ORG').membros.set(min(bot.nick), { cli: bot, prefixo: '@' });
canal('#zoeira').membros.set(min(bot.nick), { cli: bot, prefixo: '@' });
canal('#satirismo-en').membros.set(min(bot.nick), { cli: bot, prefixo: '@' });

function prefixoDe(c) { return `${c.nick}!${c.user}@${c.host}`; }
function agora() { return new Date().toISOString(); }

function enviarCom(cli, linha) {
  if (cli.falso) return;
  // Linha que já vem com tags de cliente: junta com o time numa tag só.
  const tags = [];
  if (linha.startsWith('@')) { const i = linha.indexOf(' '); if (cli.caps.has('message-tags')) tags.push(linha.slice(1, i)); linha = linha.slice(i + 1); }
  if (cli.caps.has('server-time')) tags.unshift(`time=${agora()}`);
  cli.sock.write((tags.length ? `@${tags.join(';')} ` : '') + linha + '\r\n');
}

// Histórico do canal (igual o Ergo: guarda na memória e devolve no CHATHISTORY).
let seqMsg = 0;
function guardarHistorico(c, prefixo, cmd, texto) {
  (c.historico = c.historico || []).push({ time: agora(), msgid: 'falso' + (++seqMsg), prefixo, cmd, texto });
  if (c.historico.length > 200) c.historico.shift();
}

function paraCanal(c, linha, exceto, filtroCap) {
  // guarda PRIVMSG/NOTICE de canal no histórico
  const h = /^(?:@\S+ )?:(\S+) (PRIVMSG|NOTICE) (#\S+) :(.*)$/.exec(linha);
  if (h) guardarHistorico(c, h[1], h[2], h[4]);
  for (const { cli } of c.membros.values()) {
    if (cli === exceto) continue;
    if (filtroCap && !cli.caps.has(filtroCap)) continue;
    enviarCom(cli, linha);
  }
}

function vizinhos(cli) {
  const s = new Set();
  for (const c of canais.values()) if (c.membros.has(min(cli.nick))) for (const { cli: o } of c.membros.values()) if (o !== cli) s.add(o);
  return s;
}

function nickEmUso(nick, exceto) {
  if (min(nick) === min(bot.nick)) return true;
  for (const c of clientes) if (c !== exceto && c.registrado && min(c.nick) === min(nick)) return true;
  return false;
}

function botFala(c, texto, atraso = 600) {
  setTimeout(() => paraCanal(c, `:${prefixoDe(bot)} PRIVMSG ${c.nome} :${texto}`), atraso);
}

net.createServer((sock) => {
  const cli = { sock, nick: '*', user: 'u', host: 'falso.test', caps: new Set(), capNeg: false, registrado: false, conta: null, away: '', conectouEm: Date.now(), userOk: false };
  clientes.add(cli);
  cli.enviar = (l) => enviarCom(cli, l);
  const num = (n, ...resto) => cli.enviar(`:${SRV} ${n} ${cli.nick} ${resto.join(' ')}`);
  let buf = '';
  console.log('[+] conexão');

  function tentarRegistrar() {
    if (cli.registrado || cli.capNeg || !cli.userOk || !cli.nickPedido) return;
    let nick = cli.nickPedido;
    if (cli.conta && AMARRA) nick = cli.conta; // force-nick-equals-account
    if (!cli.conta && contas.has(min(nick))) { num('433', nick, ':O apelido já está em uso'); return; }
    if (nickEmUso(nick, cli)) { num('433', nick, ':O apelido já está em uso'); return; }
    cli.nick = nick;
    cli.registrado = true;
    num('001', `:Welcome to the FALSO IRC Network ${nick}`);
    num('005', 'CASEMAPPING=ascii CHANMODES=Ibe,k,fl,CEMRUimnstu CHANTYPES=# NETWORK=FALSO NICKLEN=32 PREFIX=(qaohv)~&@%+ LANGUAGE=2,en,pt-BR :are supported by this server');
    num('375', ':- MOTD');
    num('372', ':- Servidor FALSO de teste do SatirIRC');
    num('372', ':- Nada aqui é verdade, igual o noticiário');
    num('376', ':Fim do comando MOTD');
    console.log(`[=] ${nick} entrou${cli.conta ? ' logado' : ''}`);
  }

  function entrar(nome) {
    const c = canal(nome);
    if (c.membros.has(min(cli.nick))) return;
    const prefixo = c.membros.size === 0 ? '@' : '';
    c.membros.set(min(cli.nick), { cli, prefixo });
    for (const { cli: o } of c.membros.values()) {
      if (o.falso) continue;
      if (o.caps.has('extended-join')) enviarCom(o, `:${prefixoDe(cli)} JOIN ${c.nome} ${cli.conta || '*'} :SatirIRC`);
      else enviarCom(o, `:${prefixoDe(cli)} JOIN ${c.nome}`);
    }
    if (c.topico) num('332', c.nome, ':' + c.topico);
    const nomes = [...c.membros.values()].map((m) => m.prefixo + m.cli.nick).join(' ');
    num('353', '=', c.nome, ':' + nomes);
    num('366', c.nome, ':Fim de NAMES');
    if (min(c.nome) === '#satirismo.org') botFala(c, `Oi ${cli.nick}, bem-vinde! Digita !ajuda se tiver perdide.`);
  }

  function processar(linha) {
    const m = /^(?:@(\S+) )?(\S+)(?: (.*))?$/.exec(linha);
    if (!m) return;
    // Tags de cliente (+algo=valor) seguem junto pra quem pediu message-tags, igual o Ergo.
    const tagsCli = (m[1] || '').split(';').filter((x) => x.startsWith('+')).join(';');
    m.splice(1, 1);
    const cmd = m[1].toUpperCase();
    const resto = m[2] || '';
    const i = resto.indexOf(' :');
    const params = i >= 0 ? [...resto.slice(0, i).split(' ').filter(Boolean), resto.slice(i + 2)] : resto.split(' ').filter(Boolean);
    if (resto.startsWith(':')) { params.length = 0; params.push(resto.slice(1)); }

    switch (cmd) {
      case 'CAP':
        if (params[0] === 'LS') {
          cli.capNeg = true;
          cli.enviar(`:${SRV} CAP * LS * :account-notify account-tag away-notify cap-notify chghost draft/account-registration=before-connect extended-join`);
          cli.enviar(`:${SRV} CAP * LS :batch draft/chathistory invite-notify message-tags multi-prefix sasl=PLAIN server-time setname standard-replies`);
        } else if (params[0] === 'REQ') {
          for (const c of params[1].split(' ')) cli.caps.add(c);
          cli.enviar(`:${SRV} CAP ${cli.nick} ACK :${params[1]}`);
        } else if (params[0] === 'END') {
          cli.capNeg = false;
          tentarRegistrar();
        }
        break;
      case 'AUTHENTICATE':
        if (params[0] === 'PLAIN') cli.enviar('AUTHENTICATE +');
        else {
          const [, conta, senha] = Buffer.from(params[0], 'base64').toString('utf8').split('\0');
          if (contas.get(min(conta)) === senha) {
            cli.conta = conta;
            num('900', `${cli.nick}!u@h`, conta, `:Você está logado como ${conta}`);
            num('903', ':Autenticação SASL feita');
          } else {
            num('904', ':Falha na autenticação SASL');
          }
        }
        break;
      case 'NICK': {
        const novo = params[0];
        if (!cli.registrado) { cli.nickPedido = novo; tentarRegistrar(); break; }
        if (AMARRA && cli.conta && min(novo) !== min(cli.conta)) { num('400', 'NICK', ':You must use your account name as your nickname'); break; } // igual o Ergo de verdade
        if (contas.has(min(novo)) && min(novo) !== min(cli.conta || '')) { num('433', novo, ':O apelido já está em uso'); break; }
        if (nickEmUso(novo, cli)) { num('433', novo, ':O apelido já está em uso'); break; }
        const linhaNick = `:${prefixoDe(cli)} NICK ${novo}`;
        for (const o of vizinhos(cli)) enviarCom(o, linhaNick);
        cli.enviar(linhaNick);
        for (const c of canais.values()) {
          const mem = c.membros.get(min(cli.nick));
          if (mem) { c.membros.delete(min(cli.nick)); c.membros.set(min(novo), mem); }
        }
        cli.nick = novo;
        break;
      }
      case 'USER': cli.userOk = true; tentarRegistrar(); break;
      case 'PING': cli.enviar(`:${SRV} PONG ${SRV} :${params[0] || ''}`); break;
      case 'CHATHISTORY': {
        // Só o LATEST <alvo> * <n>, que é o que o SatirIRC usa.
        const [sub, alvo, , n] = params;
        const c = canais.get(min(alvo || ''));
        if (String(sub).toUpperCase() !== 'LATEST' || !c) { cli.enviar(`:${SRV} FAIL CHATHISTORY INVALID_TARGET ${alvo || '*'} :sem histórico`); break; }
        const id = 'h' + (++seqMsg);
        const lista = (c.historico || []).slice(-Math.min(Number(n) || 0, 1000));
        cli.sock.write(`:${SRV} BATCH +${id} chathistory ${c.nome}\r\n`);
        for (const x of lista) cli.sock.write(`@batch=${id};time=${x.time};msgid=${x.msgid} :${x.prefixo} ${x.cmd} ${c.nome} :${x.texto}\r\n`);
        cli.sock.write(`:${SRV} BATCH -${id}\r\n`);
        break;
      }
      case 'PONG': break;
      // LANGUAGE do Ergo: o app em inglês manda LANGUAGE en; daí os serviços respondem em inglês.
      case 'LANGUAGE': cli.idioma = min(params[0] || ''); (cli.langs = cli.langs || []).push(cli.idioma); num('687', cli.idioma, ':Language preferences have been set'); break;
      case 'EXTJWT': {
        // Igual o Ergo: token picado em pedaços de 200 com "*" no meio, pra testar a emenda.
        const tok = jwt(cli);
        const pedacos = tok.match(/.{1,200}/g);
        pedacos.forEach((p, i) => cli.enviar(`:${SRV} EXTJWT ${params[0] || '*'} * ${i < pedacos.length - 1 ? '* ' : ''}${p}`));
        break;
      }
      case 'REGISTER': {
        const senha = params[2];
        const conta = params[0] === '*' ? (cli.registrado ? cli.nick : cli.nickPedido) : params[0]; // before-connect: o nick ainda é o pedido
        if (cli.conta) { cli.enviar(`:${SRV} FAIL REGISTER ALREADY_AUTHENTICATED ${conta} :Você já está logado`); break; }
        if (contas.has(min(conta))) { cli.enviar(`:${SRV} FAIL REGISTER ACCOUNT_EXISTS ${conta} :Conta já existe`); break; }
        if (!senha || senha.length < 3) { cli.enviar(`:${SRV} FAIL REGISTER UNACCEPTABLE_PASSWORD ${conta} :Senha ruim`); break; }
        contas.set(min(conta), senha);
        cli.conta = conta;
        cli.enviar(`:${SRV} REGISTER SUCCESS ${conta} :Conta criada`);
        num('900', `${prefixoDe(cli)}`, conta, `:Você está logado como ${conta}`);
        console.log(`[*] conta criada: ${conta}`);
        break;
      }
      case 'JOIN': for (const n of params[0].split(',')) entrar(n.startsWith('#') ? n : '#' + n); break;
      case 'PART': {
        const c = canais.get(min(params[0]));
        if (!c || !c.membros.has(min(cli.nick))) { num('442', params[0], ':Você não está nesse canal'); break; }
        const l = `:${prefixoDe(cli)} PART ${c.nome}${params[1] ? ' :' + params[1] : ''}`;
        paraCanal(c, l);
        c.membros.delete(min(cli.nick));
        break;
      }
      case 'PRIVMSG': case 'NOTICE': {
        const [alvo, texto] = params;
        if (alvo.startsWith('#')) {
          const c = canais.get(min(alvo));
          if (!c) { num('403', alvo, ':Canal não existe'); break; }
          // +C (sem CTCP): o servidor barra /som e afins; /me passa.
          if ((c.modos || '').includes('C') && /^\x01(?!ACTION )/.test(texto)) { num('404', c.nome, ':Não pode mandar CTCP neste canal (+C)'); break; }
          paraCanal(c, `${tagsCli ? `@${tagsCli} ` : ''}:${prefixoDe(cli)} ${cmd} ${c.nome} :${texto}`, cli);
          // Pro teste da oferta de som: "!botsom arquivo url" faz o Satirzinho tocar um som com link.
          const bs = /^!botsom (\S+) (\S+)/.exec(texto);
          if (bs) setTimeout(() => paraCanal(c, `@+satirismo.org/som=${bs[2]} :${prefixoDe(bot)} PRIVMSG ${c.nome} :\x01SOUND ${bs[1]}\x01`), 300);
          if (/!ajuda/.test(texto)) botFala(c, 'Ajuda? Aqui? Hahaha.');
        } else if (min(alvo) === 'nickserv') {
          cli.enviar(`:NickServ!NickServ@services.falso NOTICE ${cli.nick} :${cli.idioma === 'en' ? 'Command received' : 'Comando recebido'}: ${texto.split(' ')[0]}`);
        } else if (min(alvo) === 'chanserv') {
          (cli.chanserv = cli.chanserv || []).push(texto);
          cli.enviar(`:ChanServ!ChanServ@services.falso NOTICE ${cli.nick} :${cli.idioma === 'en' ? 'Command received' : 'Comando recebido'}: ${texto}`);
        } else if (min(alvo) === min(bot.nick)) {
          setTimeout(() => cli.enviar(`:${prefixoDe(bot)} PRIVMSG ${cli.nick} :Não respondo PV. Sou bot, não terapeuta.`), 400);
        } else {
          const o = [...clientes].find((c) => c.registrado && min(c.nick) === min(alvo));
          if (!o) { num('401', alvo, ':Esse apelido não existe'); break; }
          // account-tag: quem tem conta vai marcado (a FServ usa pra "só quem tem conta").
          enviarCom(o, `${cli.conta && o.caps.has('account-tag') ? `@account=${cli.conta} ` : ''}:${prefixoDe(cli)} ${cmd} ${o.nick} :${texto}`);
          if (o.away && cmd === 'PRIVMSG') num('301', o.nick, ':' + o.away);
        }
        break;
      }
      case 'AWAY': {
        cli.away = params[0] || '';
        num(cli.away ? '306' : '305', cli.away ? ':Você está ausente' : ':Você voltou');
        const l = `:${prefixoDe(cli)} AWAY${cli.away ? ' :' + cli.away : ''}`;
        for (const o of vizinhos(cli)) if (o.caps.has('away-notify')) enviarCom(o, l);
        break;
      }
      case 'LIST': {
        const falta = ESPERA_LIST_MS - (Date.now() - cli.conectouEm);
        if (falta > 0) {
          cli.enviar(`:${SRV} NOTICE ${cli.nick} :This server requires that you wait 1m0s after connecting before you can use /LIST. You have ${(falta / 1000).toFixed(3)}s left.`);
          num('323', ':Fim de LIST');
          break;
        }
        num('321', 'Canal', ':Usuários  Nome');
        for (const c of canais.values()) num('322', c.nome, String(c.membros.size), ':' + c.topico);
        num('323', ':Fim de LIST');
        break;
      }
      case 'TOPIC': {
        const c = canais.get(min(params[0]));
        if (!c) break;
        if (params.length > 1) { c.topico = params[1]; paraCanal(c, `:${prefixoDe(cli)} TOPIC ${c.nome} :${c.topico}`); }
        else num('332', c.nome, ':' + c.topico);
        break;
      }
      case 'WHOIS': {
        const o = min(params[0]) === min(bot.nick) ? bot : [...clientes].find((c) => min(c.nick) === min(params[0]));
        if (!o) { num('401', params[0], ':Esse apelido não existe'); num('318', params[0], ':Fim do WHOIS'); break; }
        num('311', o.nick, o.user, o.host, '*', ':SatirIRC');
        if (o.conta) num('330', o.nick, o.conta, ':está logado como');
        num('317', o.nick, '125', '0', ':segundos parado');
        num('318', o.nick, ':Fim do WHOIS');
        break;
      }
      case 'MODE': {
        const c = canais.get(min(params[0] || ''));
        if (!c) break;
        c.modos ??= 'nt'; c.chave ??= ''; c.limite ??= ''; c.bans ??= [];
        if (params.length === 1) {
          const extra = [c.chave && 'k', c.limite && 'l'].filter(Boolean).join('');
          const args = [c.chave, c.limite].filter(Boolean);
          num('324', c.nome, '+' + c.modos + extra, ...args);
          break;
        }
        if (/^[+]?b$/.test(params[1]) && params.length === 2) {
          for (const b of c.bans) num('367', c.nome, b.mascara, b.por, String(b.quando));
          num('368', c.nome, ':Fim da lista de bans');
          break;
        }
        let sinal = '+'; let i = 2;
        for (const ch of params[1]) {
          if (ch === '+' || ch === '-') { sinal = ch; continue; }
          if (ch === 'b') { const m = params[i++]; if (sinal === '+') c.bans.push({ mascara: m, por: cli.nick, quando: Math.floor(Date.now() / 1000) }); else c.bans = c.bans.filter((x) => x.mascara !== m); }
          else if (ch === 'k') { if (sinal === '+') c.chave = params[i++]; else { c.chave = ''; if (params[i]) i++; } }
          else if (ch === 'l') { if (sinal === '+') c.limite = params[i++]; else c.limite = ''; }
          else if ('ovh'.includes(ch)) i++;
          else if (sinal === '+' && !c.modos.includes(ch)) c.modos += ch;
          else if (sinal === '-') c.modos = c.modos.replace(ch, '');
        }
        paraCanal(c, `:${prefixoDe(cli)} MODE ${params.slice(0, i).join(' ')}`);
        break;
      }
      case 'QUIT': {
        console.log(`[q] ${cli.nick} saiu: ${params[0] || ''}`);
        const l = `:${prefixoDe(cli)} QUIT :Quit: ${params[0] || ''}`;
        for (const o of vizinhos(cli)) enviarCom(o, l);
        cli.enviar(`ERROR :Quit: ${params[0] || ''}`);
        sock.end();
        break;
      }
      default:
        if (cli.registrado) num('421', cmd, ':Comando desconhecido');
    }
  }

  sock.setEncoding('utf8');
  sock.on('data', (d) => {
    buf += d;
    const ls = buf.split(/\r?\n/);
    buf = ls.pop();
    for (const l of ls) if (l) { console.log(`  ${cli.nick} >> ${l}`); processar(l); }
  });
  const sair = () => {
    clientes.delete(cli);
    for (const c of canais.values()) c.membros.delete(min(cli.nick));
    console.log(`[-] ${cli.nick} saiu`);
  };
  sock.on('close', sair);
  sock.on('error', () => {});
  cli.sock.write(`:${SRV} NOTICE * :Servidor FALSO de teste\r\n`);
}).listen(PORTA, '127.0.0.1', () => console.log(`servidor falso em 127.0.0.1:${PORTA}`));
