// SatirIRC: as bobeiras. Tudo que é texto pronto mora aqui, pra quem quiser
// editar sem precisar entender o resto do código.
'use strict';

(function (global) {
  const Tx = (typeof window !== 'undefined' && window.Tx) || ((s, ...v) => (Array.isArray(s) && s.raw ? s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ''), '') : s));
  const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

  // Códigos de formatação do mIRC (os mesmos de 1997, nunca mudaram).
  const C = '\x03', N = '\x02', I = '\x1D', R = '\x0F';

  const SLAPS = [
    Tx('dá uma bofetada em {alvo} com uma truta grande e fedida'),
    Tx('acerta {alvo} com um disquete de 3½ formatado errado'),
    Tx('bate em {alvo} com o cabo da internet discada, que faz aquele barulho'),
    Tx('arremessa um CD da AOL na cabeça de {alvo}'),
    Tx('dá um tapa em {alvo} com o manual do Windows 98 inteiro'),
    Tx('joga um teclado ABNT2 sem o Ç em {alvo}'),
    Tx('acerta {alvo} com um bagre ensaboado da política nacional'),
    Tx('esfrega um boleto vencido na cara de {alvo}'),
    Tx('dá uma voadora em {alvo} usando o print de uma conversa que {alvo} jurava ter apagado'),
    Tx('bate em {alvo} com um pen drive de 128 MB que tem "TCC_FINAL_agoravai(3).doc"'),
    Tx('acerta {alvo} com o modem US Robotics de 56k que nunca passou de 28.8'),
    Tx('dá um peteleco em {alvo} com a régua do coach quântico'),
  ];

  const ZOACOES = [
    Tx('{alvo} tem a profundidade intelectual de uma corrente de WhatsApp de tia'),
    Tx('{alvo} digita "kkkkk" com a cara mais séria do Brasil'),
    Tx('se burrice desse dinheiro, {alvo} tava no Forbes, mas ia cair num golpe do Pix'),
    Tx('{alvo} é o tipo de pessoa que lê só o título e já tem opinião formada'),
    Tx('{alvo} tem a firmeza de um político em ano de eleição'),
    Tx('o histórico de busca de {alvo} faria um padre largar a batina'),
    Tx('{alvo} ainda acha que "visualizou e não respondeu" é crime previsto na Constituição'),
    Tx('{alvo} faz curso de investimento com quem vende curso de investimento'),
    Tx('{alvo} tem a autoestima de um comentário em portal de notícia'),
    Tx('{alvo} acredita em horóscopo, mas só quando é bom'),
    Tx('a última ideia original de {alvo} foi em 2009 e era plágio'),
    Tx('{alvo} é tão chato que até o antivírus pediu pra ser desinstalado'),
    Tx('{alvo} mandou "bom dia" com GIF de flor e acha que isso é personalidade'),
    Tx('{alvo} é a prova viva de que a seleção natural tira férias'),
    Tx('{alvo} usa "a nível de" em toda frase a nível de sempre'),
  ];

  const BOLA8 = [
    Tx('Sim. Infelizmente.'), Tx('Não, e ainda bem.'), Tx('Pergunta pro seu terapeuta.'),
    Tx('Os astros dizem que sim, mas os astros são uns irresponsáveis.'),
    Tx('Depende de quanto você paga.'), Tx('Com certeza, confia (não confia).'),
    Tx('Nem a pau, Juvenal.'), Tx('A resposta tá dentro de você. E tá errada.'),
    Tx('Sim, se Mercúrio não estiver em boleto atrasado.'), Tx('Melhor nem saber.'),
    Tx('Pergunta de novo quando tiver sóbrio.'), Tx('Tudo indica que sim, e tudo indica mal.'),
  ];

  const MOTIVOS_AUSENCIA = [
    { rotulo: Tx('Cagando'), sufixo: Tx('cagando'), msg: Tx('fui resolver umas pendências intestinais') },
    { rotulo: Tx('Comendo'), sufixo: Tx('comendo'), msg: Tx('fui comer, volto mais pesado') },
    { rotulo: Tx('Dormindo'), sufixo: Tx('zzz'), msg: Tx('dormindo. Se for urgente, não é') },
    { rotulo: Tx('Trampando'), sufixo: Tx('trampo'), msg: Tx('fingindo que trabalho, não atrapalha') },
    { rotulo: Tx('No bar'), sufixo: Tx('nobar'), msg: Tx('no bar. A responsabilidade fica pra segunda') },
    { rotulo: Tx('Na terapia'), sufixo: Tx('terapia'), msg: Tx('na terapia, falando de vocês') },
    { rotulo: Tx('Vendo vídeo'), sufixo: Tx('vendo'), msg: Tx('vendo vídeo do Satirismo (o que mais seria)') },
    { rotulo: Tx('Fui'), sufixo: Tx('fui'), msg: Tx('fui e não sei se volto') },
  ];
  const AUSENTE_AUTOMATICO = { rotulo: 'AFK', sufixo: 'afk', msg: Tx('largou o PC ligado e sumiu (ausente automático)') };

  // Mensagem de saída (QUIT). Sempre termina com o link e a assinatura.
  const MENSAGENS_SAIDA = [
    Tx('Fui esperar o Tiaguinho. Ele tá chegando.'),
    Tx('Fui embora com o meu saco.'),
    Tx('Isso é Chutambô. 100% Jesus.'),
    Tx('Um beijo muito carinhoso, fiquem com Deus e até amanhã.'),
    Tx('Vixe, o Magal tá crendo.'),
    Tx('Fique em paz, se você for capaz.'),
    Tx('Saí pra construir um buraco. Peça a ajuda dos seus pais.'),
    Tx('Por que vocês destroem tudo o que eu amo?'),
    Tx('Cultive o pânico. Cultive o medo. Tchau.'),
    Tx('O pai do Tiaguinho me deu a carteirinha da saída.'),
    Tx('Fui pro muro. O Paçé ainda tá falando.'),
    Tx('Desconectado pela realidade. A realidade venceu de novo.'),
    Tx('Saí pra comprar cigarro em Contagem.'),
    Tx('A conta de luz venceu. A da internet também.'),
    Tx('Fui ali ser produtivo. Mentira.'),
    Tx('Ctrl+Alt+Del na vida.'),
    Tx('Fui satirizar torto pra voltar direito.'),
    Tx('Fui me esconder na deep web.'),
    Tx('O modem gritou e minha mãe puxou o fio.'),
    Tx('Fui ver o horóscopo hipster. Não sobrevivi.'),
    Tx('Eu não sou seu líder, eu não sou seu seguidor. Fui.'),
    Tx('Fui e volto pior.'),
    Tx('Tá gravando aí, Reginaldo? Pode desligar.'),
    Tx('Netsplit emocional.'),
    Tx('Fui tomar Kip Kuler na praça vestido de bichinho.'),
    Tx('Saí do IRC, mas o IRC não sai de mim.'),
    Tx('Cine Vacilo: o meu tempo aqui foi um enorme vacilo.'),
    Tx('Castigat ridendo mores.'),
  ];
  const ASSINATURA = Tx('satirismo.org | SatirIRC');
  function saida() {
    const f = sortear(MENSAGENS_SAIDA);
    const s = `${f} — ${ASSINATURA}`;
    return s.length <= 200 ? s : ASSINATURA;
  }

  // ASCII emojis (kaomoji). Uma linha só, pra não virar enchente no canal.
  const ASCII = [
    { nome: Tx('Dar de ombros'), linhas: ['¯\\_(ツ)_/¯'] },
    { nome: Tx('Olhar suspeito'), linhas: ['( ͡° ͜ʖ ͡°)'] },
    { nome: Tx('Virar a mesa'), linhas: ['(╯°□°）╯︵ ┻━┻'] },
    { nome: Tx('Virar a mesa com ódio'), linhas: ['(ノಠ益ಠ)ノ彡┻━┻'] },
    { nome: Tx('Desvirar a mesa'), linhas: ['┬─┬ノ( º _ ºノ)'] },
    { nome: Tx('Reprovação'), linhas: ['ಠ_ಠ'] },
    { nome: Tx('Desaprovação maliciosa'), linhas: ['( ಠ ͜ʖಠ)'] },
    { nome: Tx('Por quê?!'), linhas: ['ლ(ಠ益ಠლ)'] },
    { nome: Tx('Bora sair na mão'), linhas: ['(ง\'̀-\'́)ง'] },
    { nome: Tx('Marombeiro'), linhas: [Tx('ᕦ(ò_óˇ)ᕤ')] },
    { nome: Tx('Óculos escuros'), linhas: ['( •_•)>⌐■-■    (⌐■_■)'] },
    { nome: Tx('Desconfiado'), linhas: ['(¬_¬)'] },
    { nome: Tx('Malícia'), linhas: ['(¬‿¬)'] },
    { nome: Tx('Hein?'), linhas: ['(o_O)'] },
    { nome: Tx('Olhão'), linhas: ['(ʘ‿ʘ)'] },
    { nome: Tx('Neutro'), linhas: ['(•_•)'] },
    { nome: Tx('Vergonha alheia'), linhas: ['(;一_一)'] },
    { nome: Tx('Sei lá'), linhas: ['┐(‘～`；)┌'] },
    { nome: Tx('Chorando'), linhas: ['(T_T)'] },
    { nome: Tx('Chorando de verdade'), linhas: ['(ಥ﹏ಥ)'] },
    { nome: Tx('Desespero'), linhas: ['o(╥﹏╥)o'] },
    { nome: Tx('Morri'), linhas: [Tx('(×_×)')] },
    { nome: Tx('Dormindo'), linhas: [Tx('(-_-) zzZ')] },
    { nome: Tx('Comemorando'), linhas: ['\\(^o^)/'] },
    { nome: Tx('Feliz'), linhas: ['(ᵔᴥᵔ)'] },
    { nome: Tx('Satisfeito'), linhas: ['<(￣︶￣)>'] },
    { nome: Tx('Florzinha'), linhas: ['(✿◠‿◠)'] },
    { nome: Tx('Ursinho'), linhas: ['ʕ•ᴥ•ʔ'] },
    { nome: Tx('Abraço'), linhas: ['(づ｡◕‿‿◕｡)づ'] },
    { nome: Tx('Dá aqui'), linhas: ['༼ つ ◕_◕ ༽つ'] },
    { nome: Tx('Aponta'), linhas: ['(☞ﾟヮﾟ)☞'] },
    { nome: Tx('Aponta de volta'), linhas: ['☜(ﾟヮﾟ☜)'] },
    { nome: Tx('Ideia!'), linhas: ['(°ロ°)☝'] },
    { nome: Tx('Comendo'), linhas: ['(っ˘ڡ˘ς)'] },
    { nome: Tx('Sorriso de psicopata'), linhas: ['(҂◡_◡) ᕤ'] },
    { nome: Tx('Dinheiro'), linhas: ['[̲̅$̲̅(̲̅ ͡° ͜ʖ ͡°̲̅)̲̅$̲̅]'] },
    { nome: Tx('A truta'), linhas: [Tx('><(((º>  slap!')] },
    { nome: Tx('Rosa (pra pedir desculpa)'), linhas: [Tx('@}-,-\'-,-- pra você')] },
    { nome: Tx('Caixão (morri de rir)'), linhas: ['   _____', '  /     \\',Tx(' |  RIP  |'), Tx(' |  kkkk |'), ' |_______|'] },
  ];

  const ARCO = [4, 7, 8, 9, 11, 12, 13];
  function arcoIris(texto) {
    let i = 0;
    let saida = '';
    for (const ch of texto) {
      if (ch === ' ') { saida += ' '; continue; }
      saida += C + String(ARCO[i++ % ARCO.length]).padStart(2, '0') + ch;
    }
    return saida + R;
  }

  function trocar(modelo, alvo) { return modelo.replace(/\{alvo\}/g, alvo); }

  global.SatirMacros = {
    sortear, trocar, arcoIris,
    slap: (alvo) => trocar(sortear(SLAPS), alvo),
    zoar: (alvo) => trocar(sortear(ZOACOES), alvo),
    bola8: () => sortear(BOLA8),
    dado: (lados = 6) => 1 + Math.floor(Math.random() * lados),
    moeda: () => (Math.random() < 0.5 ? Tx('cara') : Tx('coroa')),
    saida, ASSINATURA,
    MOTIVOS_AUSENCIA, AUSENTE_AUTOMATICO, ASCII,
    codigos: { C, N, I, R },
  };
})(typeof window !== 'undefined' ? window : globalThis);
