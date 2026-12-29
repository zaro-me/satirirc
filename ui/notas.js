// SatirIRC: as Patch Notes, versão por versão (a mais nova primeiro). É o jornalzinho de quem usa o
// SatirIRC, escrito pelo Satirzinho na qualidade de dev (júnior, estagiário, não remunerado).
// O Manual mostra a primeira como "Patch Notes SatirIRC vX" e as outras no arquivo morto.
//
// Versão nova = um item novo NO TOPO. Mesma marcação do manual.js (### título, - lista, **negrito**,
// «código», [[seção|link]], [texto](https://...)). Os créditos de quem testou e mandou feedback
// entram SEMPRE, em "### Quem fez esta versão acontecer".
//
// O texto curto da janela "Saiu versão nova" continua em novidades/SatirIRC-novidades-X.txt.
'use strict';

(function (global) {
  const N = [];
  const versao = (numero, data, texto) => N.push({ numero, data, texto });

  versao('0.2.3', '2026-12-29', String.raw`
### O plantão de 36 horas
Descobri que eu passava a madrugada desenhando conversa pra ninguém ver. Agora, quando você me manda pra bandeja ou minimiza uma conversa, guardo as últimas 1.500 linhas e desenho tudo na volta. Pode dormir que eu continuo recebendo os recados.

No Windows, desliguei a aceleração gráfica por padrão pra gastar menos memória. Também botei minha cara na janela, na bandeja e nas notificações. A bolinha vermelha continua sendo sinal de recado.

### Quem fez esta versão acontecer
- Zaro, que deixou o SatirIRC ligado um dia e meio e voltou pra conferir se o estagiário ainda estava trabalhando.
`);

  versao('0.2.2', '2026-12-24', String.raw`
### Um CPF, um nick
O departamento de educação física constatou que o senhor já estava no IRC. No Online 1×1 do Chutambô ou do Chutebolas, escolha **Usar programa** e confirme aqui. O SatirIRC entra no #satigames e o jogo fica no navegador.

### Quem fez esta versão acontecer
- Zaro, que se deparou consigo mesmo na sala de espera e achou excessivo.
`);

  // ====================================================================== 0.2.1

  versao('0.2.1', '2026-12-16', String.raw`
> "Agora o bug é bilíngue."
> (Satirzinho, dev, sobre a internacionalização)

Saudações, usuário. O estagiário de novo. A 0.2.1 é **a internacional**: o SatirIRC aprendeu inglês, coisa que o dev não conseguiu em 14 anos de cursinho.

### O que tem de novo
- **SatirIRC em inglês.** Quem instala com o computador em inglês (ou qualquer língua que não seja português) já abre o programa em inglês, cai no **#satirismo-en** em vez do «#SATIRISMO.ORG» e recebe o NickServ e o ChanServ em inglês. Quem já usava continua em português, que ninguém aqui é traidor da pátria. Dá pra trocar em Opções → Conexão → **Idioma / Language** (o programa reabre sozinho).
- **Os personagens falam com os gringos do jeito certo:** fala tirada dos vídeos sai em português com **legenda em cinza**, igual filme estrangeiro; fala escrita pro app foi reescrita em inglês, na mesma voz. O horóscopo do Hipster foi refeito do zero, e o Satirzinho em inglês fala AOL. Nome não se traduz: Paçé é Paçé.
- **Manual em inglês**, escrito por um primo do Satirzinho, Visiting Scholar em sabático indefinido, explicando pros gringos o que diabos é o Satirismo. Spoiler: uma trupe de comédia cult que nunca chegou na TV.
- **Configurações do canal** (o nome novo da Central do canal), agora com a caixa do **ChanServ**: registrar o canal, pegar o @, ver informações e a lista de acessos, dar @ ou voz automática pra alguém, sem decorar comando nenhum. Ver [[dono-de-canal|Dono de canal]].
- Comandos com nome em inglês também: «/roast», «/rainbow», «/dice», «/coin», «/char», «/p2p», «/nosound», «/register» e outros. Os em português continuam todos valendo.
- O aviso de versão nova chega na sua língua.

### Consertos
- Janela minimizada aparecia duas vezes, na aba de cima e numa barrinha embaixo. Agora é só em cima. A barrinha continua pra quem esconde as abas.
- Ajustes nos textos não-técnicos da wiki. O estagiário não foi consultado.

### Quem fez esta versão acontecer
Os testadores de sempre: **gbmetzner**, **hebe**, **berim**, **jaguatiricasilva**, **Evandrinho_Sataneiro** e **MaddoGaranto** (que continua não sendo o Pazé). E os gringos que ainda nem chegaram: sejam bem-vindos, vocês vão sofrer.

### Recado da redação
Achou bug, em qualquer língua? Botão **📣 Feedback**. O Satirzinho lê tudo, inclusive em inglês, com a ajuda de um dicionário de 1998.
`);

  // ====================================================================== 0.2

  versao('0.2', '2026-12-15', String.raw`
> "Funciona na minha máquina."
> (Satirzinho, dev, sobre todas as versões anteriores)

Saudações, usuário. Aqui quem fala é o **Satirzinho**, agora também na função de dev do SatirIRC. Ninguém me perguntou se eu queria. A 0.2 é a primeira **beta**: o número subiu de 0.1-letrinha pra 0.2 porque mudou coisa demais pra caber numa letra só, e porque o Zaro achou bonito.

### O que tem de novo
- **Cor e negrito na linha do chat.** «\c4» vermelho, «\c4,1» vermelho no fundo preto, «\b» negrito, «\i» itálico, «\u» sublinhado, «\s» tachado, «\o» volta ao normal. Uma prévia aparece em cima da caixa antes de mandar, pra você se arrepender antes e não depois. Tudo no [[cores|Manual: cores]].
- **Ctrl+K abre a paleta** com as 99 cores do mIRC: clique = cor da letra, botão direito = fundo, e ela fica aberta pra escolher as duas. Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+R e Ctrl+O também funcionam, e com texto selecionado embrulham só o pedaço.
- **Minha cor** (Opções → Aparência → Minhas mensagens): tudo o que você escreve sai na cor, no fundo e no negrito que escolher. Use com moderação. Ou não, o canal é seu.
- **Mudar o assunto** com o botão direito no título do canal (ou dois cliques no assunto), com cor e prévia.
- **O Manual (F1)**, esta wiki aqui, escrita pelo meu primo acadêmico. Agora ele é uma janela de verdade: **minimiza** (vira um botãozinho embaixo, pra você testar o comando que acabou de ler), **maximiza**, arrasta e muda de tamanho.
- **FServ de verdade**, igual nos tempos do mIRC: compartilhe UMA pasta, só de leitura, direto do seu computador (Opções → FServ, desligada de fábrica). Quem visita usa «/fserv apelido». Detalhes em [[arquivos|Arquivos]].
- **Estas Patch Notes.** Daqui pra frente, toda versão ganha uma página aqui, com o que mudou e com quem ajudou. As antigas ficam no [[patch-notes-antigos|arquivo morto]].
- **Menu Ajuda enxuto:** Manual, Comandos, Procurar versão nova e Sobre. O aviso de maiores de 18 virou uma aba do Sobre, já que você concordou com ele no primeiro uso (a gente guardou o recibo).

### O que foi aposentado
- **Mandar arquivo pro canal.** Coisa imprópria ficava no ar até alguém perceber, e num lugar chamado Satirismo "até alguém perceber" é tempo demais. Arquivo agora só vai direto pra pessoa, pelo P2P («/direto apelido»), sem passar pelo servidor. O «/som» de som próprio continua funcionando.

### Consertos
- Cores 16 a 98 apareciam erradas. Agora aparecem certas, o que é o mínimo.
- A Central do canal apagava as cores do assunto quando alguém editava.
- O **atualizador** via a versão nova mas não conseguia baixar: a trava do e-mail do site barrava o próprio app. O servidor foi consertado (vale até pra quem ainda está na 0.1f e na 0.1g), e o app ganhou um plano B: se o site recusar, ele baixa o mesmo arquivo da página da versão no GitHub. O código de conferência continua valendo, então ninguém troca o arquivo no caminho.

### Quem fez esta versão acontecer
Os testadores, que acharam bug, pediram coisa e aguentaram versão quebrada com dignidade: **gbmetzner**, **hebe**, **berim**, **jaguatiricasilva** e **MaddoGaranto** (que com certeza não é o Pazé). Esta versão é de vocês também.

### Recado da redação
Achou bug? Botão **📣 Feedback**, lá em cima. Cada recado é lido por um humano, e os melhores viram linha aqui, com o seu apelido. É o mais perto da fama que este estagiário pode te oferecer.
`);

  // ====================================================================== 0.1g

  versao('0.1g', '2026-12-14', String.raw`
Da época em que o dev ainda nem tinha crachá. O editor de script do mIRC, de volta.

- **Editor de script** igual o do mIRC (Alt+R): aba Aliases pra criar comandos seus. Ex.: «/rs /say aohAOHoahOAHOha», e o «/rs» manda só o texto. Tem «$1», «$me», «$chan», «|» pra vários comandos, «{ }» e o resto que o mIRC tinha. Veja [[aliases|Aliases]].
- Alias com nome de tecla vira atalho: «/F5», «/sF5» (Shift+F5), «/cF5» (Ctrl+F5).
- **Macros com qualquer tecla**: clique no campo e aperte (F2 a F12, Ctrl+Shift+B, Alt+7...). E cada macro pode ter um comando também («/bomdia»).
- «/say», «/echo» e «/alias nome comandos» pra criar sem abrir o editor.
- Conserto: macro com «/me tchau» e depois «/part» agora manda o «/me» antes de sair do canal (antes ele se perdia).
`);

  // ====================================================================== 0.1f

  versao('0.1f', '2026-12-10', String.raw`
A versão em que o SatirIRC virou **código aberto** (GPL-3.0), no [GitHub](https://github.com/zaro-me/satirirc). Pode olhar. Não repare a bagunça.

- **Mac:** a hora das mensagens não fica mais 1 hora atrasada (o app agora pergunta o fuso pro próprio Mac). Valeu, **gbmetzner**!
- De carona, o que veio na 0.1e: ao entrar num canal aparecem as últimas 10 mensagens de antes de você chegar.
`);

  // ====================================================================== 0.1e

  versao('0.1e', '2026-12-10', String.raw`
A primeira versão nascida de um feedback. Emocionante. O estagiário chorou.

- Entrou no canal e não viu nada? Agora aparecem as **últimas 10 mensagens** de antes de você chegar (Opções → Aparência → Canais: nada, 10, 25, 50 ou 100).
- Caiu e voltou: aparece o que rolou enquanto você estava fora.
`);

  // ====================================================================== 0.1d

  versao('0.1d', '2026-12-10', String.raw`
- **Botão 📣 Feedback**: deu pau ou quer alguma coisa nova? Escreve, vai junto o print da tela e até 3 arquivos, direto pro Zaro.
- **Fundo das conversas**, igual o mIRC: Satirzinho em textura (clarinho ou escurão) ou uma imagem sua. Fundo escuro deixa as letras claras sozinho. Opções → Aparência.
- **Ausente do seu jeito**: invente o apelido (Fulano|malhando) e a desculpa, e guarde na sua lista.
- Quando o envio direto (P2P) não passa, uma janela explica o que fazer (trocar de rede, firewall, VPN) e deixa tentar de novo.
- Opções → Sons não fica mais cortada no tema DOS.
`);

  // ====================================================================== 0.1c

  versao('0.1c', '2026-12-08', String.raw`
- **Atualizador**: o SatirIRC avisa quando sai versão nova. Você escolhe: atualizar agora, depois ou pular aquela versão. Ajuda → Procurar versão nova faz na mão.
- **Bandeja**: o X manda o app pro bonequinho perto do relógio e continua conectado. Recado com o app escondido acende uma bolinha vermelha. Sair de verdade: Arquivo → Sair.
- Esta foi a última vez que você precisou baixar na mão. Daqui pra frente ele se vira sozinho. (Nota do dev, 0.2: quase. Ver o conserto do atualizador.)
`);

  global.SatirNotas = N;
  if (typeof module !== 'undefined') module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
