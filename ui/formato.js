// SatirIRC: cores e formatação do mIRC.
//
// No IRC a cor viaja como caractere invisível: \x03 (cor), \x02 (negrito), \x1D (itálico),
// \x1F (sublinhado), \x1E (tachado), \x16 (inverte), \x0F (volta ao normal), \x04 (cor em hex).
// Ninguém consegue digitar isso, então na linha do chat a gente escreve com barra:
//
//   \c4      letra vermelha            \c4,1   vermelho no fundo preto     \c   tira a cor
//   \b       negrito                   \i      itálico                     \u   sublinhado
//   \s       tachado                   \r      inverte letra e fundo       \o   volta tudo ao normal
//   \\       uma barra de verdade (pra escrever C:\\bruno sem virar negrito)
//
// Aqui: a tabela das 99 cores, a troca barra ↔ código, e os pedaços já formatados pro app desenhar.
'use strict';

(function (global) {
  // 0 a 15: as clássicas (o tema ajusta o tom delas). 16 a 98: as estendidas do mIRC 7.
  const BASICAS = ['#ffffff', '#000000', '#00007f', '#009300', '#ff0000', '#7f0000', '#9c009c', '#fc7f00',
    '#ffff00', '#00fc00', '#009393', '#00ffff', '#0000fc', '#ff00ff', '#7f7f7f', '#d2d2d2'];
  const ESTENDIDAS = (
    '470000 472100 474700 324700 004700 00472c 004747 002747 000047 2e0047 470047 47002a ' +
    '740000 743a00 747400 517400 007400 007449 007474 004074 000074 4b0074 740074 740045 ' +
    'b50000 b56300 b5b500 7db500 00b500 00b571 00b5b5 0063b5 0000b5 7500b5 b500b5 b5006b ' +
    'ff0000 ff8c00 ffff00 b2ff00 00ff00 00ffa0 00ffff 008cff 0000ff a500ff ff00ff ff0098 ' +
    'ff5959 ffb459 ffff71 cfff60 6fff6f 65ffc9 6dffff 59b4ff 5959ff c459ff ff66ff ff59bc ' +
    'ff9c9c ffd39c ffff9c e2ff9c 9cff9c 9cffdb 9cffff 9cd3ff 9c9cff dc9cff ff9cff ff94d3 ' +
    '000000 131313 282828 363636 4d4d4d 656565 818181 9f9f9f bcbcbc e2e2e2 ffffff').split(' ').map((h) => '#' + h);
  const NOMES = ['branco', 'preto', 'azul-marinho', 'verde', 'vermelho', 'marrom', 'roxo', 'laranja',
    'amarelo', 'verde-limão', 'verde-água', 'ciano', 'azul', 'rosa', 'cinza', 'cinza-claro'];
  const corHex = (n) => (n < 16 ? BASICAS[n] : ESTENDIDAS[n - 16] || null);

  const DE_BARRA = { c: '\x03', b: '\x02', i: '\x1D', u: '\x1F', s: '\x1E', r: '\x16', o: '\x0F' };
  const PRA_BARRA = Object.fromEntries(Object.entries(DE_BARRA).map(([k, v]) => [v, k]));

  // "\c4,1oi \bnegrito\b" → códigos de verdade. Só minúscula: "C:\Bruno" fica como está.
  const deBarras = (t) => String(t).replace(/\\([cbiusro\\])/g, (_, k) => (k === '\\' ? '\\' : DE_BARRA[k]));
  // O contrário, pra editar um texto colorido (o assunto do canal, por exemplo).
  const paraBarras = (t) => String(t)
    .replace(/\\(?=[cbiusro\\])/g, '\\\\')
    .replace(/[\x02\x03\x0F\x16\x1D\x1E\x1F]/g, (c) => '\\' + PRA_BARRA[c]);
  const temBarras = (t) => /\\[cbiusro]/.test(t);
  const temCodigo = (t) => /[\x02\x03\x04\x0F\x11\x16\x1D\x1E\x1F]/.test(t);
  const tirar = (t) => String(t).replace(/\x03(\d{1,2}(,\d{1,2})?)?|\x04([0-9a-f]{6}(,[0-9a-f]{6})?)?|[\x02\x0F\x11\x16\x1D\x1E\x1F]/gi, '');

  // Corta o texto em pedaços com o estilo de cada um: { texto, b, i, u, s, rev, mono, fg, bg }.
  // fg/bg: número 0-98, ou '#rrggbb' (do \x04), ou null (a cor normal). 99 = a cor normal.
  function pedacos(texto) {
    const zero = { b: false, i: false, u: false, s: false, rev: false, mono: false, fg: null, bg: null };
    let st = { ...zero };
    const saida = [];
    let buf = '';
    const despejar = () => { if (buf) saida.push({ texto: buf, ...st }); buf = ''; };
    const t = String(texto);
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (c === '\x02') { despejar(); st.b = !st.b; }
      else if (c === '\x1D') { despejar(); st.i = !st.i; }
      else if (c === '\x1F') { despejar(); st.u = !st.u; }
      else if (c === '\x1E') { despejar(); st.s = !st.s; }
      else if (c === '\x16') { despejar(); st.rev = !st.rev; }
      else if (c === '\x11') { despejar(); st.mono = !st.mono; }
      else if (c === '\x0F') { despejar(); st = { ...zero }; }
      else if (c === '\x03') {
        despejar();
        const m = /^(\d{1,2})(?:,(\d{1,2}))?/.exec(t.slice(i + 1));
        if (m) {
          const fg = Number(m[1]);
          st.fg = fg >= 99 ? null : fg;
          if (m[2] !== undefined) { const bg = Number(m[2]); st.bg = bg >= 99 ? null : bg; }
          i += m[0].length;
        } else { st.fg = null; st.bg = null; }
      } else if (c === '\x04') {
        despejar();
        const m = /^([0-9a-fA-F]{6})(?:,([0-9a-fA-F]{6}))?/.exec(t.slice(i + 1));
        if (m) { st.fg = '#' + m[1].toLowerCase(); if (m[2]) st.bg = '#' + m[2].toLowerCase(); i += m[0].length; }
        else { st.fg = null; st.bg = null; }
      } else buf += c;
    }
    despejar();
    return saida;
  }

  // Prefixo da "minha cor" (Opções): 2 dígitos sempre, senão "\x034" + "2 cervejas" vira cor 42.
  function prefixo({ fg, bg, negrito }) {
    const dois = (n) => String(n).padStart(2, '0');
    let p = negrito ? '\x02' : '';
    if (Number.isInteger(fg) || Number.isInteger(bg)) p += '\x03' + dois(Number.isInteger(fg) ? fg : 99) + (Number.isInteger(bg) ? ',' + dois(bg) : '');
    return p;
  }

  global.SatirFormato = { BASICAS, ESTENDIDAS, NOMES, corHex, deBarras, paraBarras, temBarras, temCodigo, tirar, pedacos, prefixo };
  if (typeof module !== 'undefined') module.exports = global.SatirFormato;
})(typeof window !== 'undefined' ? window : globalThis);
