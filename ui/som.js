// SatirIRC: sons.
// - O modem é uma gravação de verdade (domínio público, Wikimedia Commons, William Termini).
// - Os clipes são recortes dos vídeos do Satirismo.
// - Os bipes são sintetizados na hora (WebAudio), no espírito dos mensageiros dos anos 90.
// - A pessoa pode pôr os próprios arquivos (ficam na pasta de dados do app).
//
// Toda escolha de som é uma "chave":
//   arq:modem         gravação do modem
//   sint:modem        o modem sintetizado da primeira versão
//   clip:legal-demais um clipe do Satirismo
//   sint:pager        um bipe sintetizado
//   meu:arquivo.mp3   arquivo que a pessoa adicionou
'use strict';

(function (global) {
  const Tx = (typeof window !== 'undefined' && window.Tx) || ((s, ...v) => (Array.isArray(s) && s.raw ? s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ''), '') : s));
  let ctx = null;
  const contexto = () => {
    ctx ||= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  // Todo arquivo que vem com o app. "grupo" decide onde ele aparece nas listas:
  //   satirismo: clipes dos vídeos   basico: sons curtos pro /som
  //   bipe: avisos de mensagem       conectar: pra tocar no lugar do modem
  // Todos funcionam no /som (quem tem o SatirIRC ouve junto).
  const CLIPES = [
    { id: 'legal-demais', grupo: 'satirismo', nome: Tx('Oi, eu sou o Satirismo.org! Legal, demais!') },
    { id: 'chutambo', grupo: 'satirismo', nome: Tx('100% Jesus, isso é Chutambô!') },
    { id: 'quem-voltou', grupo: 'satirismo', nome: Tx('Ó quem voltou, sô! (Louco do Saco)') },
    { id: 'magal-crendo', grupo: 'satirismo', nome: Tx('Gente, o Magal tá crendo!') },
    { id: 'destroi-tudo', grupo: 'satirismo', nome: Tx('Por que você destrói tudo o que eu amo?') },
    { id: 'reginaldo', grupo: 'satirismo', nome: Tx('Tá gravando aí, Reginaldo?') },
    { id: 'cromofoda', grupo: 'satirismo', nome: Tx('Nossa, que cromofoda que estamos!') },
    { id: 'entao-deu', grupo: 'satirismo', nome: Tx('Então deu, né? (Louco do Saco)') },
    { id: 'bruh', grupo: 'basico', nome: 'Bruh' },
    { id: 'grilo', grupo: 'basico', nome: Tx('Grilo (silêncio constrangedor)') },
    { id: 'wololo', grupo: 'basico', nome: 'Wololo' },
    { id: 'iceque', grupo: 'bipe', nome: 'Iceque' },
    { id: 'emiesieni', grupo: 'bipe', nome: 'Emiesieni' },
    { id: 'trompetas', grupo: 'conectar', nome: 'Trompetas' },
    { id: 'trem', grupo: 'conectar', nome: 'Trem' },
  ];
  const doGrupo = (g) => CLIPES.filter((x) => x.grupo === g).map((x) => ['clip:' + x.id, x.nome]);

  // ---------------------------------------------------------------- síntese

  function tom(c, saida, freqs, inicio, dur, vol = 0.12, tipo = 'sine', decai = false) {
    for (const f of freqs) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = tipo;
      o.frequency.value = f;
      g.gain.setValueAtTime(0, inicio);
      g.gain.linearRampToValueAtTime(vol / freqs.length, inicio + 0.008);
      if (decai) g.gain.exponentialRampToValueAtTime(0.0008, inicio + dur);
      else { g.gain.setValueAtTime(vol / freqs.length, inicio + dur - 0.01); g.gain.linearRampToValueAtTime(0, inicio + dur); }
      o.connect(g).connect(saida);
      o.start(inicio);
      o.stop(inicio + dur + 0.02);
    }
  }
  function deslize(c, saida, de, para, inicio, dur, vol, tipo = 'sine') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(de, inicio);
    o.frequency.exponentialRampToValueAtTime(para, inicio + dur);
    g.gain.setValueAtTime(0, inicio);
    g.gain.linearRampToValueAtTime(vol, inicio + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, inicio + dur);
    o.connect(g).connect(saida);
    o.start(inicio);
    o.stop(inicio + dur + 0.02);
  }
  function chiado(c, saida, inicio, dur, centro, largura, vol, tremor = 0) {
    const tam = Math.ceil(c.sampleRate * dur);
    const buf = c.createBuffer(1, tam, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < tam; i++) d[i] = Math.random() * 2 - 1;
    const fonte = c.createBufferSource();
    fonte.buffer = buf;
    const filtro = c.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.value = centro;
    filtro.Q.value = centro / largura;
    const g = c.createGain();
    g.gain.setValueAtTime(0, inicio);
    g.gain.linearRampToValueAtTime(vol, inicio + Math.min(0.05, dur * 0.15));
    if (tremor) {
      const lfo = c.createOscillator();
      const lg = c.createGain();
      lfo.frequency.value = tremor;
      lg.gain.value = vol * 0.6;
      lfo.connect(lg).connect(g.gain);
      lfo.start(inicio);
      lfo.stop(inicio + dur);
    }
    g.gain.setValueAtTime(vol, inicio + dur - Math.min(0.15, dur * 0.7));
    g.gain.linearRampToValueAtTime(0, inicio + dur);
    fonte.connect(filtro).connect(g).connect(saida);
    fonte.start(inicio);
    fonte.stop(inicio + dur);
  }
  function fsk(c, saida, inicio, dur, f1, f2, baud, vol) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    for (let t = 0; t < dur; t += 1 / baud) o.frequency.setValueAtTime(Math.random() < 0.5 ? f1 : f2, inicio + t);
    g.gain.setValueAtTime(0, inicio);
    g.gain.linearRampToValueAtTime(vol, inicio + 0.02);
    g.gain.setValueAtTime(vol, inicio + dur - 0.02);
    g.gain.linearRampToValueAtTime(0, inicio + dur);
    o.connect(g).connect(saida);
    o.start(inicio);
    o.stop(inicio + dur + 0.02);
  }
  const DTMF = {
    1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477],
    7: [852, 1209], 8: [852, 1336], 9: [852, 1477], 0: [941, 1336],
  };

  // O modem sintetizado da v0.1 (~7 s), pra quem preferir.
  function modemSintetizado(c, saida) {
    let t = c.currentTime + 0.05;
    tom(c, saida, [350, 440], t, 0.9, 0.10);
    t += 1.0;
    for (const n of '0313500' + String(Math.floor(Math.random() * 9000 + 1000))) { tom(c, saida, DTMF[n], t, 0.085, 0.13); t += 0.13; }
    t += 0.3;
    tom(c, saida, [440, 480], t, 0.9, 0.07);
    t += 1.15;
    for (let i = 0; i < 3; i++) { tom(c, saida, [2100], t, 0.42, 0.09); t += 0.45; }
    fsk(c, saida, t, 0.55, 1650, 1850, 300, 0.06);
    tom(c, saida, [980, 1180], t + 0.1, 0.4, 0.04, 'square');
    t += 0.6;
    tom(c, saida, [1200], t, 0.18, 0.06, 'square');
    tom(c, saida, [2400], t + 0.18, 0.18, 0.05, 'square');
    t += 0.4;
    chiado(c, saida, t, 0.7, 1800, 1400, 0.35, 0);
    fsk(c, saida, t + 0.7, 0.35, 1200, 2400, 600, 0.05);
    t += 1.05;
    chiado(c, saida, t, 1.4, 1700, 1800, 0.32, 9);
    t += 1.45;
    chiado(c, saida, t, 0.5, 2000, 2600, 0.22, 0);
    return (t + 0.5 - c.currentTime) * 1000;
  }

  // Bipes "de época". Nenhum é cópia de som de ninguém: é o clima, não a marca.
  const BIPES = {
    classico: { nome: Tx('Clássico SatirIRC'), tocar: (c, o, t) => { tom(c, o, [880], t, 0.11, 0.05, 'square'); tom(c, o, [1320], t + 0.1, 0.12, 0.05, 'square'); } },
    pager: { nome: Tx('Pager de médico'), tocar: (c, o, t) => { for (let i = 0; i < 3; i++) tom(c, o, [2048], t + i * 0.11, 0.07, 0.05, 'square'); } },
    gota: { nome: Tx('Gota d\'água (bloop)'), tocar: (c, o, t) => { deslize(c, o, 1500, 420, t, 0.16, 0.3); deslize(c, o, 900, 300, t + 0.12, 0.12, 0.12); } },
    plim: { nome: 'Plim-plim', tocar: (c, o, t) => { tom(c, o, [1568], t, 0.5, 0.25, 'sine', true); tom(c, o, [2093], t + 0.13, 0.6, 0.22, 'sine', true); } },
    oitobits: { nome: Tx('Fliperama 8-bit'), tocar: (c, o, t) => { [523, 659, 784, 1047].forEach((f, i) => tom(c, o, [f], t + i * 0.055, 0.06, 0.045, 'square')); } },
    campainha: { nome: Tx('Campainha de balcão'), tocar: (c, o, t) => { tom(c, o, [2637, 3520, 5274], t, 0.9, 0.22, 'sine', true); } },
    telegrafo: { nome: Tx('Telégrafo (· · ·)'), tocar: (c, o, t) => { for (let i = 0; i < 3; i++) tom(c, o, [760], t + i * 0.1, 0.05, 0.08); } },
    porta: { nome: Tx('Porta abrindo (toc-toc)'), tocar: (c, o, t) => { chiado(c, o, t, 0.06, 900, 600, 0.5); chiado(c, o, t + 0.16, 0.06, 850, 600, 0.5); } },
    uhum: { nome: Tx('Uh-uhm (sobe e desce)'), tocar: (c, o, t) => { deslize(c, o, 500, 760, t, 0.14, 0.18, 'triangle'); deslize(c, o, 640, 380, t + 0.17, 0.18, 0.18, 'triangle'); } },
  };

  // ---------------------------------------------------------------- tocar

  const urlsMeus = new Map();
  async function urlDe(chave) {
    if (chave === 'arq:modem') return 'sons/modem.mp3';
    if (chave.startsWith('clip:')) {
      const id = chave.slice(5);
      return CLIPES.some((x) => x.id === id) ? `sons/${id}.mp3` : null;
    }
    if (chave.startsWith('meu:')) {
      const nome = chave.slice(4);
      if (urlsMeus.has(nome)) return urlsMeus.get(nome);
      const P = global.ponte;
      const bytes = P && P.sons ? await P.sons.ler(nome) : null;
      if (!bytes) return null;
      const url = URL.createObjectURL(new Blob([bytes]));
      urlsMeus.set(nome, url);
      return url;
    }
    return null;
  }
  function esquecerMeu(nome) { const u = urlsMeus.get(nome); if (u) URL.revokeObjectURL(u); urlsMeus.delete(nome); }

  function controleSintetico(c, saida) {
    return { parar() {
      saida.gain.setTargetAtTime(0, c.currentTime, 0.008);
      setTimeout(() => saida.disconnect(), 55);
    } };
  }

  // Toca uma chave. Devolve um "controle" com parar(), ou null se não deu.
  async function tocar(chave, { maxMs = 0 } = {}) {
    try {
      if (!chave) return null;
      if (chave === 'sint:modem') {
        const c = contexto();
        const saida = c.createGain();
        saida.gain.value = 0.9;
        saida.connect(c.destination);
        modemSintetizado(c, saida);
        return controleSintetico(c, saida);
      }
      if (chave.startsWith('sint:')) {
        const b = BIPES[chave.slice(5)] || BIPES.classico;
        const c = contexto();
        const saida = c.createGain();
        saida.gain.value = ({ gota: .53, plim: .65, campainha: .72, uhum: .7 })[chave.slice(5)] ?? 1;
        saida.connect(c.destination);
        b.tocar(c, saida, c.currentTime + 0.01);
        return controleSintetico(c, saida);
      }
      const url = await urlDe(chave);
      if (!url) return null;
      const a = new Audio(url);
      a.volume = 0.9;
      await a.play();
      let timer, parando = false;
      function parar() {
        clearTimeout(timer);
        if (parando || a.paused || a.ended) return;
        parando = true;
        const inicial = a.volume;
        let passo = 5;
        const fade = setInterval(() => {
          a.volume = inicial * (--passo / 5);
          if (!passo) { clearInterval(fade); a.pause(); }
        }, 10);
      }
      if (maxMs) timer = setTimeout(parar, Math.max(0, maxMs - 50));
      a.addEventListener('ended', () => clearTimeout(timer), { once: true });
      return { parar, audio: a };
    } catch { return null; }
  }

  let tocandoModem = null, discagem = 0;
  async function modem(chave = 'arq:modem') {
    pararModem();
    const vez = discagem;
    let som = await tocar(chave || 'arq:modem', { maxMs: 40000 });
    if (!som && vez === discagem && chave !== 'sint:modem') som = await tocar('sint:modem');
    if (vez !== discagem) som?.parar();
    else tocandoModem = som;
  }
  function pararModem() {
    discagem++;
    tocandoModem?.parar();
    tocandoModem = null;
  }

  let ultimoBip = 0, bipEmCurso = false;
  async function bip(chave = 'sint:classico') {
    if (bipEmCurso || Date.now() - ultimoBip < 350) return; // rajada de mensagens não vira metralhadora
    ultimoBip = Date.now();
    bipEmCurso = true;
    try {
      const r = await tocar(chave || 'sint:classico', { maxMs: 6000 });
      if (!r && chave !== 'sint:classico') await tocar('sint:classico');
      if (r?.audio) {
        const dur = r.audio.duration;
        ultimoBip = Date.now() + Math.min(5650, Math.max(0, (Number.isFinite(dur) ? dur * 1000 : 700) - 350));
      }
    } finally { bipEmCurso = false; }
  }

  // Lista pronta pros <select> das opções.
  function opcoes(tipo, meus = []) {
    const g = [];
    if (tipo === 'modem') {
      g.push([Tx('Ao conectar'), [['arq:modem', Tx('Modem discado (gravação de verdade)')], ...doGrupo('conectar'), ['sint:modem', Tx('Modem sintetizado (o da v0.1)')]]]);
    }
    if (tipo === 'bip') {
      const [primeiro, ...resto] = Object.entries(BIPES).map(([k, v]) => ['sint:' + k, v.nome]);
      g.push([Tx('Bipes'), [primeiro, ...doGrupo('bipe'), ...resto]]);
    }
    g.push([Tx('Básicos'), doGrupo('basico')]);
    g.push(['Satirismo', doGrupo('satirismo')]);
    if (meus.length) g.push([Tx('Meus sons'), meus.map((n) => ['meu:' + n, n])]);
    return g;
  }

  // Nome curto pro /som (sem extensão, minúsculo).
  const nomeCurto = (n) => String(n).replace(/\.[^.]+$/, '').trim().replace(/\s+/g, '_').toLowerCase();

  global.SatirSom = { modem, pararModem, bip, tocar, opcoes, esquecerMeu, nomeCurto, CLIPES, BIPES };
})(typeof window !== 'undefined' ? window : globalThis);
