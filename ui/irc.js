// SatirIRC: o "motor" de IRC. Não sabe nada de tela; só fala o protocolo e
// solta eventos. O transporte (TLS pelo Electron, ou WebSocket numa versão web/iOS)
// é passado de fora, então este arquivo roda igual em qualquer lugar.
'use strict';

(function (global) {
  const Tx = (typeof window !== 'undefined' && window.Tx) || ((s, ...v) => (Array.isArray(s) && s.raw ? s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ''), '') : s));
  const SO = global.ponte && global.ponte.plataforma === 'mac' ? 'Mac' : 'Windows';
  const ESPACO_MSG = 350; // ms entre linhas seguidas
  const VERSAO = `SatirIRC ${(typeof window !== 'undefined' && window.ponte && window.ponte.versao) || '0.1b'} (${SO}) - o IRC do satirismo.org`;

  // ---------------------------------------------------------------- utilidades

  function parseLinha(linha) {
    const msg = { tags: {}, prefixo: null, nick: null, user: null, host: null, comando: '', params: [], bruta: linha };
    let i = 0;
    if (linha[0] === '@') {
      const fim = linha.indexOf(' ');
      for (const par of linha.slice(1, fim).split(';')) {
        const eq = par.indexOf('=');
        const k = eq < 0 ? par : par.slice(0, eq);
        const v = eq < 0 ? '' : par.slice(eq + 1)
          .replace(/\\:/g, ';').replace(/\\s/g, ' ').replace(/\\r/g, '\r').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
        msg.tags[k] = v;
      }
      i = fim + 1;
    }
    while (linha[i] === ' ') i++;
    if (linha[i] === ':') {
      const fim = linha.indexOf(' ', i);
      msg.prefixo = linha.slice(i + 1, fim);
      const m = /^([^!@]+)(?:!([^@]+))?(?:@(.+))?$/.exec(msg.prefixo);
      if (m) { msg.nick = m[1]; msg.user = m[2] || null; msg.host = m[3] || null; }
      i = fim + 1;
    }
    while (linha[i] === ' ') i++;
    const resto = linha.slice(i);
    const doisPontos = resto.indexOf(' :');
    const meio = doisPontos >= 0 ? resto.slice(0, doisPontos) : resto;
    const partes = meio.split(' ').filter(Boolean);
    msg.comando = (partes.shift() || '').toUpperCase();
    msg.params = partes;
    if (doisPontos >= 0) msg.params.push(resto.slice(doisPontos + 2));
    else if (resto.startsWith(':')) { msg.params = [resto.slice(1)]; }
    return msg;
  }

  const minusculo = (s) => String(s || '').toLowerCase(); // CASEMAPPING=ascii

  function base64Utf8(texto) {
    const bytes = new TextEncoder().encode(texto);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin);
  }

  function bytesUtf8(s) { return new TextEncoder().encode(s).length; }

  // Quebra mensagem comprida em pedaços que cabem numa linha IRC (≈400 bytes).
  function fatiar(texto, limite = 400) {
    const saida = [];
    let atual = '';
    for (const palavra of texto.split(/(\s+)/)) {
      if (bytesUtf8(atual + palavra) > limite) {
        if (atual.trim()) saida.push(atual);
        atual = '';
        let p = palavra;
        while (bytesUtf8(p) > limite) {
          let corte = limite;
          while (bytesUtf8(p.slice(0, corte)) > limite) corte--;
          saida.push(p.slice(0, corte));
          p = p.slice(corte);
        }
        atual = p.trimStart();
      } else {
        atual += palavra;
      }
    }
    if (atual.trim()) saida.push(atual);
    return saida.length ? saida : [''];
  }

  // ---------------------------------------------------------------- o cliente

  class ClienteIRC {
    constructor(transporte, servidor = {}) {
      this.t = transporte;
      this.servidor = servidor;
      this.ouvintes = {};
      this.limpar();
      this.t.aoReceber((l) => this.receber(l));
      this.t.aoMudarEstado((e) => this.mudouEstado(e));
    }

    limpar() {
      if (this.jwtPedido) this.fimJwt(null, Tx('a conexão caiu'));
      this.nick = '';
      this.conta = null;
      this.registrado = false;
      this.capsServidor = {};
      this.caps = new Set();
      this.lotes = new Map();   // BATCH aberto: id -> { tipo, alvo, msgs }
      this.capLsTerminou = false;
      this.esperandoSasl = false;
      this.senhaRecusada = false;
      this.isupport = { PREFIX: '(qaohv)~&@%+', CHANTYPES: '#', NICKLEN: '32' };
      this.canais = new Map();
      this.listaTemp = [];
      this.ausente = false;
      this.conectado = false;
      this.whoisTemp = null;
      clearTimeout(this.timerFila);
      this.filaMsg = [];
      this.timerFila = null;
      this.ultimaMsg = 0;
    }

    on(evento, fn) { (this.ouvintes[evento] ||= []).push(fn); return () => this.off(evento, fn); }
    off(evento, fn) { this.ouvintes[evento] = (this.ouvintes[evento] || []).filter((f) => f !== fn); }
    emitir(evento, dados) { for (const fn of this.ouvintes[evento] || []) { try { fn(dados); } catch (e) { console.error(evento, e); } } }

    enviar(linha) { this.emitir('bruto', { saida: true, linha }); this.t.enviar(linha); }

    // Mensagens de várias linhas (personagens, ASCII, macros) saem com um respiro
    // entre uma e outra. Coladas no mesmo milissegundo, o servidor carimba a mesma
    // hora em todas e quem lê pelo histórico (o IRC do site, por exemplo) recebe
    // fora de ordem. De quebra, o anti-flood do Ergo não engasga.
    enfileirar(fn) {
      this.filaMsg.push(fn);
      if (this.timerFila) return;
      const passo = () => {
        this.timerFila = null;
        const f = this.filaMsg.shift();
        if (!f) return;
        f();
        this.ultimaMsg = Date.now();
        if (this.filaMsg.length) this.timerFila = setTimeout(passo, ESPACO_MSG);
      };
      const espera = this.ultimaMsg + ESPACO_MSG - Date.now();
      if (espera <= 0) passo();
      else this.timerFila = setTimeout(passo, espera);
    }

    // Espera as mensagens da fila saírem. Macro e alias chamam isso entre um comando e outro:
    // JOIN/PART saem na hora, e sem esperar o "/me tchau | /part" saía o PART antes do /me
    // (o /me chegava num canal onde você já não estava).
    async esperarFila(maxMs = 15000) {
      const fim = Date.now() + maxMs;
      while ((this.filaMsg.length || this.timerFila) && Date.now() < fim) await new Promise((r) => setTimeout(r, 25));
    }

    // --- conexão
    // Opções de nerd (todas opcionais):
    //   usuario: o "ident" do USER; senhaServidor: vai no PASS antes de tudo;
    //   conta: nome da conta pro SASL/NickServ (padrão: o apelido);
    //   login: 'auto' (SASL se a rede tiver, senão NickServ), 'sasl', 'nickserv' ou 'nenhum'.
    async conectar({ nick, senha, nomeReal, usuario, senhaServidor, conta, login }) {
      this.limpar();
      this.nickDesejado = nick;
      this.senha = senha || null;
      this.nomeReal = nomeReal || Tx('Fã do Satirismo (SatirIRC)');
      this.usuario = (usuario || 'satiri').replace(/[^\w.-]/g, '').slice(0, 20) || 'satiri';
      this.senhaServidor = senhaServidor || null;
      this.contaLogin = conta || null;
      this.modoLogin = login || 'auto';
      this.saindoDeVez = false;
      this.emitir('estado', { estado: 'conectando' });
      await this.t.conectar(this.servidor);
    }

    sair(mensagem = Tx('SatirIRC: fui, mas volto pior')) {
      this.saindoDeVez = true;
      if (this.conectado) this.enviar('QUIT :' + mensagem);
      setTimeout(() => this.t.desconectar(), 400);
    }

    mudouEstado(e) {
      if (e.estado === 'conectado') {
        this.conectado = true;
        this.emitir('estado', { estado: 'negociando', servidor: e.servidor });
        this.enviar('CAP LS 302');
        if (this.senhaServidor) this.enviar('PASS :' + this.senhaServidor);
        this.enviar('NICK ' + this.nickDesejado);
        this.enviar(`USER ${this.usuario} 0 * :${this.nomeReal}`);
      } else if (e.estado === 'desconectado') {
        const estava = this.conectado;
        this.conectado = false;
        this.registrado = false;
        this.emitir('estado', { estado: 'desconectado', motivo: e.motivo, estava, deVez: this.saindoDeVez });
      }
    }

    ehCanal(alvo) { return !!alvo && this.isupport.CHANTYPES.includes(alvo[0]); }
    souEu(nick) { return minusculo(nick) === minusculo(this.nick); }

    prefixos() {
      const m = /^\(([^)]*)\)(.*)$/.exec(this.isupport.PREFIX || '');
      return m ? { modos: m[1], simbolos: m[2] } : { modos: 'ov', simbolos: '@+' };
    }

    canal(nome, criar = false) {
      const k = minusculo(nome);
      if (!this.canais.has(k) && criar) this.canais.set(k, { nome, nicks: new Map(), topico: '', topicoPor: '', modos: '', chave: '', limite: '', bans: [] });
      return this.canais.get(k);
    }

    // --- recebendo
    receber(linha) {
      this.emitir('bruto', { saida: false, linha });
      const m = parseLinha(linha);
      const tempo = m.tags.time ? new Date(m.tags.time) : new Date();
      const p = m.params;
      // Mensagem de um lote de histórico (CHATHISTORY): só junta, não vira mensagem "ao vivo"
      // (sem bip, sem notificação, sem responder CTCP de ontem).
      const lote = m.tags.batch && this.lotes.get(m.tags.batch);
      if (lote) {
        if (lote.tipo === 'chathistory' && (m.comando === 'PRIVMSG' || m.comando === 'NOTICE')) {
          this.coletor = lote.msgs;
          try { this.mensagemRecebida(m, p, tempo, m.comando === 'PRIVMSG' ? 'privmsg' : 'notice'); } finally { this.coletor = null; }
        }
        if (lote.tipo === 'chathistory' || m.comando !== 'BATCH') return;
      }
      const fn = this['cmd_' + m.comando];
      if (fn) return fn.call(this, m, p, tempo);
      if (/^\d{3}$/.test(m.comando)) return this.numerico(m, p, tempo);
      this.emitir('status', { texto: p.slice(1).join(' ') || linha, tempo });
    }

    cmd_PING(m, p) { this.enviar('PONG :' + (p[0] || '')); }

    cmd_ERROR(m, p, tempo) { this.emitir('status', { texto: Tx('Servidor: ') + (p[0] || ''), tempo, tipo: 'erro' }); }

    cmd_CAP(m, p) {
      const sub = (p[1] || '').toUpperCase();
      if (sub === 'LS') {
        const continua = p[2] === '*';
        const lista = continua ? p[3] : p[2];
        for (const item of (lista || '').split(' ').filter(Boolean)) {
          const eq = item.indexOf('=');
          this.capsServidor[eq < 0 ? item : item.slice(0, eq)] = eq < 0 ? true : item.slice(eq + 1);
        }
        if (continua) return;
        const queremos = ['sasl', 'server-time', 'message-tags', 'account-tag', 'away-notify', 'account-notify',
          'extended-join', 'multi-prefix', 'invite-notify', 'cap-notify', 'chghost',
          'draft/account-registration', 'standard-replies', 'setname', 'batch', 'draft/chathistory', 'chathistory']
          .filter((c) => c in this.capsServidor)
          .filter((c) => c !== 'sasl' || (this.senha && !['nickserv', 'nenhum'].includes(this.modoLogin)));
        if (queremos.length) this.enviar('CAP REQ :' + queremos.join(' '));
        else this.enviar('CAP END');
      } else if (sub === 'ACK') {
        for (const c of (p[2] || '').split(' ').filter(Boolean)) {
          if (c.startsWith('-')) this.caps.delete(c.slice(1)); else this.caps.add(c);
        }
        if (this.registrado) return;
        if (this.caps.has('sasl') && this.senha && !['nickserv', 'nenhum'].includes(this.modoLogin)) {
          this.esperandoSasl = true;
          this.enviar('AUTHENTICATE PLAIN');
        } else {
          this.enviar('CAP END');
        }
      } else if (sub === 'NAK') {
        if (!this.registrado) this.enviar('CAP END');
      } else if (sub === 'NEW') {
        // cap-notify: ignora, o que interessa já foi pedido
      } else if (sub === 'DEL') {
        for (const c of (p[2] || '').split(' ')) this.caps.delete(c);
      }
    }

    cmd_AUTHENTICATE(m, p) {
      if (p[0] === '+' && this.esperandoSasl) {
        const conta = this.contaLogin || this.nickDesejado;
        this.enviar('AUTHENTICATE ' + base64Utf8(conta + '\0' + conta + '\0' + this.senha));
      }
    }

    // --- mensagens
    cmd_PRIVMSG(m, p, tempo) { this.mensagemRecebida(m, p, tempo, 'privmsg'); }
    cmd_NOTICE(m, p, tempo) { this.mensagemRecebida(m, p, tempo, 'notice'); }

    mensagemRecebida(m, p, tempo, tipo) {
      const alvo = p[0];
      let texto = p[1] || '';
      const de = m.nick || m.prefixo || '';
      const ctcp = /^\x01([^ \x01]+) ?([^\x01]*)\x01?$/.exec(texto);
      if (ctcp && this.coletor && ctcp[1].toUpperCase() !== 'ACTION') return;
      if (ctcp) {
        const cmd = ctcp[1].toUpperCase();
        if (cmd === 'ACTION') { tipo = 'acao'; texto = ctcp[2]; }
        else if (cmd === 'SOUND' && tipo === 'privmsg') {
          // O /sound do mIRC: quem tem o mesmo arquivo ouve junto.
          const [arquivo, ...resto] = ctcp[2].split(' ');
          const limpo = alvo.replace(/^[~&@%+]+/, '');
          // +satirismo.org/som: link do arquivo no satirismo.org/arq, pra quem não tem o som baixar.
          const url = (m.tags && m.tags['+satirismo.org/som']) || null;
          return this.emitir('som', { de, alvo, arquivo, url, texto: resto.join(' '), tempo, proprio: this.souEu(de), canal: this.ehCanal(limpo) ? limpo : null });
        }
        else if (cmd === 'SATIGAME' && tipo === 'privmsg' && this.souEu(alvo) && !this.souEu(de)) {
          return this.emitir('satigame', { de, texto: ctcp[2], tempo });
        }
        else if (cmd === 'SATIRP2P' && !this.ehCanal(alvo.replace(/^[~&@%+]+/, ''))) {
          // Combinação de transferência direta (ui/p2p.js). Nunca aparece na conversa.
          return this.emitir('p2p', { de, texto: ctcp[2], tempo });
        }
        else if (cmd === 'SATIRFSERV' && tipo === 'privmsg' && !this.ehCanal(alvo.replace(/^[~&@%+]+/, ''))) {
          // FServ (ui/fserv.js). A conta vem do servidor (account-tag): não dá pra fingir.
          return this.emitir('fserv', { de, conta: (m.tags && m.tags.account) || null, texto: ctcp[2], tempo });
        }
        else if (tipo === 'privmsg') {
          if (cmd === 'VERSION') this.enviar(`NOTICE ${de} :\x01VERSION ${VERSAO}\x01`);
          else if (cmd === 'PING') this.enviar(`NOTICE ${de} :\x01PING ${ctcp[2]}\x01`);
          else if (cmd === 'TIME') this.enviar(`NOTICE ${de} :\x01TIME ${new Date().toString()}\x01`);
          this.emitir('status', { texto: Tx`${de} te mandou um CTCP ${cmd}`, tempo });
          return;
        } else {
          this.emitir('status', { texto: Tx`Resposta CTCP ${cmd} de ${de}: ${ctcp[2]}`, tempo });
          return;
        }
      }
      const doServidor = !m.user && (!m.nick || m.nick.includes('.'));
      const dados = {
        tipo, de, alvo, texto, tempo, tags: m.tags,
        proprio: this.souEu(de),
        canal: this.ehCanal(alvo.replace(/^[~&@%+]+/, '')) ? alvo.replace(/^[~&@%+]+/, '') : null,
        doServidor,
        conta: m.tags.account || null,
      };
      if (this.coletor) { this.coletor.push(dados); return; }
      this.emitir('msg', dados);
    }

    // --- histórico do canal (IRCv3 chathistory; o Ergo guarda na memória)
    temHistorico() { return this.caps.has('draft/chathistory') || this.caps.has('chathistory'); }
    pedirHistorico(canal, quantas) {
      if (!this.temHistorico() || !this.caps.has('batch') || !(quantas > 0)) return false;
      this.enviar(`CHATHISTORY LATEST ${canal} * ${Math.min(100, Math.floor(quantas))}`);
      return true;
    }
    cmd_BATCH(m, p) {
      const ref = p[0] || '';
      if (ref.startsWith('+')) {
        const tipo = String(p[1] || '').toLowerCase().replace(/^draft\//, '');
        this.lotes.set(ref.slice(1), { tipo, alvo: p[2] || '', msgs: [] });
      } else if (ref.startsWith('-')) {
        const lote = this.lotes.get(ref.slice(1));
        this.lotes.delete(ref.slice(1));
        if (lote && lote.tipo === 'chathistory' && this.ehCanal(lote.alvo)) this.emitir('historico', { canal: lote.alvo, msgs: lote.msgs });
      }
    }

    // --- canais e gente
    cmd_JOIN(m, p, tempo) {
      const nome = p[0];
      const c = this.canal(nome, true);
      if (this.souEu(m.nick)) {
        c.nome = nome;
        c.nicks.clear();
        this.emitir('entrei', { canal: nome, tempo });
      }
      c.nicks.set(minusculo(m.nick), { nick: m.nick, prefixos: '', ausente: false, conta: p[1] && p[1] !== '*' ? p[1] : null });
      this.emitir('entrou', { canal: nome, nick: m.nick, host: m.host, tempo, conta: p[1] && p[1] !== '*' ? p[1] : null });
    }

    cmd_PART(m, p, tempo) {
      const c = this.canal(p[0]);
      if (this.souEu(m.nick)) this.canais.delete(minusculo(p[0]));
      else if (c) c.nicks.delete(minusculo(m.nick));
      this.emitir('saiu', { canal: p[0], nick: m.nick, motivo: p[1] || '', tempo, eu: this.souEu(m.nick) });
    }

    cmd_KICK(m, p, tempo) {
      const c = this.canal(p[0]);
      const eu = this.souEu(p[1]);
      if (eu) this.canais.delete(minusculo(p[0]));
      else if (c) c.nicks.delete(minusculo(p[1]));
      this.emitir('chutado', { canal: p[0], nick: p[1], por: m.nick, motivo: p[2] || '', tempo, eu });
    }

    cmd_QUIT(m, p, tempo) {
      const canais = [];
      for (const c of this.canais.values()) {
        if (c.nicks.delete(minusculo(m.nick))) canais.push(c.nome);
      }
      this.emitir('quitou', { nick: m.nick, motivo: p[0] || '', canais, tempo });
    }

    cmd_NICK(m, p, tempo) {
      const velho = m.nick;
      const novo = p[0];
      const canais = [];
      for (const c of this.canais.values()) {
        const info = c.nicks.get(minusculo(velho));
        if (info) {
          c.nicks.delete(minusculo(velho));
          info.nick = novo;
          c.nicks.set(minusculo(novo), info);
          canais.push(c.nome);
        }
      }
      const eu = this.souEu(velho);
      if (eu) this.nick = novo;
      this.emitir('nick', { velho, novo, canais, eu, tempo });
    }

    cmd_TOPIC(m, p, tempo) {
      const c = this.canal(p[0], true);
      c.topico = p[1] || '';
      c.topicoPor = m.nick;
      this.emitir('topico', { canal: p[0], topico: c.topico, por: m.nick, tempo, mudou: true });
    }

    cmd_MODE(m, p, tempo) {
      const alvo = p[0];
      if (!this.ehCanal(alvo)) { this.emitir('status', { texto: Tx`Seus modos: ${p.slice(1).join(' ')}`, tempo }); return; }
      const c = this.canal(alvo, true);
      const { modos: modosPrefixo, simbolos } = this.prefixos();
      const chanmodes = (this.isupport.CHANMODES || 'Ibe,k,fl,imnst').split(',');
      let sinal = '+';
      let arg = 2;
      for (const ch of p[1] || '') {
        if (ch === '+' || ch === '-') { sinal = ch; continue; }
        const idx = modosPrefixo.indexOf(ch);
        if (idx >= 0) {
          const quem = p[arg++];
          const info = c.nicks.get(minusculo(quem));
          if (info) {
            const s = simbolos[idx];
            info.prefixos = sinal === '+'
              ? [...new Set((info.prefixos + s).split(''))].sort((a, b) => simbolos.indexOf(a) - simbolos.indexOf(b)).join('')
              : info.prefixos.replace(s, '');
          }
        } else if (chanmodes[0].includes(ch)) {
          const mascara = p[arg++];
          if (ch === 'b') c.bans = sinal === '+' ? [...c.bans.filter((b) => b.mascara !== mascara), { mascara, por: m.nick, quando: Date.now() / 1000 }] : c.bans.filter((b) => b.mascara !== mascara);
        } else if (chanmodes[1].includes(ch) || (chanmodes[2].includes(ch) && sinal === '+')) {
          const v = p[arg++] || '';
          if (ch === 'k') c.chave = sinal === '+' ? v : '';
          if (ch === 'l') c.limite = sinal === '+' ? v : '';
        } else if (chanmodes[2].includes(ch)) {
          if (ch === 'l') c.limite = '';
        } else {
          c.modos = sinal === '+' ? (c.modos.includes(ch) ? c.modos : c.modos + ch) : c.modos.replace(ch, '');
        }
      }
      this.emitir('modo', { canal: alvo, por: m.nick || m.prefixo, modos: p.slice(1).join(' '), tempo });
    }

    cmd_AWAY(m, p) {
      for (const c of this.canais.values()) {
        const info = c.nicks.get(minusculo(m.nick));
        if (info) info.ausente = p.length > 0 && p[0] !== '';
      }
      this.emitir('ausencia', { nick: m.nick, ausente: p.length > 0 && p[0] !== '', motivo: p[0] || '' });
    }

    cmd_ACCOUNT(m, p) {
      for (const c of this.canais.values()) {
        const info = c.nicks.get(minusculo(m.nick));
        if (info) info.conta = p[0] === '*' ? null : p[0];
      }
    }

    cmd_CHGHOST() {}
    cmd_SETNAME() {}

    cmd_INVITE(m, p, tempo) { this.emitir('convite', { de: m.nick, canal: p[1], tempo }); }

    // --- registro de conta (draft/account-registration)
    cmd_REGISTER(m, p, tempo) {
      const sub = p[0];
      if (sub === 'SUCCESS') this.emitir('registro', { ok: true, conta: p[1], texto: p[2] || '', tempo });
      else if (sub === 'VERIFICATION_REQUIRED') this.emitir('registro', { ok: false, codigo: 'VERIFICACAO', texto: p[2] || '', tempo });
    }

    // --- EXTJWT: o servidor assina "este nick está nesta conta" (pro serviço de arquivos).
    // Resposta: EXTJWT <alvo> <serviço> [*] <token>; token comprido vem picado, com "*".
    pedirJwt() {
      if (this.jwtPedido) return this.jwtPedido.promessa;
      let ok, falha;
      const promessa = new Promise((a, b) => { ok = a; falha = b; });
      const timer = setTimeout(() => this.fimJwt(null, Tx('o servidor não respondeu o EXTJWT')), 15000);
      this.jwtPedido = { promessa, ok, falha, timer, partes: [] };
      this.enviar('EXTJWT *');
      return promessa;
    }
    fimJwt(token, erro) {
      const j = this.jwtPedido;
      if (!j) return;
      this.jwtPedido = null;
      clearTimeout(j.timer);
      if (token) j.ok(token); else j.falha(new Error(erro || Tx('sem token')));
    }
    cmd_EXTJWT(m, p) {
      if (!this.jwtPedido) return;
      if (p.length >= 4 && p[2] === '*') this.jwtPedido.partes.push(p[3]);
      else this.fimJwt(this.jwtPedido.partes.join('') + p[p.length - 1]);
    }

    cmd_FAIL(m, p, tempo) {
      const [cmd, codigo] = p;
      const texto = p[p.length - 1];
      if (cmd === 'REGISTER') return this.emitir('registro', { ok: false, codigo, texto, tempo });
      if (cmd === 'EXTJWT' && this.jwtPedido) return this.fimJwt(null, texto);
      if (cmd === 'CHATHISTORY') return;   // canal sem histórico ou sem permissão: segue sem
      this.emitir('erro', { comando: cmd, codigo, texto, tempo });
    }
    cmd_WARN(m, p, tempo) { this.emitir('status', { texto: p[p.length - 1], tempo }); }
    cmd_NOTE(m, p, tempo) { this.emitir('status', { texto: p[p.length - 1], tempo }); }

    // --- numéricos
    numerico(m, p, tempo) {
      const n = m.comando;
      const texto = p[p.length - 1];
      switch (n) {
        case '001':
          this.registrado = true;
          this.nick = p[0];
          this.emitir('registrado', { nick: p[0], tempo });
          break;
        case '005':
          for (const tok of p.slice(1, -1)) {
            const eq = tok.indexOf('=');
            if (eq < 0) this.isupport[tok] = true; else this.isupport[tok.slice(0, eq)] = tok.slice(eq + 1);
          }
          break;
        case '900':
          this.conta = p[2];
          this.emitir('logado', { conta: p[2], tempo });
          break;
        case '901':
          this.conta = null;
          this.emitir('logado', { conta: null, tempo });
          break;
        case '903':
          this.esperandoSasl = false;
          if (!this.registrado) this.enviar('CAP END');
          break;
        case '902': case '904': case '905': case '906': case '907':
          if (!this.esperandoSasl) break;
          this.esperandoSasl = false;
          this.senhaRecusada = true;
          this.emitir('senha-errada', { texto, tempo });
          if (!this.registrado) this.enviar('CAP END');
          break;
        case '908':
          break;
        case '432': case '433': case '436': case '437':
          if (!this.registrado) {
            this.emitir('nick-recusado', { nick: p[1], texto, codigo: n, antesDeEntrar: true, tempo });
          } else {
            this.emitir('nick-recusado', { nick: p[1], texto, codigo: n, antesDeEntrar: false, tempo });
          }
          break;
        case '375': this.motd = []; break;
        case '372': (this.motd ||= []).push(texto.replace(/^- ?/, '')); break;
        case '376': case '422':
          this.emitir('motd', { linhas: this.motd || [], tempo });
          this.emitir('pronto', { tempo });
          break;
        case '332': {
          const c = this.canal(p[1], true);
          c.topico = texto;
          this.emitir('topico', { canal: p[1], topico: texto, tempo, mudou: false });
          break;
        }
        case '333': {
          const c = this.canal(p[1], true);
          c.topicoPor = (p[2] || '').split('!')[0];
          break;
        }
        case '331': break;
        case '324': {
          const c = this.canal(p[1], true);
          const letras = (p[2] || '').replace(/^\+/, '');
          const args = p.slice(3);
          c.modos = letras.replace(/[kl]/g, '');
          c.chave = ''; c.limite = '';
          for (const l of letras) if (l === 'k' || l === 'l') { const v = args.shift() || ''; if (l === 'k') c.chave = v; else c.limite = v; }
          this.emitir('modos-canal', { canal: p[1] });
          break;
        }
        case '329': break;
        case '367': {
          const c = this.canal(p[1], true);
          (c.bansTemp ||= []).push({ mascara: p[2], por: (p[3] || '').split('!')[0], quando: Number(p[4]) || 0 });
          break;
        }
        case '368': {
          const c = this.canal(p[1], true);
          c.bans = c.bansTemp || [];
          c.bansTemp = [];
          this.emitir('lista-ban', { canal: p[1], bans: c.bans });
          break;
        }
        case '353': {
          const c = this.canal(p[2], true);
          const { simbolos } = this.prefixos();
          for (const item of texto.split(' ').filter(Boolean)) {
            let i = 0;
            while (i < item.length && simbolos.includes(item[i])) i++;
            const nick = item.slice(i).split('!')[0];
            const velho = c.nicks.get(minusculo(nick));
            c.nicks.set(minusculo(nick), { nick, prefixos: item.slice(0, i), ausente: velho ? velho.ausente : false, conta: velho ? velho.conta : null });
          }
          break;
        }
        case '366': this.emitir('nomes', { canal: p[1] }); break;
        case '321': this.listaTemp = []; break;
        case '322': this.listaTemp.push({ canal: p[1], pessoas: Number(p[2]) || 0, topico: texto }); break;
        case '323': this.emitir('lista', { canais: this.listaTemp, tempo }); this.listaTemp = []; break;
        case '305': this.ausente = false; this.emitir('eu-ausente', { ausente: false }); break;
        case '306': this.ausente = true; this.emitir('eu-ausente', { ausente: true }); break;
        case '301': this.emitir('ele-ausente', { nick: p[1], motivo: texto, tempo }); break;
        case '311': this.whoisTemp = { nick: p[1], user: p[2], host: p[3], nome: texto, linhas: [] }; break;
        case '312': case '313': case '317': case '319': case '330': case '338': case '378': case '379': case '671': case '276': case '320':
          if (this.whoisTemp) {
            if (n === '317') this.whoisTemp.ocioso = Number(p[2]) || 0;
            else if (n === '319') this.whoisTemp.canais = texto;
            else if (n === '330') this.whoisTemp.conta = p[2];
            else if (n === '312') this.whoisTemp.servidor = p[2];
            else this.whoisTemp.linhas.push(texto);
          }
          break;
        case '318':
          if (this.whoisTemp) this.emitir('whois', { ...this.whoisTemp, tempo });
          this.whoisTemp = null;
          break;
        case '401': case '402': case '403': case '404': case '405': case '406': case '411': case '412':
        case '421': if (p[1] === 'EXTJWT' && this.jwtPedido) { this.fimJwt(null, Tx('este servidor não tem EXTJWT')); break; }
        // fallthrough
        case '441': case '442': case '443': case '461': case '471': case '473': case '474':
        case '475': case '477': case '478': case '481': case '482': case '484': case '485': case '489':
          this.emitir('erro', { codigo: n, alvo: p.length > 2 ? p[1] : '', texto, tempo });
          break;
        case '687': break; // LANGUAGE aceito (o app em inglês pede); não precisa aparecer
        default:
          if (Number(n) >= 400 && Number(n) < 600) this.emitir('erro', { codigo: n, alvo: p.length > 2 ? p[1] : '', texto, tempo });
          else this.emitir('status', { texto: p.slice(1).join(' '), tempo, numerico: n });
      }
    }

    // ---------------------------------------------------------------- ações

    mensagem(alvo, texto, tipo = 'privmsg') {
      for (const linha of String(texto).split(/\r?\n/)) {
        if (!linha) continue;
        for (const pedaco of fatiar(linha)) this.enfileirar(() => {
          if (tipo === 'acao') this.enviar(`PRIVMSG ${alvo} :\x01ACTION ${pedaco}\x01`);
          else if (tipo === 'notice') this.enviar(`NOTICE ${alvo} :${pedaco}`);
          else this.enviar(`PRIVMSG ${alvo} :${pedaco}`);
          this.emitir('msg', {
            tipo, de: this.nick, alvo, texto: pedaco, tempo: new Date(), tags: {}, proprio: true,
            canal: this.ehCanal(alvo) ? alvo : null, doServidor: false,
          });
        });
      }
    }
    acao(alvo, texto) { this.mensagem(alvo, texto, 'acao'); }
    entrar(canal, chave) { this.enviar(`JOIN ${canal}${chave ? ' ' + chave : ''}`); }
    sairCanal(canal, motivo) { this.enviar(`PART ${canal}${motivo ? ' :' + motivo : ''}`); }
    trocarNick(nick) { this.enviar('NICK ' + nick); }
    ficarAusente(motivo) { this.enviar('AWAY :' + (motivo || 'ausente')); }
    voltar() { this.enviar('AWAY'); }
    listar() { this.enviar('LIST'); }
    whois(nick) { this.enviar(`WHOIS ${nick}`); }
    topico(canal, texto) { this.enviar(texto == null ? `TOPIC ${canal}` : `TOPIC ${canal} :${texto}`); }

    // Registra o nick atual como conta. Com o cap do Ergo é um comando só, sem e-mail.
    registrarConta(senha) {
      if (this.caps.has('draft/account-registration')) {
        this.enviar(`REGISTER * * ${senha}`);
      } else {
        this.enviar(`PRIVMSG NickServ :REGISTER ${senha}`);
      }
    }

    // Login depois de conectado (quando entrou sem senha e a pessoa lembrou).
    identificar(senha, conta) { this.enviar(`PRIVMSG NickServ :IDENTIFY ${conta || this.contaLogin || this.nick} ${senha}`); }
    // Depois de entrar: se não rolou SASL e tem senha, tenta o NickServ.
    precisaIdentificar() {
      if (!this.senha || this.conta || this.modoLogin === 'nenhum' || this.modoLogin === 'sasl') return false;
      return this.modoLogin === 'nickserv' || !this.caps.has('sasl');
    }
  }

  // ---------------------------------------------------------------- transportes

  // Electron: o socket TLS mora no processo principal (window.ponte.irc).
  // Cada rede tem um id; o processo principal mantém um socket por id.
  function transporteElectron(id) {
    const ponte = global.ponte.irc;
    return {
      conectar: (servidor) => ponte.conectar(id, servidor),
      enviar: (l) => ponte.enviar(id, l),
      desconectar: () => ponte.desconectar(id),
      aoReceber: (f) => ponte.aoReceber((d) => { if (d.id === id) f(d.linha); }),
      aoMudarEstado: (f) => ponte.aoMudarEstado((d) => { if (d.id === id) f(d); }),
    };
  }

  // Web/iOS: o Ergo fala IRC por WebSocket (uma linha por quadro de texto).
  function transporteWebSocket(url) {
    let ws = null;
    const recebe = [];
    const estado = [];
    return {
      conectar() {
        if (ws) { try { ws.close(); } catch {} }
        ws = new WebSocket(url);
        const este = ws;
        ws.onopen = () => estado.forEach((f) => f({ estado: 'conectado', servidor: new URL(url).host }));
        ws.onmessage = (e) => String(e.data).split(/\r?\n/).filter(Boolean).forEach((l) => recebe.forEach((f) => f(l)));
        ws.onclose = () => { if (ws === este) { ws = null; estado.forEach((f) => f({ estado: 'desconectado', motivo: Tx('a conexão caiu') })); } };
        return Promise.resolve();
      },
      enviar(l) { if (ws && ws.readyState === 1) ws.send(l); },
      desconectar() { if (ws) ws.close(); },
      aoReceber(f) { recebe.push(f); },
      aoMudarEstado(f) { estado.push(f); },
    };
  }

  global.SatirIRC = { ClienteIRC, parseLinha, fatiar, minusculo, transporteElectron, transporteWebSocket, VERSAO };
})(typeof window !== 'undefined' ? window : globalThis);
