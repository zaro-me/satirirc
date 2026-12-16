// SatirIRC: idiomas. O português é a fonte (o texto do código É a chave); o inglês vem de
// ui/lang/en.js, que é um dicionário { 'texto em português': 'text in English' }.
//
//   Tx('Configurações do canal')            -> texto simples
//   Tx`Configurações do canal ${c.nome}`   -> com pedaços: a chave é 'Configurações do canal {}'
//
// Na tradução, {} pega os pedaços na ordem; {0}, {1}... escolhe qual (pra quando o inglês
// precisa mudar a ordem). O que não tiver tradução sai em português (e entra na lista de
// faltas, que o roteiro em inglês confere).
//
// Quem escolhe o idioma é o processo principal (main.js), antes da página abrir: a escolha da
// pessoa; senão, quem já usava o app continua em português; senão, o idioma do sistema.
'use strict';

(function (global) {
  const ponte = global.ponte || {};
  const idioma = ponte.idioma === 'en' ? 'en' : 'pt';
  const EN = global.SatirEN || {};
  const faltas = new Set();

  function preencher(modelo, vals) {
    let i = 0;
    return modelo.replace(/\{(\d*)\}/g, (_m, n) => {
      const v = n === '' ? vals[i++] : vals[Number(n)];
      return v === undefined || v === null ? '' : String(v);
    });
  }

  function traduzir(chave) {
    if (idioma !== 'en') return chave;
    const t = EN[chave];
    if (typeof t === 'string') return t;
    faltas.add(chave);
    return chave;
  }

  function Tx(s, ...vals) {
    if (Array.isArray(s) && s.raw) {                 // Tx`...${x}...`
      const chave = s.join('{}');
      if (idioma !== 'en') return s.reduce((a, x, i) => a + x + (i < vals.length ? (vals[i] ?? '') : ''), '');
      return preencher(traduzir(chave), vals);
    }
    return typeof s === 'string' ? traduzir(s) : s;
  }

  global.Tx = Tx;
  global.SatirIdioma = { idioma, Tx, faltas: () => [...faltas], ingles: idioma === 'en' };
  document.documentElement.lang = idioma === 'en' ? 'en' : 'pt-BR';
  // O texto fixo do index.html (o resto da tela é montado pelo app.js, já traduzido).
  if (idioma === 'en') {
    const troca = (sel, f) => { const n = document.querySelector(sel); if (n) f(n); };
    troca('#arvore', (n) => n.setAttribute('aria-label', 'Networks and windows'));
    troca('#area-vazia > div:nth-child(2)', (n) => { n.textContent = 'No windows open.'; });
    troca('#area-vazia > .dica', (n) => { n.textContent = 'Click a chat in the tree or the tabs, or drag it here.'; });
  }
})(window);
