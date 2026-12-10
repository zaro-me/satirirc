// SatirIRC: as bobeiras. Tudo que é texto pronto mora aqui, pra quem quiser
// editar sem precisar entender o resto do código.
'use strict';

(function (global) {
  const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

  // Códigos de formatação do mIRC (os mesmos de 1997, nunca mudaram).
  const C = '\x03', N = '\x02', I = '\x1D', R = '\x0F';

  const SLAPS = [
    'dá uma bofetada em {alvo} com uma truta grande e fedida',
    'acerta {alvo} com um disquete de 3½ formatado errado',
    'bate em {alvo} com o cabo da internet discada, que faz aquele barulho',
    'arremessa um CD da AOL na cabeça de {alvo}',
    'dá um tapa em {alvo} com o manual do Windows 98 inteiro',
    'joga um teclado ABNT2 sem o Ç em {alvo}',
    'acerta {alvo} com um bagre ensaboado da política nacional',
    'esfrega um boleto vencido na cara de {alvo}',
    'dá uma voadora em {alvo} usando o print de uma conversa que {alvo} jurava ter apagado',
    'bate em {alvo} com um pen drive de 128 MB que tem "TCC_FINAL_agoravai(3).doc"',
    'acerta {alvo} com o modem US Robotics de 56k que nunca passou de 28.8',
    'dá um peteleco em {alvo} com a régua do coach quântico',
  ];

  const ZOACOES = [
    '{alvo} tem a profundidade intelectual de uma corrente de WhatsApp de tia',
    '{alvo} digita "kkkkk" com a cara mais séria do Brasil',
    'se burrice desse dinheiro, {alvo} tava no Forbes, mas ia cair num golpe do Pix',
    '{alvo} é o tipo de pessoa que lê só o título e já tem opinião formada',
    '{alvo} tem a firmeza de um político em ano de eleição',
    'o histórico de busca de {alvo} faria um padre largar a batina',
    '{alvo} ainda acha que "visualizou e não respondeu" é crime previsto na Constituição',
    '{alvo} faz curso de investimento com quem vende curso de investimento',
    '{alvo} tem a autoestima de um comentário em portal de notícia',
    '{alvo} acredita em horóscopo, mas só quando é bom',
    'a última ideia original de {alvo} foi em 2009 e era plágio',
    '{alvo} é tão chato que até o antivírus pediu pra ser desinstalado',
    '{alvo} mandou "bom dia" com GIF de flor e acha que isso é personalidade',
    '{alvo} é a prova viva de que a seleção natural tira férias',
    '{alvo} usa "a nível de" em toda frase a nível de sempre',
  ];

  const BOLA8 = [
    'Sim. Infelizmente.', 'Não, e ainda bem.', 'Pergunta pro seu terapeuta.',
    'Os astros dizem que sim, mas os astros são uns irresponsáveis.',
    'Depende de quanto você paga.', 'Com certeza, confia (não confia).',
    'Nem a pau, Juvenal.', 'A resposta tá dentro de você. E tá errada.',
    'Sim, se Mercúrio não estiver em boleto atrasado.', 'Melhor nem saber.',
    'Pergunta de novo quando tiver sóbrio.', 'Tudo indica que sim, e tudo indica mal.',
  ];

  const MOTIVOS_AUSENCIA = [
    { rotulo: 'Cagando', sufixo: 'cagando', msg: 'fui resolver umas pendências intestinais' },
    { rotulo: 'Comendo', sufixo: 'comendo', msg: 'fui comer, volto mais pesado' },
    { rotulo: 'Dormindo', sufixo: 'zzz', msg: 'dormindo. Se for urgente, não é' },
    { rotulo: 'Trampando', sufixo: 'trampo', msg: 'fingindo que trabalho, não atrapalha' },
    { rotulo: 'No bar', sufixo: 'nobar', msg: 'no bar. A responsabilidade fica pra segunda' },
    { rotulo: 'Na terapia', sufixo: 'terapia', msg: 'na terapia, falando de vocês' },
    { rotulo: 'Vendo vídeo', sufixo: 'vendo', msg: 'vendo vídeo do Satirismo (o que mais seria)' },
    { rotulo: 'Fui', sufixo: 'fui', msg: 'fui e não sei se volto' },
  ];
  const AUSENTE_AUTOMATICO = { rotulo: 'AFK', sufixo: 'afk', msg: 'largou o PC ligado e sumiu (ausente automático)' };

  // Mensagem de saída (QUIT). Sempre termina com o link e a assinatura.
  const MENSAGENS_SAIDA = [
    'Fui esperar o Tiaguinho. Ele tá chegando.',
    'Fui embora com o meu saco.',
    'Isso é Chutambô. 100% Jesus.',
    'Um beijo muito carinhoso, fiquem com Deus e até amanhã.',
    'Vixe, o Magal tá crendo.',
    'Fique em paz, se você for capaz.',
    'Saí pra construir um buraco. Peça a ajuda dos seus pais.',
    'Por que vocês destroem tudo o que eu amo?',
    'Cultive o pânico. Cultive o medo. Tchau.',
    'O pai do Tiaguinho me deu a carteirinha da saída.',
    'Fui pro muro. O Paçé ainda tá falando.',
    'Desconectado pela realidade. A realidade venceu de novo.',
    'Saí pra comprar cigarro em Contagem.',
    'A conta de luz venceu. A da internet também.',
    'Fui ali ser produtivo. Mentira.',
    'Ctrl+Alt+Del na vida.',
    'Fui satirizar torto pra voltar direito.',
    'Fui me esconder na deep web.',
    'O modem gritou e minha mãe puxou o fio.',
    'Fui ver o horóscopo hipster. Não sobrevivi.',
    'Eu não sou seu líder, eu não sou seu seguidor. Fui.',
    'Fui e volto pior.',
    'Tá gravando aí, Reginaldo? Pode desligar.',
    'Netsplit emocional.',
    'Fui tomar Kip Kuler na praça vestido de bichinho.',
    'Saí do IRC, mas o IRC não sai de mim.',
    'Cine Vacilo: o meu tempo aqui foi um enorme vacilo.',
    'Castigat ridendo mores.',
  ];
  const ASSINATURA = 'satirismo.org | SatirIRC';
  function saida() {
    const f = sortear(MENSAGENS_SAIDA);
    const s = `${f} — ${ASSINATURA}`;
    return s.length <= 200 ? s : ASSINATURA;
  }

  // ASCII emojis (kaomoji). Uma linha só, pra não virar enchente no canal.
  const ASCII = [
    { nome: 'Dar de ombros', linhas: ['¯\\_(ツ)_/¯'] },
    { nome: 'Olhar suspeito', linhas: ['( ͡° ͜ʖ ͡°)'] },
    { nome: 'Virar a mesa', linhas: ['(╯°□°）╯︵ ┻━┻'] },
    { nome: 'Virar a mesa com ódio', linhas: ['(ノಠ益ಠ)ノ彡┻━┻'] },
    { nome: 'Desvirar a mesa', linhas: ['┬─┬ノ( º _ ºノ)'] },
    { nome: 'Reprovação', linhas: ['ಠ_ಠ'] },
    { nome: 'Desaprovação maliciosa', linhas: ['( ಠ ͜ʖಠ)'] },
    { nome: 'Por quê?!', linhas: ['ლ(ಠ益ಠლ)'] },
    { nome: 'Bora sair na mão', linhas: ['(ง\'̀-\'́)ง'] },
    { nome: 'Marombeiro', linhas: ['ᕦ(ò_óˇ)ᕤ'] },
    { nome: 'Óculos escuros', linhas: ['( •_•)>⌐■-■    (⌐■_■)'] },
    { nome: 'Desconfiado', linhas: ['(¬_¬)'] },
    { nome: 'Malícia', linhas: ['(¬‿¬)'] },
    { nome: 'Hein?', linhas: ['(o_O)'] },
    { nome: 'Olhão', linhas: ['(ʘ‿ʘ)'] },
    { nome: 'Neutro', linhas: ['(•_•)'] },
    { nome: 'Vergonha alheia', linhas: ['(;一_一)'] },
    { nome: 'Sei lá', linhas: ['┐(‘～`；)┌'] },
    { nome: 'Chorando', linhas: ['(T_T)'] },
    { nome: 'Chorando de verdade', linhas: ['(ಥ﹏ಥ)'] },
    { nome: 'Desespero', linhas: ['o(╥﹏╥)o'] },
    { nome: 'Morri', linhas: ['(×_×)'] },
    { nome: 'Dormindo', linhas: ['(-_-) zzZ'] },
    { nome: 'Comemorando', linhas: ['\\(^o^)/'] },
    { nome: 'Feliz', linhas: ['(ᵔᴥᵔ)'] },
    { nome: 'Satisfeito', linhas: ['<(￣︶￣)>'] },
    { nome: 'Florzinha', linhas: ['(✿◠‿◠)'] },
    { nome: 'Ursinho', linhas: ['ʕ•ᴥ•ʔ'] },
    { nome: 'Abraço', linhas: ['(づ｡◕‿‿◕｡)づ'] },
    { nome: 'Dá aqui', linhas: ['༼ つ ◕_◕ ༽つ'] },
    { nome: 'Aponta', linhas: ['(☞ﾟヮﾟ)☞'] },
    { nome: 'Aponta de volta', linhas: ['☜(ﾟヮﾟ☜)'] },
    { nome: 'Ideia!', linhas: ['(°ロ°)☝'] },
    { nome: 'Comendo', linhas: ['(っ˘ڡ˘ς)'] },
    { nome: 'Sorriso de psicopata', linhas: ['(҂◡_◡) ᕤ'] },
    { nome: 'Dinheiro', linhas: ['[̲̅$̲̅(̲̅ ͡° ͜ʖ ͡°̲̅)̲̅$̲̅]'] },
    { nome: 'A truta', linhas: ['><(((º>  slap!'] },
    { nome: 'Rosa (pra pedir desculpa)', linhas: ['@}-,-\'-,-- pra você'] },
    { nome: 'Caixão (morri de rir)', linhas: ['   _____', '  /     \\',' |  RIP  |', ' |  kkkk |', ' |_______|'] },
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
    moeda: () => (Math.random() < 0.5 ? 'cara' : 'coroa'),
    saida, ASSINATURA,
    MOTIVOS_AUSENCIA, AUSENTE_AUTOMATICO, ASCII,
    codigos: { C, N, I, R },
  };
})(typeof window !== 'undefined' ? window : globalThis);
