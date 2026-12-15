// Teste das cores e formatação (ui/formato.js), sem abrir o app: node teste/teste-formato.js
'use strict';
const F = require('../ui/formato.js');

let falhas = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FALHOU ') + msg); if (!cond) falhas++; };
const p = (t) => F.pedacos(t).map((x) => `${x.texto}[${x.fg ?? '-'},${x.bg ?? '-'}${x.b ? ' b' : ''}${x.i ? ' i' : ''}${x.u ? ' u' : ''}${x.s ? ' s' : ''}${x.rev ? ' r' : ''}]`).join('');

ok(F.deBarras('\\c4,3oi') === '\x034,3oi', '\\c4,3 vira cor 4 no fundo 3 (o jeito do Zaro)');
ok(F.deBarras('\\bnegrito\\b \\iitálico\\i \\usub\\u \\stachado\\s \\rinv\\r \\ofim') === '\x02negrito\x02 \x1Ditálico\x1D \x1Fsub\x1F \x1Etachado\x1E \x16inv\x16 \x0Ffim', 'todos os códigos com barra');
ok(F.deBarras('C:\\\\bruno') === 'C:\\bruno', '\\\\ vira uma barra de verdade');
ok(F.deBarras('C:\\Bruno e C:\\Windows') === 'C:\\Bruno e C:\\Windows', 'maiúscula não vira código');
ok(F.deBarras('fim\\') === 'fim\\', 'barra no fim fica');
ok(F.paraBarras('\x034,3oi\x02 C:\\bruno') === '\\c4,3oi\\b C:\\\\bruno', 'volta pra barra (e protege a barra de verdade)');
ok(F.deBarras(F.paraBarras('a\\b\x02c\\\\d\x0F')) === 'a\\b\x02c\\\\d\x0F', 'ida e volta não estraga nada');

ok(p('\x034,3oi') === 'oi[4,3]', 'cor e fundo');
ok(p('\x0304,03oi') === 'oi[4,3]', 'dois dígitos');
ok(p('\x0352oi') === 'oi[52,-]', 'cor estendida 52 (antes virava a 4)');
ok(F.corHex(52) === '#ff0000' && F.corHex(98) === '#ffffff' && F.corHex(16) === '#470000', 'tabela das 99 cores');
ok(p('\x034,oi') === ',oi[4,-]', 'vírgula sem número é texto');
ok(p('\x0399,1oi') === 'oi[-,1]', '99 = cor normal');
ok(p('\x034a\x03b') === 'a[4,-]b[-,-]', '\\x03 sozinho tira a cor');
ok(p('\x04ff8800,000000oi') === 'oi[#ff8800,#000000]', 'cor em hex (\\x04)');
ok(p('\x02\x1D\x1F\x1E\x16x\x0Fy') === 'x[-,- b i u s r]y[-,-]', 'negrito, itálico, sublinhado, tachado, inverte e normal');
ok(F.tirar('\x034,3a\x02b\x04ff0000c\x0F') === 'abc', 'tirar tudo');
ok(F.prefixo({ fg: 4 }) === '\x0304' && F.prefixo({ fg: 4, bg: 1, negrito: true }) === '\x02\x0304,01' && F.prefixo({ bg: 8 }) === '\x0399,08' && F.prefixo({}) === '', 'prefixo da minha cor');
ok(p(F.prefixo({ fg: 4 }) + '2 cervejas') === '2 cervejas[4,-]', 'minha cor com número na frente não vira cor 42');

console.log(falhas ? `${falhas} FALHARAM` : 'TUDO CERTO');
process.exit(falhas ? 1 : 0);
