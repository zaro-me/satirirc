// Teste do motor dos aliases (ui/script.js), sem abrir o app: node teste/teste-script.js
'use strict';
const S = require('../ui/script.js');

let falhas = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FALHOU ') + msg); if (!cond) falhas++; };
const ctx = (params = [], extra = {}) => ({ params, me: 'zaro', chan: '#satirismo', active: '#satirismo', network: 'SATIRISMO.ORG', server: 'irc.satirismo.org', nick: '', ...extra });

(async () => {
  const txt = [
    '; comentário',
    '/rs /say aohAOHoahOAHOha',
    'oi /say Olá, $1! | /me acena pra $1',
    '/j /join #$1',
    '/F5 /say F5!',
    'sF6 /me shift',
    '/bomdia {',
    '  /say Bom dia, $chan!',
    '  ; comentário dentro',
    '  /me serve café | /say com ódio',
    '}',
    '/um { /say a | /say b }',
    '/rs /say repetido',
    'nome!ruim /say x',
    '/vazio',
    '/aberto {',
    '  /say nunca fecha',
  ].join('\n');
  const { aliases, erros } = S.ler(txt);
  ok(aliases.get('rs').comandos[0] === '/say aohAOHoahOAHOha', '/rs manda o texto (o pedido do Zaro)');
  ok(aliases.get('oi').comandos.length === 2, 'nome sem barra e | separa dois comandos');
  ok(aliases.get('f5').tecla === 'F5' && aliases.get('sf6').tecla === 'Shift+F6', 'F5 e sF6 viram tecla');
  ok(aliases.get('bomdia').comandos.join(' / ') === '/say Bom dia, $chan! / /me serve café / /say com ódio', 'bloco { } com comentário e | dentro');
  ok(aliases.get('um').comandos.length === 2, 'bloco numa linha só');
  ok(erros.some((e) => e.linha === 13 && /já existe/.test(e.msg)), 'repetido avisa e vale o primeiro');
  ok(erros.some((e) => e.linha === 14), 'nome com ! avisa');
  ok(erros.some((e) => e.linha === 15 && /vazio/.test(e.msg)), 'alias vazio avisa');
  ok(erros.some((e) => e.linha === 16 && /não fechou/.test(e.msg)), '{ sem } avisa');
  ok(S.separar('a|b c').length === 1, '"a|b" sem espaço fica inteiro');

  const av = (l, c) => S.avaliar(l, c);
  ok(await av('/say Olá, $1!', ctx(['Pazé'])) === '/say Olá, Pazé!', '$1');
  ok(await av('/say $2-', ctx(['a', 'b', 'c d'])) === '/say b c d', '$2-');
  ok(await av('/say $1-2 [$0]', ctx(['a', 'b', 'c'])) === '/say a b [3]', '$1-2 e $0');
  ok(await av('/join #$1', ctx(['canal'])) === '/join #canal' && await av('/join #$1', ctx(['#já'])) === '/join #já', '#$1 põe # só se faltar');
  ok(await av('/say R$10 e R$ 5', ctx(['x'])) === '/say R$10 e R$ 5', 'R$10 não vira variável');
  ok(await av('/say $me em $chan na $network', ctx()) === '/say zaro em #satirismo na SATIRISMO.ORG', '$me $chan $network');
  ok(await av('/say $eu $canal $rede', ctx()) === '/say zaro #satirismo SATIRISMO.ORG', 'variáveis em português');
  ok(await av('/say $1 $+ !', ctx(['fulano'])) === '/say fulano!', '$+ cola');
  ok(await av('/mode # +o $1', ctx(['x'])) === '/mode #satirismo +o x', '# sozinho = canal atual');
  ok(await av('/say custa $caro', ctx()) === '/say custa $caro', '$palavra desconhecida fica como está');
  const n = Number((await av('$rand(3,5)', ctx())));
  ok(n >= 3 && n <= 5, '$rand(3,5)');
  ok(await av('/say $?="Quem?"', ctx([], { perguntar: async (t) => t + ' Pazé' })) === '/say Quem? Pazé', '$?="pergunta"');
  ok(await av('/slap $alvo', ctx([], { alvo: async () => 'Tiaguin' })) === '/slap Tiaguin', '$alvo');
  let erro = null;
  try { await av('/kick $$1', ctx()); } catch (e) { erro = e; }
  ok(erro && erro.faltou === '1', '$$1 sem parâmetro para o alias');
  erro = null;
  try { await av('/say $?', ctx([], { perguntar: async () => null })); } catch (e) { erro = e; }
  ok(erro && erro.cancelou, 'cancelar a pergunta para o alias');

  console.log(falhas ? `${falhas} FALHARAM` : 'TUDO CERTO');
  process.exit(falhas ? 1 : 0);
})();
