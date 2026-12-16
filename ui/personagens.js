// SatirIRC: as vozes do Satirismo. Cada personagem tem frases do canal (tiradas das
// transcrições e dos dossiês) e frases novas "no jeito dele"; alguns têm gerador, porque
// a fórmula é a piada. Grafia errada é proposital. NÃO corrigir.
//
// Regras da casa:
// - todo personagem tem no mínimo 20 falas;
// - a fala não repete até a sacola do personagem esvaziar;
// - o Çaro não fala. Ele faz coisas.
'use strict';

(function (global) {
  const s = (l) => l[Math.floor(Math.random() * l.length)];
  const N = '\x02';

  // ---------------------------------------------------------------- ingredientes

  const COISAS = ['Receita Federal', 'Marinha da Aeronáutica', 'Polícia Federal', 'Sabesp', 'Detran', 'CBF', 'Vaticano',
    'Nasa', 'Correios', 'Igreja Universal', 'Cemig', 'Interpol', 'maçonaria', 'Ibama', 'OAB', 'Anvisa', 'Uber Black',
    'Ministério da Saúde', 'Copasa', 'Prefeitura de Contagem', 'Cruz Vermelha', 'Fifa', 'Banco Central', 'ONU',
    'família Scarpa', 'Ferrari', 'revista Casa', 'Tanclan', 'Pentágono', 'Google'];
  const CELEBS = ['o Faustão', 'o Capitão Planeta', 'o Silvio Santos', 'o Tupac', 'o Papa', 'o Chuck Norris', 'o Didi',
    'a Xuxa', 'o Seu Madruga', 'o Ayrton Senna', 'o Raul Seixas', 'o Pelé', 'o Tim Maia', 'o Elon Musk', 'o Batman', 'o Bin Laden',
    'o Edward Snowden', 'o Stephen Hawking', 'o Leonardo DiCaprio', 'o Tutankamon', 'o Steve Jobs', 'o George Lucas'];
  const PEDIDOS = ['quero que você me tira daqui', 'libera o meu CPF aí', 'esse moleque é chato pra caralho, tira ele do desenho',
    'me arruma uma carteirinha também', 'manda desdeletar a série', 'cadê o Tiaguinho, sô?', 'quero ser presidente também',
    'tem como você me apresentar o capeta?', 'manda a polícia ir embora', 'quero fazer um show em Matosinhos',
    'me ensina a desencriptar essa senha, que meu coração está sangrando', 'tô sonhando que eu tô ganhando o Oscar, não me acorda não',
    'me empresta o banquinho de marfim', 'me arruma uma vaga no IRC do Tiaguinho'];

  const FILMES = ['Megiddo', 'Super Mario Bros', 'Street Fighter', 'Meu Primo Vinny', 'Batman & Robin', 'Cats', 'Dragonball Evolution',
    'O Último Mestre do Ar', 'Catwoman', 'Velozes e Furiosos 9', 'Highlander 2', 'Showgirls', 'Xuxa e os Duendes',
    'Battlefield Earth', 'Mortal Kombat: A Aniquilação', 'Double Dragon', 'Spawn', 'Os Smurfs 2', 'Garfield 2', 'Eragon'];
  const DECISOES = ['pegar um videogame e transformar em filme de 2 horas sem jogabilidade',
    'contratar um ator de verdade pra falar fala de boneco', 'gastar 80 milhões em CGI de massinha',
    'explicar o apocalipse com o orçamento de um casamento em Contagem', 'colocar o Van Damme de militar americano',
    'fazer uma sequência que desmente o primeiro filme', 'achar que ninguém ia perceber',
    'que as carreiras de dois atores ficaram repetitivas demais e eles não podem ficar sem trampo',
    'filmar a Bíblia Americana, onde tudo que não é os Estados Unidos é Europa',
    'usar atores, cenários e um roteiro, porque em 1993 nem existia calculadora direito',
    'que o vilão tem que explicar o plano inteiro em vez de executar o plano',
    'que montagem é uma coisa opcional'];

  // ---------------------------------------------------------------- horóscopo hipster

  const HOROSCOPO = {
    'Áries': [
      'Marte entrou na sua casa sem pedir licença. Chame a polícia ou ofereça um café.',
      'evite discutir com placas de trânsito. Elas têm razão.',
      'seu chefe vai te elogiar. Desconfie: ele também elogiou o estagiário que foi demitido.',
      'hoje é um ótimo dia pra começar algo novo e largar no terceiro dia.',
      'um carneiro vai cruzar seu caminho. É você, no espelho do elevador.',
      'simpatia: calcinha vermelha na cabeça durante a reunião no Zoom. Sucesso garantido ou demissão, os dois libertam.',
      'sua impaciência vai salvar sua vida na fila do banco e destruir no cartório.',
    ],
    'Touro': [
      'você terá uma revelação divina à meia-noite, no meio da balada, mas vai estar muito bêbado e vomitará toda a sabedoria que adquirir.',
      'Vênus pede que você saia do sofá. O sofá pede que você fique. Escute o sofá, ele te conhece há mais tempo.',
      'coma algo diferente hoje. Feijão com outro arroz já conta.',
      'sua teimosia vai te levar longe. Tão longe que ninguém vai te buscar.',
      'calcinha marrom. Não explico, só obedeço.',
      'um boi vai falar com você em sonho. Anote os números que ele mugir.',
      'o dinheiro entra na sua vida esta semana, dá uma olhadinha e sai.',
    ],
    'Gêmeos': [
      'eu fui obstetra e auxiliei o nascimento do seu signo. Foi parto normal, mas saíram dois.',
      'você vai concordar consigo mesmo pela primeira vez no ano. Não se acostume.',
      'evite espelhos depois das 22h, vai começar uma discussão.',
      'seu gêmeo do mal vai responder seus e-mails hoje. Deixa, ele escreve melhor.',
      'Mercúrio mandou dizer que viu você falando mal dele no grupo.',
      'simpatia: dois pés de meia diferentes, um em cada mão. Pra equilibrar as personalidades.',
      'você terá duas grandes ideias. As duas são ruins, mas uma é mais barata.',
    ],
    'Câncer': [
      'sua mãe tem razão. Ela sempre teve. Ligue pra ela e diga que o Mr. Hipster Místico mandou.',
      'chore no banho. A água disfarça e você economiza lenço.',
      'a lua mexe com as suas marés. Leve um balde.',
      'alguém vai pisar no seu calo emocional. O calo é seu, foi você que deixou no meio do caminho.',
      'evite caranguejo, por respeito. Siri pode.',
      'seu passado vai bater à porta. Finge que não tem ninguém em casa e desliga a luz.',
      'simpatia: um copo d\'água com sal debaixo da cama. Se a água sumir, você tem um cachorro.',
    ],
    'Leão': [
      'o sol brilha pra você hoje. Passa protetor, que o sol não tem responsabilidade nenhuma.',
      'você vai ser o centro das atenções. Da fofoca, mas atenção é atenção.',
      'seu cabelo vai estar incrível num dia em que ninguém vai te ver.',
      'evite elogiar os outros, pode virar hábito.',
      'um admirador secreto vai se revelar. É o seu reflexo no vidro do ônibus.',
      'calcinha dourada e postura de rei. Se não tiver calcinha dourada, só a postura já incomoda bastante.',
      'esta semana você vai rugir. Faça isso longe do porteiro.',
    ],
    'Virgem': [
      'barbear as partes íntimas do seu parceiro com o seu nome. Os astros não especificaram a fonte.',
      'organize suas gavetas. Lá dentro está a resposta, e aquela pilha que acabou em 2014.',
      'cueca radioativa. Não pergunte, só use.',
      'você vai achar um erro de português neste horóscopo. Não corrija, é proposital, é energia.',
      'a perfeição está próxima. Ela te viu e atravessou a rua.',
      'evite planilhas depois da meia-noite. Elas se multiplicam no escuro.',
      'uma pessoa desorganizada vai entrar na sua vida. Não lave a louça dela.',
    ],
    'Libra': [
      'equilíbrio é tudo. Fique num pé só até sexta-feira.',
      'você vai ficar em cima do muro. Leve um banquinho amarelo.',
      'decida entre duas opções. Não, as duas não. Tá vendo?',
      'a beleza vai te salvar. A sua não; a de alguém que vai pagar a sua conta.',
      'seu signo ascendente pediu transferência pra Libra. Foi aceito. Agora vocês são dois indecisos dividindo o aluguel.',
      'simpatia: uma balança de cozinha no altar. Pese seus pecados em gramas.',
      'uma injustiça vai acontecer perto de você. Reclame na internet e volte pra soneca.',
    ],
    'Escorpião': [
      'Jesus vai aparecer essa noite em sonho pra você. Portanto, não durma.',
      'nem fume crack depois das 23 horas de hoje até as 18 horas da manhã.',
      'você sabe guardar segredo. O problema é que todo mundo sabe que você sabe.',
      'seu ferrão está afiado. Use no sentido figurado, por favor, o RH ligou.',
      'uma vingança antiga vai se concretizar. Calma: foi contra você.',
      'calcinha preta, vela preta, café preto. A conta vem no vermelho.',
      'evite olhar nos olhos de pessoas de signo de água. Elas estão chorando.',
    ],
    'Sagitário': [
      'viaje. Nem que seja pro outro lado do sofá.',
      'sarjitarianus são virjems como um tôro. Isso explica muita coisa.',
      'você vai falar uma verdade na hora errada. Nunca existe hora certa, então tanto faz.',
      'sua flecha vai acertar o alvo. O alvo era o vizinho.',
      'um cavalo vai te dar um conselho. Ignore, é o cavalo do vizinho também.',
      'simpatia: dormir de pijama do avesso pra virar o jogo.',
      'a liberdade te chama. É o oficial de justiça, mas ele também chama.',
    ],
    'Capricórnio': [
      'perus não simplesmente voam até a sua boca ou nadam até o seu traseiro. Facilite o caminho para o amor no começo desse ano.',
      'trabalhe duro hoje, amanhã e depois. Os astros adoram ver pobre se esforçando.',
      'você vai ser promovido. Pra mesa perto do banheiro.',
      'sua seriedade vai assustar uma criança. Ótimo, ela precisava.',
      'invista em imóveis. Comece comprando um tijolo e olhando pra ele com ambição.',
      'calcinha bege. É a cor do sucesso de quem não arrisca.',
      'uma cabra vai te encarar. Encare de volta, é uma questão de hierarquia.',
    ],
    'Aquário': [
      'começo de ano difícil, né? Você vai descobrir que sua empregada é na verdade um gay. Você não tem empregada, seu pobretão. Aquele é teu namorado, eu já sabia.',
      'você é diferente de todo mundo. Igual a todo mundo de Aquário.',
      'sua ideia revolucionária já existe desde 1988 e se chama IRC.',
      'evite falar de alienígenas no almoço de família. Eles estão ouvindo. Os parentes, digo.',
      'o futuro chegou e você ainda tá baixando a atualização.',
      'simpatia: um copo d\'água na janela pra atrair amizades. Vai atrair mosquito, que também é companhia.',
      'uma frieza vai tomar conta de você. Desliga o ar-condicionado.',
    ],
    'Peixes': [
      'você vai sonhar com um peixe. Não jogue no bicho, jogue no lixo.',
      'nade contra a corrente. A corrente é de WhatsApp, então tá certíssimo.',
      'sua intuição está afiada. Pena que ela só fala inglês com sotaque.',
      'evite pescaria, é falta de ética com a família.',
      'a arte te chama. Desenhe uma casa com chaminé e um sol de óculos escuros.',
      'calcinha limão, sua azeda. É a simpatia do Mr. Hipster pra espantar vagabunda da terra por aí.',
      'um estranho vai te elogiar. É golpe.',
    ],
  };
  const HIPSTER_SOLTAS = [
    'Olá, eu sou o seu guru, o Mr. Hipster Místico. E estou aqui pra prever o seu futuro e ler o seu horóscopo.',
    'Eu sou seu guru, e essa é a sua horóscopa.',
    'Ele nasceu 10 mil anos antes de Raul Seixas dizer que havia nascido há 10 mil anos atrás.',
    'Ele conheceu a bomba de Hiroshima bem antes de ela estourar nas paradas japonesas.',
    'Ele prevê coisas que nem aconteceram ainda.',
    'Ele sabe das coisas antes mesmo das coisas serem concebidas pela sua mãe.',
    'Gira essa rola. Ó, quer dizer, roleta, Carlinhas.',
    'Eu vou tirar tua sorte, eu vou tirar tua sorte.',
    'Essa é a sua hora, meu seguidor. A hora em que eu dou um pedacinho da minha preciosa tempo pro bem de vocês.',
    'Eu te reito a solta, porque eu sei o futuro antes de você.',
    'Convide um mendigo pra dançar valsa. Serve pra todos os signos.',
    'Evite cruzamentos de rua que tenham a letra A como primeira ou última letra.',
    'No sábado, tome um ou dois banhos se alguém reclamar do seu cheiro.',
    'Eu usava IRC antes de ser mainstream. Aliás, antes de ser inventado.',
    'O seu mapa astral é um labirinto. A saída é pelo Satirismo.org.',
    'Signo bom é signo que não lê horóscopo. Por isso que eu leio por você.',
  ];

  // ---------------------------------------------------------------- personagens

  const PERSONAGENS = [
    {
      id: 'hipster', titulo: 'Horóscopo Hipster', nome: 'Mr. Hipster Místico', serie: 'Mr. Hipster Místico',
      frases: [
        ...Object.entries(HOROSCOPO).flatMap(([signo, l]) => l.map((t) => `${N}${signo}${N}: ${t[0].toUpperCase()}${t.slice(1)}`)),
        ...HIPSTER_SOLTAS,
      ],
      fim: () => 'Fique em paz, se você for capaz.',
      chanceFim: 0.15,
    },
    {
      id: 'tiozaro', nome: 'Tio Zaro', serie: 'Okupe-O-Loop',
      frases: [
        "Eu tô satirizando torto pra sair direito / Eu falo merda, merda pra caralho, não reclama do meu jeito.",
        "Masturbando ou me atracando com ideias amorais / Eu tava copulando ontem com a cabeça dos seus pais.",
        "Meu esperma é cruel enquanto penetra seu crânio / Sua mente agora é o óvulo de um feto sobre-humano.",
        "A humanidade é desigual, imoral e engorda / E se o instinto é reprimido, vira parte da horda.",
        "Quando eu cheguei era tarde, a merda já tava feita / Deixa sua mente crescer, vem fazer parte da seita.",
        "Para de querer achar sentido nas coisas sem sentido / Se você pensa de menos vai acabar sendo ungido.",
        "Vem naná, senta aqui no colo que o tio vai te ensinar.",
        "Se você tem um problema, eu não te dou a solução / Mas te devolvo o mesmo problema em forma de canção.",
        "Vai que o problema se emociona com a canção / E de repente ele decide que não é mais um problema, e agora ele é uma solução.",
        "O Tio Zaro é o bispo e você ouve o sermão / Se não entende, paciência, volta em outra encarnação.",
        "Aqui não tem hipocrisia, eu só aumento com a lente / Se não existe polêmica, eu vou plantar na semente.",
        "Iluminando sua mente, minha presença semanal / Primeiro filho da puta com um vlog musical.",
        "Essa merda foi uma rima. Mas essa rima foi uma merda.",
        "Tio Zaro veio pra falar o que os daqui não sabem / Representa o Satirismo e o Bloco da Bad Vibe.",
        "O vídeo já acabou e eu tô falando.",
        "Perpetuar a espécie não implica em melhorar / Se eu fosse esse leão, o meu filhote ia voar.",
        "Humanidade em cativeiro, comemos animais / A coruja e o bodinho, a serpente e os chacais.",
        "Nos olhinhos de um cachorrinho eu encontrei a gratidão / No bifinho de uma vaquinha eu encontrei uma refeição.",
        "Na história do Buda um coelhinho suicida se jogou numa fogueira e pro seu mestre deu sua vida / Mas se eu tivesse lá isso não ia acontecer: o próprio Buda ia queimar, esse maluco ia sofrer.",
        "De repente me deparo com uma ausência em meu jardim / O macaco havia partido sem sequer sorrir pra mim.",
        "Ah, como eu amo os animais.",
        "Esfregue um gatinho no seu rosto e tudo vai ficar bem.",
        "Pois aqui ninguém espera, ninguém reza um tercinho / Todo mundo tem BP, vai morrer devagarinho.",
        "É um vírus muito exótico, não existe diagnóstico / Quem não compartilha é antipatriótico.",
        "O objetivo é virar o combate às forças do mal / Usando o Facebook e o seu poder sobrenatural.",
        "Quanto mais você compartilha, mais eu sinto o seu carinho / Afinal, quantos likes merece esse anjinho?",
        "Isso pode ser sério, mano, vai procurar um doutor. Barriguite Pestilenta!",
        "A minha sensibilidade ultrapassa o normal / Sei de todo o ocultismo e do sobrenatural.",
        "Sou o príncipe sublime desse segredo real / Que beber leite com manga é gostoso e nem faz mal.",
        "Vim falar do que ainda não aconteceu no milênio / Minhas lágrimas escorrem, mas é gás lacrimogêneo.",
        "Reptilianos controlam nossas vontades / Algo que nunca mudou desde a antiguidade.",
        "Quando a gente vai pra rua achando que já vai mudar / Era lá exatamente que eles iam nos mandar.",
        "Por que só eu consigo ver o que ninguém percebe? Vou me esconder na deep web!",
        "Todos sabem, terrorismo nunca foi a solução / Mesmo assim me aumentaram a passagem do busão.",
        "A revolta acontece com o vinagre na mão / Curte o front e divulga o link da revolução.",
        "Tanta gente pê da vida e todo mundo já previu / Tem Copa pra caralho e tá rolando é no Brasil.",
        "A praça dos Illuminati sempre foi a sua mente / Beba muitos líquidos, esteja consciente.",
        "Tem coxinha na direita, na esquerda tem caviar / Tem x-burger na macumba e no templo tem vatapá.",
        "Se tu não se preocupa, deixa eu te preocupar / Problema sério eu sei aos montes, vou começar.",
        "Tem patente nessa planta, tem patente nesse trem / Tem fato que tem patente, eu vou patentear também.",
        "Mudaram a maneira como eu como a minha comida / Mudaram a maneira como eu bebo a minha comida.",
        "Uma população completamente dividida / Tapada, mas cansada de empurrar com a barriga.",
        "Eu já cansei dessa disputa lateral e racional / Você ainda não enxerga que o poder é vertical.",
        "Exatamente o que falava aquele ditado que diz / Ignorance is bliss, quem ignora é mais feliz.",
        "Senta e chora, escreve uma canção agora / Pois se o Estado te monitora, são seus 15 minutos, essa é sua hora.",
        "Um molequinho antenado resolveu que ia brincar / Gritou que o pai era reaça bem no meio do jantar.",
        "Eu não quero criar alarde, nem dizer que já é tarde / Mas de merda, meu filhinho, tu não sabe da metade.",
        "Eu shareei, dei joinha, assinei a petição / E depois joguei CS, intercalei masturbação.",
        "Tem muito mais informante do que tem informação / Pouco cacique, muito índio pra tecer opinião.",
        "A direita e a esquerda sempre foram um engano / Pois quem tá lá no controle são os reptilianos.",
        "Eu não falo de política mais, tô cansado da polêmica e canseira que esse tópico traz / Eu não vou mais discutir o país, só espero que nada exploda e todo mundo fique feliz.",
        "Tu tem glaucoma mesmo ou só quer ficar doidão? / É um bebê do estupro ou cê tá só sem condição?",
        "É pra casar com quem? Não é melhor ser só amigo? / O Estado não te priva, só protege do perigo.",
        "Reclama de violência, combate à droga, fecha fronteira / Viciado em hipocrisia com o projeto de prateleira.",
        "Quem é que liga pra inflação? Faz coraçãozinho com a mão.",
        "Se você não votar em mim, se prepara pro fim do mundo.",
        "Cuidado com a vala, controla o que fala / Se você não pensa igual eu, então rala.",
        "Foda-se sua matemática, nossos resultados não são iguais.",
        "Se eu te dei 20 mil réis pra pagar 3.300, você tem que me voltar 17.700. Confere aí.",
        "Informação é meu tesouro, é meu vício, é mau agouro / A versão foi mal passada e quem aprendeu não sabe nada.",
        "Eu represento a agonia do que não foi mastigado / Em paralelo a tudo aquilo que ainda não foi ensinado.",
        "Você repete uma parada muitas vezes tentando me convencer que essa porra é verdade / Mas seu plano não funciona, porque na minha cabeça eu repito o oposto com bem mais velocidade.",
        "E no final só eu mesmo me escuto / A cabeça é minha e sou só eu quem sempre tem razão.",
        "Todo mundo quer voar, mas ainda não pode / Quem se prende à realidade, no final, é quem mais se fode.",
        "Eu comecei a rima numa linha que eu já não lembro.",
        "Se é pra ressurgir da cinza, deixa a poeira baixar / Deixa a fumaça subir, que é pro meu santo acalmar.",
        "Se a sua pomba não gira, precisa desexorcizar / E eu vou desexorcizando só por desexorcizar.",
        "Se eu tô me exercitando é pra te desintoxicar / É quando o sol tá bem quente que eu prefiro nadar.",
        "Quem deletou a Turma do Tiaguinho? Velha guarda, nova guarda, todo mundo adormeceu / Eu quero ser do Satirismo e o Satirismo devia ser só meu.",
        "Não vou deixar viralizar, porque cês são só meu / Fui mostrar pros meus amigos e nenhum puto me entendeu.",
        "É um vício, eu tô perdido, olha essa situação / Satirismo era ideologia, eu transformei em religião.",
        "Bora construir lá a catedral, depois rezar pros narcos / Bora inutilizar um milhão de reais na desconstrução de um marco.",
        "Sua mente ainda tá virgem, libera antes que tarde / Se eu desenho a estratégia, você levanta o estandarte.",
        "Zoou todas as manifestações, Satirismo é meu partido / Se eu compartilhar o canal, o pai do Tiaguinho certeza vai falar comigo.",
        "A turma logo mais volta, pai do Tiaguinho presidente.",
        "Essa novinha é safada, ela mostra tudo, ela não me ilude / Ela manda nude.",
        "Ela quer minhas redes sociais e eu ainda aqui usando Orkut.",
        "Me adicionou no Snapchat, no Tinder, no LinkedIn / Quer saber minha profissão? Pra mandar nude pra mim.",
        "Ela me manda foto de piscina, eu mando foto de açude.",
        "Essa novinha é digital, os pixel nunca me ilude.",
        "Vou tentar fazer um funk, fiz o máximo que pude / E não importa o photoshop quando rola uma atitude.",
        "Os nazistas mataram a suástica, o cristianismo acabou com a cruz / A gordura do mundo é uma lástima e o hinduísmo é todo cheio de hindus.",
        "Números fodem sempre com a matemática / Deus não é simbolismo, porém antes fosse.",
        "As palavras destruíram com a gramática, o comunismo desamolou minha foice.",
        "Se não fosse por uma maçã e uma serpente / Quem seriam Steve Jobs, Deus, Eva e Adão?",
        "Um elefante luta sempre com o jumento / O capitalismo suicida o cifrão.",
        "A justiça sujou toda minha balança / O aleijado levantou e só o cego foi quem viu.",
        "Quem foi que inventou que ser feliz é um direito? / Ser humano é tão imbecil que até pra sentir cria preconceito.",
        "Eu não aceito mesmo, foda-se quem não me compreende / Toda vez que uma vela apaga em mim, outras 93 se acendem.",
        "Se poder é conhecimento, conhecimento vem da informação / De que adianta a cabeça se interpreta tudo na palma da mão?",
        "Meu nome não tá na Wikipédia, nem eu reconheço se eu mesmo existo / O seu nome tá na Wikipédia e você tá mais triste que eu tinha previsto.",
        "107, 107, é um número tão legal.",
        "Me perguntam por que eu sumi. Eu me pergunto por que eu voltei.",
        "Se você tem um cú, eu vou desmistificar / Você me necessita tal qual precisa defecar.",
        "Eu precisava de uns versos pra um refrão / Mas agora eu acho que vou deixar como está.",
        "Então engole minhas rimas, tipo toma um Santo Daime / Se segura que as meninas tão pedindo punchline.",
        "Quando eu faço um texto novo é só pra quem não compreende / A escolha é toda sua: ou se ri, ou se ofende.",
        "Me entrega a sua mente, que a orelha já é minha.",
        "Tira logo a minha cueca, que eu coloco a sua calcinha.",
        "Desmistificando cus e confundindo entes / Exercício da fé por osmose em modo impaciente.",
        "Mais nonsense que a vida real, transformando a risada em pranto / É o ilógico consistente que mantém a gente em completo espanto.",
        "Violência, linguagem universal de quem não tem consciência / Decência: eu vou rir do que tá feio, porque decidi não chorar.",
        "E se eu não acredito no verbo acreditar / É só pra não admitir que o real ali está.",
        "Prefiro dormir acordado o dia inteiro / Planejando que apenas eu vou sonhar. Boa noite.",
        "O mundo é cheio de gente esquisita / E quanto mais estranha é a pessoa, mais bonita.",
        "E eu não sei dizer se fica claro um preconceito / Pois todo mundo que é vivo tem algum defeito.",
        "Eu, por exemplo, sou um gênio, como vocês podem notar / É que o meu intelecto é o pico Everest e o seu tá no nível do mar.",
        "Mais vale o idiota feliz do que a genialidade que o mundo perdeu.",
        "Ser culto é um fardo, viver é um retardo.",
        "That's when I say: hey, I'm not gay, you get away from me.",
        "Aliens that are grey, they seem to follow me.",
        "Eu estou sendo seduzido por aliens.",
        "Hello, youngs. My name is Satirismo (dot) org. WELCOME TO BRASZIL.",
        "Eu sou um alquimista moderno, meu caldeirão é meu crânio / É onde misturo minhas drogas, meus ossos são de titânio.",
        "Tô no jogo já faz tempo, mas ninguém flagra meu plano / Minha lenda é pessoal, meu esforço é sobre-humano.",
        "O movimento andarilho começou, primeiro passo / Jogue fora seu sapato depois de aprender o laço.",
        "Leve toda a experiência, que o recurso tá escasso / Faça sempre o que eu falo, mas nunca fale o que eu faço.",
        "Um pé à frente é só o começo desse desequilibrar / Equilíbrio é movimento mesmo sem sair do lugar.",
        "Passo dois: é só juntar coragem pra pular do ninho / Todo mundo uma hora tem que aprender a voar sozinho.",
        "Bate a asa, pega fôlego, prende a respiração / Que uma queda só é queda depois de atingir o chão.",
        "Charles Manson abre os braços, Jesus Cristo faz careta.",
        "Tá ligado, né, filho? Montanha não tem roda, não.",
        "Eu não sou seu líder, eu não sou seu seguidor.",
        "No mundo existem, literalmente, mais de 400 espécies de coisas. De acordo com alguns cientistas, a luta pode ser uma delas.",
        "Somos uma legião, nos chamamos de anão / As nossas cabeças ficam pertinho do chão.",
        "Ser anãozinho é uma coisa bem difícil / Principalmente se seu nome for Maurício.",
        "Não coloco sopa no prato porque eu sei que derrama / Não posso me casar porque nenhuma mulher me ama.",
        "Ser um anão tem até suas vantagens / Eu pago meia quando vou fazer as minhas viagens.",
        "Meu ingresso é VIP nas festas pras crianças / Mas quando eu vou embora eu não ganho nem lembranças.",
        "Existem várias coisas melhores que transar / Como, por exemplo, esperar para transar.",
        "Se todo mundo transasse sem pedir em casamento, não existiria prédios, só caixa de papelão / E dentro delas, pessoas transando sem casar.",
        "Eu não vou me tocar, escolhi esperar.",
        "Virei um fashionista porque tô usando croc.",
        "Eu era um cara massa, trabalhava no estoque / Eu destruí minha vida porque tô usando o croc.",
        "Bebo Nectarine, antes era Kaiser Bock / Tô usando o croc.",
        "Larguei os cogumelo, pau no cu de Woodstock / Tô usando o croc.",
        "O ritmo me deixa confortável pra dançar / Sou belo e fabuloso e todos param pra me olhar, mas eu sou hétero.",
        "Não vou beijar meus brother na boca de novo, não / Porque eu sou hétero.",
        "Alô, gordinho, aqui é a comida. Você sempre liga pedindo pra eu chegar quentinha em menos de 30 minutos, mas pra você eu sempre chego em 26.",
        "Agora eu tomei doce, cheirei uns farelo / Eu vou fumar uma pedra pra tomar uns cogumelo.",
        "Você é o busão que eu sempre pedi / Eu tô te esperando, me leva agora pra longe daqui.",
        "Fomos então pro mercado central para comprar o bode do mal / E qual não foi a nossa surpresa: ele só custava 20 real.",
        "Ai, ai, ai, o crack matou meu pai.",
        "Eu quero respeito. Eu demando igualdade. Eu quero meu trabalho reconhecido pela minha eficiência.",
      ],
    },
    {
      id: 'saro', nome: 'Çaro', serie: 'Turma do Tiaguinho (não fala)', acao: true,
      frases: [
        'Çaro dá um puxadão no prensadão e solta uma fumaceira.',
        'Çaro olha no relógio. O Paçé ainda não parou de falar.',
        'Çaro encosta um pé no muro e continua esperando o Tiaguinho, que não vem.',
        'Çaro ajeita o boné branco.',
        'Çaro coça a barba e olha pro horizonte de Contagem.',
        'Çaro chega com um banquinho amarelo e senta. Dessa vez veio preparado.',
        'Çaro vai embora sem dar tchau.',
        'Çaro olha pro muro. O muro olha de volta.',
        'Çaro tira o chinelo, bate na parede e calça de novo.',
        'Çaro suspira tão fundo que o canal inteiro ficou com menos oxigênio.',
        'Çaro levanta a sobrancelha. Só uma.',
        'Çaro ouve a história da carteirinha pela 47ª vez e não esboça reação.',
        'Çaro pensa em falar alguma coisa. Desiste.',
        'Çaro tira o celular do bolso, vê que não tem mensagem do Tiaguinho e guarda.',
        'Çaro acende o que sobrou e oferece pra ninguém.',
        'Çaro olha pro Paçé com a cara de quem já entendeu que o Tiaguinho não existe.',
        'Çaro cospe no chão, lembra do aviso e esfrega com o chinelo.',
        'Çaro sai de quadro pela esquerda.',
        'Çaro volta pro quadro pela direita. Ninguém explica.',
        'Çaro dá um gole numa garrafa sem rótulo.',
        'Çaro abraça os joelhos no banquinho amarelo.',
        'Çaro faz um joinha com a lentidão de uma era geológica.',
        'Çaro dá de ombros. ¯\\_(ツ)_/¯',
        'Çaro conta os carros que passam. Nenhum é do Tiaguinho.',
        'Çaro fecha os olhos pra ver se o Paçé some. Não some.',
        'Çaro aponta pra um carro preto. Não era. Abaixa o dedo.',
        'Çaro leu a mensagem e ficou em silêncio de propósito.',
        'Çaro está digitando... Çaro parou de digitar.',
        'Çaro balança a cabeça devagar, concordando com algo que ninguém disse.',
        'Çaro procura o isqueiro em quatro bolsos que não tem.',
        'Çaro tira o boné, olha dentro, põe de volta.',
        'Çaro se espreguiça e estala as costas em sete lugares.',
        'Çaro dá um trago que dura o episódio inteiro.',
        'Çaro assiste um mosquito com mais atenção do que deu pro Paçé o dia todo.',
        'Çaro faz sinal de "mais ou menos" com a mão.',
        'Çaro desenha um T no muro com o dedo. T de Tiaguinho. Ou de tédio.',
        'Çaro solta uma fumaça em formato de ponto de interrogação.',
        'Çaro se encosta tanto no muro que vira grafite.',
        'Çaro cochila em pé, com um pé na parede. Técnica de anos de espera.',
        'Çaro puxa o banquinho de volta antes que o Paçé puxe.',
        'Çaro levanta, anda três passos e volta. Ir embora dá trabalho.',
        'Çaro faz "uai" só com os olhos.',
        'Çaro passa a seda pro lado, devagar, sem tirar os olhos da rua.',
        'Çaro coça a nuca. É o máximo de opinião que ele vai dar hoje.',
        'Çaro ouve "carteirinha do inferno" e nem pisca.',
      ],
    },
    {
      id: 'paze', nome: 'Paçé', serie: 'Turma do Tiaguinho',
      frases: [
        'O Tiaguinho tá demorando, véi.', 'O Tiaguinho é foda.', 'Se o Thiaguinho tivesse aqui, isso não tinha acontecido não.',
        'Tem o país do Thiaguinho, velho. Tem soberania nacional, cara. Perto de Matosinhos.',
        'O pai do Tiaguinho conhece o capeta, filho. O cara tem a carteirinha do inferno.',
        'Tem que ter uma consciência. Tem que ter a mente aberta.', 'Volta aqui, Saro!', 'Ossaro!',
        'Meu pai tem a carteirinha da Receita Federal. Eu posso comprar o tanto de maconha que eu quiser.',
        'O pai do Tiaguinho tem a carteirinha do IRC, sô. Ele dá kick em quem ele quiser. O cara é foda.',
        'Qual é, Saro, é o Paçé, véi. Você está em uma linha segura, véi?',
        'Tiaguin tem altas internet, todas as velocidades, altas encriptação. Tiaguin é hacker, mexe com Ubuntu, com Linux.',
        'Os caras do Google, do Pentágono, tudo liga pro pai do Tiaguin pra pedir conselho de segurança.',
        'Você vacilou demais, véi. Se tivesse esperado mais um minuto ia ter fragado o Tiaguinho e o carro novo dele, do Batman.',
        'O pai do Tiaguinho mandou escavar a Terra e deixou ela oca, véi.',
        'A gente tá vivendo em cima da cobertura do planeta do pai do Tiaguinho. Socorro, véi.',
        'O Tiaguinho tem um avião que anda no concreto, só que submerso, tipo uma tartaruga ninja, só que veículo.',
        'Cê vai perder a carteirinha da carona! Ô, cê fraga telefone? Me liga.',
        'Antes só do que mal remediado.', 'Dessa vez você não vai se decepcionar, véi.',
        'O pai do Tiaguinho é hacker de sonho, véi. Entra no seu sonho e faz você sonhar outro sonho.',
        'Foi o pai do Tiaguinho que inventou o primeiro apanhador de sonhos.',
        'Ô véi, você fraga varandas? Varanda, cobertura, bunker, essas escavações modernas?',
        'O pai do Tiaguinho tem banquinho de marfim aprovado pela ONU, véi.',
        'Eu tô sozinho.',
        'O IRC do Tiaguinho tem canal com porta automática, véi. Você entra e já tá dentro.',
        { t: "Marcha, soldado, cabeça de papel / Quem não marchar direito... não marchou direito.", assina: 'Pazé em Poesia' },
        { t: "Armas não matam / Dinheiro não corrompe / Os seres humanos são humanos.", assina: 'Pazé em Poesia' },
        { t: "Mãe, ele me bateu / Pai, ele me xingou / Polícia, ele nos ameaçou / Por que vocês estão todos mortos? / Tchau, tchau.", assina: 'Pazé em Poesia' },
        { t: "Vamos explorar? / Estou paralisado / Vamos explorar? / Estou chocado / Vamos explorar? / Pare de me explorar.", assina: 'Pazé em Poesia' },
        { t: "Atirem a primeira pedra / Código de barras / Somos todos descartáveis / Somos substituíveis.", assina: 'Pazé em Poesia' },
        { t: "Mentiras, verdades / Qual a diferença?", assina: 'Pazé em Poesia' },
        { t: "Por favor não alimente os gordos / Por favor não me venda esperança / Por favor não seja você mesmo.", assina: 'Pazé em Poesia' },
        { t: "Por favor não finja me conhecer / Por favor me guarde na lembrança / Por favor me passe o torresmo.", assina: 'Pazé em Poesia' },
        { t: "Poesia sim é coisa pra otário / Poesia não, nunca te faz transar / Cara, na boa, pra que serve poesia?", assina: 'Pazé em Poesia' },
        { t: "Poesie-se dentro e fora do armário / Poesie-se pra fingir que sabe pensar.", assina: 'Pazé em Poesia' },
        { t: "Tiaguinho / Não veio / Eu sim / Ninguém notou.", assina: 'Pazé em Poesia' },
        { t: "O muro / Eu / O muro de novo / Contagem.", assina: 'Pazé em Poesia' },
        { t: "Carteirinha do inferno / Carteirinha da Receita / Carteirinha da carona / Eu não tenho carteirinha.", assina: 'Pazé em Poesia' },
        { t: "Conectando... / Conectado / Ninguém falou / Desconectei.", assina: 'Pazé em Poesia' },
        { t: "Me dê um banquinho / Não o amarelo / O amarelo é do Saro / O Saro não fala.", assina: 'Pazé em Poesia' },
        { t: "Wi-Fi / Senha / Errada / Como a vida.", assina: 'Pazé em Poesia' },
        { t: "O pai do Tiaguinho escavou a Terra / A Terra ficou oca / Eu também.", assina: 'Pazé em Poesia' },
        { t: "Vamos esperar? / Estou esperando / Vamos esperar? / O Tiaguinho / Não.", assina: 'Pazé em Poesia' },
        { t: "Florzinha no zap / Bom dia, grupo / Ninguém respondeu / A flor murchou.", assina: 'Pazé em Poesia' },
        { t: "Arroba / Arroba / Arroba Satirismo / Ninguém me segue.", assina: 'Pazé em Poesia' },
        { t: "Comi o pão / O pão me comeu / Somos todos pão.", assina: 'Pazé em Poesia' },
        { t: "Polícia, ele me deu kick / Mãe, ele me deu ban / Por que vocês estão todos offline?", assina: 'Pazé em Poesia' },
      ],
      gerar: () => s([
        () => { const c = s(COISAS); return `Você fraga ${c}? O pai do Tiaguinho tem a carteirinha da ${c}, féi.`; },
        () => { const pd = s(PEDIDOS); return `Alô, pai do Tiaguinho! Aqui é ${s(CELEBS)}. ${pd[0].toUpperCase() + pd.slice(1)}${/[?!.]$/.test(pd) ? '' : '.'}`; },
      ])(),
      chanceGerar: 0.4,
    },
    {
      id: 'louco', nome: 'Louco do Saco', serie: 'Louco do Saco',
      frases: [
        'Ó quem voltou, sô, quem voltou foi o Boêmio, sô!',
        'Roubei o cadáver, vendi no eBay, agora tem dinheiro pra comprar cenário.',
        'O texto tá bem pior, mas você continua gostando, sô.',
        'Se todo dia você comer merda, você vai acordar comendo merda.',
        'A gente junta tanto lixo na sua cabeça que você passa a achar que lixo é bom.',
        'Mendigo é igual pombo: vem com a cabeça cheia de pena, e às vezes voa e passa doença.',
        'Você acha que aqui é restaurante? Aqui é a rua, filho.',
        'Que é assim que funciona a sociedade capitalista, só.',
        'Isso aqui é chat? Na minha época chat era gritar com o poste.',
        'Eu não tenho Wi-Fi, eu tenho fé. E um saco.',
        'Vocês digitam o dia inteiro e ninguém nunca me mandou um pão.',
        'Isso aqui é o IRC, filho. É a rua da internet. Só que sem o cheiro.',
        'Eu era milionário demais, só. Rico fica o dia inteiro dando rolê de carro, né?',
        'Eu dirigia com o carro desligado pra ir mais rápido, tá ligado?',
        'Sai daqui, boi! Ó o boi, boi!',
        'Eu tenho três pastores alemãs, só.',
        'Minha comida é a neve. Eu sou o abominável das neves.',
        'Isso aqui é entrevista de emprego, né? Então me contrata aí, sô.',
        'Debaixo da terra é coisa de rato, filho.',
        'No futuro vai ter robô feito de árvore, filho. Muito doido.',
        'Reciclar é bom, né. Isso aqui é o que sobrou da minha vida.',
        'Todos esses canais que tão bombando no YouTube, só? Fui eu que escrevi tudo.',
        'Navegar não é preciso não, só. A gente precisa é de dar uns tiros com os malucos.',
        'Eu morava num servidor, só. Aí o operador me deu kick e eu fui morar no /dev/null.',
        'Me dá um real pra eu comprar um modem, sô.',
        'Cê tá digitando, filho? Você acha que aqui é escritório?',
      ],
      fim: () => 'Então tá, né? Então deu, né? Eu vou embora com o meu saco.',
      chanceFim: 0.2,
    },
    {
      id: 'mansur', nome: 'Mestre Sousa Mansur', serie: 'Chutambô',
      frases: [
        'O Chutambô só possui ataques. Todo ataque é um ataque. Toda defesa é um vacilo.',
        'Eu desafio qualquer desafio: Bruce Lee, Brandon Lee, Rita Lee, quem quer que seja.',
        'A canela vai da canela até a têmpora.',
        'O Chutambô é pensado pra ser lutado contra pessoas canhotas. Se o seu oponente é destro, a luta acabou, você perdeu.',
        'Da época que o ser humano vivia no fundo do mar e ainda era tubarão.',
        'Tá gravando aí, Reginaldo?',
        'Filma isso, Reginaldo. Filma isso, Reginaldo.',
        'No Chutambô não existe kick. Existe chute. Kick é coisa de operador fraco.',
        'O IRC foi inventado por um tubarão que queria conversar sem sair da água.',
        'Quem digita em caixa alta está, na verdade, gritando com o próprio teclado. Isso é Chutambô básico.',
        'Você nasceu tubarão. Sua mãe te teve num rio, dentro d\'água, que era pra você ser tubarão.',
        'Já tomou a pinga? Tomou a catuaba? Comeu o torresminho? Então você tá preparado.',
        'Você não tá pronto pra uma urna. Mas você tá pronto pra uma sacola.',
        'O predador é o homem que preda o próprio homem, a partir do momento que ele nega a sua natureza primitiva.',
        'O Chutambô não reconhece nação. O Chutambô não é chinês, não é brasileiro, não é togolês.',
        'A sabedoria está em encher uma lata de arroz de arroz e colocar essa lata dentro da despensa.',
        'Quando o celular da gente toca é importante. Pode ser a mãe, pode ser a avó. Pode ser família.',
        'Supapo do Tubarão! Olha o Supapo! É o Supapo do Tubarão!',
        'Tensão e falta de preparo. Isso é chutar o tambor.',
        'Note a postura: dessa forma você evita a estabilidade nas duas pernas ao mesmo tempo.',
        'Você pode voltar no tempo. Você pode virar doutor. Ninguém sabe o que vai acontecer aqui.',
        'O cotovelo é uma arma poderosa. O mouse também.',
        'Chutambô via correio: mande um selo, um dente e a sua fé.',
        'Termina seu cigarro com calma. Chegou sua hora.',
      ],
      fim: () => 'Isso é Chutambô. 100% Jesus.',
      chanceFim: 0.4,
    },
    {
      id: 'ernesto', nome: 'Ernesto MonGoyver', serie: 'Construindo Coisas',
      frases: [
        'Olá, boa tarde, eu sou Ernesto MonGoyver e esse é o Construindo Coisas. Vamos construir?',
        'Como construir uma coisa sem antes saber como essa coisa foi construída? Basta desmontá-la.',
        'De cara você já pode perceber que o copo nunca foi feito inteiro.',
        'Uma trena, para saber se o pedaço é do tamanho que você espera que ele seja.',
        'Peça a ajuda dos seus pais.',
        'Qual o melhor molde da cabeça humana? Uma bola de futebol.',
        'Todos sabem que os Illuminati estão aí pra te dominar. Bebam líquidos.',
        'Como o formato é exatamente de uma cabeça humana, se você é humano, vai caber.',
        'Agora eu posso ter os meus próprios pensamentos. Pensamentos.',
        'Hoje vamos construir um canal de IRC. Basta desmontá-lo.',
        'Pra fazer uma conversa privada você vai precisar de: duas pessoas, um fio, e a ajuda dos seus pais.',
        'Esse não é o Cozinhando Coisas, senão não seria um programa tão másculo, né?',
        'Esse é o nosso produto final. Não há satisfação maior do que utilizar essa coisa que você construiu.',
        'Vamos construir um buraco. O melhor buraco que você já viu na sua vida.',
        'Para um buraco portátil é preciso transportar a terra. Você nunca sabe o que vai precisar.',
        'É assim que arqueólogos descobrem toda a história. E é assim que você se livra dos seus inimigos.',
        'Ajudante não é um nome muito humano, então eu vou te chamar de Ju.',
        'Quieto, cachorro. Ele tá construindo barulhos.',
        'Eu tenho problemas em me limpar depois de construir coisas.',
        'Fita gomada é o parafuso de quem tem fé.',
        'Hoje vamos construir uma senha forte: pegue sua senha fraca e coloque um 1 no final.',
        'Pra construir um modem 56k você vai precisar de um fax, um grito e paciência.',
      ],
    },
    {
      id: 'coppelli', nome: 'Mario Coppelli', serie: 'Muito Prazer, Pintura',
      frases: [
        'Oi, não vi você aí. Eu sou o Mario Coppelli.',
        'Cultive o pânico. Cultive o medo.',
        'Filbert número 22, língua de gato.',
        'Agora vamos fazer uma arvorezinha feliz. Ela não sabe que vai morrer no outono.',
        'Uma pincelada aqui, uma invocação ali. Não tem erro na pintura, só presságio.',
        'Aqui no cantinho a gente coloca uma cabaninha. É onde mora o medo.',
        'A tela em branco é nossa inimiga. Precisamos nos alimentar do que ela nos dá: o medo.',
        'A cor número 8, além de muito saborosa, cicatriza ferimentos subcutâneos e incentiva o comportamento egoísta.',
        'Conte quantas voltas a tampa faz. Eu contei 8 voltas. Quantas voltas você contou?',
        'Errar na pintura é como dirigir bêbado. Nós não queremos isso para nós, não é mesmo?',
        'Evite olhar para o verso da tela.',
        'Não é permitido repetir a técnica do pontinho preto sobre a mesma superfície.',
        'Você só será um artista completo depois de escolher sua musa. Isto é, se ela não o escolher primeiro.',
        'Já sei, está na hora de pintar uma minoria oprimida. Ficou ótimo, agora é só embalar e vender.',
        'Tá me pedindo informação e tá querendo bater boca comigo?',
        'Alô, Pazuzu? Não? Ah, desculpa, foi engano. Tchau, tchau.',
        'Parabéns. Você venceu o espelho da confusão.',
        'Esta é a primeira pincelada. Portanto, não erre.',
        'Os chineses decidiram que a tinta número 8 só pode ser vendida em tubos.',
        'Neste canal a gente digita com pincel. Por isso demora.',
        'Um pouco de azul-cerúleo aqui. É a cor de quem desistiu.',
      ],
    },
    {
      id: 'satanboy', nome: 'Satyrzinho Satanboy', serie: 'Satyrzinho Satanboy',
      frases: [
        'Eu não sou amigo de ninguém.', 'Estamos juntos no satanismo boreal.',
        'Eu penso no poderoso Tupã e penso: quem é esse filho da puta?', 'Não atenda seu celular enquanto eu falo.', 'AVE MASTER LUCIFER',
        'É impossível voar se está morto, a não ser que você seja um demônio morto-vivo voador.',
        'Por que tu me desafias, babalão?', 'O vencedor é Odin!',
        'Eu uso um chapéu de lata pra provar a todos que o Cristo está morto.',
        'O verdadeiro black metal escandinavo de raiz não aceita os carecas. Só aceita o chapéu de metal.',
        'Um salve à família Khan: Gengis Khan, Kublai Khan, Cacique Payakhan.',
        'Eu não entendi porra nenhuma do que você disse com suas palavras de quem toma suco de nectarina.',
      ],
      gerar: () => `${s(['Durante sete luas e sete noites, guerreiros digladiavam, morriam e ressuscitavam',
        'Quando monto em meu iaque e saio para a densa tundra', 'Sob o céu boreal, invoquei as legiões do abismo setentrional',
        'Uma noite de luxúria diáfana com valquírias setentrionais', 'Cavalguei meu corcel através da densa tundra, derrotando trolls, orcs e hidras',
        'Após o canto uníssono das aves de rapina, a arena se manchou com o sangue viking',
        'Fui carregado no ombro de meus pajens até a estrebaria', 'Ao adentrar em meu fiorde, fui recebido por minhas concubinas'])}... ${s([
        'aí eu cheguei em casa, minha vó me ligou e eu fui dormir.', 'pra colher pequenas florzinhas que enchem meu coração de alegria.',
        'mas eu tinha que fazer o vestibular da UFMG. Quatro horas de prova, de pé. Um saco.',
        'e comprei esse relógio numa feira em Contagem.', 'aí acabou meu crédito.', 'aí eu fui de ônibus até a escola.',
        'e não comi porra nenhuma.', 'aí o modem caiu.'])}`,
      chanceGerar: 0.6,
    },
    {
      id: 'magalzao', nome: 'Magalzão', serie: 'Magalzão Show',
      frases: [
        'Se Ronaldo é 9, Romário é 11, Deus é 10.', 'Dirigido por mim, guiado por Deus.', 'Vixe, o Magal tá crendo.',
        'Diga não ao garoto do refrigerante. Faça que nem eu, beba bastante refrigerante.',
        'A grana chama a fama, a fama chama a grana, a grana chama a banana.',
        'Puta que pariu, perdi a fazenda.', 'Hoje em dia é apenas cactos e cacos pelas calçadas da tristeza.',
        'VEMBENIDO AO MAGALSÃO SHOW', 'Magalzão é como qualquer outro executivo normal.',
        'No meu cartão tá parcelado, entendeu?',
        'A barata diz que tem sete saias. A barata tem o caralho.',
        'A galinha pintadinha não fala e não canta. Isso é ficção. Bem-vindos à realidade.',
        'Eu sou diabético, porra. Eu não posso comer doce.',
        'Coloca coraçãozinho no meu olho que nem cassino.',
        'O galo faz quaquaquá. Opa, me enganei, quem faz isso é o pato.',
        'Sentei no porco-espinho, meu popô doeu.',
        'Trim, trim, trim. Magalzão Show na linha.',
        'Ó minha vida, não vejo mais felicidade nessa vida que outrora tão pulsante, tão viçosa.',
        'Esse é justamente pro público que é fã mesmo meu.',
        'Jesus Cristo, benedito é o fruto. Vixe.',
        'Quem gostou, se inscreva no canal. Dá like. Dá kick. Dá o que tiver.',
      ],
    },
    {
      id: 'sessenta3', nome: 'Sexuagésimo Terço Episodil', serie: '63',
      frases: [
        'Interrompemos a programação do seu 63º episódio para um pronunciamento deveras importante.',
        'Gansos se irritam com borboleta num zoológico em São João do Troca-Tapa.',
        'Satirismo.org, você está me imitando?', 'A imitação é uma homenagem, mas sem sacanagem.',
        'A natureza está no Brasil há 42 anos.', 'Nossa, que cromofoda que estamos.', 'É tão 3D que ele quase entrou em mim!',
        'Por que que você tá pelado? / Porque eu sou seu amigo.',
        'Oi, eu sou o Satirismo.org. / Oi, eu também sou o Satirismo.org. / Legal, demais.',
        'Demais! Legal! Yeah!', 'Meu fígado caiu e eu tô morto! Demais!',
        'Nossa, esse cenário é tão real que eu posso sentir água entre meus dedos e outras coisas.',
        'Essas sensações de cheiros novos são tão reais que eu sinto um 4D!',
        'Olha o Skrill voando! Meu Deus! 3D!',
        'A natureza existe há mais de 117 anos, mas isso a gente só vai ficar sabendo no próximo episódio.',
        'Tipo café quentinho com broa de milho da vovó? / Não, isso é uma coisa, não é um sentimento.',
        'Eu tô sentindo um sarcasmo vindo de você? / Não, é outra coisa. É uma laranja.',
        'Os pés são importantes pra gente ficar em pé. É por isso que a gente fica em pé.',
        'A água faz molhar várias coisas.',
        'Sexuagésimo terço de quê? De peruca? / Não, de celebridades.',
        'Esse segredo eu te conto no próximo 63º episódio.',
        'Se você quiser ser amiguinho, fique pelado. Exatamente. Demais!',
        'Parece até realidade virtual.',
      ],
      fim: () => 'Um beijo muito carinhoso, fiquem com Deus e até amanhã.',
      chanceFim: 0.3,
    },
    {
      id: 'screw', nome: 'Cine Vacilo', serie: 'Cine Vacilo',
      frases: [
        'Cine Vacilo no ar.',
        'Com meia hora de filme eu jurei que senti minha barba crescendo mais.',
        'Isso não é spoiler. É um aviso: você está prestes a cometer um enorme vacilo.',
        'De acordo com a Bíblia Americana, tudo que não é os Estados Unidos é Europa. E, por consequência, é malvado.',
        'Deus pode até ser brasileiro, mas o único lugar que ele abençoou foi os Estados Unidos.',
        'Em 1993 nem existia calculadora direito. Então eles usaram atores, cenários e um roteiro.',
        'Nenhum desses golpes é Hadouken. Não tem.',
        'Com meia hora de filme eu já sabia como ia terminar, e mesmo assim não parei. Culpa da Marisa Tomei.',
        'O DNA radioativo que injetam no Blanka parece chup-chup de tangerina.',
        'É totalmente seguro dizer que configura-se aí uma pungente crítica social. Não configura.',
        'Com meia hora de filme meus cromossomos quiseram fugir e nunca mais voltar.',
        'Nota do Cine Vacilo: duas pipocas murchas e um refrigerante sem gás.',
      ],
      gerar: () => (Math.random() < 0.6
        ? `${s(FILMES)} é quando alguém decide ${s(DECISOES)}.`
        : `Com meia hora de ${s(FILMES)}, ${s(['você já torce pelo vilão', 'o roteiro pede demissão', 'eu já tinha visto o fim três vezes', 'o diretor some do set', 'o enredo já deu um salto de 45 anos', 'a pipoca acabou e a paciência também'])}.`),
      chanceGerar: 0.55,
    },
    {
      id: 'bielfael', nome: 'Suicídio Social', serie: 'Suicídio Social',
      frases: [
        ['Biel, você sabia que o David Bowie tem um banco, cara?', 'Por que você destrói tudo o que eu amo?'],
        ['Biel, você acha o amor bonito, cara?', 'Uma coisa meio Bob Marley, One Love.'],
        ['Você não sabe quem que eu encontrei na faculdade ontem, cara?', 'Fael, eu tô trabalhando.'],
        ['Biel, o IRC é tipo o WhatsApp do seu avô?', 'Por que você destrói tudo o que eu amo?'],
        ['É o tipo de gente que seria um amigo seu se você algum dia tivesse algum amigo, né?', 'É, Fael. Literal e figurativamente.'],
        ['Imagina que aparece um gênio do algodão doce, Biel.', 'E qual pedido esse gênio vai me oferecer, Fael?'],
        ['O Chico Buarque foi na minha faculdade contar a história engraçada da ditadura.', 'Porque a ditadura foi a parte mais hilária da história do Brasil, não é mesmo?'],
        ['Bora vestir de bichinho e tomar Kip Kuler na praça?', 'Bacana, eu te aviso.'],
        ['Você é social, Biel?', 'Na minha chinfra com os meus aliados eu sou social pra caralho.'],
        ['Gente é tudo uma merda, né, Biel?', 'Não foi um dinossauro que matou o John Lennon, Fael.'],
        ['Biel, se o IRC é tão bom, por que ninguém usa?', 'Pra continuar bom, Fael.'],
        ['Biel, o que leva uma pessoa a entrar num IRC hoje em dia?', 'A vida, Fael. Vários motivos.'],
        ['Biel, você já deu kick em alguém?', 'Só em mim mesmo, Fael. Todo dia.'],
        ['Biel, e se o algoritmo virar gente?', 'Aí vai ser igual gente.'],
        ['Biel, você acha que a gente é engraçado?', 'Quem é engraçado tá morto por dentro, Fael.'],
        ['Biel, se você pudesse jantar com qualquer pessoa da história...', 'Eu jantava sozinho, Fael.'],
        ['Biel, imagina, anos 60, a night boêmia londrina, jaqueta de couro...', 'Fael, é terça.'],
        ['Biel, cê vai na festa?', 'Na verdade, bicho, eu não te suporto.'],
        ['Biel, eu escrevi um poema.', 'Por que você destrói tudo o que eu amo?'],
        ['Biel, você acha que eu sou chato?', 'É, Fael. Literal e figurativamente.'],
        ['Biel, você me ama?', 'Amor de mãe, né, velho.'],
        ['Biel, vamos fazer um filme?', 'Fael, a gente já tá fazendo. E ninguém tá vendo.'],
      ].map(([fael, biel]) => `${N}Fael:${N} ${fael} ${N}Biel:${N} ${biel}`),
    },
    {
      id: 'esfregar', nome: 'Escolhi Esfregar', serie: 'Escolhi Esfregar',
      frases: [
        'Tá ungida em Cristo.', 'Aqui no consultório a gente não espera, a gente esfrega.',
        'Irmã, isso não é pecado se for com intenção de louvor.', 'Ore, mas ore com as duas mãos.',
        'Estamos aqui pra tirar dúvidas íntimas.',
        'A gente nunca deixa Jesus chateado. Só quando a gente come muita empadinha.',
        'Saia dois dedinhos acima do joelho não pode.',
        'Lavar as intimidades é uma hora muito séria. Não é na hora do banho, né?',
        'Uma bacia, álcool etílico, bicarbonato e sal de cozinha. Fica de cócoras uns minutinhos. Pronto, tá ungida.',
        'Não tem jeito fácil de falar isso, minha filha: Jesus está voltando. E tem um espírito morando na sua caverna.',
        'Na época de Jesus não existiam médicos, e ele curou milhares só com a palavra.',
        'Pra você, uma hashtag bênção.',
        'Deus não quer que você tire a roupa pra qualquer charlatão.',
        'Um beijãozão molhado pra você também, querida.',
        'Presta atenção se tem alguma vozinha saindo lá de baixo. Um feixe de luz. Algum sinal.',
        'Ninguém precisa de um médico tarado te examinando.',
        'É assim que a gente evita as tentações.',
        'Teclado também é intimidade, irmã. Passa álcool.',
        'Webcam ligada é porta aberta pro tinhoso.',
        'Se o seu PC tá com vírus, é espírito. Unge o gabinete.',
      ],
    },
    {
      id: 'satirzinho', nome: 'Satirzinho', serie: 'O mascote (Caps Lock)',
      frases: [
        "BOM DIA BRASIW!!1!",
        "OIEEE DISCULPA U ATRAZO DO EPIZODEU",
        "VIDEL NOVU NU SATIRISMO.ORG Q FALA D KOIZAS MT BOINTARS KOMO FELISIDSADE",
        "TD\\1 ?/",
        "GNTENRE ENTRA NU IRC Q TA MT BOM!!!1",
        "KASTIGAT RIDENDU MORIS!!1!1",
        "BOA NOITI BRASIW XAU BJUS",
        "KD VCS????/ TO AKI XOZINHO FAZ 3 ORAS",
        "QM APARGO A LUS D KNAU??/",
        "EU NAUM SEI DESLIGA U KAPS LOK AJUDA!!1!1!",
        "MANDA 1 OI PRA MINHA VÓ Q ELA TA VENU",
        "AMEI EXE PAPU MAS NAUM ENTENDI NADAAAA AUSHAUSHAUSH",
        "PROMETU Q AMANHAN EU ESTUDU!!1",
        "SI VC TA LENU ISSU VC TA NU IRC PARABENZ",
        "NAUM SOU BOT SO MEIO LERDU",
        "TO KOM FOMI D BITZ",
        "ALGEM AI TEM 1 REAU PRU PAUM??/",
        "FALEI 1 KOISA SERIA AGORA NINGEM RI!!!1!",
        "DISCULPA U ATRAZO D NOVU",
        "EXI KNAU E PATROSINADU PELA MINHA MAINHA",
        "U ALGORITIMU NAUM MI AXA AKI HEHEHEHE",
        "TEM BOLU?/",
        "EU TAVA DENTRU DA TERRA GIRANU E KAÍ",
        "KAU E A SENHA DU WIFI DU IRC??/",
        "ME ADD NU MSN!!1!1 SATIRZINHO_GATINHO_13@HOTMAIL",
        "MIGUXOS TO TRIXTI HJ :( NINGEM ME DA OI",
        "VLW FLW T+",
        "AXO Q TO APAIXONADU PELA BOTIJA D GAS",
        "KEM KER TC KOMIGO?/ (H/M)",
        "PASSA U ORKUT Q EU DEXO SCRAP!!1",
        "MINHA MAE MANDO DESLIGA U KOMPUTADOR!!!1! VOLTO JA",
        "EU SOU MT FAMOZO NU KNAU AUHSUAHUSAHUSH",
        "SOKORRU TEM 1 VIRUS NU MEU MOUSE",
        "ALGEM SABI KOMO BAXA MUSIKA NU KAZAA??/",
        "ISSU E ZUERA NEH??/ NEH??/??",
        "XEGUEI!!!1!! PODI KOMEÇA",
        "PRIMEIRUUUU",
        "NAUM ENTENDI MAS AXEI FODA",
        "TIO ZARO ME ENSINA A RIMA??/ PLZ",
        "MANDEI 1 SCRAP PRU PAI DU TIAGUINHO E ELI NAUM RESPONDEU :(",
        "Q LAG KE TA ISSU MDS",
        "TO NA LAN HAUSE SO TENHO MAIS 5 MIN!!1!",
        "DIGITA MAIS DEVAGA Q EU NAUM KONSIGU LE",
        "EU VI U PAÇÉ NA PADARIA!!!1!1 ELI TAVA ISPERANU U TIAGUINHO",
        "ALGEM KER SE MEU AMIGU?/ EU DIVIDU MEU XOKITO",
        "BRB VO MIJA",
        "LARGEI U FEED I VOLTEI PRU IRC RAIZ / AKI NINGEM MI VENDE NADA I EU AINDA SAIU FELIZ!!1 SATIRZINHO OKUPE!",
        "U ALGORITIMU SABI TUDU Q EU VO KERE / NU IRC NINGEM SABI NEM SI EU TO AKI PRA LE. SATIRZINHO OKUPE!",
        "KURTIDA E KOKAINA EM FORMA D KORAÇAUM / AKI E SO TEXTU I A OVERDOZE E D OPINIAUM!!1 SATIRZINHO OKUPE!",
        "U INFLUENSER XEGO AKI PROKURANU U BOTAUM D LIVE / FIKO FALANU XOZINHU Q AKI NINGEM DA LIKE. SATIRZINHO OKUPE!",
        "EU DEI /JOIN NU KNAU I /PART NA XOSIEDADI / SI A INTERNET E 1 ESGOTU U IRC E A FOSSA DA VERDADI!!1! SATIRZINHO OKUPE!",
        "MODEM GRITANU AS 3 DA MADRUGADA / MINHA MAE PUXO U FIU I A REVOLUÇAUM FOI KANSELADA. SATIRZINHO OKUPE!",
        "A INTELIGENSIA ARTIFISIAU ESKREVI POEMA I JURA Q SENTI / EU ESKREVU MERDA A MAUM MAS PELU MENUS SOU GENTI!!1 SATIRZINHO OKUPE!",
        "NETSPLIT E U ARREBATAMENTU DUS NERDS / METADI SOBI PRU SEU A OTRA METADI SI PERDI. SATIRZINHO OKUPE!",
        "EU TENHU OPINIAUM SOBRI TUDU I SERTEZA D NADA / IGUAU KOMENTARISTA D PORTAU NA MADRUGADA. SATIRZINHO OKUPE!",
        "TI VENDEM A FELISIDADI PARSELADA NU KARTAUM / I VC PAGA US JUROS EM FORMA D DEPRESAUM!!1 SATIRZINHO OKUPE!",
        "OKUPE-O-LOOP A RIMA Q NAUM TERMINA / KOMEÇA NU SATIRISMO I AKABA NA TUA RETINA. SATIRZINHO OKUPE!",
        "KER SABE SI EU SOU D ESKERDA OU D DIREITA?/ EU SOU DU KNAU I U KNAU NAUM ASEITA RESEITA. SATIRZINHO OKUPE!",
        "VEM NANÁ SENTA AKI NU KOLO / Q A VIDA E 1 LOOP I U LOOP VAI TI OKUPA. SATIRZINHO OKUPE!",
      ],
    },
  ];

  // ---------------------------------------------------------------- sem repetir

  // Cada personagem tem uma sacola embaralhada; só repete quando a sacola esvazia.
  // Em inglês (ui/personagens.en.js): série com subtítulo, Hipster recriado, geradores e bordões
  // recriados. As falas escolhidas passam pela VERSOES (reescrita) ou LEGENDAS (legenda) na hora de falar.
  const EN = global.SatirIdioma && global.SatirIdioma.ingles ? global.SatirPersonagensEN : null;
  if (EN) {
    for (const p of PERSONAGENS) {
      if (EN.SERIES[p.id]) p.serie = EN.SERIES[p.id];
      if (EN.SUBSTITUIR[p.id]) p.frases = EN.SUBSTITUIR[p.id];
      if (EN.GERAR[p.id]) p.gerar = EN.GERAR[p.id];
      if (EN.FIM[p.id]) p.fim = EN.FIM[p.id];
    }
  }

  const sacolas = new Map();
  function tirarDaSacola(chave, lista) {
    let sac = sacolas.get(chave);
    if (!sac || !sac.length || sac.total !== lista.length) {
      sac = lista.map((_, i) => i);
      for (let i = sac.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sac[i], sac[j]] = [sac[j], sac[i]]; }
      sac.total = lista.length;
      sacolas.set(chave, sac);
    }
    return lista[sac.pop()];
  }
  const recentesGerados = new Map();
  function gerarSemRepetir(p) {
    const vistos = recentesGerados.get(p.id) || [];
    let r = p.gerar();
    for (let i = 0; i < 12 && vistos.includes(r); i++) r = p.gerar();
    vistos.push(r);
    if (vistos.length > 40) vistos.shift();
    recentesGerados.set(p.id, vistos);
    return r;
  }

  // Quantas falas diferentes o personagem tem (pra ordenar a grade).
  function quantas(p) {
    return (p.frases || []).length + (p.gerar ? 40 : 0);
  }

  // Coleção pessoal: falas que o usuário adicionou. Se o autor for um personagem da casa,
  // a fala entra na sacola dele; se não, o autor vira um personagem novo.
  let colecao = [];
  const chaveAutor = (a) => String(a).trim().toLowerCase();
  function definirColecao(lista) {
    colecao = Array.isArray(lista) ? lista.filter((x) => x && x.frase && x.autor) : [];
  }
  function daCasa(autor) {
    const k = chaveAutor(autor);
    return PERSONAGENS.find((p) => chaveAutor(p.nome) === k || chaveAutor(p.titulo || '') === k || p.id === k);
  }
  function todos() {
    const extras = new Map();
    for (const f of colecao) {
      if (daCasa(f.autor)) continue;
      const k = chaveAutor(f.autor);
      if (!extras.has(k)) extras.set(k, { id: 'meu:' + k, nome: f.autor.trim(), serie: EN ? 'Personal collection' : 'Coleção pessoal', meu: true, frases: [] });
      extras.get(k).frases.push(f.frase);
    }
    const lista = PERSONAGENS.map((p) => {
      const meus = colecao.filter((f) => daCasa(f.autor) === p).map((f) => f.frase);
      return meus.length ? { ...p, frases: [...(p.frases || []), ...meus], temMeus: meus.length } : p;
    });
    return [...lista, ...extras.values()].sort((a, b) => quantas(b) - quantas(a));
  }
  function achar(q) {
    const k = chaveAutor(q);
    const t = todos();
    return t.find((p) => p.id === k) || t.find((p) => chaveAutor(p.nome) === k || chaveAutor(p.titulo || '') === k)
      || t.find((p) => chaveAutor(p.nome).includes(k) || chaveAutor(p.titulo || '').includes(k));
  }

  // Devolve as linhas pra mandar (sempre uma só), já com o crédito.
  function falar(idOuPersonagem) {
    const p = typeof idOuPersonagem === 'object' ? idOuPersonagem : todos().find((x) => x.id === idOuPersonagem);
    if (!p) return [];
    const usarGerador = p.gerar && (!p.frases || !p.frases.length || Math.random() < (p.chanceGerar ?? 1));
    let r = usarGerador ? gerarSemRepetir(p) : tirarDaSacola(p.id, p.frases);
    // Fala com assinatura própria (ex.: os poemas do Paçé saem como "Pazé em Poesia").
    let assina = p.nome;
    const assinada = !!(r && typeof r === 'object');
    if (assinada) { assina = r.assina || assina; r = r.t; }
    // Em inglês: fala nova vira a versão; fala do canal ganha legenda (em cinza, colada ou na linha de baixo).
    let legenda = null;
    if (EN && typeof r === 'string') {
      if (typeof EN.VERSOES[r] === 'string') r = EN.VERSOES[r];
      else if (typeof EN.LEGENDAS[r] === 'string') legenda = EN.LEGENDAS[r];
    }
    if (!assinada && p.fim && Math.random() < (p.chanceFim ?? 0.3)) r += ' ' + p.fim();
    if (p.acao) return [`\x0314\x1D* ${r}\x0F`];
    const linha = `\x0314«\x0F ${r} \x0314» — ${assina}\x0F`;
    if (!legenda) return [linha];
    const sub = `\x0314[sub: ${legenda}]\x0F`;
    return linha.length + sub.length < 380 ? [`${linha} ${sub}`] : [linha, `\x0314   ↳ \x0F${sub}`];
  }

  global.SatirPersonagens = { PERSONAGENS, falar, todos, achar, quantas, definirColecao, daCasa };
})(typeof window !== 'undefined' ? window : globalThis);
