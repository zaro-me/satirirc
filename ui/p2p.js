// Transferência direta de arquivo entre dois SatirIRC (o "DCC" de 2026).
//
// O DCC do mIRC abria uma porta no seu IP e mandava pro outro: expõe o IP pra qualquer um,
// não passa de roteador nem de 4G. Aqui é WebRTC (o mesmo das chamadas de vídeo): conexão
// criptografada (DTLS), atravessa roteador quase sempre, e o servidor do Satirismo não carrega
// um byte do arquivo. O IRC só leva a combinação, em CTCP privado:
//
//   OFERTA <id> <tamanho> <nome>   quem manda: "quer receber?" (sem IP nenhum)
//   ACEITO <id> / RECUSO <id>      quem recebe
//   SDP <id> <i> <n> <pedaço>      os dois: endereços de conexão, comprimidos, em pedaços.
//                                   Só depois do ACEITO, e só pra quem aceitou.
//   CANCELA <id>                   qualquer um
//
// Dentro do canal de dados: os bytes em pedaços de 64 KB, depois "FIM"; quem recebe responde "OK".
(function (global) {
  'use strict';
  const Tx = (typeof window !== 'undefined' && window.Tx) || ((s, ...v) => (Array.isArray(s) && s.raw ? s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ''), '') : s));

  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
  const PEDACO = 64 * 1024;
  const PEDACO_IRC = 380;            // caracteres de SDP por mensagem de IRC
  const ESPERA_ACEITE = 3 * 60000;   // a oferta vale 3 min
  const ESPERA_CONEXAO = 30000;      // 30 s pra conexão direta abrir, senão desiste
  const ID_OK = /^[a-z0-9]{10}$/;
  const B64URL = /^[A-Za-z0-9_-]+$/;
  const MAX_SDP = 64 * 1024;          // SDP de verdade tem 1-5 KB; mais que isso é bomba de compressão
  const MAX_TAMANHO = 2 ** 42;        // 4 TB: acima disso é mentira
  const MAX_PENDENTES = 10;           // ofertas esperando resposta, no total
  const MAX_POR_NICK = 2;             // ofertas esperando resposta, da mesma pessoa
  const OFERTAS_POR_MINUTO = 5;       // da mesma pessoa
  const GUARDAR_TERMINADA = 10 * 60000;

  // Nome que vem de fora: sem caractere de controle nem os que invertem o texto (o golpe do
  // "foto<inverte>gpj.exe", que aparece na tela como "fotoexe.jpg").
  const limparNome = (s) => String(s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').trim().slice(0, 200);
  // Nome que vai: cabe numa linha de IRC, mantendo a extensão.
  function nomeQueCabe(nome) {
    let n = limparNome(nome) || 'arquivo';
    const m = /(\.[^.]{1,10})$/.exec(n), ext = m ? m[1] : '';
    while (encodeURIComponent(n).length > 300) n = n.slice(0, n.length - ext.length - 1) + ext;
    return n;
  }
  const semPrefixoDoElectron = (m) => String(m || '').replace(/^Error invoking remote method '[^']+': (Error: )?/, '');

  const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');

  async function comprimir(txt) {
    const s = new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const b = new Uint8Array(await new Response(s).arrayBuffer());
    let bin = '';
    for (const x of b) bin += String.fromCharCode(x);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function descomprimir(b64) {
    const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
    const b = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const leitor = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).pipeThrough(new TextDecoderStream()).getReader();
    let txt = '';
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) return txt;
      txt += value;
      if (txt.length > MAX_SDP) { leitor.cancel().catch(() => {}); throw new Error(Tx('combinação grande demais')); }
    }
  }
  // Sem "trickle": espera juntar os endereços (até 4 s) e manda tudo de uma vez.
  function esperarIce(pc, ms = 4000) {
    if (pc.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise((ok) => {
      const t = setTimeout(ok, ms);
      pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } });
    });
  }

  // mandar(rede, nick, texto): manda o CTCP. evento(t): mudou alguma coisa na transferência t.
  // disco: { abrir(nome, tamanho) -> h, escrever(h, bytes), fechar(h) -> {caminho, bytes}, descartar(h) }
  // aceitarSozinho(t): oferta que a gente mesmo pediu (FServ, ui/fserv.js) entra sem perguntar.
  function criar({ mandar, evento, disco, ice = ICE, aceitarSozinho = () => false }) {
    const lista = new Map();   // id -> transferência
    const ofertasRecentes = new Map();   // "rede nick" -> horários das últimas ofertas

    // Contra enxurrada: ninguém enche sua tela (nem sua memória) de oferta.
    function podeOferecer(rede, nick) {
      const pendentes = [...lista.values()].filter((x) => x.papel === 'recebe' && x.estado === 'oferta');
      if (pendentes.length >= MAX_PENDENTES) return false;
      const quem = rede + ' ' + nick.toLowerCase();
      if (pendentes.filter((x) => x.rede + ' ' + x.nick.toLowerCase() === quem).length >= MAX_POR_NICK) return false;
      const agora = Date.now();
      if (ofertasRecentes.size > 500) ofertasRecentes.clear();
      const vezes = (ofertasRecentes.get(quem) || []).filter((x) => agora - x < 60000);
      ofertasRecentes.set(quem, vezes);
      if (vezes.length >= OFERTAS_POR_MINUTO) return false;
      vezes.push(agora);
      return true;
    }

    const avisar = (t) => { try { evento(t); } catch (e) { console.error('p2p', e); } };
    const ctcp = (t, txt) => mandar(t.rede, t.nick, txt);

    function fim(t, estado, motivo) {
      if (['concluido', 'recusado', 'cancelado', 'expirou', 'falhou'].includes(t.estado)) return;
      clearTimeout(t.timer);
      t.estado = estado;
      t.motivo = motivo || '';
      try { t.dc && t.dc.close(); } catch {}
      try { t.pc && t.pc.close(); } catch {}
      if (estado !== 'concluido' && t.h != null) { disco.descartar(t.h); t.h = null; }
      if (t.arquivo && t.arquivo.fserv) t.arquivo = null;   // o da FServ é lido do disco; quem fecha é ela
      avisar(t);
      setTimeout(() => { if (lista.get(t.id) === t) lista.delete(t.id); }, GUARDAR_TERMINADA);
    }
    function falhar(t, motivo) { fim(t, 'falhou', motivo); }
    // Não abriu a conexão direta (NAT, firewall, 4G): a página mostra o pop-up com o que tentar.
    function falharRede(t, motivo) { t.falhaDeRede = true; fim(t, 'falhou', motivo); }

    function novaConexao(t) {
      const pc = new RTCPeerConnection({ iceServers: ice });
      t.pc = pc;
      pc.addEventListener('connectionstatechange', () => {
        if (pc.connectionState === 'failed') falharRede(t, Tx('a conexão direta não passou (roteador ou 4G muito fechado)'));
      });
      clearTimeout(t.timer);
      t.timer = setTimeout(() => { if (t.estado === 'conectando') falharRede(t, Tx('a conexão direta não abriu em 30 s')); }, ESPERA_CONEXAO);
      return pc;
    }

    async function mandarSdp(t, sdp) {
      const z = await comprimir(sdp);
      const partes = z.match(new RegExp(`.{1,${PEDACO_IRC}}`, 'g'));
      partes.forEach((p, i) => ctcp(t, `SDP ${t.id} ${i + 1} ${partes.length} ${p}`));
    }

    // ---- quem manda
    // id: só a FServ passa, pra oferta sair com o id que quem pediu está esperando.
    function oferecer(rede, nick, arquivo, id) {
      if (id != null && (!ID_OK.test(id) || lista.has(id))) throw new Error(Tx('id inválido'));
      const t = { id: id || novoId(), rede, nick, papel: 'envia', nome: nomeQueCabe(arquivo.name), tamanho: arquivo.size, arquivo, estado: 'oferecido', feitos: 0 };
      lista.set(t.id, t);
      ctcp(t, `OFERTA ${t.id} ${t.tamanho} ${encodeURIComponent(t.nome)}`);
      t.timer = setTimeout(() => { if (t.estado === 'oferecido') { ctcp(t, `CANCELA ${t.id}`); fim(t, 'expirou'); } }, ESPERA_ACEITE);
      avisar(t);
      return t;
    }

    async function comecarEnvio(t) {
      t.estado = 'conectando';
      avisar(t);
      const pc = novaConexao(t);
      const dc = pc.createDataChannel('arquivo', { ordered: true });
      t.dc = dc;
      dc.binaryType = 'arraybuffer';
      dc.bufferedAmountLowThreshold = 1024 * 1024;
      dc.onopen = () => despejar(t).catch((e) => falhar(t, e.message));
      dc.onmessage = (e) => { if (e.data === 'OK') fim(t, 'concluido'); };
      dc.onclose = () => { if (t.estado === 'transferindo') falhar(t, Tx('a outra ponta fechou a conexão')); };
      await pc.setLocalDescription(await pc.createOffer());
      await esperarIce(pc);
      if (t.estado !== 'conectando') return;
      await mandarSdp(t, pc.localDescription.sdp);
    }

    async function despejar(t) {
      clearTimeout(t.timer);
      t.estado = 'transferindo';
      t.inicio = Date.now();
      avisar(t);
      const dc = t.dc;
      let ultimoAviso = 0;
      for (let pos = 0; pos < t.tamanho; pos += PEDACO) {
        if (t.estado !== 'transferindo') return;
        if (dc.bufferedAmount > 8 * 1024 * 1024) {
          await new Promise((ok) => { dc.onbufferedamountlow = () => { dc.onbufferedamountlow = null; ok(); }; });
        }
        if (dc.readyState !== 'open') return falhar(t, Tx('a conexão caiu no meio'));
        const buf = await t.arquivo.slice(pos, pos + PEDACO).arrayBuffer();
        dc.send(buf);
        t.feitos = Math.min(t.tamanho, pos + buf.byteLength);
        if (Date.now() - ultimoAviso > 250) { ultimoAviso = Date.now(); avisar(t); }
      }
      dc.send('FIM');
      t.estado = 'finalizando';
      avisar(t);
      t.timer = setTimeout(() => { if (t.estado === 'finalizando') falhar(t, Tx('a outra ponta não confirmou')); }, 60000);
    }

    // ---- quem recebe
    async function aceitar(id) {
      const t = lista.get(id);
      if (!t || t.papel !== 'recebe' || t.estado !== 'oferta') return;
      t.estado = 'conectando';
      avisar(t);
      try {
        t.h = await disco.abrir(t.nome, t.tamanho);
      } catch (e) { ctcp(t, `RECUSO ${t.id}`); return falhar(t, Tx('não consegui criar o arquivo: ') + semPrefixoDoElectron(e.message)); }
      ctcp(t, `ACEITO ${t.id}`);
      clearTimeout(t.timer);
      t.timer = setTimeout(() => { if (t.estado === 'conectando') falharRede(t, Tx('a conexão direta não abriu em 30 s')); }, ESPERA_CONEXAO + 10000);
    }
    function recusar(id) {
      const t = lista.get(id);
      if (!t || t.estado !== 'oferta') return;
      ctcp(t, `RECUSO ${t.id}`);
      fim(t, 'recusado', Tx('você recusou'));
    }

    async function responderOferta(t, sdp) {
      const pc = novaConexao(t);
      pc.ondatachannel = (e) => {
        const dc = e.channel;
        t.dc = dc;
        dc.binaryType = 'arraybuffer';
        let ultimoAviso = 0;
        dc.onopen = () => { clearTimeout(t.timer); t.estado = 'transferindo'; t.inicio = Date.now(); avisar(t); };
        dc.onmessage = async (m) => {
          if (typeof m.data === 'string') {
            if (m.data !== 'FIM' || t.estado !== 'transferindo') return;
            if (t.feitos !== t.tamanho) return falhar(t, Tx`chegaram ${t.feitos} de ${t.tamanho} bytes`);
            t.estado = 'finalizando';   // daqui pra frente, a outra ponta fechar é normal
            let r;
            try { r = await disco.fechar(t.h); } catch (e) { return falhar(t, semPrefixoDoElectron(e.message)); }
            t.h = null;
            t.caminho = r.caminho;
            t.sha256 = r.sha256;
            try { dc.send('OK'); } catch {}
            fim(t, 'concluido');
            return;
          }
          t.feitos += m.data.byteLength;
          if (t.feitos > t.tamanho) { ctcp(t, `CANCELA ${t.id}`); return falhar(t, Tx('veio mais do que o combinado')); }
          disco.escrever(t.h, new Uint8Array(m.data));
          if (Date.now() - ultimoAviso > 250) { ultimoAviso = Date.now(); avisar(t); }
        };
        dc.onclose = () => { if (t.estado === 'transferindo') falhar(t, Tx('a outra ponta fechou a conexão')); };
      };
      await pc.setRemoteDescription({ type: 'offer', sdp });
      await pc.setLocalDescription(await pc.createAnswer());
      await esperarIce(pc);
      if (t.estado !== 'conectando') return;
      await mandarSdp(t, pc.localDescription.sdp);
    }

    function cancelar(id) {
      const t = lista.get(id);
      if (!t) return;
      ctcp(t, `CANCELA ${t.id}`);
      fim(t, 'cancelado', Tx('você cancelou'));
    }

    // ---- CTCP que chegou: "SATIRP2P <resto>" de <nick>
    async function chegou(rede, nick, resto) {
      const [cmd, id, ...a] = String(resto).split(' ');
      if (!ID_OK.test(id || '')) return;
      const t = lista.get(id);
      const doMesmo = t && t.rede === rede && t.nick.toLowerCase() === nick.toLowerCase();
      if (cmd === 'OFERTA') {
        if (t) return;
        const tamanho = Number(a[0]);
        let nome = '';
        try { nome = limparNome(decodeURIComponent(a.slice(1).join(' '))); } catch { return; }
        if (!Number.isSafeInteger(tamanho) || tamanho <= 0 || tamanho > MAX_TAMANHO || !nome) return;
        if (!podeOferecer(rede, nick)) return;
        const novo = { id, rede, nick, papel: 'recebe', nome, tamanho, estado: 'oferta', feitos: 0, sdp: [] };
        lista.set(id, novo);
        novo.timer = setTimeout(() => { if (novo.estado === 'oferta') fim(novo, 'expirou'); }, ESPERA_ACEITE);
        let sozinho = false;
        try { sozinho = aceitarSozinho(novo); } catch {}
        if (sozinho) return aceitar(id);
        return avisar(novo);
      }
      if (!doMesmo) return;   // ninguém mais mete o bedelho nessa transferência
      if (cmd === 'ACEITO' && t.papel === 'envia' && t.estado === 'oferecido') {
        return comecarEnvio(t).catch((e) => falhar(t, e.message));
      }
      if (cmd === 'RECUSO') return fim(t, 'recusado', Tx`${nick} recusou`);
      if (cmd === 'CANCELA') return fim(t, 'cancelado', Tx`${nick} cancelou`);
      if (cmd === 'SDP' && t.estado === 'conectando') {
        const [i, n, pedaco] = [Number(a[0]), Number(a[1]), a[2]];
        if (!(Number.isInteger(n) && Number.isInteger(i) && n >= 1 && n <= 40 && i >= 1 && i <= n) || !B64URL.test(pedaco || '')) return;
        (t.sdp ||= [])[i - 1] = pedaco;
        if (t.sdp.filter(Boolean).length < n) return;
        const sdp = await descomprimir(t.sdp.join('')).catch(() => null);
        t.sdp = [];
        if (!sdp) return falhar(t, Tx('combinação embaralhada'));
        if (t.papel === 'recebe') return responderOferta(t, sdp).catch((e) => falhar(t, e.message));
        return t.pc.setRemoteDescription({ type: 'answer', sdp }).catch((e) => falhar(t, e.message));
      }
    }

    return { oferecer, aceitar, recusar, cancelar, chegou, lista, _falhar: falhar, _descomprimir: descomprimir, _limparNome: limparNome };   // _*: só pros testes
  }

  global.SatirP2P = { criar, novoId, limparNome };
})(typeof window !== 'undefined' ? window : globalThis);
