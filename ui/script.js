// SatirIRC: o motor dos aliases (a aba Aliases do editor de script, Alt+R).
// Mesmo jeito do mIRC de 1997:
//
//   /rs /say aohAOHoahOAHOha          ← /rs manda isso no canal
//   /oi /say Olá, $1! | /me acena     ← | separa comandos; $1 = o que vem depois do /oi
//   /j /join #$1                      ← #$1 põe o # se você esquecer
//   /F5 /say tô atualizando a vida    ← alias com nome de tecla vira atalho (sF5 = Shift, cF5 = Ctrl)
//   /bomdia {                         ← chaves pra vários comandos, um por linha
//     /say Bom dia, $chan!
//     /me serve café com ódio
//   }
//   ; linha começando com ; é comentário
//
// Aqui só tem a leitura do texto e a troca das variáveis ($1, $me, $chan...). Quem roda os
// comandos é o app.js, que conhece a conexão.
'use strict';

(function (global) {
  const Tx = (typeof window !== 'undefined' && window.Tx) || ((s, ...v) => (Array.isArray(s) && s.raw ? s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ''), '') : s));
  const NOME_OK = /^[\p{L}\p{N}_-]{1,32}$/u;

  // Alias com nome de tecla, igual o mIRC: F2, sF2 (Shift), cF2 (Ctrl), aF2 (Alt).
  function teclaDoAlias(nome) {
    const m = /^([sca]?)f([1-9]|1[0-2])$/i.exec(nome);
    if (!m) return null;
    const mod = { s: Tx('Shift+'), c: Tx('Ctrl+'), a: Tx('Alt+'), '': '' }[m[1].toLowerCase()];
    return mod + 'F' + m[2];
  }

  // Separa "a | b | c" (com espaço dos dois lados, igual o mIRC; "a|b" fica inteiro).
  const separar = (linha) => linha.split(/\s\|\s/).map((s) => s.trim()).filter(Boolean);

  // Lê o texto da aba Aliases. Devolve { aliases: Map(nome minúsculo → alias), erros: [{ linha, msg }] }.
  function ler(texto) {
    const aliases = new Map();
    const erros = [];
    const L = String(texto || '').split(/\r?\n/);
    for (let i = 0; i < L.length; i++) {
      const s = L[i].trim();
      if (!s || s.startsWith(';')) continue;
      const linha = i + 1;
      if (s === '}') { erros.push({ linha, msg: Tx('Tem um } sobrando aqui.') }); continue; }
      const m = /^\/?([^\s{]+)\s*([\s\S]*)$/.exec(s);
      const nome = m[1];
      let corpo = m[2].trim();
      const comandos = [];
      if (corpo.startsWith('{')) {
        corpo = corpo.slice(1).trim();
        if (corpo.endsWith('}')) {
          comandos.push(...separar(corpo.slice(0, -1)));
        } else {
          if (corpo) comandos.push(...separar(corpo));
          let fechou = false;
          while (++i < L.length) {
            let t = L[i].trim();
            if (!t || t.startsWith(';')) continue;
            if (t === '}') { fechou = true; break; }
            if (t.endsWith(' }')) { t = t.slice(0, -2).trim(); comandos.push(...separar(t)); fechou = true; break; }
            comandos.push(...separar(t));
          }
          if (!fechou) erros.push({ linha, msg: Tx`O { do /${nome} não fechou. Falta uma linha só com }.` });
        }
      } else {
        comandos.push(...separar(corpo));
      }
      if (!NOME_OK.test(nome)) { erros.push({ linha, msg: Tx`"${nome}" não serve de nome: só letras, números, - e _ (até 32).` }); continue; }
      const chave = nome.toLowerCase();
      if (!comandos.length) { erros.push({ linha, msg: Tx`/${nome} está vazio: escreva o que ele faz do lado.` }); continue; }
      if (aliases.has(chave)) { erros.push({ linha, msg: Tx`/${nome} já existe na linha ${aliases.get(chave).linha}; vale o primeiro.` }); continue; }
      aliases.set(chave, { nome, comandos, linha, tecla: teclaDoAlias(nome) });
    }
    return { aliases, erros };
  }

  class Faltou extends Error { constructor(n) { super(Tx('faltou o parâmetro ') + n); this.faltou = n; } }
  class Cancelou extends Error { constructor() { super('cancelado'); this.cancelou = true; } }

  // Troca as variáveis de uma linha. ctx: { params: [], me, chan, active, network, server, nick,
  // perguntar(texto) → Promise<string|null>, alvo() → Promise<string|null> }.
  //   $1 $2 ... $9   palavra N       $1-  da 1ª em diante     $2-3  da 2ª à 3ª     $0  quantas
  //   $$1            obrigatório: sem ele o alias não roda
  //   #$1            põe # na frente se não tiver
  //   #              o canal atual (sozinho, entre espaços)
  //   $me $chan $active $network $server $nick $time $date   (e $eu $canal $rede $hora $data)
  //   $rand(1,10)    número sorteado     $?="pergunta"  pergunta na hora     $alvo  escolhe alguém
  //   $+             cola o que está dos dois lados: $1 $+ !  →  fulano!
  async function avaliar(linha, ctx) {
    const p = ctx.params || [];
    const intervalo = (de, traco, ate) => {
      const ini = Number(de);
      if (ini === 0 && !traco) return String(p.length);
      if (!traco) return p[ini - 1] || '';
      return p.slice(Math.max(0, ini - 1), ate ? Number(ate) : undefined).join(' ');
    };
    const agora = new Date();
    const dois = (n) => String(n).padStart(2, '0');
    const NOMES = {
      me: () => ctx.me, eu: () => ctx.me,
      chan: () => ctx.chan, canal: () => ctx.chan,
      active: () => ctx.active,
      network: () => ctx.network, rede: () => ctx.network,
      server: () => ctx.server,
      nick: () => ctx.nick,
      time: () => `${dois(agora.getHours())}:${dois(agora.getMinutes())}:${dois(agora.getSeconds())}`,
      hora: () => `${dois(agora.getHours())}:${dois(agora.getMinutes())}`,
      date: () => `${dois(agora.getDate())}/${dois(agora.getMonth() + 1)}/${agora.getFullYear()}`,
      data: () => `${dois(agora.getDate())}/${dois(agora.getMonth() + 1)}/${agora.getFullYear()}`,
    };
    const RE = /(#?)\$(\$?)(\d)(?!\d)(?:(-)(\d)?(?!\d))?|\$\+|\$\?(?:="([^"]*)")?|\$rand\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)|\$([A-Za-z]+)|(^|\s)#(?=\s|$)/g;
    let saida = '';
    let ult = 0;
    let m;
    while ((m = RE.exec(linha))) {
      saida += linha.slice(ult, m.index);
      ult = RE.lastIndex;
      const [tudo, cerquilha, obrig, num, traco, ate, pergunta, r1, r2, nome, espaco] = m;
      if (num !== undefined) {
        const v = intervalo(num, traco, ate);
        if (obrig && !v) throw new Faltou(num);
        saida += cerquilha && v ? (/^[#&]/.test(v) ? v : '#' + v) : v;
      } else if (tudo === '$+') {
        saida += '\u0001';
      } else if (tudo.startsWith('$?')) {
        const r = ctx.perguntar ? await ctx.perguntar(pergunta || 'Digite:') : null;
        if (r === null || r === undefined) throw new Cancelou();
        saida += r;
      } else if (r1 !== undefined) {
        const a = Math.min(Number(r1), Number(r2));
        const b = Math.max(Number(r1), Number(r2));
        saida += String(a + Math.floor(Math.random() * (b - a + 1)));
      } else if (nome !== undefined) {
        const k = nome.toLowerCase();
        if (k === 'alvo') {
          const r = ctx.alvo ? await ctx.alvo() : null;
          if (!r) throw new Cancelou();
          saida += r;
        } else if (NOMES[k]) saida += NOMES[k]() || '';
        else saida += tudo; // $qualquercoisa que não é variável fica como está (ex.: "custa $caro")
      } else {
        saida += (espaco || '') + (ctx.chan || '#');
      }
    }
    saida += linha.slice(ult);
    return saida.replace(/\s*\u0001\s*/g, '');
  }

  global.SatirScript = { ler, avaliar, teclaDoAlias, separar };
  if (typeof module !== 'undefined') module.exports = global.SatirScript;
})(typeof window !== 'undefined' ? window : globalThis);
