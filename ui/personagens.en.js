// SatirIRC: os personagens em inglês. Só vale com a interface em inglês (ver ui/idioma.js).
//
// Como cada um ficou (a regra é "legenda onde merece legenda, versão onde merece versão"):
// - fala tirada do canal (vídeo, música, bordão): vai em português, como foi dita, e embaixo a
//   legenda em cinza. O Tio Zaro é 100% legenda: letra de autor não se reescreve.
// - fala escrita pro app "no jeito dele" (as de IRC, modem, chat): reescrita em inglês, no mesmo jeito.
// - o que é fórmula (Horóscopo Hipster, Cine Vacilo, os geradores): recriado do zero em inglês.
// - Çaro não fala, faz: as ações foram traduzidas livremente. Satirzinho virou o capslock de AOL.
// - nome de personagem não se traduz. A série ganha um subtítulo em inglês no picker.
// LEGENDAS e VERSOES são casadas pelo texto exato em português: mudou a fala lá, muda a chave aqui
// (sem par, a fala sai só em português, sem quebrar nada).
'use strict';

(function (global) {
  // ---------------------------------------------------------------- séries (o subtítulo no picker)
  const SERIES = {
    hipster: 'Mr. Hipster Místico: the hipster horoscope',
    tiozaro: 'Okupe-O-Loop: Uncle Zaro, the satirical rap vlog',
    saro: 'Turma do Tiaguinho: Tiaguinho\'s Crew (he doesn\'t talk)',
    paze: 'Turma do Tiaguinho: Tiaguinho\'s Crew',
    louco: 'Louco do Saco: the Sack Lunatic',
    mansur: 'Chutambô: the martial art of drum-kicking',
    ernesto: 'Construindo Coisas: Building Things',
    coppelli: 'Muito Prazer, Pintura: Nice to Meet You, Painting',
    satanboy: 'Satyrzinho Satanboy: boreal black metal from the suburbs',
    magalzao: 'Magalzão Show: the talk show nobody asked for',
    sessenta3: '63: the episode that interrupts itself',
    screw: 'Cine Vacilo: Blunder Cinema',
    bielfael: 'Suicídio Social: Social Suicide',
    esfregar: 'Escolhi Esfregar: I Chose to Rub (a gospel health show)',
    satirzinho: 'The mascot (Caps Lock)',
  };

  // ---------------------------------------------------------------- horóscopo hipster (recriado)
  // O Mr. Hipster Místico não se legenda: a fórmula é a piada, então ele foi reescrito em inglês.
  // Regra: continua sendo a maior (ou segunda maior) biblioteca da casa.
  const HOROSCOPE = {
    Aries: [
      'Mars entered your house without asking. Call the police or offer it a coffee.',
      'avoid arguing with traffic signs. They are right.',
      'your boss will compliment you. Be suspicious: he also complimented the intern who got fired.',
      'today is a great day to start something new and quit on day three.',
      'a ram will cross your path. It\'s you, in the elevator mirror.',
      'ritual: red underwear on your head during the Zoom meeting. Guaranteed success or termination, both are liberating.',
      'your impatience will save your life in the bank line and ruin it at the DMV.',
      'you will headbutt a problem today. The problem is a glass door.',
    ],
    Taurus: [
      'you will receive a divine revelation at midnight, at the club, but you\'ll be too drunk and throw up all the wisdom you acquired.',
      'Venus asks you to get off the couch. The couch asks you to stay. Listen to the couch, it has known you longer.',
      'eat something different today. Same rice with different beans counts.',
      'your stubbornness will take you far. So far nobody will come pick you up.',
      'brown underwear. I don\'t explain, I just obey.',
      'a bull will speak to you in a dream. Write down the numbers it moos.',
      'money enters your life this week, takes a little look around and leaves.',
      'treat yourself. Then treat yourself again. Then check your bank account and cry, also a treat.',
    ],
    Gemini: [
      'I was an obstetrician and assisted the birth of your sign. It was a natural birth, but two came out.',
      'you will agree with yourself for the first time this year. Don\'t get used to it.',
      'avoid mirrors after 10 p.m., an argument will start.',
      'your evil twin will answer your e-mails today. Let him, he writes better.',
      'Mercury says he saw you talking shit about him in the group chat.',
      'ritual: two different socks, one on each hand. To balance the personalities.',
      'you will have two great ideas. Both are bad, but one is cheaper.',
      'someone will call you two-faced. Thank them with both.',
    ],
    Cancer: [
      'your mother is right. She always was. Call her and tell her Mr. Hipster Místico sent you.',
      'cry in the shower. The water hides it and you save on tissues.',
      'the moon moves your tides. Bring a bucket.',
      'someone will step on your emotional corn. The corn is yours, you left it in the middle of the road.',
      'avoid crab, out of respect. Shrimp is fine.',
      'your past will knock on the door. Pretend nobody\'s home and turn off the lights.',
      'ritual: a glass of salt water under the bed. If the water disappears, you have a dog.',
      'you will hug someone today. Make sure they wanted it first.',
    ],
    Leo: [
      'the sun revolves around you today. Tomorrow it goes back to astrophysics.',
      'someone will steal your spotlight. Don\'t worry, it was a phone flashlight.',
      'your mane is perfect. Your bank account, less so.',
      'take a selfie at 3:33 p.m. sharp. The algorithm will feel something.',
      'ritual: gold underwear. If you don\'t have it, paint it. The universe won\'t check.',
      'you will be the center of attention at a party. It\'s a children\'s party. You\'re the clown.',
      'your pride will roar today. Your stomach too, eat something.',
      'humility is a virtue. You can get it on Amazon, in installments.',
    ],
    Virgo: [
      'you will find a typo in this horoscope. It was put there for you. You\'re welcome.',
      'organize your drawer of cables. Every cable has a purpose. Nobody knows which.',
      'your perfectionism will finish a task today. In 2031.',
      'Saturn criticized your spreadsheet. He\'s right, the column is misaligned.',
      'ritual: beige underwear, ironed. Folded in three. Anything else is chaos.',
      'clean your keyboard. What you find between the keys is your future.',
      'someone will touch your stuff. Breathe. Count to ten. Then sanitize.',
      'you were right, as usual. Nobody will admit it, as usual.',
    ],
    Libra: [
      'you will spend the whole day choosing a restaurant. The restaurants will close.',
      'balance is everything. Eat a salad with one hand and a burger with the other.',
      'Venus asked me to say you look good today. I disagree, but I\'m just the messenger.',
      'avoid making decisions. Ask the group chat. The group chat will also avoid it.',
      'ritual: pink underwear, but only if it matches your socks. Harmony above all.',
      'you will be fair to everyone today and everyone will hate you equally.',
      'someone will ask your opinion. Say "it depends". It always does.',
      'love is in the air. So is pollution. Learn to tell them apart.',
    ],
    Scorpio: [
      'your mystery is attractive. Your browser history, less so.',
      'Pluto is back and wants revenge. You know what you did.',
      'sting someone today. Metaphorically. Or not, I\'m not your lawyer.',
      'your gaze will make someone uncomfortable. It\'s the cashier. Let him work.',
      'ritual: black underwear, inside out. To confuse the spirits.',
      'you will hold a grudge today. Store it in the freezer, it keeps for years.',
      'intensity is your middle name. Your first name is Kevin.',
      'someone will lie to you. You already knew. You always know.',
    ],
    Sagittarius: [
      'you will travel this week. To the bakery. It counts.',
      'Jupiter blessed your optimism. Your bank cursed it.',
      'shoot your arrow high. It will land on the neighbor\'s car.',
      'adventure awaits. It\'s in the kitchen, it\'s the expired yogurt.',
      'ritual: purple underwear and a backpack ready by the door. In case the universe calls.',
      'you will say something honest today and lose two friends. Upgrade.',
      'a horse will look at you with judgment. You deserve it.',
      'freedom is your thing. Rent is not.',
    ],
    Capricorn: [
      'you will work today. And tomorrow. And on your birthday. Saturn is proud, nobody else is.',
      'your five-year plan has a typo in year three. Fix it.',
      'a goat will climb a mountain in your honor. It fell. Keep going.',
      'relax a little. Just kidding, I know you won\'t.',
      'ritual: grey underwear with a little pocket. For the receipts.',
      'success knocks at your door. You charge it a fee to come in.',
      'someone will call you cold. You\'re not cold, you\'re energy-efficient.',
      'retire early. From the conversation. Right now.',
    ],
    Aquarius: [
      'you invented this sign before it was cool.',
      'Uranus wants you to be different. Wear socks with sandals. Revolution starts at the feet.',
      'you will have an idea that changes the world. You will forget it in the shower.',
      'your friends find you distant. You find them nearby. It\'s a perspective thing.',
      'ritual: transparent underwear. Spiritually transparent. Physically, use common sense.',
      'join an IRC channel today. You\'ll feel at home among strangers.',
      'technology loves you. Your printer doesn\'t.',
      'humanity needs you. Humanity hasn\'t called yet, but it will.',
    ],
    Pisces: [
      'you will dream something prophetic tonight. It will be about cheese.',
      'Neptune said you\'re swimming in two directions. Pick one before the current picks for you.',
      'art is calling you. Draw a house with a chimney and a sun wearing sunglasses.',
      'lemon-colored underwear, you sourpuss. It\'s Mr. Hipster\'s ritual to scare off bad vibes.',
      'a stranger will compliment you. It\'s a scam.',
      'cry at a commercial today. The commercial was about insurance.',
      'your intuition is never wrong. Except about people. And dates. And money.',
      'avoid sushi, out of solidarity.',
    ],
  };
  const HIPSTER_LOOSE = [
    'Hello, I am your guru, Mr. Hipster Místico. And I am here to predict your future and read your horoscope.',
    'I am your guru, and this is your horoscope-ess.',
    'He was born ten thousand years before Raul Seixas said he was born ten thousand years ago. (Raul Seixas: the Brazilian Bob Dylan, but weirder.)',
    'He knew the Hiroshima bomb way before it blew up on the Japanese charts.',
    'He predicts things that haven\'t even happened yet.',
    'He knows things before those things are even conceived by your mother.',
    'Spin that wheel, Carlinhas.',
    'I\'ll read your fortune, I\'ll read your fortune.',
    'This is your hour, my follower. The hour when I give a little piece of my precious time for your own good.',
    'Invite a homeless person to waltz. Works for every sign.',
    'Avoid street crossings that have the letter A as their first or last letter.',
    'On Saturday, take one or two baths if someone complains about your smell.',
    'I used IRC before it was mainstream. Actually, before it was invented.',
    'Your birth chart is a labyrinth. The exit is through Satirismo.org.',
    'A good sign is a sign that doesn\'t read horoscopes. That\'s why I read them for you.',
    'Mercury is retrograde. So is your career.',
    'The stars don\'t lie. They just exaggerate, like your ex.',
    'I read the stars on vinyl. Digital stars lose the warmth.',
  ];
  const N = '\x02';
  const hipsterFrases = [
    ...Object.entries(HOROSCOPE).flatMap(([signo, l]) => l.map((t) => `${N}${signo}${N}: ${t[0].toUpperCase()}${t.slice(1)}`)),
    ...HIPSTER_LOOSE,
  ];

  // ---------------------------------------------------------------- geradores recriados
  const s = (l) => l[Math.floor(Math.random() * l.length)];
  const THINGS = ['the IRS', 'the Navy\'s Air Force', 'the FBI', 'the DMV', 'FIFA', 'the Vatican', 'NASA', 'the Post Office',
    'the Universal Church', 'Interpol', 'the Freemasons', 'the Red Cross', 'the Central Bank', 'the UN', 'Ferrari', 'the Pentagon',
    'Google', 'the Contagem City Hall', 'the Brazilian Football Confederation', 'the Weather Channel'];
  const CELEBS = ['Faustão', 'Captain Planet', 'Silvio Santos', 'Tupac', 'the Pope', 'Chuck Norris', 'Xuxa', 'Ayrton Senna',
    'Pelé', 'Tim Maia', 'Elon Musk', 'Batman', 'Edward Snowden', 'Stephen Hawking', 'Leonardo DiCaprio', 'Tutankhamun',
    'Steve Jobs', 'George Lucas', 'Raul Seixas'];
  const ASKS = ['get me out of here', 'unfreeze my tax ID', 'this kid is annoying as hell, take him out of the cartoon',
    'get me a membership card too', 'tell them to undelete the series', 'where\'s Tiaguinho, man?', 'I want to be president too',
    'can you introduce me to the devil?', 'tell the police to go away', 'I want to do a show in Matosinhos',
    'teach me to decrypt this password, my heart is bleeding', 'I\'m dreaming I\'m winning the Oscar, don\'t wake me up',
    'lend me the ivory stool', 'get me a spot on Tiaguinho\'s IRC'];
  const MOVIES = ['Megiddo', 'Super Mario Bros', 'Street Fighter', 'My Cousin Vinny', 'Batman & Robin', 'Cats', 'Dragonball Evolution',
    'The Last Airbender', 'Catwoman', 'Fast & Furious 9', 'Highlander II', 'Showgirls', 'Battlefield Earth',
    'Mortal Kombat: Annihilation', 'Double Dragon', 'Spawn', 'The Smurfs 2', 'Garfield 2', 'Eragon'];
  const DECISIONS = ['take a video game and turn it into a two-hour movie with no gameplay',
    'hire a real actor to say puppet lines', 'spend 80 million on clay-looking CGI',
    'explain the apocalypse on the budget of a wedding in Contagem', 'cast Van Damme as an American soldier',
    'make a sequel that contradicts the first movie', 'think nobody would notice',
    'that two actors\' careers got too repetitive and they can\'t be left without work',
    'film the American Bible, where everything that isn\'t the United States is Europe',
    'use actors, sets and a script, because in 1993 calculators barely existed',
    'that the villain has to explain the whole plan instead of executing the plan',
    'that editing is optional'];

  const GERAR = {
    paze: () => s([
      () => { const c = s(THINGS); return `Do you do ${c}? Tiaguinho's dad has a membership card for ${c}, dude.`; },
      () => { const a = s(ASKS); return `Hello, Tiaguinho's dad! This is ${s(CELEBS)}. ${a[0].toUpperCase() + a.slice(1)}${/[?!.]$/.test(a) ? '' : '.'}`; },
    ])(),
    satanboy: () => `${s(['For seven moons and seven nights, warriors clashed, died and rose again',
      'When I mount my yak and ride into the dense tundra', 'Under the boreal sky, I summoned the legions of the northern abyss',
      'A night of diaphanous lust with northern valkyries', 'I rode my steed across the dense tundra, slaying trolls, orcs and hydras',
      'After the unison chant of the birds of prey, the arena was stained with viking blood',
      'I was carried on the shoulders of my pages to the stable', 'Upon entering my fjord, I was received by my concubines'])}... ${s([
      'then I got home, my grandma called and I went to bed.', 'to pick little flowers that fill my heart with joy.',
      'but I had to take the college entrance exam. Four hours, standing up. A drag.',
      'and I bought this watch at a street market in Contagem.', 'then I ran out of phone credit.', 'then I took the bus to school.',
      'and I didn\'t eat shit.', 'then the modem dropped.'])}`,
    screw: () => (Math.random() < 0.6
      ? `${s(MOVIES)} is when someone decides to ${s(DECISIONS)}.`
      : `Half an hour into ${s(MOVIES)}, ${s(['you\'re already rooting for the villain', 'the script hands in its resignation', 'I\'d already seen the ending three times', 'the director vanishes from the set', 'the plot has already jumped 45 years', 'the popcorn ran out and so did my patience'])}.`),
  };

  // Bordões que fecham a fala (o "fim"): o do canal vai com legenda.
  const FIM = {
    hipster: () => 'Be at peace, if you\'re capable of it.',
    louco: () => 'Então tá, né? Então deu, né? Eu vou embora com o meu saco. \x0314(So, that\'s it? We\'re done? I\'m leaving with my sack.)\x0F',
    mansur: () => 'Isso é Chutambô. 100% Jesus. \x0314(This is Chutambô. 100% Jesus.)\x0F',
    sessenta3: () => 'Um beijo muito carinhoso, fiquem com Deus e até amanhã. \x0314(A very tender kiss, God be with you, see you tomorrow.)\x0F',
  };

  // ---------------------------------------------------------------- falas do canal: legenda
  const LEGENDAS = {
    "Eu tô satirizando torto pra sair direito / Eu falo merda, merda pra caralho, não reclama do meu jeito.":
      "I'm satirizing crooked to come out straight / I talk shit, a whole lot of shit, don't complain about my ways.",
    "Masturbando ou me atracando com ideias amorais / Eu tava copulando ontem com a cabeça dos seus pais.":
      "Jerking off or wrestling with amoral ideas / Yesterday I was copulating with your parents' heads.",
    "Meu esperma é cruel enquanto penetra seu crânio / Sua mente agora é o óvulo de um feto sobre-humano.":
      "My sperm is cruel as it penetrates your skull / Your mind is now the egg of a superhuman fetus.",
    "A humanidade é desigual, imoral e engorda / E se o instinto é reprimido, vira parte da horda.":
      "Humanity is unequal, immoral and fattening / And if instinct gets repressed, it joins the horde.",
    "Quando eu cheguei era tarde, a merda já tava feita / Deixa sua mente crescer, vem fazer parte da seita.":
      "When I got here it was late, the shit was already done / Let your mind grow, come be part of the cult.",
    "Para de querer achar sentido nas coisas sem sentido / Se você pensa de menos vai acabar sendo ungido.":
      "Stop trying to find meaning in meaningless things / If you think too little you'll end up anointed.",
    "Vem naná, senta aqui no colo que o tio vai te ensinar.":
      "Come nap-nap, sit on uncle's lap and he'll teach you.",
    "Se você tem um problema, eu não te dou a solução / Mas te devolvo o mesmo problema em forma de canção.":
      "If you have a problem, I won't give you the solution / But I'll give you back the same problem as a song.",
    "Vai que o problema se emociona com a canção / E de repente ele decide que não é mais um problema, e agora ele é uma solução.":
      "Maybe the problem gets moved by the song / And suddenly decides it's not a problem anymore, it's a solution now.",
    "O Tio Zaro é o bispo e você ouve o sermão / Se não entende, paciência, volta em outra encarnação.":
      "Tio Zaro is the bishop and you sit through the sermon / If you don't get it, too bad, come back in another life.",
    "Aqui não tem hipocrisia, eu só aumento com a lente / Se não existe polêmica, eu vou plantar na semente.":
      "No hypocrisy here, I just zoom in with the lens / If there's no controversy, I'll plant it in the seed.",
    "Iluminando sua mente, minha presença semanal / Primeiro filho da puta com um vlog musical.":
      "Enlightening your mind, my weekly appearance / The first son of a bitch with a musical vlog.",
    "Essa merda foi uma rima. Mas essa rima foi uma merda.":
      "That shit was a rhyme. But that rhyme was shit.",
    "Tio Zaro veio pra falar o que os daqui não sabem / Representa o Satirismo e o Bloco da Bad Vibe.":
      "Tio Zaro came to say what the locals don't know / Representing Satirismo and the Bad Vibe Parade.",
    "O vídeo já acabou e eu tô falando.":
      "The video's already over and I'm still talking.",
    "Perpetuar a espécie não implica em melhorar / Se eu fosse esse leão, o meu filhote ia voar.":
      "Perpetuating the species doesn't mean improving it / If I were that lion, my cub would get to fly.",
    "Humanidade em cativeiro, comemos animais / A coruja e o bodinho, a serpente e os chacais.":
      "Humanity in captivity, we eat animals / The owl and the little goat, the serpent and the jackals.",
    "Nos olhinhos de um cachorrinho eu encontrei a gratidão / No bifinho de uma vaquinha eu encontrei uma refeição.":
      "In a puppy's little eyes I found gratitude / In a little cow's little steak I found a meal.",
    "Na história do Buda um coelhinho suicida se jogou numa fogueira e pro seu mestre deu sua vida / Mas se eu tivesse lá isso não ia acontecer: o próprio Buda ia queimar, esse maluco ia sofrer.":
      "In the story of Buddha a suicidal bunny threw itself into a fire and gave its life to its master / But if I'd been there that wouldn't have happened: Buddha himself would burn, that lunatic would suffer.",
    "De repente me deparo com uma ausência em meu jardim / O macaco havia partido sem sequer sorrir pra mim.":
      "Suddenly I notice an absence in my garden / The monkey had left without even smiling at me.",
    "Ah, como eu amo os animais.":
      "Ah, how I love animals.",
    "Esfregue um gatinho no seu rosto e tudo vai ficar bem.":
      "Rub a kitten on your face and everything will be fine.",
    "Pois aqui ninguém espera, ninguém reza um tercinho / Todo mundo tem BP, vai morrer devagarinho.":
      "Because here nobody waits, nobody says a little rosary / Everybody's got BP, gonna die nice and slow. (BP: Barriguite Pestilenta, a fake viral disease.)",
    "É um vírus muito exótico, não existe diagnóstico / Quem não compartilha é antipatriótico.":
      "It's a very exotic virus, there's no diagnosis / Whoever doesn't share is unpatriotic.",
    "O objetivo é virar o combate às forças do mal / Usando o Facebook e o seu poder sobrenatural.":
      "The goal is to turn the fight against the forces of evil / Using Facebook and its supernatural power.",
    "Quanto mais você compartilha, mais eu sinto o seu carinho / Afinal, quantos likes merece esse anjinho?":
      "The more you share, the more I feel your love / After all, how many likes does this little angel deserve?",
    "Isso pode ser sério, mano, vai procurar um doutor. Barriguite Pestilenta!":
      "This could be serious, bro, go see a doctor. Pestilent Belly-itis!",
    "A minha sensibilidade ultrapassa o normal / Sei de todo o ocultismo e do sobrenatural.":
      "My sensitivity goes beyond normal / I know all of the occult and the supernatural.",
    "Sou o príncipe sublime desse segredo real / Que beber leite com manga é gostoso e nem faz mal.":
      "I'm the sublime prince of this royal secret / That milk with mango is tasty and doesn't even hurt you. (Brazilian folk belief: milk + mango kills.)",
    "Vim falar do que ainda não aconteceu no milênio / Minhas lágrimas escorrem, mas é gás lacrimogêneo.":
      "I came to talk about what hasn't happened yet this millennium / My tears are running, but it's tear gas.",
    "Reptilianos controlam nossas vontades / Algo que nunca mudou desde a antiguidade.":
      "Reptilians control our desires / Something that hasn't changed since antiquity.",
    "Quando a gente vai pra rua achando que já vai mudar / Era lá exatamente que eles iam nos mandar.":
      "When we take to the streets thinking we'll change things / That's exactly where they wanted to send us.",
    "Por que só eu consigo ver o que ninguém percebe? Vou me esconder na deep web!":
      "Why am I the only one who sees what nobody notices? I'm hiding in the deep web!",
    "Todos sabem, terrorismo nunca foi a solução / Mesmo assim me aumentaram a passagem do busão.":
      "Everybody knows terrorism was never the answer / Still, they raised my bus fare. (The 2013 Brazil protests started over bus fares.)",
    "A revolta acontece com o vinagre na mão / Curte o front e divulga o link da revolução.":
      "The revolt happens with vinegar in hand / Like the front page and share the link to the revolution. (Vinegar: protesters used it against tear gas, and got arrested for carrying it.)",
    "Tanta gente pê da vida e todo mundo já previu / Tem Copa pra caralho e tá rolando é no Brasil.":
      "So many people pissed off and everyone saw it coming / There's a shitload of World Cup and it's happening in Brazil.",
    "A praça dos Illuminati sempre foi a sua mente / Beba muitos líquidos, esteja consciente.":
      "The Illuminati square was always your mind / Drink plenty of fluids, stay aware.",
    "Tem coxinha na direita, na esquerda tem caviar / Tem x-burger na macumba e no templo tem vatapá.":
      "There's coxinha on the right, on the left there's caviar / There's a cheeseburger at the voodoo shrine and vatapá at the temple. (Coxinha: Brazilian slang for right-wingers.)",
    "Se tu não se preocupa, deixa eu te preocupar / Problema sério eu sei aos montes, vou começar.":
      "If you don't worry, let me worry you / I know serious problems by the pile, let me start.",
    "Tem patente nessa planta, tem patente nesse trem / Tem fato que tem patente, eu vou patentear também.":
      "This plant has a patent, this thing has a patent / There are facts with patents, I'm going to patent too.",
    "Mudaram a maneira como eu como a minha comida / Mudaram a maneira como eu bebo a minha comida.":
      "They changed the way I eat my food / They changed the way I drink my food.",
    "Uma população completamente dividida / Tapada, mas cansada de empurrar com a barriga.":
      "A completely divided population / Dumb, but tired of kicking the can down the road.",
    "Eu já cansei dessa disputa lateral e racional / Você ainda não enxerga que o poder é vertical.":
      "I'm tired of this lateral, rational dispute / You still don't see that power is vertical.",
    "Exatamente o que falava aquele ditado que diz / Ignorance is bliss, quem ignora é mais feliz.":
      "Exactly what that old saying says / Ignorance is bliss, whoever ignores is happier.",
    "Senta e chora, escreve uma canção agora / Pois se o Estado te monitora, são seus 15 minutos, essa é sua hora.":
      "Sit and cry, write a song right now / Because if the State is watching you, these are your 15 minutes, this is your hour.",
    "Um molequinho antenado resolveu que ia brincar / Gritou que o pai era reaça bem no meio do jantar.":
      "A plugged-in little kid decided to play / He yelled that his dad was a reactionary right in the middle of dinner.",
    "Eu não quero criar alarde, nem dizer que já é tarde / Mas de merda, meu filhinho, tu não sabe da metade.":
      "I don't want to cause alarm or say it's already too late / But when it comes to shit, my son, you don't know the half of it.",
    "Eu shareei, dei joinha, assinei a petição / E depois joguei CS, intercalei masturbação.":
      "I shared, I gave a thumbs-up, I signed the petition / Then I played Counter-Strike, with masturbation breaks.",
    "Tem muito mais informante do que tem informação / Pouco cacique, muito índio pra tecer opinião.":
      "There are way more informants than there is information / Few chiefs, lots of braves weaving opinions.",
    "A direita e a esquerda sempre foram um engano / Pois quem tá lá no controle são os reptilianos.":
      "Right and left were always a scam / Because the ones in control are the reptilians.",
    "Eu não falo de política mais, tô cansado da polêmica e canseira que esse tópico traz / Eu não vou mais discutir o país, só espero que nada exploda e todo mundo fique feliz.":
      "I don't talk politics anymore, I'm tired of the controversy and the fatigue that topic brings / I won't argue about the country anymore, I just hope nothing explodes and everybody's happy.",
    "Tu tem glaucoma mesmo ou só quer ficar doidão? / É um bebê do estupro ou cê tá só sem condição?":
      "Do you really have glaucoma or do you just want to get high? / Is it a rape baby or are you just broke?",
    "É pra casar com quem? Não é melhor ser só amigo? / O Estado não te priva, só protege do perigo.":
      "Marry who? Isn't it better to just be friends? / The State doesn't deprive you, it just protects you from danger.",
    "Reclama de violência, combate à droga, fecha fronteira / Viciado em hipocrisia com o projeto de prateleira.":
      "Complains about violence, war on drugs, close the borders / Addicted to hypocrisy with a shelf-ready bill.",
    "Quem é que liga pra inflação? Faz coraçãozinho com a mão.":
      "Who cares about inflation? Make a little heart with your hands.",
    "Se você não votar em mim, se prepara pro fim do mundo.":
      "If you don't vote for me, get ready for the end of the world.",
    "Cuidado com a vala, controla o que fala / Se você não pensa igual eu, então rala.":
      "Watch out for the ditch, control what you say / If you don't think like me, then get lost.",
    "Foda-se sua matemática, nossos resultados não são iguais.":
      "Fuck your math, our results are not the same.",
    "Se eu te dei 20 mil réis pra pagar 3.300, você tem que me voltar 17.700. Confere aí.":
      "If I gave you 20 thousand réis to pay 3,300, you owe me back 17,700. Count it.",
    "Informação é meu tesouro, é meu vício, é mau agouro / A versão foi mal passada e quem aprendeu não sabe nada.":
      "Information is my treasure, my addiction, a bad omen / The version came out undercooked and whoever learned it knows nothing.",
    "Eu represento a agonia do que não foi mastigado / Em paralelo a tudo aquilo que ainda não foi ensinado.":
      "I represent the agony of what wasn't chewed / Parallel to everything that hasn't been taught yet.",
    "Você repete uma parada muitas vezes tentando me convencer que essa porra é verdade / Mas seu plano não funciona, porque na minha cabeça eu repito o oposto com bem mais velocidade.":
      "You repeat a thing over and over trying to convince me this shit is true / But your plan doesn't work, because in my head I repeat the opposite much faster.",
    "E no final só eu mesmo me escuto / A cabeça é minha e sou só eu quem sempre tem razão.":
      "And in the end only I listen to myself / The head is mine and I'm the only one who's always right.",
    "Todo mundo quer voar, mas ainda não pode / Quem se prende à realidade, no final, é quem mais se fode.":
      "Everybody wants to fly, but they can't yet / Whoever clings to reality, in the end, is the one who gets fucked the most.",
    "Eu comecei a rima numa linha que eu já não lembro.":
      "I started this rhyme on a line I don't remember anymore.",
    "Se é pra ressurgir da cinza, deixa a poeira baixar / Deixa a fumaça subir, que é pro meu santo acalmar.":
      "If you're rising from the ashes, let the dust settle / Let the smoke rise, so my saint calms down.",
    "Se a sua pomba não gira, precisa desexorcizar / E eu vou desexorcizando só por desexorcizar.":
      "If your dove won't spin, it needs de-exorcising / And I'll keep de-exorcising just for the sake of it.",
    "Se eu tô me exercitando é pra te desintoxicar / É quando o sol tá bem quente que eu prefiro nadar.":
      "If I'm working out, it's to detox you / It's when the sun is really hot that I prefer to swim.",
    "Quem deletou a Turma do Tiaguinho? Velha guarda, nova guarda, todo mundo adormeceu / Eu quero ser do Satirismo e o Satirismo devia ser só meu.":
      "Who deleted Turma do Tiaguinho? Old guard, new guard, everybody fell asleep / I want to be part of Satirismo and Satirismo should be mine alone.",
    "Não vou deixar viralizar, porque cês são só meu / Fui mostrar pros meus amigos e nenhum puto me entendeu.":
      "I won't let it go viral, because you guys are mine / I showed my friends and not one fucker got it.",
    "É um vício, eu tô perdido, olha essa situação / Satirismo era ideologia, eu transformei em religião.":
      "It's an addiction, I'm lost, look at this situation / Satirismo was an ideology, I turned it into a religion.",
    "Bora construir lá a catedral, depois rezar pros narcos / Bora inutilizar um milhão de reais na desconstrução de um marco.":
      "Let's go build the cathedral, then pray to the narcos / Let's waste a million reais deconstructing a landmark.",
    "Sua mente ainda tá virgem, libera antes que tarde / Se eu desenho a estratégia, você levanta o estandarte.":
      "Your mind is still a virgin, release it before it's too late / If I draw the strategy, you raise the banner.",
    "Zoou todas as manifestações, Satirismo é meu partido / Se eu compartilhar o canal, o pai do Tiaguinho certeza vai falar comigo.":
      "Mocked every protest, Satirismo is my party / If I share the channel, Tiaguinho's dad will surely talk to me.",
    "A turma logo mais volta, pai do Tiaguinho presidente.":
      "The gang will be back soon, Tiaguinho's dad for president.",
    "Essa novinha é safada, ela mostra tudo, ela não me ilude / Ela manda nude.":
      "This young thing is naughty, she shows it all, she doesn't fool me / She sends nudes.",
    "Ela quer minhas redes sociais e eu ainda aqui usando Orkut.":
      "She wants my social media and I'm still here using Orkut.",
    "Me adicionou no Snapchat, no Tinder, no LinkedIn / Quer saber minha profissão? Pra mandar nude pra mim.":
      "She added me on Snapchat, on Tinder, on LinkedIn / Wants to know my job? So she can send me nudes.",
    "Ela me manda foto de piscina, eu mando foto de açude.":
      "She sends me pool pics, I send her pond pics.",
    "Essa novinha é digital, os pixel nunca me ilude.":
      "This young thing is digital, pixels never fool me.",
    "Vou tentar fazer um funk, fiz o máximo que pude / E não importa o photoshop quando rola uma atitude.":
      "I'll try to make a baile funk song, I did the best I could / And photoshop doesn't matter when there's attitude.",
    "Os nazistas mataram a suástica, o cristianismo acabou com a cruz / A gordura do mundo é uma lástima e o hinduísmo é todo cheio de hindus.":
      "The Nazis killed the swastika, Christianity finished off the cross / The world's fat is a disgrace and Hinduism is full of Hindus.",
    "Números fodem sempre com a matemática / Deus não é simbolismo, porém antes fosse.":
      "Numbers always fuck up mathematics / God isn't symbolism, though I wish he were.",
    "As palavras destruíram com a gramática, o comunismo desamolou minha foice.":
      "Words destroyed grammar, communism dulled my sickle.",
    "Se não fosse por uma maçã e uma serpente / Quem seriam Steve Jobs, Deus, Eva e Adão?":
      "If it weren't for an apple and a serpent / Who would Steve Jobs, God, Eve and Adam be?",
    "Um elefante luta sempre com o jumento / O capitalismo suicida o cifrão.":
      "An elephant always fights the donkey / Capitalism makes the dollar sign kill itself.",
    "A justiça sujou toda minha balança / O aleijado levantou e só o cego foi quem viu.":
      "Justice got my scale all dirty / The cripple stood up and only the blind man saw it.",
    "Quem foi que inventou que ser feliz é um direito? / Ser humano é tão imbecil que até pra sentir cria preconceito.":
      "Who invented that being happy is a right? / Humans are so stupid they're even prejudiced about feelings.",
    "Eu não aceito mesmo, foda-se quem não me compreende / Toda vez que uma vela apaga em mim, outras 93 se acendem.":
      "I really don't accept it, fuck whoever doesn't get me / Every time a candle goes out in me, another 93 light up.",
    "Se poder é conhecimento, conhecimento vem da informação / De que adianta a cabeça se interpreta tudo na palma da mão?":
      "If power is knowledge, knowledge comes from information / What good is a head if it reads everything in the palm of a hand?",
    "Meu nome não tá na Wikipédia, nem eu reconheço se eu mesmo existo / O seu nome tá na Wikipédia e você tá mais triste que eu tinha previsto.":
      "My name isn't on Wikipedia, I'm not even sure I exist / Your name is on Wikipedia and you're sadder than I predicted.",
    "107, 107, é um número tão legal.":
      "107, 107, it's such a nice number.",
    "Me perguntam por que eu sumi. Eu me pergunto por que eu voltei.":
      "They ask me why I disappeared. I ask myself why I came back.",
    "Se você tem um cú, eu vou desmistificar / Você me necessita tal qual precisa defecar.":
      "If you have an asshole, I'll demystify it / You need me just like you need to poop.",
    "Eu precisava de uns versos pra um refrão / Mas agora eu acho que vou deixar como está.":
      "I needed some lines for a chorus / But now I think I'll leave it as it is.",
    "Então engole minhas rimas, tipo toma um Santo Daime / Se segura que as meninas tão pedindo punchline.":
      "So swallow my rhymes, like a shot of ayahuasca / Hold on, the girls are asking for a punchline.",
    "Quando eu faço um texto novo é só pra quem não compreende / A escolha é toda sua: ou se ri, ou se ofende.":
      "When I write something new it's only for those who don't get it / The choice is yours: laugh, or get offended.",
    "Me entrega a sua mente, que a orelha já é minha.":
      "Hand me your mind, the ear is already mine.",
    "Tira logo a minha cueca, que eu coloco a sua calcinha.":
      "Take off my underwear already, I'll put on your panties.",
    "Desmistificando cus e confundindo entes / Exercício da fé por osmose em modo impaciente.":
      "Demystifying assholes and confusing beings / The exercise of faith by osmosis in impatient mode.",
    "Mais nonsense que a vida real, transformando a risada em pranto / É o ilógico consistente que mantém a gente em completo espanto.":
      "More nonsense than real life, turning laughter into tears / It's the consistent illogic that keeps us in total astonishment.",
    "Violência, linguagem universal de quem não tem consciência / Decência: eu vou rir do que tá feio, porque decidi não chorar.":
      "Violence, the universal language of those with no conscience / Decency: I'll laugh at what's ugly, because I decided not to cry.",
    "E se eu não acredito no verbo acreditar / É só pra não admitir que o real ali está.":
      "And if I don't believe in the verb to believe / It's just so I don't admit that the real is right there.",
    "Prefiro dormir acordado o dia inteiro / Planejando que apenas eu vou sonhar. Boa noite.":
      "I'd rather sleep awake all day / Planning that only I get to dream. Good night.",
    "O mundo é cheio de gente esquisita / E quanto mais estranha é a pessoa, mais bonita.":
      "The world is full of weird people / And the stranger the person, the more beautiful.",
    "E eu não sei dizer se fica claro um preconceito / Pois todo mundo que é vivo tem algum defeito.":
      "And I can't tell if a prejudice is clear here / Because everyone alive has some defect.",
    "Eu, por exemplo, sou um gênio, como vocês podem notar / É que o meu intelecto é o pico Everest e o seu tá no nível do mar.":
      "Me, for example, I'm a genius, as you can see / My intellect is Mount Everest and yours is at sea level.",
    "Mais vale o idiota feliz do que a genialidade que o mundo perdeu.":
      "Better a happy idiot than the genius the world lost.",
    "Ser culto é um fardo, viver é um retardo.":
      "Being cultured is a burden, living is a delay.",
    "Eu estou sendo seduzido por aliens.":
      "I'm being seduced by aliens.",
    "Eu sou um alquimista moderno, meu caldeirão é meu crânio / É onde misturo minhas drogas, meus ossos são de titânio.":
      "I'm a modern alchemist, my cauldron is my skull / It's where I mix my drugs, my bones are titanium.",
    "Tô no jogo já faz tempo, mas ninguém flagra meu plano / Minha lenda é pessoal, meu esforço é sobre-humano.":
      "I've been in the game a long time, but nobody catches my plan / My legend is personal, my effort is superhuman.",
    "O movimento andarilho começou, primeiro passo / Jogue fora seu sapato depois de aprender o laço.":
      "The wanderer movement has begun, step one / Throw away your shoes after you learn to tie the laces.",
    "Leve toda a experiência, que o recurso tá escasso / Faça sempre o que eu falo, mas nunca fale o que eu faço.":
      "Take all the experience, resources are scarce / Always do what I say, but never say what I do.",
    "Um pé à frente é só o começo desse desequilibrar / Equilíbrio é movimento mesmo sem sair do lugar.":
      "One foot forward is just the start of this unbalancing / Balance is movement even without leaving the spot.",
    "Passo dois: é só juntar coragem pra pular do ninho / Todo mundo uma hora tem que aprender a voar sozinho.":
      "Step two: just gather the courage to jump out of the nest / Everybody has to learn to fly alone at some point.",
    "Bate a asa, pega fôlego, prende a respiração / Que uma queda só é queda depois de atingir o chão.":
      "Flap your wings, catch your breath, hold it in / Because a fall is only a fall after you hit the ground.",
    "Charles Manson abre os braços, Jesus Cristo faz careta.":
      "Charles Manson opens his arms, Jesus Christ makes a face.",
    "Tá ligado, né, filho? Montanha não tem roda, não.":
      "You know, right, son? Mountains don't have wheels.",
    "Eu não sou seu líder, eu não sou seu seguidor.":
      "I'm not your leader, I'm not your follower.",
    "No mundo existem, literalmente, mais de 400 espécies de coisas. De acordo com alguns cientistas, a luta pode ser uma delas.":
      "In the world there are, literally, more than 400 species of things. According to some scientists, fighting may be one of them.",
    "Somos uma legião, nos chamamos de anão / As nossas cabeças ficam pertinho do chão.":
      "We are a legion, we call ourselves dwarves / Our heads stay real close to the ground.",
    "Ser anãozinho é uma coisa bem difícil / Principalmente se seu nome for Maurício.":
      "Being a little dwarf is a very hard thing / Especially if your name is Maurício.",
    "Não coloco sopa no prato porque eu sei que derrama / Não posso me casar porque nenhuma mulher me ama.":
      "I don't put soup on the plate because I know it'll spill / I can't get married because no woman loves me.",
    "Ser um anão tem até suas vantagens / Eu pago meia quando vou fazer as minhas viagens.":
      "Being a dwarf even has its perks / I pay half price when I go on my trips.",
    "Meu ingresso é VIP nas festas pras crianças / Mas quando eu vou embora eu não ganho nem lembranças.":
      "My ticket is VIP at the kids' parties / But when I leave I don't even get a party favor.",
    "Existem várias coisas melhores que transar / Como, por exemplo, esperar para transar.":
      "There are many things better than having sex / Like, for example, waiting to have sex.",
    "Se todo mundo transasse sem pedir em casamento, não existiria prédios, só caixa de papelão / E dentro delas, pessoas transando sem casar.":
      "If everybody had sex without proposing, there'd be no buildings, just cardboard boxes / And inside them, people having sex without getting married.",
    "Eu não vou me tocar, escolhi esperar.":
      "I won't touch myself, I chose to wait.",
    "Virei um fashionista porque tô usando croc.":
      "I became a fashionista because I'm wearing Crocs.",
    "Eu era um cara massa, trabalhava no estoque / Eu destruí minha vida porque tô usando o croc.":
      "I was a cool guy, I worked in the stockroom / I ruined my life because I'm wearing Crocs.",
    "Bebo Nectarine, antes era Kaiser Bock / Tô usando o croc.":
      "I drink cheap nectarine wine, it used to be Kaiser Bock / I'm wearing Crocs.",
    "Larguei os cogumelo, pau no cu de Woodstock / Tô usando o croc.":
      "I quit the mushrooms, fuck Woodstock / I'm wearing Crocs.",
    "O ritmo me deixa confortável pra dançar / Sou belo e fabuloso e todos param pra me olhar, mas eu sou hétero.":
      "The rhythm makes me comfortable to dance / I'm beautiful and fabulous and everyone stops to look, but I'm straight.",
    "Não vou beijar meus brother na boca de novo, não / Porque eu sou hétero.":
      "I won't kiss my bros on the mouth again, no / Because I'm straight.",
    "Alô, gordinho, aqui é a comida. Você sempre liga pedindo pra eu chegar quentinha em menos de 30 minutos, mas pra você eu sempre chego em 26.":
      "Hello, chubby, this is your food. You always call asking me to arrive hot in under 30 minutes, but for you I always arrive in 26.",
    "Agora eu tomei doce, cheirei uns farelo / Eu vou fumar uma pedra pra tomar uns cogumelo.":
      "Now I took acid, snorted some crumbs / I'll smoke a rock so I can take some mushrooms.",
    "Você é o busão que eu sempre pedi / Eu tô te esperando, me leva agora pra longe daqui.":
      "You're the bus I always asked for / I'm waiting for you, take me far away from here.",
    "Fomos então pro mercado central para comprar o bode do mal / E qual não foi a nossa surpresa: ele só custava 20 real.":
      "So we went to the central market to buy the evil goat / And to our surprise: it only cost 20 reais.",
    "Ai, ai, ai, o crack matou meu pai.":
      "Oh, oh, oh, crack killed my dad.",
    "Eu quero respeito. Eu demando igualdade. Eu quero meu trabalho reconhecido pela minha eficiência.":
      "I want respect. I demand equality. I want my work recognized for my efficiency.",
    "O Tiaguinho tá demorando, véi.":
      "Tiaguinho's taking forever, dude.",
    "O Tiaguinho é foda.":
      "Tiaguinho is the shit.",
    "Se o Thiaguinho tivesse aqui, isso não tinha acontecido não.":
      "If Thiaguinho were here, this wouldn't have happened.",
    "Tem o país do Thiaguinho, velho. Tem soberania nacional, cara. Perto de Matosinhos.":
      "Thiaguinho has his own country, man. National sovereignty, dude. Near Matosinhos.",
    "O pai do Tiaguinho conhece o capeta, filho. O cara tem a carteirinha do inferno.":
      "Tiaguinho's dad knows the devil, son. The guy has a membership card to hell.",
    "Tem que ter uma consciência. Tem que ter a mente aberta.":
      "You gotta have a conscience. You gotta have an open mind.",
    "Volta aqui, Saro!":
      "Come back here, Saro!",
    "Ossaro!":
      "Yo, Saro!",
    "Meu pai tem a carteirinha da Receita Federal. Eu posso comprar o tanto de maconha que eu quiser.":
      "My dad has an IRS membership card. I can buy as much weed as I want.",
    "Qual é, Saro, é o Paçé, véi. Você está em uma linha segura, véi?":
      "What's up, Saro, it's Paçé, dude. Are you on a secure line, dude?",
    "Tiaguin tem altas internet, todas as velocidades, altas encriptação. Tiaguin é hacker, mexe com Ubuntu, com Linux.":
      "Tiaguin has mad internet, all the speeds, mad encryption. Tiaguin is a hacker, he does Ubuntu, Linux.",
    "Os caras do Google, do Pentágono, tudo liga pro pai do Tiaguin pra pedir conselho de segurança.":
      "The guys at Google, at the Pentagon, they all call Tiaguin's dad for security advice.",
    "Você vacilou demais, véi. Se tivesse esperado mais um minuto ia ter fragado o Tiaguinho e o carro novo dele, do Batman.":
      "You blew it, dude. If you'd waited one more minute you'd have caught Tiaguinho and his new car, the Batman one.",
    "O pai do Tiaguinho mandou escavar a Terra e deixou ela oca, véi.":
      "Tiaguinho's dad had the Earth dug out and left it hollow, dude.",
    "A gente tá vivendo em cima da cobertura do planeta do pai do Tiaguinho. Socorro, véi.":
      "We're living on the roof of Tiaguinho's dad's planet. Help, dude.",
    "O Tiaguinho tem um avião que anda no concreto, só que submerso, tipo uma tartaruga ninja, só que veículo.":
      "Tiaguinho has a plane that drives on concrete, but submerged, like a ninja turtle, but a vehicle.",
    "Cê vai perder a carteirinha da carona! Ô, cê fraga telefone? Me liga.":
      "You're gonna lose your carpool card! Hey, do you do phones? Call me.",
    "Antes só do que mal remediado.":
      "Better alone than badly remedied. (He mixed up two proverbs. On purpose? Nobody knows.)",
    "Dessa vez você não vai se decepcionar, véi.":
      "This time you won't be disappointed, dude.",
    "O pai do Tiaguinho é hacker de sonho, véi. Entra no seu sonho e faz você sonhar outro sonho.":
      "Tiaguinho's dad is a dream hacker, dude. He gets into your dream and makes you dream another dream.",
    "Foi o pai do Tiaguinho que inventou o primeiro apanhador de sonhos.":
      "Tiaguinho's dad invented the first dreamcatcher.",
    "Ô véi, você fraga varandas? Varanda, cobertura, bunker, essas escavações modernas?":
      "Hey dude, do you do balconies? Balcony, penthouse, bunker, those modern excavations?",
    "O pai do Tiaguinho tem banquinho de marfim aprovado pela ONU, véi.":
      "Tiaguinho's dad has an ivory stool approved by the UN, dude.",
    "Eu tô sozinho.":
      "I'm alone.",
    "Marcha, soldado, cabeça de papel / Quem não marchar direito... não marchou direito.":
      "March, soldier, paper head / Whoever doesn't march right... didn't march right.",
    "Armas não matam / Dinheiro não corrompe / Os seres humanos são humanos.":
      "Guns don't kill / Money doesn't corrupt / Human beings are human.",
    "Mãe, ele me bateu / Pai, ele me xingou / Polícia, ele nos ameaçou / Por que vocês estão todos mortos? / Tchau, tchau.":
      "Mom, he hit me / Dad, he cursed at me / Police, he threatened us / Why are you all dead? / Bye, bye.",
    "Vamos explorar? / Estou paralisado / Vamos explorar? / Estou chocado / Vamos explorar? / Pare de me explorar.":
      "Shall we explore? / I'm paralyzed / Shall we explore? / I'm shocked / Shall we explore? / Stop exploiting me. (Same word in Portuguese.)",
    "Atirem a primeira pedra / Código de barras / Somos todos descartáveis / Somos substituíveis.":
      "Cast the first stone / Barcode / We are all disposable / We are replaceable.",
    "Mentiras, verdades / Qual a diferença?":
      "Lies, truths / What's the difference?",
    "Por favor não alimente os gordos / Por favor não me venda esperança / Por favor não seja você mesmo.":
      "Please don't feed the fat people / Please don't sell me hope / Please don't be yourself.",
    "Por favor não finja me conhecer / Por favor me guarde na lembrança / Por favor me passe o torresmo.":
      "Please don't pretend to know me / Please keep me in your memory / Please pass me the pork rinds.",
    "Poesia sim é coisa pra otário / Poesia não, nunca te faz transar / Cara, na boa, pra que serve poesia?":
      "Poetry yes is for suckers / Poetry no, never gets you laid / Man, seriously, what is poetry for?",
    "Poesie-se dentro e fora do armário / Poesie-se pra fingir que sabe pensar.":
      "Poetize yourself in and out of the closet / Poetize yourself to pretend you can think.",
    "Ó quem voltou, sô, quem voltou foi o Boêmio, sô!":
      "Look who's back, man, the Bohemian is back, man!",
    "Roubei o cadáver, vendi no eBay, agora tem dinheiro pra comprar cenário.":
      "I stole the corpse, sold it on eBay, now there's money to buy scenery.",
    "O texto tá bem pior, mas você continua gostando, sô.":
      "The script is way worse, but you still like it, man.",
    "Se todo dia você comer merda, você vai acordar comendo merda.":
      "If you eat shit every day, you'll wake up eating shit.",
    "A gente junta tanto lixo na sua cabeça que você passa a achar que lixo é bom.":
      "We pile so much garbage in your head that you start thinking garbage is good.",
    "Mendigo é igual pombo: vem com a cabeça cheia de pena, e às vezes voa e passa doença.":
      "A bum is like a pigeon: shows up with a head full of feathers, and sometimes flies off and spreads disease. (Pun in Portuguese: 'pena' is both feather and pity.)",
    "Você acha que aqui é restaurante? Aqui é a rua, filho.":
      "You think this is a restaurant? This is the street, son.",
    "Que é assim que funciona a sociedade capitalista, só.":
      "That's how capitalist society works, man.",
    "Eu era milionário demais, só. Rico fica o dia inteiro dando rolê de carro, né?":
      "I was way too much of a millionaire, man. Rich people spend all day cruising around in cars, right?",
    "Eu dirigia com o carro desligado pra ir mais rápido, tá ligado?":
      "I used to drive with the engine off to go faster, you know?",
    "Sai daqui, boi! Ó o boi, boi!":
      "Get out of here, ox! Look at the ox, ox!",
    "Eu tenho três pastores alemãs, só.":
      "I have three German shepherdesses, man.",
    "Minha comida é a neve. Eu sou o abominável das neves.":
      "My food is the snow. I'm the abominable snowman.",
    "Isso aqui é entrevista de emprego, né? Então me contrata aí, sô.":
      "This is a job interview, right? So hire me, man.",
    "Debaixo da terra é coisa de rato, filho.":
      "Underground is for rats, son.",
    "No futuro vai ter robô feito de árvore, filho. Muito doido.":
      "In the future there'll be robots made of trees, son. Wild stuff.",
    "Reciclar é bom, né. Isso aqui é o que sobrou da minha vida.":
      "Recycling is good, right. This here is what's left of my life.",
    "Todos esses canais que tão bombando no YouTube, só? Fui eu que escrevi tudo.":
      "All those channels blowing up on YouTube, man? I wrote all of them.",
    "Navegar não é preciso não, só. A gente precisa é de dar uns tiros com os malucos.":
      "Sailing isn't necessary, man. What we need is to fire a few shots with the crazies. (Wrecked version of the Portuguese poet's \"to sail is necessary\".)",
    "O Chutambô só possui ataques. Todo ataque é um ataque. Toda defesa é um vacilo.":
      "Chutambô has only attacks. Every attack is an attack. Every defense is a blunder.",
    "Eu desafio qualquer desafio: Bruce Lee, Brandon Lee, Rita Lee, quem quer que seja.":
      "I challenge any challenge: Bruce Lee, Brandon Lee, Rita Lee, whoever it is.",
    "A canela vai da canela até a têmpora.":
      "The shin goes from the shin to the temple.",
    "O Chutambô é pensado pra ser lutado contra pessoas canhotas. Se o seu oponente é destro, a luta acabou, você perdeu.":
      "Chutambô was designed to be fought against left-handed people. If your opponent is right-handed, the fight is over, you lost.",
    "Da época que o ser humano vivia no fundo do mar e ainda era tubarão.":
      "From back when humans lived at the bottom of the sea and were still sharks.",
    "Tá gravando aí, Reginaldo?":
      "You recording, Reginaldo?",
    "Filma isso, Reginaldo. Filma isso, Reginaldo.":
      "Film this, Reginaldo. Film this, Reginaldo.",
    "Você nasceu tubarão. Sua mãe te teve num rio, dentro d'água, que era pra você ser tubarão.":
      "You were born a shark. Your mother gave birth to you in a river, underwater, so you'd be a shark.",
    "Já tomou a pinga? Tomou a catuaba? Comeu o torresminho? Então você tá preparado.":
      "Had the cachaça? Had the catuaba? Ate the pork rinds? Then you're ready.",
    "Você não tá pronto pra uma urna. Mas você tá pronto pra uma sacola.":
      "You're not ready for a ballot box. But you're ready for a sack.",
    "O predador é o homem que preda o próprio homem, a partir do momento que ele nega a sua natureza primitiva.":
      "The predator is the man who preys on man himself, from the moment he denies his primitive nature.",
    "O Chutambô não reconhece nação. O Chutambô não é chinês, não é brasileiro, não é togolês.":
      "Chutambô recognizes no nation. Chutambô is not Chinese, not Brazilian, not Togolese.",
    "A sabedoria está em encher uma lata de arroz de arroz e colocar essa lata dentro da despensa.":
      "Wisdom is filling a rice can with rice and putting that can in the pantry.",
    "Quando o celular da gente toca é importante. Pode ser a mãe, pode ser a avó. Pode ser família.":
      "When our phone rings it's important. Could be mom, could be grandma. Could be family.",
    "Supapo do Tubarão! Olha o Supapo! É o Supapo do Tubarão!":
      "Shark Wallop! Look at the Wallop! It's the Shark Wallop!",
    "Tensão e falta de preparo. Isso é chutar o tambor.":
      "Tension and lack of preparation. That's kicking the drum. (Chutambô = chuta + tambor, \"drum-kick\".)",
    "Note a postura: dessa forma você evita a estabilidade nas duas pernas ao mesmo tempo.":
      "Note the stance: this way you avoid stability on both legs at the same time.",
    "Você pode voltar no tempo. Você pode virar doutor. Ninguém sabe o que vai acontecer aqui.":
      "You can go back in time. You can become a doctor. Nobody knows what's going to happen here.",
    "Termina seu cigarro com calma. Chegou sua hora.":
      "Finish your cigarette calmly. Your time has come.",
    "Olá, boa tarde, eu sou Ernesto MonGoyver e esse é o Construindo Coisas. Vamos construir?":
      "Hello, good afternoon, I'm Ernesto MonGoyver and this is Building Things. Shall we build?",
    "Como construir uma coisa sem antes saber como essa coisa foi construída? Basta desmontá-la.":
      "How do you build a thing without first knowing how that thing was built? Just take it apart.",
    "De cara você já pode perceber que o copo nunca foi feito inteiro.":
      "Right away you can see the cup was never made in one piece.",
    "Uma trena, para saber se o pedaço é do tamanho que você espera que ele seja.":
      "A tape measure, to know if the piece is the size you hope it is.",
    "Peça a ajuda dos seus pais.":
      "Ask your parents for help.",
    "Qual o melhor molde da cabeça humana? Uma bola de futebol.":
      "What's the best mold of a human head? A soccer ball.",
    "Todos sabem que os Illuminati estão aí pra te dominar. Bebam líquidos.":
      "Everybody knows the Illuminati are out there to control you. Drink fluids.",
    "Como o formato é exatamente de uma cabeça humana, se você é humano, vai caber.":
      "Since the shape is exactly a human head, if you're human, it'll fit.",
    "Agora eu posso ter os meus próprios pensamentos. Pensamentos.":
      "Now I can have my own thoughts. Thoughts.",
    "Esse não é o Cozinhando Coisas, senão não seria um programa tão másculo, né?":
      "This isn't Cooking Things, otherwise it wouldn't be such a manly show, right?",
    "Esse é o nosso produto final. Não há satisfação maior do que utilizar essa coisa que você construiu.":
      "This is our final product. There's no greater satisfaction than using this thing you built.",
    "Vamos construir um buraco. O melhor buraco que você já viu na sua vida.":
      "Let's build a hole. The best hole you've ever seen in your life.",
    "Para um buraco portátil é preciso transportar a terra. Você nunca sabe o que vai precisar.":
      "For a portable hole you need to transport the dirt. You never know what you'll need.",
    "É assim que arqueólogos descobrem toda a história. E é assim que você se livra dos seus inimigos.":
      "That's how archaeologists discover all of history. And that's how you get rid of your enemies.",
    "Ajudante não é um nome muito humano, então eu vou te chamar de Ju.":
      "Assistant isn't a very human name, so I'll call you Ju.",
    "Quieto, cachorro. Ele tá construindo barulhos.":
      "Quiet, dog. He's building noises.",
    "Eu tenho problemas em me limpar depois de construir coisas.":
      "I have trouble cleaning myself after building things.",
    "Oi, não vi você aí. Eu sou o Mario Coppelli.":
      "Oh, I didn't see you there. I'm Mario Coppelli.",
    "Cultive o pânico. Cultive o medo.":
      "Cultivate panic. Cultivate fear.",
    "Filbert número 22, língua de gato.":
      "Filbert number 22, cat's tongue.",
    "Agora vamos fazer uma arvorezinha feliz. Ela não sabe que vai morrer no outono.":
      "Now let's make a happy little tree. It doesn't know it's going to die in the fall.",
    "Uma pincelada aqui, uma invocação ali. Não tem erro na pintura, só presságio.":
      "A brushstroke here, an invocation there. There are no mistakes in painting, only omens.",
    "Aqui no cantinho a gente coloca uma cabaninha. É onde mora o medo.":
      "Here in the corner we put a little cabin. That's where fear lives.",
    "A tela em branco é nossa inimiga. Precisamos nos alimentar do que ela nos dá: o medo.":
      "The blank canvas is our enemy. We must feed on what it gives us: fear.",
    "A cor número 8, além de muito saborosa, cicatriza ferimentos subcutâneos e incentiva o comportamento egoísta.":
      "Color number 8, besides being very tasty, heals subcutaneous wounds and encourages selfish behavior.",
    "Conte quantas voltas a tampa faz. Eu contei 8 voltas. Quantas voltas você contou?":
      "Count how many turns the cap makes. I counted 8 turns. How many turns did you count?",
    "Errar na pintura é como dirigir bêbado. Nós não queremos isso para nós, não é mesmo?":
      "Making a mistake in painting is like driving drunk. We don't want that for ourselves, do we?",
    "Evite olhar para o verso da tela.":
      "Avoid looking at the back of the canvas.",
    "Não é permitido repetir a técnica do pontinho preto sobre a mesma superfície.":
      "Repeating the little black dot technique on the same surface is not allowed.",
    "Você só será um artista completo depois de escolher sua musa. Isto é, se ela não o escolher primeiro.":
      "You'll only be a complete artist after you choose your muse. That is, if she doesn't choose you first.",
    "Já sei, está na hora de pintar uma minoria oprimida. Ficou ótimo, agora é só embalar e vender.":
      "I know, it's time to paint an oppressed minority. Looks great, now just wrap it up and sell it.",
    "Tá me pedindo informação e tá querendo bater boca comigo?":
      "You're asking me for directions and you want to argue with me?",
    "Alô, Pazuzu? Não? Ah, desculpa, foi engano. Tchau, tchau.":
      "Hello, Pazuzu? No? Oh, sorry, wrong number. Bye, bye.",
    "Parabéns. Você venceu o espelho da confusão.":
      "Congratulations. You beat the mirror of confusion.",
    "Esta é a primeira pincelada. Portanto, não erre.":
      "This is the first brushstroke. So don't mess it up.",
    "Os chineses decidiram que a tinta número 8 só pode ser vendida em tubos.":
      "The Chinese decided that paint number 8 can only be sold in tubes.",
    "Eu não sou amigo de ninguém.":
      "I'm nobody's friend.",
    "Estamos juntos no satanismo boreal.":
      "We stand together in boreal satanism.",
    "Eu penso no poderoso Tupã e penso: quem é esse filho da puta?":
      "I think about the mighty Tupã and I think: who is this son of a bitch? (Tupã: the Tupi thunder god.)",
    "Não atenda seu celular enquanto eu falo.":
      "Don't answer your phone while I'm talking.",
    "É impossível voar se está morto, a não ser que você seja um demônio morto-vivo voador.":
      "It's impossible to fly if you're dead, unless you're a flying undead demon.",
    "Por que tu me desafias, babalão?":
      "Why dost thou challenge me, babalão?",
    "O vencedor é Odin!":
      "The winner is Odin!",
    "Eu uso um chapéu de lata pra provar a todos que o Cristo está morto.":
      "I wear a tin hat to prove to everyone that Christ is dead.",
    "O verdadeiro black metal escandinavo de raiz não aceita os carecas. Só aceita o chapéu de metal.":
      "True old-school Scandinavian black metal doesn't accept skinheads. Only the metal hat.",
    "Um salve à família Khan: Gengis Khan, Kublai Khan, Cacique Payakhan.":
      "Shout-out to the Khan family: Genghis Khan, Kublai Khan, Chief Payakan.",
    "Eu não entendi porra nenhuma do que você disse com suas palavras de quem toma suco de nectarina.":
      "I didn't understand a fucking word you said with your nectarine-juice-drinking words.",
    "Se Ronaldo é 9, Romário é 11, Deus é 10.":
      "If Ronaldo is 9, Romário is 11, God is 10.",
    "Dirigido por mim, guiado por Deus.":
      "Directed by me, guided by God.",
    "Vixe, o Magal tá crendo.":
      "Oh boy, Magal is believing.",
    "Diga não ao garoto do refrigerante. Faça que nem eu, beba bastante refrigerante.":
      "Say no to the soda boy. Do like me, drink lots of soda.",
    "A grana chama a fama, a fama chama a grana, a grana chama a banana.":
      "Money calls fame, fame calls money, money calls the banana.",
    "Puta que pariu, perdi a fazenda.":
      "Motherfucker, I lost the farm.",
    "Hoje em dia é apenas cactos e cacos pelas calçadas da tristeza.":
      "These days it's only cacti and shards along the sidewalks of sadness.",
    "VEMBENIDO AO MAGALSÃO SHOW":
      "WELCUM TO THE MAGALZÃO SHOW",
    "Magalzão é como qualquer outro executivo normal.":
      "Magalzão is like any other normal executive.",
    "No meu cartão tá parcelado, entendeu?":
      "It's in installments on my card, got it?",
    "A barata diz que tem sete saias. A barata tem o caralho.":
      "The cockroach says it has seven skirts. The cockroach has shit. (Brazilian nursery song.)",
    "A galinha pintadinha não fala e não canta. Isso é ficção. Bem-vindos à realidade.":
      "The polka-dot hen doesn't talk or sing. That's fiction. Welcome to reality.",
    "Eu sou diabético, porra. Eu não posso comer doce.":
      "I'm diabetic, damn it. I can't eat sweets.",
    "Coloca coraçãozinho no meu olho que nem cassino.":
      "Put little hearts in my eyes like a casino.",
    "O galo faz quaquaquá. Opa, me enganei, quem faz isso é o pato.":
      "The rooster goes quack quack quack. Oops, my mistake, that's the duck.",
    "Sentei no porco-espinho, meu popô doeu.":
      "I sat on the porcupine, my bum hurt.",
    "Trim, trim, trim. Magalzão Show na linha.":
      "Ring, ring, ring. Magalzão Show on the line.",
    "Ó minha vida, não vejo mais felicidade nessa vida que outrora tão pulsante, tão viçosa.":
      "Oh my life, I no longer see happiness in this life once so pulsating, so lush.",
    "Esse é justamente pro público que é fã mesmo meu.":
      "This one is specifically for the audience that's really my fan.",
    "Jesus Cristo, benedito é o fruto. Vixe.":
      "Jesus Christ, blessed is the fruit. Oh boy.",
    "Interrompemos a programação do seu 63º episódio para um pronunciamento deveras importante.":
      "We interrupt the programming of your 63rd episode for an exceedingly important announcement.",
    "Gansos se irritam com borboleta num zoológico em São João do Troca-Tapa.":
      "Geese get annoyed at a butterfly in a zoo in São João do Troca-Tapa. (Town name roughly means Saint John of the Slap Exchange.)",
    "Satirismo.org, você está me imitando?":
      "Satirismo.org, are you imitating me?",
    "A imitação é uma homenagem, mas sem sacanagem.":
      "Imitation is a tribute, but no funny business.",
    "A natureza está no Brasil há 42 anos.":
      "Nature has been in Brazil for 42 years.",
    "Nossa, que cromofoda que estamos.":
      "Wow, how chromofucking we are.",
    "É tão 3D que ele quase entrou em mim!":
      "It's so 3D it almost went inside me!",
    "Por que que você tá pelado? / Porque eu sou seu amigo.":
      "Why are you naked? / Because I'm your friend.",
    "Oi, eu sou o Satirismo.org. / Oi, eu também sou o Satirismo.org. / Legal, demais.":
      "Hi, I'm Satirismo.org. / Hi, I'm also Satirismo.org. / Cool, very much.",
    "Demais! Legal! Yeah!":
      "Awesome! Cool! Yeah!",
    "Meu fígado caiu e eu tô morto! Demais!":
      "My liver fell out and I'm dead! Awesome!",
    "Nossa, esse cenário é tão real que eu posso sentir água entre meus dedos e outras coisas.":
      "Wow, this scenery is so real I can feel water between my toes and other things.",
    "Essas sensações de cheiros novos são tão reais que eu sinto um 4D!":
      "These sensations of new smells are so real I feel a 4D!",
    "Olha o Skrill voando! Meu Deus! 3D!":
      "Look, Skrill is flying! My God! 3D!",
    "A natureza existe há mais de 117 anos, mas isso a gente só vai ficar sabendo no próximo episódio.":
      "Nature has existed for more than 117 years, but we'll only find that out in the next episode.",
    "Tipo café quentinho com broa de milho da vovó? / Não, isso é uma coisa, não é um sentimento.":
      "Like warm coffee with grandma's cornbread? / No, that's a thing, not a feeling.",
    "Eu tô sentindo um sarcasmo vindo de você? / Não, é outra coisa. É uma laranja.":
      "Am I sensing sarcasm from you? / No, it's something else. It's an orange.",
    "Os pés são importantes pra gente ficar em pé. É por isso que a gente fica em pé.":
      "Feet are important so we can stand. That's why we stand.",
    "A água faz molhar várias coisas.":
      "Water makes several things wet.",
    "Sexuagésimo terço de quê? De peruca? / Não, de celebridades.":
      "Sixty-third what? Wig? / No, celebrities. (Pun: \"terço\" is both a third and a rosary.)",
    "Esse segredo eu te conto no próximo 63º episódio.":
      "I'll tell you that secret in the next 63rd episode.",
    "Se você quiser ser amiguinho, fique pelado. Exatamente. Demais!":
      "If you want to be friends, get naked. Exactly. Awesome!",
    "Parece até realidade virtual.":
      "It's almost like virtual reality.",
    "Cine Vacilo no ar.":
      "Blunder Cinema is on the air.",
    "Com meia hora de filme eu jurei que senti minha barba crescendo mais.":
      "Half an hour into the movie I swore I felt my beard growing faster.",
    "Isso não é spoiler. É um aviso: você está prestes a cometer um enorme vacilo.":
      "This isn't a spoiler. It's a warning: you're about to make a huge blunder.",
    "De acordo com a Bíblia Americana, tudo que não é os Estados Unidos é Europa. E, por consequência, é malvado.":
      "According to the American Bible, everything that isn't the United States is Europe. And, consequently, evil.",
    "Deus pode até ser brasileiro, mas o único lugar que ele abençoou foi os Estados Unidos.":
      "God may even be Brazilian, but the only place he ever blessed was the United States.",
    "Em 1993 nem existia calculadora direito. Então eles usaram atores, cenários e um roteiro.":
      "In 1993 calculators barely existed. So they used actors, sets and a script.",
    "Nenhum desses golpes é Hadouken. Não tem.":
      "None of these moves is a Hadouken. None.",
    "Com meia hora de filme eu já sabia como ia terminar, e mesmo assim não parei. Culpa da Marisa Tomei.":
      "Half an hour in I already knew how it would end, and I still didn't stop. Blame Marisa Tomei.",
    "O DNA radioativo que injetam no Blanka parece chup-chup de tangerina.":
      "The radioactive DNA they inject into Blanka looks like tangerine freezer pops.",
    "É totalmente seguro dizer que configura-se aí uma pungente crítica social. Não configura.":
      "It is completely safe to say this constitutes a poignant social critique. It doesn't.",
    "Com meia hora de filme meus cromossomos quiseram fugir e nunca mais voltar.":
      "Half an hour into the movie my chromosomes wanted to run away and never come back.",
    "Nota do Cine Vacilo: duas pipocas murchas e um refrigerante sem gás.":
      "Blunder Cinema rating: two soggy popcorns and a flat soda.",
    "\u0002Fael:\u0002 Biel, você sabia que o David Bowie tem um banco, cara? \u0002Biel:\u0002 Por que você destrói tudo o que eu amo?":
      "Fael: Biel, did you know David Bowie has a bank, man? Biel: Why do you destroy everything I love?",
    "\u0002Fael:\u0002 Biel, você acha o amor bonito, cara? \u0002Biel:\u0002 Uma coisa meio Bob Marley, One Love.":
      "Fael: Biel, do you think love is beautiful, man? Biel: Kind of a Bob Marley thing, One Love.",
    "\u0002Fael:\u0002 Você não sabe quem que eu encontrei na faculdade ontem, cara? \u0002Biel:\u0002 Fael, eu tô trabalhando.":
      "Fael: You won't believe who I ran into at college yesterday, man. Biel: Fael, I'm working.",
    "\u0002Fael:\u0002 É o tipo de gente que seria um amigo seu se você algum dia tivesse algum amigo, né? \u0002Biel:\u0002 É, Fael. Literal e figurativamente.":
      "Fael: That's the kind of person who'd be your friend if you ever had any friends, right? Biel: Yeah, Fael. Literally and figuratively.",
    "\u0002Fael:\u0002 Imagina que aparece um gênio do algodão doce, Biel. \u0002Biel:\u0002 E qual pedido esse gênio vai me oferecer, Fael?":
      "Fael: Imagine a cotton candy genie shows up, Biel. Biel: And what wish will that genie offer me, Fael?",
    "\u0002Fael:\u0002 O Chico Buarque foi na minha faculdade contar a história engraçada da ditadura. \u0002Biel:\u0002 Porque a ditadura foi a parte mais hilária da história do Brasil, não é mesmo?":
      "Fael: Chico Buarque came to my college to tell the funny story of the dictatorship. Biel: Because the dictatorship was the most hilarious part of Brazilian history, right?",
    "\u0002Fael:\u0002 Bora vestir de bichinho e tomar Kip Kuler na praça? \u0002Biel:\u0002 Bacana, eu te aviso.":
      "Fael: Wanna dress up as animals and drink Kip Kuler in the square? Biel: Sure, I'll let you know.",
    "\u0002Fael:\u0002 Você é social, Biel? \u0002Biel:\u0002 Na minha chinfra com os meus aliados eu sou social pra caralho.":
      "Fael: Are you social, Biel? Biel: In my own groove with my allies I'm social as fuck.",
    "\u0002Fael:\u0002 Gente é tudo uma merda, né, Biel? \u0002Biel:\u0002 Não foi um dinossauro que matou o John Lennon, Fael.":
      "Fael: People are all shit, right, Biel? Biel: It wasn't a dinosaur that killed John Lennon, Fael.",
    "\u0002Fael:\u0002 Biel, imagina, anos 60, a night boêmia londrina, jaqueta de couro... \u0002Biel:\u0002 Fael, é terça.":
      "Fael: Biel, imagine, the '60s, bohemian London nights, leather jacket... Biel: Fael, it's Tuesday.",
    "\u0002Fael:\u0002 Biel, cê vai na festa? \u0002Biel:\u0002 Na verdade, bicho, eu não te suporto.":
      "Fael: Biel, are you going to the party? Biel: Actually, man, I can't stand you.",
    "Tá ungida em Cristo.":
      "You are anointed in Christ.",
    "Aqui no consultório a gente não espera, a gente esfrega.":
      "Here at the office we don't wait, we rub.",
    "Irmã, isso não é pecado se for com intenção de louvor.":
      "Sister, it's not a sin if it's done with the intention of praise.",
    "Ore, mas ore com as duas mãos.":
      "Pray, but pray with both hands.",
    "Estamos aqui pra tirar dúvidas íntimas.":
      "We are here to answer intimate questions.",
    "A gente nunca deixa Jesus chateado. Só quando a gente come muita empadinha.":
      "We never make Jesus upset. Only when we eat too many little meat pies.",
    "Saia dois dedinhos acima do joelho não pode.":
      "A skirt two little fingers above the knee is not allowed.",
    "Lavar as intimidades é uma hora muito séria. Não é na hora do banho, né?":
      "Washing your private parts is a very serious moment. It's not during your shower, right?",
    "Uma bacia, álcool etílico, bicarbonato e sal de cozinha. Fica de cócoras uns minutinhos. Pronto, tá ungida.":
      "A basin, ethyl alcohol, baking soda and table salt. Squat for a few minutes. Done, you're anointed.",
    "Não tem jeito fácil de falar isso, minha filha: Jesus está voltando. E tem um espírito morando na sua caverna.":
      "There's no easy way to say this, my daughter: Jesus is coming back. And there's a spirit living in your cave.",
    "Na época de Jesus não existiam médicos, e ele curou milhares só com a palavra.":
      "In Jesus's time there were no doctors, and he healed thousands with just the word.",
    "Pra você, uma hashtag bênção.":
      "For you, a hashtag blessing.",
    "Deus não quer que você tire a roupa pra qualquer charlatão.":
      "God doesn't want you taking your clothes off for any charlatan.",
    "Um beijãozão molhado pra você também, querida.":
      "A big wet kiss to you too, dear.",
    "Presta atenção se tem alguma vozinha saindo lá de baixo. Um feixe de luz. Algum sinal.":
      "Pay attention to whether some little voice is coming out from down there. A beam of light. Some sign.",
    "Ninguém precisa de um médico tarado te examinando.":
      "Nobody needs a perverted doctor examining you.",
    "É assim que a gente evita as tentações.":
      "That's how we avoid temptation.",
  };

  // ---------------------------------------------------------------- falas novas: versão em inglês
  const VERSOES = {
    "Çaro dá um puxadão no prensadão e solta uma fumaceira.":
      "Çaro takes a long drag on the brick weed and releases a cloud.",
    "Çaro olha no relógio. O Paçé ainda não parou de falar.":
      "Çaro checks his watch. Paçé still hasn't stopped talking.",
    "Çaro encosta um pé no muro e continua esperando o Tiaguinho, que não vem.":
      "Çaro props one foot on the wall and keeps waiting for Tiaguinho, who isn't coming.",
    "Çaro ajeita o boné branco.":
      "Çaro adjusts his white cap.",
    "Çaro coça a barba e olha pro horizonte de Contagem.":
      "Çaro scratches his beard and stares at the Contagem horizon.",
    "Çaro chega com um banquinho amarelo e senta. Dessa vez veio preparado.":
      "Çaro shows up with a yellow stool and sits. This time he came prepared.",
    "Çaro vai embora sem dar tchau.":
      "Çaro leaves without saying bye.",
    "Çaro olha pro muro. O muro olha de volta.":
      "Çaro looks at the wall. The wall looks back.",
    "Çaro tira o chinelo, bate na parede e calça de novo.":
      "Çaro takes off his flip-flop, slaps it on the wall and puts it back on.",
    "Çaro suspira tão fundo que o canal inteiro ficou com menos oxigênio.":
      "Çaro sighs so deeply the whole channel loses some oxygen.",
    "Çaro levanta a sobrancelha. Só uma.":
      "Çaro raises an eyebrow. Just one.",
    "Çaro ouve a história da carteirinha pela 47ª vez e não esboça reação.":
      "Çaro hears the membership card story for the 47th time and shows no reaction.",
    "Çaro pensa em falar alguma coisa. Desiste.":
      "Çaro thinks about saying something. Gives up.",
    "Çaro tira o celular do bolso, vê que não tem mensagem do Tiaguinho e guarda.":
      "Çaro pulls out his phone, sees there's no message from Tiaguinho and puts it away.",
    "Çaro acende o que sobrou e oferece pra ninguém.":
      "Çaro lights what's left and offers it to no one.",
    "Çaro olha pro Paçé com a cara de quem já entendeu que o Tiaguinho não existe.":
      "Çaro looks at Paçé like someone who's already figured out Tiaguinho doesn't exist.",
    "Çaro cospe no chão, lembra do aviso e esfrega com o chinelo.":
      "Çaro spits on the ground, remembers the warning and rubs it out with his flip-flop.",
    "Çaro sai de quadro pela esquerda.":
      "Çaro exits frame left.",
    "Çaro volta pro quadro pela direita. Ninguém explica.":
      "Çaro re-enters frame right. Nobody explains.",
    "Çaro dá um gole numa garrafa sem rótulo.":
      "Çaro takes a sip from an unlabeled bottle.",
    "Çaro abraça os joelhos no banquinho amarelo.":
      "Çaro hugs his knees on the yellow stool.",
    "Çaro faz um joinha com a lentidão de uma era geológica.":
      "Çaro gives a thumbs-up at the speed of a geological era.",
    "Çaro dá de ombros. ¯\\_(ツ)_/¯":
      "Çaro shrugs. ¯\\_(ツ)_/¯",
    "Çaro conta os carros que passam. Nenhum é do Tiaguinho.":
      "Çaro counts the passing cars. None of them is Tiaguinho's.",
    "Çaro fecha os olhos pra ver se o Paçé some. Não some.":
      "Çaro closes his eyes to see if Paçé disappears. He doesn't.",
    "Çaro aponta pra um carro preto. Não era. Abaixa o dedo.":
      "Çaro points at a black car. Wasn't it. Lowers his finger.",
    "Çaro leu a mensagem e ficou em silêncio de propósito.":
      "Çaro read the message and stayed silent on purpose.",
    "Çaro está digitando... Çaro parou de digitar.":
      "Çaro is typing... Çaro stopped typing.",
    "Çaro balança a cabeça devagar, concordando com algo que ninguém disse.":
      "Çaro nods slowly, agreeing with something nobody said.",
    "Çaro procura o isqueiro em quatro bolsos que não tem.":
      "Çaro looks for the lighter in four pockets he doesn't have.",
    "Çaro tira o boné, olha dentro, põe de volta.":
      "Çaro takes off his cap, looks inside, puts it back on.",
    "Çaro se espreguiça e estala as costas em sete lugares.":
      "Çaro stretches and cracks his back in seven places.",
    "Çaro dá um trago que dura o episódio inteiro.":
      "Çaro takes a drag that lasts the whole episode.",
    "Çaro assiste um mosquito com mais atenção do que deu pro Paçé o dia todo.":
      "Çaro watches a mosquito with more attention than he gave Paçé all day.",
    "Çaro faz sinal de \"mais ou menos\" com a mão.":
      "Çaro makes a \"so-so\" sign with his hand.",
    "Çaro desenha um T no muro com o dedo. T de Tiaguinho. Ou de tédio.":
      "Çaro draws a T on the wall with his finger. T for Tiaguinho. Or for tedium.",
    "Çaro solta uma fumaça em formato de ponto de interrogação.":
      "Çaro blows smoke in the shape of a question mark.",
    "Çaro se encosta tanto no muro que vira grafite.":
      "Çaro leans on the wall so long he becomes graffiti.",
    "Çaro cochila em pé, com um pé na parede. Técnica de anos de espera.":
      "Çaro naps standing up, one foot on the wall. A technique from years of waiting.",
    "Çaro puxa o banquinho de volta antes que o Paçé puxe.":
      "Çaro pulls the stool back before Paçé grabs it.",
    "Çaro levanta, anda três passos e volta. Ir embora dá trabalho.":
      "Çaro gets up, walks three steps and comes back. Leaving is too much work.",
    "Çaro faz \"uai\" só com os olhos.":
      "Çaro says \"uai\" with his eyes only. (Uai: the Minas Gerais word for everything.)",
    "Çaro passa a seda pro lado, devagar, sem tirar os olhos da rua.":
      "Çaro passes the rolling paper to the side, slowly, without taking his eyes off the street.",
    "Çaro coça a nuca. É o máximo de opinião que ele vai dar hoje.":
      "Çaro scratches the back of his neck. That's the most opinion he'll give today.",
    "Çaro ouve \"carteirinha do inferno\" e nem pisca.":
      "Çaro hears \"hell membership card\" and doesn't even blink.",
    "O pai do Tiaguinho tem a carteirinha do IRC, sô. Ele dá kick em quem ele quiser. O cara é foda.":
      "Tiaguinho's dad has an IRC membership card, man. He kicks whoever he wants. The guy is the shit.",
    "O IRC do Tiaguinho tem canal com porta automática, véi. Você entra e já tá dentro.":
      "Tiaguinho's IRC has channels with automatic doors, dude. You walk in and you're already inside.",
    "Tiaguinho / Não veio / Eu sim / Ninguém notou.":
      "Tiaguinho / Didn't come / I did / Nobody noticed.",
    "O muro / Eu / O muro de novo / Contagem.":
      "The wall / Me / The wall again / Contagem.",
    "Carteirinha do inferno / Carteirinha da Receita / Carteirinha da carona / Eu não tenho carteirinha.":
      "Hell membership card / IRS membership card / Carpool membership card / I don't have a membership card.",
    "Conectando... / Conectado / Ninguém falou / Desconectei.":
      "Connecting... / Connected / Nobody spoke / I disconnected.",
    "Me dê um banquinho / Não o amarelo / O amarelo é do Saro / O Saro não fala.":
      "Give me a stool / Not the yellow one / The yellow one is Saro's / Saro doesn't talk.",
    "Wi-Fi / Senha / Errada / Como a vida.":
      "Wi-Fi / Password / Wrong / Like life.",
    "O pai do Tiaguinho escavou a Terra / A Terra ficou oca / Eu também.":
      "Tiaguinho's dad dug out the Earth / The Earth went hollow / So did I.",
    "Vamos esperar? / Estou esperando / Vamos esperar? / O Tiaguinho / Não.":
      "Shall we wait? / I'm waiting / Shall we wait? / Tiaguinho / No.",
    "Florzinha no zap / Bom dia, grupo / Ninguém respondeu / A flor murchou.":
      "Little flower GIF in the group chat / Good morning, everyone / Nobody answered / The flower wilted.",
    "Arroba / Arroba / Arroba Satirismo / Ninguém me segue.":
      "At / At / At Satirismo / Nobody follows me.",
    "Comi o pão / O pão me comeu / Somos todos pão.":
      "I ate the bread / The bread ate me / We are all bread.",
    "Polícia, ele me deu kick / Mãe, ele me deu ban / Por que vocês estão todos offline?":
      "Police, he kicked me / Mom, he banned me / Why are you all offline?",
    "Isso aqui é chat? Na minha época chat era gritar com o poste.":
      "This is a chat? In my day, chatting was yelling at a lamppost.",
    "Eu não tenho Wi-Fi, eu tenho fé. E um saco.":
      "I don't have Wi-Fi, I have faith. And a sack.",
    "Vocês digitam o dia inteiro e ninguém nunca me mandou um pão.":
      "You people type all day and nobody ever sent me a sandwich.",
    "Isso aqui é o IRC, filho. É a rua da internet. Só que sem o cheiro.":
      "This is IRC, son. It's the street of the internet. Just without the smell.",
    "Eu morava num servidor, só. Aí o operador me deu kick e eu fui morar no /dev/null.":
      "I used to live on a server, man. Then the operator kicked me and I moved to /dev/null.",
    "Me dá um real pra eu comprar um modem, sô.":
      "Give me a buck so I can buy a modem, man.",
    "Cê tá digitando, filho? Você acha que aqui é escritório?":
      "You typing, son? You think this is an office?",
    "No Chutambô não existe kick. Existe chute. Kick é coisa de operador fraco.":
      "In Chutambô there's no /kick. There's the kick. /kick is for weak operators.",
    "O IRC foi inventado por um tubarão que queria conversar sem sair da água.":
      "IRC was invented by a shark who wanted to chat without leaving the water.",
    "Quem digita em caixa alta está, na verdade, gritando com o próprio teclado. Isso é Chutambô básico.":
      "Whoever types in caps lock is actually yelling at their own keyboard. That's basic Chutambô.",
    "O cotovelo é uma arma poderosa. O mouse também.":
      "The elbow is a powerful weapon. So is the mouse.",
    "Chutambô via correio: mande um selo, um dente e a sua fé.":
      "Chutambô by mail: send a stamp, a tooth and your faith.",
    "Hoje vamos construir um canal de IRC. Basta desmontá-lo.":
      "Today we're building an IRC channel. Just take it apart.",
    "Pra fazer uma conversa privada você vai precisar de: duas pessoas, um fio, e a ajuda dos seus pais.":
      "To build a private chat you'll need: two people, a wire, and your parents' help.",
    "Fita gomada é o parafuso de quem tem fé.":
      "Duct tape is the screw of the faithful.",
    "Hoje vamos construir uma senha forte: pegue sua senha fraca e coloque um 1 no final.":
      "Today we'll build a strong password: take your weak password and put a 1 at the end.",
    "Pra construir um modem 56k você vai precisar de um fax, um grito e paciência.":
      "To build a 56k modem you'll need a fax machine, a scream and patience.",
    "Neste canal a gente digita com pincel. Por isso demora.":
      "In this channel we type with a brush. That's why it takes so long.",
    "Um pouco de azul-cerúleo aqui. É a cor de quem desistiu.":
      "A little cerulean blue here. It's the color of people who gave up.",
    "Quem gostou, se inscreva no canal. Dá like. Dá kick. Dá o que tiver.":
      "If you liked it, subscribe to the channel. Give a like. Give a kick. Give whatever you've got.",
    "\u0002Fael:\u0002 Biel, o IRC é tipo o WhatsApp do seu avô? \u0002Biel:\u0002 Por que você destrói tudo o que eu amo?":
      "\u0002Fael:\u0002 Biel, is IRC like your grandpa's WhatsApp? \u0002Biel:\u0002 Why do you destroy everything I love?",
    "\u0002Fael:\u0002 Biel, se o IRC é tão bom, por que ninguém usa? \u0002Biel:\u0002 Pra continuar bom, Fael.":
      "\u0002Fael:\u0002 Biel, if IRC is so good, why doesn't anyone use it? \u0002Biel:\u0002 So it stays good, Fael.",
    "\u0002Fael:\u0002 Biel, o que leva uma pessoa a entrar num IRC hoje em dia? \u0002Biel:\u0002 A vida, Fael. Vários motivos.":
      "\u0002Fael:\u0002 Biel, what makes someone join IRC these days? \u0002Biel:\u0002 Life, Fael. Several reasons.",
    "\u0002Fael:\u0002 Biel, você já deu kick em alguém? \u0002Biel:\u0002 Só em mim mesmo, Fael. Todo dia.":
      "\u0002Fael:\u0002 Biel, have you ever kicked anyone? \u0002Biel:\u0002 Only myself, Fael. Every day.",
    "\u0002Fael:\u0002 Biel, e se o algoritmo virar gente? \u0002Biel:\u0002 Aí vai ser igual gente.":
      "\u0002Fael:\u0002 Biel, what if the algorithm turns into people? \u0002Biel:\u0002 Then it'll be just like people.",
    "\u0002Fael:\u0002 Biel, você acha que a gente é engraçado? \u0002Biel:\u0002 Quem é engraçado tá morto por dentro, Fael.":
      "\u0002Fael:\u0002 Biel, do you think we're funny? \u0002Biel:\u0002 Funny people are dead inside, Fael.",
    "\u0002Fael:\u0002 Biel, se você pudesse jantar com qualquer pessoa da história... \u0002Biel:\u0002 Eu jantava sozinho, Fael.":
      "\u0002Fael:\u0002 Biel, if you could have dinner with anyone in history... \u0002Biel:\u0002 I'd have dinner alone, Fael.",
    "\u0002Fael:\u0002 Biel, eu escrevi um poema. \u0002Biel:\u0002 Por que você destrói tudo o que eu amo?":
      "\u0002Fael:\u0002 Biel, I wrote a poem. \u0002Biel:\u0002 Why do you destroy everything I love?",
    "\u0002Fael:\u0002 Biel, você acha que eu sou chato? \u0002Biel:\u0002 É, Fael. Literal e figurativamente.":
      "\u0002Fael:\u0002 Biel, do you think I'm annoying? \u0002Biel:\u0002 Yeah, Fael. Literally and figuratively.",
    "\u0002Fael:\u0002 Biel, você me ama? \u0002Biel:\u0002 Amor de mãe, né, velho.":
      "\u0002Fael:\u0002 Biel, do you love me? \u0002Biel:\u0002 Like a mother, man.",
    "\u0002Fael:\u0002 Biel, vamos fazer um filme? \u0002Biel:\u0002 Fael, a gente já tá fazendo. E ninguém tá vendo.":
      "\u0002Fael:\u0002 Biel, shall we make a movie? \u0002Biel:\u0002 Fael, we're already making one. And nobody's watching.",
    "Teclado também é intimidade, irmã. Passa álcool.":
      "The keyboard is intimate too, sister. Wipe it with alcohol.",
    "Webcam ligada é porta aberta pro tinhoso.":
      "A webcam left on is an open door for the Evil One.",
    "Se o seu PC tá com vírus, é espírito. Unge o gabinete.":
      "If your PC has a virus, it's a spirit. Anoint the tower.",
    "BOM DIA BRASIW!!1!":
      "GOOD MORNIN INTERNETZ!!1!",
    "OIEEE DISCULPA U ATRAZO DO EPIZODEU":
      "HIIII SRY 4 TEH LATE EPIZODE",
    "VIDEL NOVU NU SATIRISMO.ORG Q FALA D KOIZAS MT BOINTARS KOMO FELISIDSADE":
      "NU VIDEO ON SATIRISMO.ORG ABOUT RLY DEEP STUFFS LIEK HAPPYNESS",
    "TD\\1 ?/":
      "R U OK?/ ?/",
    "GNTENRE ENTRA NU IRC Q TA MT BOM!!!1":
      "OMG U GUYZ JOIN IRC ITS SO GUD!!!1",
    "KASTIGAT RIDENDU MORIS!!1!1":
      "KASTIGAT RIDENDO MORES!!1!1",
    "BOA NOITI BRASIW XAU BJUS":
      "GNITE INTERNETZ BAI XOXO",
    "KD VCS????/ TO AKI XOZINHO FAZ 3 ORAS":
      "WHERE R U GUYZ????/ IM HERE ALL ALONE 4 3 HOURZ",
    "QM APARGO A LUS D KNAU??/":
      "WHO TURND OFF TEH LITES IN TEH CHANEL??/",
    "EU NAUM SEI DESLIGA U KAPS LOK AJUDA!!1!1!":
      "I DUNNO HOW 2 TURN OFF CAPS LOCK HALP!!1!1!",
    "MANDA 1 OI PRA MINHA VÓ Q ELA TA VENU":
      "SAY HI 2 MY GRANDMA SHES WATCHIN",
    "AMEI EXE PAPU MAS NAUM ENTENDI NADAAAA AUSHAUSHAUSH":
      "LUV THIS CONVO BUT I DIDNT GET ANYTHINGGGG LOLOLOL",
    "PROMETU Q AMANHAN EU ESTUDU!!1":
      "I PROMIS ILL STUDY 2MORROW!!1",
    "SI VC TA LENU ISSU VC TA NU IRC PARABENZ":
      "IF UR READIN THIS UR ON IRC CONGRATZ",
    "NAUM SOU BOT SO MEIO LERDU":
      "IM NOT A BOT IM JUST KINDA SLOW",
    "TO KOM FOMI D BITZ":
      "IM HUNGRY 4 BITZ",
    "ALGEM AI TEM 1 REAU PRU PAUM??/":
      "ANY1 GOT A DOLLAR 4 BREAD??/",
    "FALEI 1 KOISA SERIA AGORA NINGEM RI!!!1!":
      "I SAID SUMTHIN SERIOUS NOW NOBODY LAFFS!!!1!",
    "DISCULPA U ATRAZO D NOVU":
      "SRY 4 BEIN LATE AGAIN",
    "EXI KNAU E PATROSINADU PELA MINHA MAINHA":
      "THIS CHANEL IS SPONSORD BY MY MOMMY",
    "U ALGORITIMU NAUM MI AXA AKI HEHEHEHE":
      "TEH ALGORITHM CANT FIND ME HERE HEHEHEHE",
    "TEM BOLU?/":
      "IS THERE CAKE?/",
    "EU TAVA DENTRU DA TERRA GIRANU E KAÍ":
      "I WAS INSIDE TEH EARTH SPINNIN AND I FELL OFF",
    "KAU E A SENHA DU WIFI DU IRC??/":
      "WATS TEH WIFI PASSWORD 4 IRC??/",
    "ME ADD NU MSN!!1!1 SATIRZINHO_GATINHO_13@HOTMAIL":
      "ADD ME ON MSN!!1!1 SATIRZINHO_KITTY_13@HOTMAIL",
    "MIGUXOS TO TRIXTI HJ :( NINGEM ME DA OI":
      "FRIENDZ IM SAD 2DAY :( NOBODY SAYS HI 2 ME",
    "VLW FLW T+":
      "THX CYA L8R",
    "AXO Q TO APAIXONADU PELA BOTIJA D GAS":
      "I THINK IM IN LUV WITH TEH GAS TANK",
    "KEM KER TC KOMIGO?/ (H/M)":
      "ANY1 WANNA CHAT?/ A/S/L",
    "PASSA U ORKUT Q EU DEXO SCRAP!!1":
      "GIMME UR MYSPACE ILL LEAVE A COMMENT!!1",
    "MINHA MAE MANDO DESLIGA U KOMPUTADOR!!!1! VOLTO JA":
      "MY MOM SAID TURN OFF TEH COMPUTER!!!1! BRB",
    "EU SOU MT FAMOZO NU KNAU AUHSUAHUSAHUSH":
      "IM SOOO FAMOUS IN TEH CHANEL LOLOLOLOL",
    "SOKORRU TEM 1 VIRUS NU MEU MOUSE":
      "HALP THERES A VIRUS IN MY MOUSE",
    "ALGEM SABI KOMO BAXA MUSIKA NU KAZAA??/":
      "ANY1 KNOW HOW 2 DL MUSIC ON KAZAA??/",
    "ISSU E ZUERA NEH??/ NEH??/??":
      "THIS IS A JOKE RITE??/ RITE??/??",
    "XEGUEI!!!1!! PODI KOMEÇA":
      "IM HERE!!!1!! U CAN START NOW",
    "PRIMEIRUUUU":
      "FIRSTTTTT",
    "NAUM ENTENDI MAS AXEI FODA":
      "DIDNT GET IT BUT ITS AWESUM",
    "TIO ZARO ME ENSINA A RIMA??/ PLZ":
      "TIO ZARO TEACH ME 2 RHYME??/ PLZ",
    "MANDEI 1 SCRAP PRU PAI DU TIAGUINHO E ELI NAUM RESPONDEU :(":
      "I SENT A SCRAP 2 TIAGUINHOS DAD AND HE DIDNT ANSWER :(",
    "Q LAG KE TA ISSU MDS":
      "OMG WAT IS THIS LAG",
    "TO NA LAN HAUSE SO TENHO MAIS 5 MIN!!1!":
      "IM AT TEH INTERNET CAFE ONLY 5 MIN LEFT!!1!",
    "DIGITA MAIS DEVAGA Q EU NAUM KONSIGU LE":
      "TYPE SLOWER I CANT READ",
    "EU VI U PAÇÉ NA PADARIA!!!1!1 ELI TAVA ISPERANU U TIAGUINHO":
      "I SAW PAÇÉ AT TEH BAKERY!!!1!1 HE WAS WAITIN 4 TIAGUINHO",
    "ALGEM KER SE MEU AMIGU?/ EU DIVIDU MEU XOKITO":
      "WANNA B MY FRIEND?/ ILL SHARE MY JUICE BOX",
    "BRB VO MIJA":
      "BRB GOTTA PEE",
    "LARGEI U FEED I VOLTEI PRU IRC RAIZ / AKI NINGEM MI VENDE NADA I EU AINDA SAIU FELIZ!!1 SATIRZINHO OKUPE!":
      "I LEFT TEH FEED N CAME BAK 2 OLD SKOOL IRC / NOBODY SELLS ME NOTHIN HERE N I STILL LEAVE HAPPY!!1 SATIRZINHO OKUPE!",
    "U ALGORITIMU SABI TUDU Q EU VO KERE / NU IRC NINGEM SABI NEM SI EU TO AKI PRA LE. SATIRZINHO OKUPE!":
      "TEH ALGORITHM KNOWS EVERYTHIN I WANNA WANT / ON IRC NOBODY EVEN KNOWS IF IM HERE OR NOT. SATIRZINHO OKUPE!",
    "KURTIDA E KOKAINA EM FORMA D KORAÇAUM / AKI E SO TEXTU I A OVERDOZE E D OPINIAUM!!1 SATIRZINHO OKUPE!":
      "A LIKE IS COCAINE SHAPED LIEK A HEART / HERE ITS ONLY TEXT N TEH OVERDOSE IS OPINION!!1 SATIRZINHO OKUPE!",
    "U INFLUENSER XEGO AKI PROKURANU U BOTAUM D LIVE / FIKO FALANU XOZINHU Q AKI NINGEM DA LIKE. SATIRZINHO OKUPE!":
      "TEH INFLUENCER CAME HERE LOOKIN 4 TEH LIVE BUTTON / ENDED UP TALKIN 2 HIMSELF COS NOBODY HERE LIKES NUTTIN. SATIRZINHO OKUPE!",
    "EU DEI /JOIN NU KNAU I /PART NA XOSIEDADI / SI A INTERNET E 1 ESGOTU U IRC E A FOSSA DA VERDADI!!1! SATIRZINHO OKUPE!":
      "I DID /JOIN ON TEH CHANEL N /PART ON SOCIETY / IF TEH INTERNET IS A SEWER IRC IS TEH SEPTIC TANK OF TRUTH!!1! SATIRZINHO OKUPE!",
    "MODEM GRITANU AS 3 DA MADRUGADA / MINHA MAE PUXO U FIU I A REVOLUÇAUM FOI KANSELADA. SATIRZINHO OKUPE!":
      "MODEM SCREAMIN AT 3 IN TEH MORNIN / MY MOM PULLED TEH CORD N TEH REVOLUTION GOT CANCELD. SATIRZINHO OKUPE!",
    "A INTELIGENSIA ARTIFISIAU ESKREVI POEMA I JURA Q SENTI / EU ESKREVU MERDA A MAUM MAS PELU MENUS SOU GENTI!!1 SATIRZINHO OKUPE!":
      "TEH ARTIFISHUL INTELLIGENCE WRITES POEMS N SWEARS IT FEELS / I WRITE CRAP BY HAND BUT AT LEAST IM REAL!!1 SATIRZINHO OKUPE!",
    "NETSPLIT E U ARREBATAMENTU DUS NERDS / METADI SOBI PRU SEU A OTRA METADI SI PERDI. SATIRZINHO OKUPE!":
      "NETSPLIT IS TEH RAPTURE OF TEH NERDS / HALF GOES UP 2 HEAVEN TEH OTHER HALF GETS LOST. SATIRZINHO OKUPE!",
    "EU TENHU OPINIAUM SOBRI TUDU I SERTEZA D NADA / IGUAU KOMENTARISTA D PORTAU NA MADRUGADA. SATIRZINHO OKUPE!":
      "I GOT OPINIONS ON EVERYTHIN N CERTAINTY OF NOTHIN / LIEK A NEWS SITE COMMENTER AT 3AM. SATIRZINHO OKUPE!",
    "TI VENDEM A FELISIDADI PARSELADA NU KARTAUM / I VC PAGA US JUROS EM FORMA D DEPRESAUM!!1 SATIRZINHO OKUPE!":
      "THEY SELL U HAPPYNESS IN INSTALLMENTS ON UR CARD / N U PAY TEH INTEREST IN TEH FORM OF DEPRESSHUN!!1 SATIRZINHO OKUPE!",
    "OKUPE-O-LOOP A RIMA Q NAUM TERMINA / KOMEÇA NU SATIRISMO I AKABA NA TUA RETINA. SATIRZINHO OKUPE!":
      "OKUPE-O-LOOP TEH RHYME THAT NEVER ENDS / STARTS AT SATIRISMO N ENDS IN UR RETINA. SATIRZINHO OKUPE!",
    "KER SABE SI EU SOU D ESKERDA OU D DIREITA?/ EU SOU DU KNAU I U KNAU NAUM ASEITA RESEITA. SATIRZINHO OKUPE!":
      "U WANNA KNOW IF IM LEFT OR RIGHT?/ I BELONG 2 TEH CHANEL N TEH CHANEL TAKES NO PRESCRIPSHUN. SATIRZINHO OKUPE!",
    "VEM NANÁ SENTA AKI NU KOLO / Q A VIDA E 1 LOOP I U LOOP VAI TI OKUPA. SATIRZINHO OKUPE!":
      "COME NAP NAP SIT ON MY LAP / COS LIFE IS A LOOP N TEH LOOP WILL OKUPE U. SATIRZINHO OKUPE!",
  };

  global.SatirPersonagensEN = {
    SERIES, LEGENDAS, VERSOES, GERAR, FIM,
    SUBSTITUIR: { hipster: hipsterFrases },
  };
})(typeof window !== 'undefined' ? window : globalThis);
