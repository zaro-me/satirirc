// FServ: a pasta que cada um compartilha, servida do próprio computador (o "fserv" do mIRC, sem
// abrir porta nenhuma e sem o servidor do Satirismo guardar um byte).
//
// A lista vai pelo IRC, em CTCP privado (só nomes e tamanhos, que o servidor repassa e esquece).
// O arquivo vai pelo P2P (ui/p2p.js), e só depois que o dono aprova: a conexão direta mostra o
// IP público de um pro outro, então olhar a pasta não mostra IP de ninguém.
//
//   LISTA <id> <página> <caminho>          quem visita: "me mostra essa pasta"
//   ITENS <id> <i> <n> <pág>/<págs> <total> <grandes> <itens...>
//                                          o dono, em pedaços. Item: d:<nome> (pasta) ou f:<bytes>:<nome>
//   PEGA <id> <caminho>                    quem visita: "quero esse". O <id> vira o id da transferência
//   NEGADO <id> <motivo>                   o dono: desligada, conta, canal, limite, ocupada, naoexiste, recusou, expirou
//
// Nome e caminho vão com encodeURIComponent (sem espaço; o "/" do caminho vira %2F dentro do nome).
// Quando o dono aprova, ele manda a OFERTA de sempre do P2P com o mesmo <id>; do lado de quem pediu
// o app aceita sozinho, porque foi ele que pediu (confere quem mandou, o id e o tamanho).
(function (global) {
  'use strict';
  const Tx = (typeof window !== 'undefined' && window.Tx) || ((s, ...v) => (Array.isArray(s) && s.raw ? s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ''), '') : s));

  const ID_OK = /^[a-z0-9]{10}$/;
  const PEDACO_IRC = 300;               // caracteres de itens por mensagem de IRC
  const POR_PAGINA = 100;               // itens por página (a pasta mostra até 300)
  const MAX_PARTES = 40;
  const ESPERA_LISTA = 25000;           // quem visita espera a lista 25 s
  const ESPERA_APROVAR = 10 * 60000;    // o dono tem 10 min pra aprovar um pedido
  const ESPERA_OFERTA = 15 * 60000;     // quem pediu aceita sozinho a oferta por 15 min
  const LISTAS_POR_MINUTO = 10;         // LISTA + PEGA da mesma pessoa
  const LISTAS_POR_MINUTO_TOTAL = 20;   // somando todo mundo
  const PEDIDOS_POR_NICK = 3;           // esperando aprovação ou na fila
  const PEDIDOS_TOTAL = 10;
  const ENVIOS_AO_MESMO_TEMPO = 3;      // e no máximo 1 por pessoa
  const MS_POR_LINHA = 400;             // o IRC solta uma linha a cada ~350 ms

  const enc = (s) => encodeURIComponent(s);
  const dec = (s) => { try { return decodeURIComponent(s); } catch { return null; } };
  // Caminho que vem de fora (do lado de quem visita, só pra mostrar e pedir de volta).
  const caminhoLimpo = (c) => String(c || '').split('/').filter((x) => x && x !== '.' && x !== '..').join('/');

  // mandar(rede, nick, texto): manda o CTCP. evento(tipo, dados): avisa a tela.
  // disco: window.ponte.fserv. p2p: o objeto do ui/p2p.js. regras(rede, nick, conta) -> '' ou motivo.
  // opcoes() -> { sozinho, maxBytes }.
  function criar({ mandar, evento, disco, p2p, regras, opcoes, limparNome, novoId }) {
    const avisar = (tipo, d) => { try { evento(tipo, d); } catch (e) { console.error('fserv', e); } };
    const agora = () => Date.now();
    const quem = (rede, nick) => rede + ' ' + String(nick).toLowerCase();

    // =========================================================== lado de quem compartilha
    const pedidos = new Map();         // id -> { id, rede, nick, caminho, nome, tamanho, h, estado }
    const listasRecentes = new Map();  // quem -> horários
    let listasTotal = [];
    let ocupadaAte = 0, ocupadaCom = '';   // mandando lista pra alguém: os outros esperam a vez

    function podeResponder(rede, nick) {
      const t = agora();
      listasTotal = listasTotal.filter((x) => t - x < 60000);
      if (listasTotal.length >= LISTAS_POR_MINUTO_TOTAL) return false;
      if (listasRecentes.size > 500) listasRecentes.clear();
      const k = quem(rede, nick);
      const vezes = (listasRecentes.get(k) || []).filter((x) => t - x < 60000);
      listasRecentes.set(k, vezes);
      if (vezes.length >= LISTAS_POR_MINUTO) return false;
      vezes.push(t);
      listasTotal.push(t);
      return true;
    }
    const negar = (rede, nick, id, motivo) => mandar(rede, nick, `NEGADO ${id} ${motivo}`);

    async function responderLista(rede, nick, id, pagina, caminho) {
      let r;
      try { r = await disco.listar(caminho, opcoes().maxBytes); }
      catch (e) { return negar(rede, nick, id, /desligada/.test(e.message) ? 'desligada' : 'naoexiste'); }
      const paginas = Math.max(1, Math.ceil(r.itens.length / POR_PAGINA));
      const pag = Math.min(Math.max(1, pagina), paginas);
      const tokens = [];
      for (const it of r.itens.slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA)) {
        const tk = it.pasta ? `d:${enc(it.nome)}` : `f:${it.tamanho}:${enc(it.nome)}`;
        if (tk.length <= PEDACO_IRC) tokens.push(tk);   // nome comprido demais pra uma linha de IRC: fica de fora
      }
      const partes = [];
      let atual = '';
      for (const tk of tokens) {
        if (atual && atual.length + 1 + tk.length > PEDACO_IRC) { partes.push(atual); atual = ''; }
        atual += (atual ? ' ' : '') + tk;
      }
      partes.push(atual);
      ocupadaAte = agora() + partes.length * MS_POR_LINHA;
      ocupadaCom = quem(rede, nick);
      partes.forEach((p, i) => mandar(rede, nick, `ITENS ${id} ${i + 1} ${partes.length} ${pag}/${paginas} ${r.total} ${r.grandes} ${p}`.trimEnd()));
    }

    const ativos = () => [...pedidos.values()].filter((p) => p.estado === 'enviando');
    const esperando = () => [...pedidos.values()].filter((p) => ['abrindo', 'pedido', 'fila'].includes(p.estado));

    async function receberPedido(rede, nick, id, caminho) {
      if (pedidos.has(id) || p2p.lista.has(id)) return;
      const k = quem(rede, nick);
      const meus = esperando().filter((p) => quem(p.rede, p.nick) === k);
      if (meus.length >= PEDIDOS_POR_NICK || esperando().length >= PEDIDOS_TOTAL) return negar(rede, nick, id, 'limite');
      // Reserva o id antes de ir no disco: dois PEGA iguais ao mesmo tempo não viram dois pedidos.
      const p = { id, rede, nick, caminho, estado: 'abrindo', quando: agora() };
      pedidos.set(id, p);
      let a;
      try { a = await disco.abrir(caminho, opcoes().maxBytes); }
      catch (e) { pedidos.delete(id); return negar(rede, nick, id, /desligada/.test(e.message) ? 'desligada' : /grande/.test(e.message) ? 'limite' : 'naoexiste'); }
      Object.assign(p, { h: a.h, nome: a.nome, tamanho: a.tamanho, estado: 'pedido' });
      p.timer = setTimeout(() => { if (p.estado === 'pedido') terminar(p, 'expirou', true); }, ESPERA_APROVAR);
      if (opcoes().sozinho) return aprovar(id);
      avisar('pedido', p);
    }

    function terminar(p, estado, avisarOutro) {
      if (['recusado', 'expirou', 'fim'].includes(p.estado)) return;
      clearTimeout(p.timer);
      if (avisarOutro) negar(p.rede, p.nick, p.id, estado === 'recusado' ? 'recusou' : estado);
      if (p.h != null) { disco.fechar(p.h); p.h = null; }
      p.estado = estado;
      avisar('pedido', p);
      setTimeout(() => pedidos.delete(p.id), 10 * 60000);
      bombear();
    }

    function aprovar(id) {
      const p = pedidos.get(id);
      if (!p || p.estado !== 'pedido') return;
      clearTimeout(p.timer);
      p.estado = 'fila';
      avisar('pedido', p);
      bombear();
    }
    function recusar(id) {
      const p = pedidos.get(id);
      if (p && (p.estado === 'pedido' || p.estado === 'fila')) terminar(p, 'recusado', true);
    }

    // Solta o próximo da fila: até 3 envios ao mesmo tempo, 1 por pessoa.
    function bombear() {
      for (const p of [...pedidos.values()]) {
        if (p.estado !== 'fila') continue;
        const a = ativos();
        if (a.length >= ENVIOS_AO_MESMO_TEMPO) return;
        if (a.some((x) => quem(x.rede, x.nick) === quem(p.rede, p.nick))) continue;
        p.estado = 'enviando';
        avisar('pedido', p);
        const h = p.h;
        // Do jeito que o P2P espera um File: nome, tamanho e slice(a, b).arrayBuffer().
        const arquivo = {
          name: p.nome, size: p.tamanho, fserv: true,
          slice: (de, ate) => ({ arrayBuffer: async () => { const u = await disco.ler(h, de, ate - de); return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength); } }),
        };
        try { p2p.oferecer(p.rede, p.nick, arquivo, p.id); }
        catch (e) { terminar(p, 'fim'); }
      }
    }

    // O app avisa toda mudança de transferência do P2P: quando a da FServ termina, fecha o
    // arquivo e solta o próximo da fila.
    function p2pMudou(t) {
      const p = pedidos.get(t.id);
      if (!p || p.estado !== 'enviando' || t.papel !== 'envia') return;
      if (['concluido', 'recusado', 'cancelado', 'expirou', 'falhou'].includes(t.estado)) { p.resultado = t.estado; terminar(p, 'fim'); }
    }

    // =========================================================== lado de quem visita
    const listas = new Map();     // id -> { rede, nick, partes, n, ok, erro, timer }
    const esperados = new Map();  // id da transferência -> { rede, nick, nome, tamanho, caminho, timer }

    function pedirLista(rede, nick, caminho, pagina = 1) {
      const id = novoId();
      caminho = caminhoLimpo(caminho);
      return new Promise((ok, erro) => {
        const l = { rede, nick, partes: [], n: 0, ok, erro };
        l.timer = setTimeout(() => { listas.delete(id); erro(new Error('semresposta')); }, ESPERA_LISTA);
        listas.set(id, l);
        mandar(rede, nick, `LISTA ${id} ${pagina} ${enc(caminho || '/')}`);
      });
    }

    function chegouItens(l, id, a) {
      const [i, n] = [Number(a[0]), Number(a[1])];
      const pg = /^(\d{1,3})\/(\d{1,3})$/.exec(a[2] || '');
      const [total, grandes] = [Number(a[3]), Number(a[4])];
      if (!(Number.isInteger(n) && Number.isInteger(i) && n >= 1 && n <= MAX_PARTES && i >= 1 && i <= n) || !pg) return;
      if (!Number.isSafeInteger(total) || !Number.isSafeInteger(grandes) || total < 0 || grandes < 0) return;
      if (l.n && l.n !== n) return;
      l.n = n;
      l.partes[i - 1] = a.slice(5);
      l.pagina = Math.max(1, Number(pg[1]));
      l.paginas = Math.min(100, Math.max(1, Number(pg[2])));
      l.total = total;
      l.grandes = grandes;
      if (l.partes.filter(Boolean).length < n) return;
      clearTimeout(l.timer);
      listas.delete(id);
      const itens = [];
      for (const tk of l.partes.flat()) {
        if (itens.length >= POR_PAGINA) break;
        const m = /^(?:d:([^:\s]+)|f:(\d{1,16}):([^:\s]+))$/.exec(tk);
        if (!m) continue;
        const nome = limparNome(dec(m[1] || m[3]) || '');
        if (!nome || nome.includes('/') || nome.includes('\\') || nome === '.' || nome === '..') continue;
        if (m[1]) itens.push({ nome, pasta: true });
        else { const tam = Number(m[2]); if (Number.isSafeInteger(tam) && tam > 0) itens.push({ nome, tamanho: tam }); }
      }
      l.ok({ itens, pagina: l.pagina, paginas: l.paginas, total: l.total, grandes: l.grandes });
    }

    function pedirArquivo(rede, nick, caminho, item) {
      const id = novoId();
      const e = { rede, nick, nome: item.nome, tamanho: item.tamanho, caminho: caminhoLimpo(caminho) };
      e.timer = setTimeout(() => esperados.delete(id), ESPERA_OFERTA);
      esperados.set(id, e);
      mandar(rede, nick, `PEGA ${id} ${enc(e.caminho)}`);
      return id;
    }

    // Pro P2P: essa oferta foi a gente que pediu? Então aceita sem perguntar.
    function foiPedido(t) {
      const e = esperados.get(t.id);
      if (!e || e.rede !== t.rede || e.nick.toLowerCase() !== t.nick.toLowerCase() || e.tamanho !== t.tamanho) return false;
      clearTimeout(e.timer);
      esperados.delete(t.id);
      t.daFserv = true;
      return true;
    }

    // =========================================================== CTCP que chegou
    async function chegou(rede, nick, conta, resto) {
      const [cmd, id, ...a] = String(resto).split(' ');
      if (!ID_OK.test(id || '')) return;
      if (cmd === 'LISTA' || cmd === 'PEGA') {
        // Contra enxurrada: quem passa do limite fica sem resposta nenhuma (nem o NEGADO, que
        // também ocupa a sua fila de mensagens).
        if (!podeResponder(rede, nick)) return;
        const motivo = regras(rede, nick, conta);
        if (motivo) return negar(rede, nick, id, motivo);
        if (cmd === 'LISTA') {
          if (agora() < ocupadaAte && ocupadaCom !== quem(rede, nick)) return negar(rede, nick, id, 'ocupada');
          const caminho = dec(a.slice(1).join(' '));
          if (caminho == null) return;
          return responderLista(rede, nick, id, Number(a[0]) || 1, caminho === '/' ? '' : caminho);
        }
        const caminho = dec(a.join(' '));
        if (!caminho) return;
        return receberPedido(rede, nick, id, caminho);
      }
      if (cmd === 'ITENS') {
        const l = listas.get(id);
        if (l && l.rede === rede && l.nick.toLowerCase() === nick.toLowerCase()) chegouItens(l, id, a);
        return;
      }
      if (cmd === 'NEGADO') {
        const motivo = /^[a-z]{1,20}$/.test(a[0] || '') ? a[0] : 'naoexiste';
        const l = listas.get(id);
        if (l && l.rede === rede && l.nick.toLowerCase() === nick.toLowerCase()) {
          clearTimeout(l.timer);
          listas.delete(id);
          return l.erro(new Error(motivo));
        }
        const e = esperados.get(id);
        if (e && e.rede === rede && e.nick.toLowerCase() === nick.toLowerCase()) {
          clearTimeout(e.timer);
          esperados.delete(id);
          avisar('negado', { ...e, id, motivo });
        }
      }
    }

    // Desligou a FServ: recusa o que estava esperando (o que já está indo, termina).
    function desligou() {
      for (const p of pedidos.values()) if (p.estado === 'pedido' || p.estado === 'fila') terminar(p, 'recusado', true);
    }

    const _zerarLimites = () => { listasRecentes.clear(); listasTotal = []; ocupadaAte = 0; };   // só pros testes
    return { chegou, aprovar, recusar, pedirLista, pedirArquivo, foiPedido, p2pMudou, desligou, pedidos, esperados, _zerarLimites };
  }

  global.SatirFServ = { criar };
})(typeof window !== 'undefined' ? window : globalThis);
