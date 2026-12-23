// SatirIRC: o Manual (Ajuda → Manual, ou F1). Escrito pelo Satirzinho, na qualidade de acadêmico.
//
// Cada seção é { id, grupo, titulo, texto }. O texto tem um formato de marcação simples, que o app.js desenha:
//   ## Título        ### Subtítulo        > epígrafe        - item de lista
//   «código»         **negrito**          *itálico*         [[id-da-seção|texto do link]]
//   [texto](https://...)  link pra fora (abre no navegador)
//   [^1] nota        [^1]: texto da nota (vai pro rodapé da seção)
//   | a | b |        tabela (a primeira linha é o cabeçalho)
//   <<<  ...  >>>    bloco de código (as linhas ficam como estão)
//   {{cores}}        a tabela das cores do mIRC, desenhada de verdade
//
// Sempre String.raw: a barra de \c4 tem que chegar inteira.
'use strict';

(function (global) {
  const S = [];
  const secao = (id, grupo, titulo, texto) => S.push({ id, grupo, titulo, texto });

  // ====================================================================== Introdução

  secao('prefacio', 'Introdução', 'Prefácio', String.raw`
> "O IRC não morreu. Ele apenas foi esquecido pelos fracos."
> (Satirzinho, *Tratado da Conversa em Tempo Real*, 3ª ed., revista e piorada)

Caríssimo leitor, caríssima leitora, caríssime leitore,

O presente documento constitui a obra de referência definitiva sobre o **SatirIRC**, o cliente de IRC oficial do SATIRISMO.ORG, e, por extensão inevitável, sobre a arte milenar de conversar com desconhecidos através de uma caixa de texto. Trata-se de um trabalho de fôlego, fruto de anos de observação participante em canais de bate-papo[^1], e cuja leitura integral é recomendada, embora estatisticamente improvável.

O SatirIRC é uma [[instalacao|instalação digital]], criada pelo artista e fundador do [[satirismo|Satirismo]], [Zaro](https://x.com/zaro). Através dessa instalação, ele espera que as novas gerações venham a experienciar a glória do pico da internet social e criativa: o final dos anos 90. Leia mais sobre isso nos [[creditos|Créditos]].

O manual está organizado em grupos, à esquerda. Quem tem pressa pode usar a caixa de busca lá em cima: ela procura em todas as seções ao mesmo tempo. Quem tem muita pressa pode ir direto em [[atalhos|Atalhos de teclado]] e [[comandos|Todos os comandos]]. Quem não tem pressa nenhuma está convidado a começar pelo [[irc|que diabos é IRC]].

Convenções tipográficas adotadas nesta obra:
- «assim» é algo que você digita, exatamente como está escrito;
- **negrito** é coisa importante;
- palavras com link levam pra outra seção, igual a Wikipédia, só que com menos briga de edição;
- os números pequenininhos[^2] são notas de rodapé, e ficam no fim de cada seção.

O autor agradece à sua orientadora, a Pai do Tiaguinho, que nunca leu uma linha deste trabalho, e a todos os usuários que, ao fazerem as mesmas perguntas repetidamente no canal, tornaram este manual necessário.

[^1]: O comitê de ética da universidade não foi consultado.
[^2]: Isso, esse aqui.
`);

  secao('irc', 'Introdução', 'O que é IRC (e por que ainda existe)', String.raw`
> "Antes do WhatsApp, havia o caos. E o caos era bom."

O **IRC** (Internet Relay Chat) é um protocolo de bate-papo criado em 1988 pelo finlandês Jarkko Oikarinen, numa época em que a internet era composta majoritariamente por acadêmicos, militares e gente esquisita. O SatirIRC preserva com orgulho a terceira categoria.

Funciona assim:
- existe um **servidor** (o nosso é «irc.satirismo.org»), que é a sala de máquinas;
- você se conecta a ele com um **cliente**: no caso, este programa aqui;
- dentro do servidor existem **canais**, que começam com «#» (ex.: «#SATIRISMO.ORG») e são as salas de conversa;
- você também pode falar com uma pessoa só, em **conversa privada** (o famoso PV, ou query);
- cada pessoa tem um **apelido** (nick), que você pode registrar pra ninguém roubar (veja [[nickserv|NickServ]]).

Diferente das redes sociais modernas, o IRC não tem algoritmo, não tem feed, não vende seus dados e não te mostra anúncio de curso de investimento[^1]. É gente conversando com gente, em texto, em tempo real. Revolucionário, portanto.

### Por que um cliente próprio?
Porque o mIRC custa 20 dólares, só roda em Windows e tem a interface de 1995 por motivos de preguiça, enquanto o SatirIRC é grátis, roda em Windows e Mac e tem a interface de 1995 **de propósito**. É uma diferença filosófica fundamental.

O código é aberto (GPL-3.0) e está em «github.com/zaro-me/satirirc». Veja [[atualizacoes|Atualizações e código aberto]].

[^1]: Ainda. O Satirzinho está avaliando propostas.
`);

  // ====================================================================== Primeiros passos

  secao('primeira-vez', 'Primeiros passos', 'Conectando pela primeira vez', String.raw`
Na primeira vez, o SatirIRC faz três perguntas existenciais:

- **Você tem 18 anos?** O Satirismo tem palavrão, sátira de religião, de política e da sua família. Quem não marcar a caixinha não entra. Quem marcar mentindo responde por si.
- **Qual o seu apelido?** Até 32 letras. Acento e cedilha valem no Satirismo (o Çaro agradece), mas redes de fora às vezes não aceitam: pra elas existe o **apelido alternativo** (Opções → Conexão).
- **Registrar o apelido?** Recomendado. Sem registro, qualquer um pode usar o seu apelido quando você não estiver. Veja [[nickserv|NickServ]].

Depois disso o programa conecta sozinho no SATIRISMO.ORG e entra no «#SATIRISMO.ORG». O barulho de modem é proposital e pode ser desligado em Opções → Sons, embora o autor considere isso uma traição à memória coletiva.

### A janela Status
Cada rede tem uma janela **Status**, com as mensagens do servidor (boas-vindas, avisos, erros). Ali ninguém te ouve: se você escrever, ninguém lê. É o diário íntimo do IRC.

### Conectando em outras redes
O SatirIRC conhece as redes brasileiras e portuguesas que ainda respiram: BrasIRC, VirtuaLife, InterIRC, AllNetwork e PTnet. Em Arquivo → Outras redes / servidores você conecta com um clique. Também dá pra conectar em qualquer servidor com «/server endereço:porta». Veja [[varias-redes|Várias redes]].

### Se cair
Se a internet piscar, o SatirIRC reconecta sozinho e volta pros canais. Pra forçar: «/reconectar».
`);

  secao('janelas', 'Primeiros passos', 'Janelas, abas e o Organizador', String.raw`
A tela do SatirIRC segue a escola arquitetônica MDI (Multiple Document Interface), que dominou a década de 1990 e foi injustamente abandonada pela humanidade.

- **Árvore** (à esquerda): todas as redes, canais e conversas. Clique pra abrir. Botão direito mostra opções.
- **Abas** (em cima): o mesmo, em formato de aba, pra quem prefere.
- **Janelas** (no meio): cada canal ou conversa é uma janela que se arrasta pela barra de título e muda de tamanho pelo canto de baixo. Dois cliques na barra maximiza.
- **Lista de apelidos** (à direita de cada canal): quem está ali. Dois cliques abre conversa privada; botão direito mostra o resto (whois, slap, e, se você for operador, kick e ban).

### O Organizador
O botão **Organizar** arruma tudo de uma vez: cascata, lado a lado, grade, ou "canal + conversas" (o canal grande e as conversas empilhadas). Com um modelo ligado, as janelas novas se arrumam sozinhas, e arrastar uma janela pra cima de outra troca as duas de lugar. Segurando Shift, a janela vai solta.

### Fechar não é sair
O **×** da janela só esconde: a conversa continua na árvore. Pra sair do canal de verdade: «/part», ou botão direito → Sair do canal. No Windows, o X do programa manda ele pra bandeja (o bonequinho perto do relógio) e você continua conectado; pra sair de verdade, Arquivo → Sair.

### Botão direito no título
No título de um canal (ou na linha do assunto, logo abaixo), o botão direito mostra **Mudar o assunto**, Copiar o assunto e as Configurações do canal. Dois cliques no assunto também abre pra editar. Veja [[dono-de-canal|Dono de canal]].

### Pulando de janela
- «Ctrl+Tab» vai pra próxima; «Ctrl+Shift+Tab» volta.
- «Ctrl+1» a «Ctrl+9» pula direto pra 1ª, 2ª... janela da árvore.
- «Ctrl++» e «Ctrl+-» aumentam e diminuem a letra.
`);

  secao('conversando', 'Primeiros passos', 'Conversando', String.raw`
Escreva na caixa de baixo e aperte Enter. Parabéns, você está no IRC. O resto é refinamento.

### Truques da caixa de texto
- **Tab** completa o apelido de quem está no canal. No começo da linha, já põe os dois-pontos: «Pa» + Tab vira «Pazé: ».
- **Seta pra cima e pra baixo** repetem o que você escreveu antes (as últimas 100 linhas).
- Linha que começa com «/» é comando. Pra falar uma frase que começa com barra, use duas: «//etc/passwd é meu signo» sai como «/etc/passwd é meu signo».
- O **A** colorido do lado da caixa abre a paleta de cores. Veja [[cores|Cores e formatação]].

### Ações e conversas privadas
- «/me olha feio» aparece como «* Fulano olha feio». É o jeito clássico de narrar a si mesmo em terceira pessoa, prática que a psicologia considera saudável em doses moderadas.
- «/msg Fulano oi» manda uma mensagem privada; «/query Fulano» abre a janela da conversa.
- Conversas privadas ficam guardadas **só no seu computador** (um .txt por pessoa), se a opção estiver ligada. O servidor não guarda PV.

### Menções e avisos
Quando alguém escreve o seu apelido, a linha fica destacada e o SatirIRC bipa (escolha o bipe em Opções → Sons). Canais com coisa nova ganham um número na árvore e nas abas.

### O que rolou antes
Ao entrar num canal, você vê as últimas 10 mensagens de antes de chegar (apagadinhas, antes do "— agora —"). Dá pra mudar em Opções → Aparência → Canais. Quem guarda é o servidor; veja [[histserv|HistServ e o histórico]].

### Por que só 10 (e não a madrugada inteira)?
Porque o SatirIRC adota, a serviço da ciência, o protocolo clínico de **Terapia Vintage contra o FOMO**. O FOMO (*fear of missing out*, o medo de estar perdendo alguma coisa) é uma patologia recente, catalogada mais ou menos na mesma época do feed infinito, e acomete com especial crueldade as gerações que nasceram com um celular na mão.

Estudos rigorosos do Instituto Satirzinho de Pesquisa[^1] demonstram que ver só o finalzinho da conversa, e não as 4 mil mensagens da madrugada, reduz de forma significativa a ansiedade do jovem usuário, a compulsão de ler tudo antes de dar oi e a vontade de responder uma briga de três dias atrás. O mecanismo é simples: o cérebro humano não foi feito pra saber o que todo mundo está falando o tempo todo. Ninguém sabia, em 1998, e todo mundo dormia melhor.

No IRC, quem tava, viu. Quem não tava vai ouvir a história mal contada por alguém do canal, o que é comprovadamente **muito melhor**[^2]. Você vai perder quase tudo, e vai passar bem. O Satirzinho promete.

[^1]: Amostra de três pessoas, uma delas o próprio Satirzinho. O resultado foi publicado neste manual, que revisou a si mesmo por pares.
[^2]: A versão mal contada tem mais personagens, mais exagero e um vilão mais claro. É assim que nascem as lendas de canal.
`);

  // ====================================================================== Cor e formatação

  secao('cores', 'Cor e formatação', 'Cores e formatação', String.raw`
> "A cor é o grito do texto." (Kandinsky, provavelmente sobre o mIRC)

O IRC transmite cor e negrito por meio de caracteres invisíveis, convenção estabelecida pelo mIRC nos anos 90 e jamais superada. Como ninguém consegue digitar um caractere invisível[^1], o SatirIRC oferece três caminhos.

### 1. Digitando códigos com barra
Escreva direto na linha do chat:

| Código | Faz | Exemplo |
|---|---|---|
| «\c4» | letra vermelha (o número é a cor, veja a tabela) | «\c4perigo» |
| «\c4,1» | letra vermelha no fundo preto (letra,fundo) | «\c4,1ALERTA» |
| «\c» | tira a cor | «\c4vermelho\c normal» |
| «\b» | liga e desliga o **negrito** | «\bimportante\b» |
| «\i» | liga e desliga o *itálico* | «\iironia\i» |
| «\u» | liga e desliga o sublinhado | «\usublinhado\u» |
| «\s» | liga e desliga o tachado | «\sbobagem\s verdade» |
| «\r» | inverte letra e fundo | «\rinvertido» |
| «\o» | volta tudo ao normal | «\b\c4tudo\o nada» |
| «\\» | uma barra de verdade | «C:\\bruno» |

Enquanto você digita, aparece uma **prévia** em cima da caixa, mostrando como vai ficar. Ninguém vê a prévia além de você.

**A regra dos dois dígitos.** Se o texto começa com número logo depois da cor, use a cor com dois dígitos: «\c042 cervejas» é vermelho + "2 cervejas", enquanto «\c42 cervejas» é a cor 42 + " cervejas". O protocolo é assim desde 1995 e não pretende mudar por sua causa.

**A barra do Windows.** Só letra minúscula vira código: «C:\Windows» fica como está, mas «C:\bruno» vira "C:" + negrito + "runo". Pra caminho com letra minúscula, use «\\»: «C:\\bruno». Quem não quer saber disso pode desligar a opção em Opções → Aparência → Mensagens, e aí a barra vira só barra.

### 2. Atalhos de teclado (os do mIRC)
| Atalho | Faz |
|---|---|
| «Ctrl+K» | cor: põe o «\c» e abre a paleta |
| «Ctrl+B» | negrito |
| «Ctrl+I» | itálico |
| «Ctrl+U» | sublinhado |
| «Ctrl+R» | inverte letra e fundo |
| «Ctrl+O» | volta ao normal |

Com um pedaço do texto **selecionado**, o atalho embrulha só aquele pedaço: selecione "socorro", aperte Ctrl+B, e sai «\bsocorro\b».

### 3. A paleta (o botão A)
O **A** colorido do lado da caixa de texto (ou o Ctrl+K) abre a paleta:
- **clique** numa cor: cor da letra;
- **botão direito** numa cor: cor do fundo (depois de escolher a letra, o botão direito completa: «\c04» vira «\c04,01»);
- "mais cores" mostra as 83 cores estendidas (16 a 98) do mIRC 7;
- os botões de baixo fazem negrito, itálico, sublinhado, tachado, inverter e normal.

### As cores
{{cores}}

As cores de 0 a 15 são as clássicas e o tema ajusta o tom (preto no fundo preto do modo DOS vira cinza, por caridade). As de 16 a 98 são as estendidas: saem exatamente como estão. Alguns programas antigos não conhecem as estendidas e mostram uma das 16.

### Minha cor
Em Opções → Aparência → **Minhas mensagens**, você escolhe uma cor de letra, de fundo e negrito pra tudo o que escrever. É o equivalente moderno daquele script de mIRC que fazia toda mensagem sair em verde-limão no fundo roxo, e que todo mundo odiava em silêncio. Detalhes:
- vale pro que você escreve na caixa e pro «/me»;
- macro e alias saem como estão;
- se a mensagem já começa com cor («\c4...»), a sua cor fica de fora.

### Não quero ver cor nenhuma
Opções → Aparência → Mensagens → desmarque "Mostrar as cores que o pessoal manda". Ou use o tema Monocromático. O texto continua lá, só que sem a alegria.

### Arco-íris
«/arco texto» pinta cada letra de uma cor. Usar com moderação; o autor não se responsabiliza por convulsões.

[^1]: Tecnicamente consegue, com Ctrl+K. Mas fica invisível na caixa e ninguém sabe o que fez. O SatirIRC mostra como «\c» exatamente pra isso.
`);

  // ====================================================================== Personalização

  secao('aparencia', 'Personalização', 'Aparência e Opções', String.raw`
Opções (Alt+O, ou o botão da barra) tem quatro páginas: Conexão, Ausente, Sons e Aparência.

### Temas
- **Claro**: Windows 95, cinza institucional, a estética do escritório de contabilidade de 1997.
- **Escuro suave**: grafite, pra quem tem olhos.
- **Escuro (DOS)**: letra de terminal no fundo preto, com «C:\>» na caixa de texto. Para os puristas.
- **Monocromático**: só branco no preto, sem cor nenhuma.

O botão Escuro/Claro da barra alterna entre o Claro e o último escuro usado.

### Letra, apelidos e mensagens
- Fonte e tamanho das conversas (até Comic Sans, pelo meme).
- **Minha cor de apelido**: como o seu nick aparece pra você.
- Cada apelido com uma cor (igual o mIRC) ou todos iguais (menos poluído).
- Hora nas mensagens: «[16:20]», «[16:20:42]» ou nada.
- Mostrar ou esconder quem entra e sai dos canais.
- Cores do mIRC, códigos com barra e Minha cor: veja [[cores|Cores e formatação]].

### Fundo das conversas
O Satirzinho em marca d'água (claro ou escuro), nenhum, ou uma imagem sua. A cor da letra se ajusta sozinha ao fundo, porque o autor já viu gente usar foto do Faustão de papel de parede e não quer repetir a experiência.

### Mostrar
Esconda a árvore, as abas ou a lista de apelidos, se quiser a tela limpa.

### Conversas privadas
Guardar ou não as conversas privadas no seu computador, e o botão que abre a pasta delas.
`);

  secao('sons', 'Personalização', 'Sons', String.raw`
O SatirIRC faz barulho. É uma decisão estética.

- **Modem**: toca ao conectar (o clássico «KSHHHHHH-KRRR-TIIII»). Desliga em Opções → Sons.
- **Bipe**: quando falam seu nome e/ou em privado. Vários bipes, inclusive o Iceque do ICQ e o Emiesieni do MSN. Escolha se bipa no canal, no privado ou nos dois. Conversa que já está na sua frente não bipa.
- **/som**: igual o «/sound» do mIRC. «/som legal-demais» toca o som pra você e pra todo mundo no canal que usa o SatirIRC e tem o mesmo som. Os clipes do Satirismo já vêm com todo mundo: «/som chutambo», «/som bruh», «/som grilo», «/som wololo», «/som modem» e outros. «/som» sozinho lista tudo.
- **Meus sons**: em Opções → Sons você põe os seus (mp3, até 12 segundos tocando). Quando você toca um som que só você tem, ele sobe pro satirismo.org e quem não tem recebe a oferta de baixar.
- **Sons dos outros**: dá pra desligar em Opções → Sons, se o canal estiver insuportável.
- **Canal sem som**: o operador pode desligar os /som do canal inteiro com «/semsom» (modo +C) e religar com «/comsom».
`);

  // ====================================================================== Bobeiras

  secao('ausente', 'Bobeiras', 'Ausente', String.raw`
Ausente é o estado de quem está conectado mas não está presente, condição que a filosofia ocidental estuda desde Heráclito e o IRC desde 1988.

- Botão **Ausente** da barra (ou «/away motivo»): escolha o motivo. Cagando, comendo, dormindo, trampando, no bar, na terapia, vendo vídeo, ou o seu.
- O apelido muda pra «Fulano|cagando», «Fulano|zzz» etc., e quem te mandar PV recebe a desculpa automaticamente.
- **O meu**: invente o sufixo («Fulano|malhando») e a desculpa ("fui malhar, volto sarado"). Até 12 letras, sem acento nem espaço (rede de fora não aceita). "Guardar na minha lista" deixa ele pras próximas vezes.
- **Sozinho**: depois de X minutos parado, fica ausente sozinho (padrão: 20). Opções → Ausente.
- **Voltar**: o mesmo botão, ou «/back», ou «/voltei».
- Opções → Ausente: trocar ou não o apelido, avisar ou não os canais quando sair e voltar.
`);

  secao('zoeira', 'Bobeiras', 'Zoeira de fábrica', String.raw`
Ferramentas de interação social desenvolvidas com rigor científico.

| Comando | Faz |
|---|---|
| «/slap Fulano» | a clássica truta na cara (e variações acadêmicas) |
| «/zoar Fulano» | uma zoação aleatória, sem filtro |
| «/arco texto» | texto arco-íris |
| «/dado» ou «/dado 20» | rola um dado (de 6, ou do número que quiser) |
| «/moeda» | cara ou coroa |
| «/8ball pergunta» | a bola 8 satírica responde |
| «/fala louco» | um personagem do Satirismo solta uma fala |
| «/np» | conta o que você está ouvindo (Spotify, navegador, Música...) |

Sem o apelido, o «/slap» e o «/zoar» perguntam em quem.

### Personagens
Botão **Personagens** (Alt+P): clique e o personagem fala na conversa. Pelo comando: «/fala hipster», «/fala tiozaro», «/fala paze», «/fala saro», «/fala louco», «/fala mansur», «/fala ernesto», «/fala coppelli», «/fala satanboy», «/fala magalzao», «/fala sessenta3», «/fala screw», «/fala bielfael», «/fala esfregar», «/fala satirzinho». Você também cria falas suas, que entram na coleção.

### ASCII
Botão **ASCII**: os emojis de texto clássicos (¯\_(ツ)_/¯, (╯°□°）╯︵ ┻━┻ e a família toda). Dá pra criar os seus, com comando e tecla.
`);

  // ====================================================================== Script

  secao('macros', 'Script', 'Macros', String.raw`
Macro é texto pronto, que sai com uma tecla ou um comando. Ficam na aba **Macros** do editor de script (Alt+M ou Alt+R).

- **Nome**: só pra você achar.
- **Tecla de atalho**: clique no campo e aperte. Vale F2 a F12 (sozinhas ou com Shift, Ctrl, Alt) ou Ctrl/Alt com letra ou número («Ctrl+Shift+B», «Alt+7»). O que já é do programa (Ctrl+C, Ctrl+K, Ctrl+1 a 9, Alt+O...) e Ctrl+Alt (que é o AltGr do teclado brasileiro, o que faz «/» e «?») são recusados, com o motivo.
- **Comando** (opcional): «bomdia» faz o macro rodar com «/bomdia».
- **O que manda**: uma linha por mensagem. Pode ter comandos («/me», «/join», qualquer um).
- **Rodízio**: em vez de mandar tudo, sorteia uma linha por vez, sem repetir até acabar. O "Bom dia, grupo" (F2) já vem assim: um bom dia diferente por dia, pra ninguém perceber que é automático[^1].

Variáveis dos macros: «{alvo}» (pergunta em quem), «{canal}», «{eu}», «{hora}», «{rede}».

Macro espera cada mensagem sair antes do próximo comando: no "«/me vai embora»" seguido de "«/part»", o /me chega antes de você sair.

Pra coisas mais espertas (parâmetros, várias teclas, comandos que chamam comandos), use [[aliases|aliases]].

[^1]: Todo mundo percebe.
`);

  secao('aliases', 'Script', 'Aliases e o editor de script', String.raw`
> "Dê um alias a um homem e ele digita menos por um dia. Ensine-o a escrever aliases e ele nunca mais digita nada."

**Alias** é um comando seu. O SatirIRC usa a mesma sintaxe do mIRC, então script velho de 2003 tende a funcionar. O **editor de script** abre com **Alt+R** (ou Ferramentas → Editor de script, ou «/script») e tem três abas: Aliases, Macros e Ajuda.

### O básico
Um alias por linha: o nome e o que ele faz.

<<<
/rs /say aohAOHoahOAHOha
/oi /say Olá, $1! | /me acena pra $1
/j /join #$1
>>>

Agora «/rs» manda «aohAOHoahOAHOha», «/oi Pazé» manda "Olá, Pazé!" e acena, e «/j satirismo» entra no «#satirismo».

- «|» (com espaço dos dois lados) separa comandos;
- linha que começa com «;» é comentário;
- o editor conta os aliases e aponta a linha com erro, em vermelho (clique no erro pra ir na linha);
- salva junto com os macros.

### Vários comandos
<<<
/bomdia {
  /say Bom dia, $chan!
  /me serve café com ódio pra todo mundo
}
>>>

### Variáveis
| Variável | Vira |
|---|---|
| «$1» a «$9» | a 1ª, 2ª... palavra depois do comando |
| «$1-» | da 1ª até o fim; «$2-» da 2ª até o fim |
| «$1-3» | da 1ª à 3ª |
| «$0» | quantas palavras vieram |
| «$$1» | **obrigatório**: sem ele, o alias não roda e explica como usar |
| «#$1» | põe o «#» na frente, se faltar |
| «#» | sozinho, entre espaços: o canal atual |
| «$me» | o seu apelido |
| «$chan» | o canal atual |
| «$nick» | a pessoa da conversa privada |
| «$active» | a janela atual |
| «$network» / «$server» | nome da rede / endereço do servidor |
| «$time» / «$date» | 13:37:00 / 15/12/2026 |
| «$rand(1,6)» | número sorteado |
| «$?="pergunta"» | pergunta na hora, numa janelinha |
| «$alvo» | pergunta em quem (a lista do canal) |
| «$+» | cola os dois lados: «$1 $+ !» vira «fulano!» |

Em português também: «$eu», «$canal», «$rede», «$hora», «$data».

### Teclas
Alias com nome de tecla vira atalho:
<<<
/F5 /say Tô dando F5 na vida e nada muda
/sF5 /me aperta Shift+F5 com convicção
/cF5 /say Ctrl+F5 é o F5 com raiva
>>>
«s» é Shift, «c» é Ctrl e «a» é Alt. Se uma tecla tiver alias e macro, vale o alias.

### Trocando comando de fábrica
Um alias chamado «/join» substitui o «/join» do programa. Dentro do próprio alias, «/join» é o original (senão ele chamaria a si mesmo pra sempre, como certos políticos). E «/!join» chama o original de qualquer lugar.

### Sem a barra
Dentro do alias, os comandos clássicos do mIRC funcionam sem a barra («say oi», «msg $chan oi», «join #$1»), pra script colado do mIRC rodar. O resto vira fala: "fala sério" é frase, não o «/fala» dos personagens.

### Cor nos aliases
Os códigos com barra funcionam: «/alerta /say \c4,1\b ALERTA \b\o $1-».

### Pela linha de comando
- «/alias nome comandos» cria ou troca, sem abrir o editor;
- «/alias nome» sozinho apaga;
- «/say texto» fala o texto como está (mesmo começando com «/»);
- «/echo texto» escreve só na sua tela.

### Freios
No máximo 40 comandos por vez e 10 aliases um dentro do outro. Passou disso, o SatirIRC para e avisa: é isso ou o servidor te expulsa por flood, e com razão.
`);

  // ====================================================================== Arquivos

  secao('arquivos', 'Arquivos', 'Arquivos: a FServ do século XXI', String.raw`
> "No meu tempo a gente esperava 4 horas por um MP3 de 3 megas e agradecia."

Nos anos 90, quem queria compartilhar arquivo no IRC montava uma **fserv** (file server): um script de mIRC que transformava o seu computador num servidor de arquivos, acessível por «/ctcp Fulano trigger», com navegação por «dir» e «cd» e download por DCC. Era lento, inseguro e maravilhoso. O SatirIRC manteve o espírito: **arquivo vai de um computador pro outro**, e o servidor do Satirismo não guarda nada.

### /direto: de computador pra computador
- Na conversa privada, «/direto» (ou «/direto Fulano», ou arrastar o arquivo pra janela do PV) manda **direto pro computador da pessoa**, sem passar pelo servidor.
- **Sem limite de tamanho.** É o DCC SEND de 1997, só que criptografado.
- A pessoa precisa aceitar. Arquivo executável (.exe, .bat, .scr e companhia) vem com aviso vermelho, porque o autor conhece vocês.
- Se a rede de alguém bloquear a conexão direta, o SatirIRC explica o que costuma resolver (trocar de rede, liberar o Firewall). Se não passar de jeito nenhum, um link do Drive ou do WeTransfer resolve com menos emoção.

### E mandar arquivo pro canal?
Já teve. Foi **aposentado na 0.2**, por decisão da diretoria. O arquivo ficava guardado no satirismo.org e o link ficava no ar até alguém perceber se era impróprio. Num lugar chamado Satirismo, "até alguém perceber" é tempo demais. Agora:
- arrastar um arquivo pra janela do canal só explica o «/direto»;
- quem quiser mostrar alguma coisa pro canal inteiro cola um link de fora, e a responsabilidade vai junto;
- o servidor só guarda **som curto** (até 5 MB): é o que faz o «/som» de um som seu chegar em quem não tem. Foto, vídeo, PDF ou executável disfarçado de .mp3 são recusados na porta.

Áudio que chega por link tem botão direito: ouvir ali mesmo, ou guardar em Meus sons (aí vira «/som»).

### A FServ: a sua pasta, do seu computador
Saiu dos laboratórios do Satirzinho e é exatamente o que a literatura prometia: **uma pasta que você escolhe**, só de leitura, servida direto do seu computador pra quem pedir. O servidor do Satirismo não guarda um byte. A pesquisa de campo (1997–2003) registra que a fserv clássica abria uma porta no seu IP pra qualquer um e confiava em script baixado de site com fundo preto. Esta não.

**Pra visitar a de alguém:** «/fserv Fulano» (ou «/trigger Fulano», em homenagem póstuma), ou clique direito no apelido → **📂 FServ**. Abre uma janela de Explorer 95: dois cliques na pasta entram, «↑ Subir» volta, dois cliques no arquivo pedem. Quando o dono aprova, o arquivo chega **sozinho** pelo «/direto», sem perguntar de novo (foi você que pediu), em Downloads\SatirIRC. Programa (.exe, .bat e companhia) vem marcado, e pedir um mostra o aviso de sempre.

**Pra ligar a sua:** Opções → **FServ** (ou «/fserv on»). A diretoria entrega desligada de fábrica, e o aviso de ligar só deixa passar quem marcar que leu. Depois:
- **Quem vê:** só quem tem conta registrada (de fábrica), ou todo mundo. Dá pra exigir também que a pessoa esteja num canal junto. A conta vem do próprio servidor, então não adianta fingir.
- **Pedidos:** de fábrica, cada um aparece na conversa privada com «[Mandar] [Recusar]». Tem a opção de mandar sozinho, que a literatura desaconselha: quem recebe um arquivo vê o seu IP público, então mandando sozinho qualquer um que veja a lista consegue o seu IP. Só olhar a lista não mostra o IP de ninguém: a lista vai pelo IRC, o arquivo vai direto.
- **Tamanho máximo** de cada arquivo (4 GB de fábrica). O que passar disso nem aparece.
- «/fserv off» desliga, e quem estava esperando leva um "recusado" educado.

**O que nunca sai da pasta:** nada. Quem visita só manda caminho relativo, e o SatirIRC recusa «..», atalho de pasta (symlink e junction), nome curto do DOS (ARQUIV~1), o «:» dos dados escondidos do NTFS e nome de aparelho do Windows (CON, NUL, COM1). Oculto, de sistema e arquivo começando com ponto nem aparecem. E tem pasta que não vale: não dá pra compartilhar um disco inteiro, a pasta de usuário inteira nem a pasta do próprio SatirIRC. O caminho completo da sua pasta não sai do seu computador: pra quem visita, ela é só «/».

**Limites contra enxurrada:** até 300 itens por pasta (de 100 em 100), 8 níveis de subpasta, 10 pedidos por minuto por pessoa (20 somando todo mundo), 3 pedidos na fila por pessoa, 3 envios ao mesmo tempo, 1 por pessoa. Quem passa do limite fica sem resposta nenhuma, que é a forma mais antiga de etiqueta do IRC.

### A MOTD da FServ
Toda FServ abre com esta mensagem, e ela não é decorativa:
- Tudo o que aparece numa FServ está no computador de quem compartilha e é **responsabilidade dessa pessoa**. O servidor do Satirismo não guarda, não confere e não hospeda nada disso.
- **Não é aceitável distribuir conteúdo ilícito de nenhum tipo**: pirataria, abuso de menores, imagem íntima sem consentimento, vírus, dado roubado e por aí vai. Quem for pego leva **ban imediato** do servidor.

A diretoria lembra que "estava na minha FServ, mas eu não sabia" não consta na literatura como defesa.
`);

  // ====================================================================== Contas e serviços

  secao('servicos', 'Contas e serviços', 'Os serviços do servidor', String.raw`
O servidor do Satirismo roda o **Ergo**, um servidor de IRC moderno que já vem com os serviços embutidos. Os serviços são robôs que respondem por mensagem privada:

| Serviço | É o | Cuida de |
|---|---|---|
| [[nickserv|NickServ]] | cartório | contas e apelidos |
| [[chanserv|ChanServ]] | síndico | posse dos canais |
| [[hostserv|HostServ]] | alfaiate | disfarce (vhost) |
| [[histserv|HistServ]] | arquivista | histórico das conversas |
| [[satirzinho|Satirzinho]] | moderador | boas-vindas, ajuda e castigos (esse não é do Ergo, é da casa) |

Pra falar com qualquer um: «/msg NickServ comando», ou os atalhos «/ns comando» e «/cs comando». Todo serviço responde a «HELP»: «/msg NickServ HELP», «/msg ChanServ HELP REGISTER» etc. **Na dúvida, o HELP do serviço é a fonte oficial**; este manual é a interpretação apaixonada.

O próprio servidor também tem ajuda: «/quote HELP», «/quote HELP cmodes» (modos de canal) e «/quote HELP umodes» (modos de usuário).

### E o ChanFix, o OperServ, o BotServ, o MemoServ...?
Não existem aqui. O Ergo resolve com menos robôs, e o autor considera isso uma vitória da eficiência sobre a burocracia. Recado pra quem está fora: o [[nickserv|always-on]] guarda as mensagens privadas pra quando a pessoa voltar.
`);

  secao('nickserv', 'Contas e serviços', 'NickServ: o cartório dos apelidos', String.raw`
> "O apelido não registrado pertence a quem chegar primeiro." (Código Civil do IRC, art. 1º)

O **NickServ** cuida das **contas**. Uma conta tem nome, senha e os apelidos ligados a ela. Sem conta você usa o IRC normalmente, mas o seu som próprio não chega em quem não tem, você não registra canal e pode ter o apelido roubado enquanto dorme.

### Registrando (o jeito fácil)
Na primeira vez o SatirIRC oferece registrar. Depois: Comandos → Registrar meu apelido, ou «/registrar». O programa guarda a senha no cofre do sistema (no Mac, o Chaveiro) e entra logado sozinho daí em diante, pelo método SASL[^1].

### Os comandos
| Comando | Faz |
|---|---|
| «/ns REGISTER senha» | registra o apelido atual como conta |
| «/ns IDENTIFY conta senha» | entra na conta (o SatirIRC faz sozinho) |
| «/ns INFO [conta]» | dados de uma conta |
| «/ns PASSWD atual nova nova» | troca a senha |
| «/ns GROUP» | liga o apelido atual à sua conta (apelido reserva: até 3 extras) |
| «/ns DROP apelido» | desliga um apelido extra da conta |
| «/ns GHOST apelido» | derruba uma conexão fantasma usando seu apelido |
| «/ns CLIENTS LIST» | seus aparelhos conectados (PC, celular, a geladeira) |
| «/ns SET opção valor» | configura a conta (veja abaixo) |
| «/ns GET opção» | mostra uma configuração |
| «/ns HELP comando» | o manual oficial de cada um |

### Configurações que valem a pena
- «/ns SET always-on true»: você fica **sempre online**, mesmo com o computador desligado. Continua nos canais e recebe o que perdeu quando voltar. Um fantasma fofoqueiro. Efeito colateral: o apelido fica preso à conta (o SatirIRC explica se você tentar trocar).
- «/ns SET multiclient true»: entrar na mesma conta pelo PC e pelo celular ao mesmo tempo.
- «/ns SET auto-away true»: fica ausente sozinho quando todos os seus aparelhos desconectam.
- «/ns HELP SET» lista todas.

### Trocar de apelido logado
No Satirismo, quem está logado pode trocar de apelido à vontade (o ausente com «Fulano|cagando» depende disso). A conta continua a mesma; o «/whois» mostra.

### Esqueci a senha
Fale com o zaro e ore. Recuperação por e-mail não existe, por enquanto[^2].

[^1]: SASL é o jeito educado de entrar: a senha vai antes de qualquer coisa, criptografada pelo TLS, e você já chega logado. O IDENTIFY é o jeito antigo, por mensagem.
[^2]: O autor recomenda anotar a senha num lugar seguro. Post-it no monitor não conta.
`);

  secao('chanserv', 'Contas e serviços', 'ChanServ: o síndico dos canais', String.raw`
> "Quem não registra o canal, entrega o canal." (provérbio de netsplit)

Sem o ChanServ, canal é terra de ninguém: quem entra primeiro vira operador, e quando o último sai, o canal deixa de existir. **Registrado**, o canal tem dono (a sua conta), e o ChanServ devolve o seu poder sempre que você entra.

### Registrando um canal
1. Entre no canal novo: «/join #meucanal». Você vira «@» porque chegou primeiro.
2. Esteja logado numa conta (veja [[nickserv|NickServ]]).
3. «/cs REGISTER #meucanal».

Pronto: você é o **fundador** («~»).

### Os comandos
| Comando | Faz |
|---|---|
| «/cs REGISTER #canal» | registra o canal |
| «/cs INFO #canal» | quem é o dono, desde quando |
| «/cs OP #canal [apelido]» | te dá (ou dá a alguém) o @ agora |
| «/cs AMODE #canal» | lista quem ganha poder automático |
| «/cs AMODE #canal +o conta» | dá @ automático pra uma conta toda vez que ela entrar |
| «/cs AMODE #canal -o conta» | tira |
| «/cs HOWTOBAN #canal apelido» | ensina o melhor jeito de banir alguém |
| «/cs CLEAR #canal BANS» | limpa todos os bans (ou «ACCESS», que limpa os AMODE) |
| «/cs TRANSFER #canal conta» | passa o canal pra outra conta (a pessoa precisa aceitar) |
| «/cs UNREGISTER #canal» | desfaz o registro (ele pede um código de confirmação) |
| «/cs SET #canal opção valor» | configurações do canal («/cs HELP SET» mostra quais) |

### A hierarquia do AMODE
| Modo | Símbolo | Título | Poder |
|---|---|---|---|
| «+q» | ~ | fundador | tudo, inclusive sobre os outros donos |
| «+a» | & | administrador | quase tudo |
| «+o» | @ | operador | kick, ban, modos, assunto |
| «+h» | % | meio-operador | kick e ban de quem está abaixo |
| «+v» | + | voz | fala quando o canal está moderado (+m) |

O ChanServ só dá o que você mesmo pode dar: um «@» não cria «&».

Pra o [[satirzinho|Satirzinho]] moderar o seu canal: «/cs AMODE #meucanal +o Satirzinho».
`);

  secao('dono-de-canal', 'Contas e serviços', 'Dono de canal: manual do pequeno tirano', String.raw`
> "Todo poder emana do @ e em seu nome será exercido." (Constituição do #SATIRISMO.ORG)

Você registrou o canal. Agora você manda. Este capítulo trata do exercício responsável desse poder, ou pelo menos do exercício.

### As Configurações do canal
Botão direito no título da janela → **Configurações do canal** (ou Canais → Configurações do canal). Ali você muda o assunto, liga e desliga os modos com caixinhas, vê e tira os bans. Tudo o que está abaixo pode ser feito por lá, sem decorar nada.

Lá embaixo fica a caixa do **ChanServ**, o síndico, com botões pra:
- **Registrar o canal**: vira seu de papel passado (precisa ser @ e estar logado). Ver [[chanserv|ChanServ]].
- **Pegar o @**: o ChanServ te devolve o @ num canal que é seu.
- **Informações** e **Lista de acessos**: quem é o dono e quem ganha @ ou voz sozinho.
- **@ automático**, **Voz automática** e **Tirar acesso**: escreve o apelido e aperta. A pessoa precisa ter conta registrada.

As respostas do ChanServ chegam na janela de Status. Passar o canal pra outra pessoa e apagar o registro continuam só pelo «/cs», de propósito: é o tipo de botão que ninguém deveria apertar sem querer.

### O assunto (tópico)
- **Botão direito no título** da janela (ou na linha do assunto) → **Mudar o assunto**. Ou dois cliques no assunto. Ou «/assunto».
- O assunto aceita cor e negrito: «\c4Bem-vindes\o ao \bcanal\b». A janela mostra como vai ficar e conta as letras (o servidor corta o que passar do limite).
- «/topic texto» também muda, à moda antiga; «/topic» sozinho mostra o atual.
- Com o modo **+t**, só operador muda. Sem ele, qualquer um, o que é uma experiência sociológica interessante.

### Os modos do canal
Ligue com «/mode #canal +modo» e desligue com «-modo». Ou pelas caixinhas das Configurações do canal.

| Modo | Faz |
|---|---|
| «+t» | só operador muda o assunto |
| «+n» | quem está fora do canal não manda mensagem pra dentro |
| «+i» | só entra com convite («/invite apelido») |
| «+k senha» | precisa de senha pra entrar |
| «+l 20» | no máximo 20 pessoas |
| «+m» | moderado: só fala quem tem voz (+) ou mais |
| «+s» | secreto: não aparece na lista de canais |
| «+R» | só entra quem tem conta registrada |
| «+M» | só fala quem tem conta registrada (os outros entram e assistem) |
| «+C» | sem CTCP, o que inclui os «/som» (é o «/semsom») |
| «+u» | auditório: quem não tem voz não vê quem entra e sai |
| «+U» | as mensagens de quem não tem voz vão só pros operadores |
| «+f #outro» | quem não consegue entrar é mandado pro #outro |
| «+b máscara» | ban |
| «+e máscara» | exceção ao ban |
| «+I máscara» | convite permanente (passa pelo +i) |

A lista oficial e completa: «/quote HELP cmodes».

### Dar e tirar poder
- «/op apelido», «/deop apelido», «/voice apelido» (ou botão direito no apelido, na lista).
- Pra durar entre uma visita e outra, use o AMODE do [[chanserv|ChanServ]].

### Kick e ban
- «/kick apelido motivo» (ou «/k»): expulsa. A pessoa pode voltar.
- «/ban apelido»: proíbe de entrar. Sozinho, o SatirIRC monta a máscara «apelido!*@*».
- Máscara é «apelido!usuário@endereço», com «*» valendo qualquer coisa. No Satirismo, o endereço de cada pessoa vem disfarçado (termina em «.satirismo»), e banir pelo disfarce pega a pessoa mesmo se ela trocar de apelido. «/cs HOWTOBAN #canal apelido» sugere a máscara certa.
- Pra tirar um ban: «/mode #canal -b máscara», ou pelas Configurações do canal.
- Botão direito no apelido mostra kick e ban prontos.
- Ban de castigo, que sai sozinho depois de uns minutos: «!castigo» do [[satirzinho|Satirzinho]].

### Sons
«/semsom» desliga os «/som» do canal pra todo mundo (modo +C); «/comsom» religa.

### Delegando o trabalho sujo
Ponha o Satirzinho como «@» («/cs AMODE #canal +o Satirzinho») e ele passa a cuidar de flood, repetição e entra-e-sai sozinho. Veja [[satirzinho|Satirzinho]].
`);

  secao('hostserv', 'Contas e serviços', 'HostServ: o disfarce (vhost)', String.raw`
Todo mundo que conecta no IRC tem um **endereço** (host), que aparece no «/whois» e nas máscaras de ban. Em redes antigas era o seu IP, à vista de todos, o que gerava episódios lamentáveis.

### O disfarce automático (cloak)
No Satirismo, o seu endereço **já vem disfarçado**: em vez do IP, aparece uma sequência de letras terminando em «.satirismo». Ninguém descobre de onde você conecta, e o operador ainda consegue banir sem saber quem você é. Você não precisa fazer nada.

### O vhost (disfarce de luxo)
O vhost é um endereço bonito, escolhido, tipo «filosofo.de.boteco.satirismo». É pura vaidade, e portanto fundamental.

| Comando | Faz |
|---|---|
| «/msg HostServ STATUS» | mostra se você tem vhost |
| «/msg HostServ ON» | liga o seu vhost |
| «/msg HostServ OFF» | volta pro disfarce automático |
| «/msg HostServ HELP» | o resto |

Quem dá o vhost é o operador do servidor (o zaro). Peça com educação e uma justificativa criativa; as melhores justificativas têm mais chance. Precisa ter conta registrada.
`);

  secao('histserv', 'Contas e serviços', 'HistServ e o histórico', String.raw`
O servidor do Satirismo **guarda as mensagens dos canais** por um tempo (até uma semana, enquanto o servidor não reiniciar). É assim que, ao entrar num canal, você vê o que rolou antes.

### No SatirIRC
- Ao entrar num canal, aparecem as últimas 10 mensagens (apagadinhas, antes do "— agora —").
- Opções → Aparência → Canais: nada, 10, 25, 50 ou 100.
- Rede de fora às vezes não guarda; aí não aparece nada, e a culpa não é sua.

### O HistServ
É o arquivista do servidor. Comandos úteis:

| Comando | Faz |
|---|---|
| «/msg HistServ PLAY #canal 50» | te manda as últimas 50 mensagens do canal |
| «/msg HistServ HELP» | o resto |

Apagar mensagem e exportar histórico são coisa de operador do servidor.

### Conversa privada
O servidor **não guarda** conversa privada pra você ler depois, a não ser com o always-on ligado (veja [[nickserv|NickServ]]). O SatirIRC guarda as suas no seu computador, um .txt por pessoa (opção em Opções → Aparência).
`);

  secao('satirzinho', 'Contas e serviços', 'Satirzinho, o robô da casa', String.raw`
> "Eu sou o Satirzinho. Eu vejo tudo. Eu anoto tudo. Eu não esqueço nada (por 30 minutos)."

O **Satirzinho** é o robô do SATIRISMO.ORG: dá boas-vindas a quem entra no «#SATIRISMO.ORG», responde perguntas e, onde é «@», modera. Tudo o que ele responde chega **só pra você**, por NOTICE, pra não poluir o canal.

### Pra todo mundo
| Comando (no canal ou em PV pra ele) | Faz |
|---|---|
| «!ajuda» | o manual dele, em versão de bolso |
| «!regras» | a etiqueta (curtinha) |
| «!irc» | que diabos é IRC |
| «!comandos» | os comandos básicos |
| «!clientes» | que programa usar fora do SatirIRC |
| «!servidor» | como configurar outro programa no Satirismo |
| «!registrar» | como registrar o apelido |
| «!nickserv» / «!chanserv» | resumo dos serviços |
| «!translate» | English, please |

### Moderação automática
Onde ele é «@», o Satirzinho vigia: flood (6 mensagens em 8 segundos), a mesma frase 3 vezes, «/som» em rajada, citar meio canal de uma vez, entra-e-sai. A pena é progressiva: 1ª falta, aviso; 2ª, kick; 3ª, ban de 10 minutos. A ficha limpa depois de meia hora. Quem é @, % ou + passa batido, porque a vida é injusta.

### Pros operadores
| Comando | Faz |
|---|---|
| «!castigo apelido [minutos]» | kick + ban temporário (padrão 10 min) |
| «!perdoa apelido» | limpa a ficha e tira o ban do castigo |
| «!semsom» / «!comsom» | desliga/liga os /som no canal |
| «!mensagens» | (em PV) programa a saudação de entrada e os avisos que repetem |
| «!entrada mais TEXTO» | acrescenta uma linha na saudação («{nick}» vira o apelido) |
| «!aviso novo 3h TEXTO» | fala TEXTO agora e depois a cada 3h |

Os avisos só repetem se alguém falou no canal desde a última vez: canal vazio não leva sermão. E aceitam cor: «\c4» e «\b», igualzinho ao SatirIRC.

Pra ele moderar o seu canal: «/cs AMODE #seucanal +o Satirzinho».
`);

  // ====================================================================== Avançado

  secao('varias-redes', 'Avançado', 'Várias redes e o modo nerd', String.raw`
O SatirIRC conecta em várias redes ao mesmo tempo. Cada uma aparece na árvore com o seu Status e os seus canais.

- **Arquivo → Outras redes / servidores**: as redes brasileiras conhecidas (BrasIRC, VirtuaLife, InterIRC, AllNetwork, PTnet), com descrição e um clique pra conectar.
- «/server endereço:porta» conecta em qualquer servidor (porta 6697 = com TLS, a segura).
- **Apelido alternativo** (Opções → Conexão): o que usar nas redes de fora, que não aceitam acento.
- Rede com certificado meia-boca recebe um aviso; você decide se confia.

### Modo nerd
Nas configurações avançadas de cada rede: usuário (ident), senha do servidor, login por SASL ou NickServ, conta diferente do apelido. Também dá pra deixar **comandos ao conectar** (o on_connect: entrar em canais, mandar um /ns, o que quiser) e **importar a configuração do Halloy** (aquele «config.toml»), pra quem vem de lá.

### Comandos crus
«/quote LINHA» (ou «/raw») manda qualquer coisa direto pro servidor, sem tradução: «/quote MOTD», «/quote HELP», «/quote LUSERS». Comando que o SatirIRC não conhece também vai direto: «/motd» funciona.
`);

  secao('atualizacoes', 'Avançado', 'Atualizações, Feedback e código aberto', String.raw`
### Atualizações
O SatirIRC avisa sozinho quando sai versão nova ("Saiu versão nova", com o que mudou). Clique em Atualizar e ele baixa, confere a assinatura (SHA-256) e se troca. Pra procurar na hora: Ajuda → Procurar versão nova.

### Feedback
O botão **📣 Feedback** da barra manda um recado direto pra equipe, com print da tela (você vê o print e pode tirar). Bug, ideia, elogio, xingamento: tudo é lido. O primeiro feedback da história virou o histórico de canal; o segundo consertou a hora no Mac.

### Código aberto
O código do SatirIRC é **GPL-3.0** e está em «github.com/zaro-me/satirirc». Cada versão é gerada pelo próprio GitHub a partir do código e passa no VirusTotal antes de chegar em você. Os personagens, falas, sons e o Satirzinho são do Satirismo e não entram na GPL[^1].

### "O Windows disse que é perigoso"
O instalador ainda não tem a assinatura digital paga, então o Windows mostra o aviso azul do SmartScreen. "Mais informações" → "Executar assim mesmo". No Mac, siga o LEIA-ME que vem no zip (uma linha no Terminal).

A assinatura custa algumas centenas de dólares por ano, e o orçamento do Satirismo está, no momento, inteiramente comprometido com café e ódio. Se você quiser que o Windows pare de tratar o SatirIRC como suspeito, existe uma solução científica, indolor e dedutível da sua consciência: [contribuir com o Satirismo](https://satirismo.org/apoie). Não estamos dizendo nada. Só estamos dizendo. 😉

[^1]: Ou seja: pode forkar o código, mas o Satirzinho continua sendo nosso. Ele tem advogado. O advogado é ele mesmo.
`);

  secao('atalhos', 'Referência', 'Atalhos de teclado', String.raw`
| Atalho | Faz |
|---|---|
| «Enter» | manda a linha |
| «Tab» | completa o apelido |
| «↑» / «↓» | repete o que você escreveu |
| «Ctrl+Tab» / «Ctrl+Shift+Tab» | próxima / anterior janela |
| «Ctrl+1» a «Ctrl+9» | pula pra 1ª, 2ª... janela da árvore |
| «Ctrl++» / «Ctrl+-» | letra maior / menor |
| «Ctrl+K» | cor (abre a paleta) |
| «Ctrl+B» / «Ctrl+I» / «Ctrl+U» | negrito / itálico / sublinhado |
| «Ctrl+R» / «Ctrl+O» | inverte letra e fundo / volta ao normal |
| «F1» | este manual (o resumo dos comandos fica em Ajuda → Comandos e atalhos) |
| «F2» a «F12» | os seus macros e aliases de tecla (F2 = Bom dia, grupo; F3 = Abraço) |
| «Alt+R» | editor de script (aliases) |
| «Alt+M» | macros |
| «Alt+O» | opções |
| «Alt+P» | personagens |
| «Esc» | fecha menu, paleta e janelinha |

No Mac, Cmd vale como Ctrl.
`);

  secao('comandos', 'Referência', 'Todos os comandos', String.raw`
### Conversa
| Comando | Faz |
|---|---|
| «/join #canal» (ou «/j») | entra num canal (se não existe, cria) |
| «/part [motivo]» (ou «/leave») | sai do canal |
| «/msg apelido texto» | mensagem privada (ou pra um canal) |
| «/query apelido [texto]» (ou «/q») | abre a conversa privada |
| «/notice alvo texto» | aviso (NOTICE) |
| «/me ação» | "* Você faz algo" |
| «/say texto» | fala o texto como está |
| «/echo texto» | escreve só na sua tela |
| «/nick NovoApelido» | troca de apelido |
| «/away [motivo]» (ou «/ausente») · «/back» (ou «/voltei») | ausente / voltar |
| «/whois apelido» | quem é a pessoa |
| «/clear» | limpa a janela |

### Canal
| Comando | Faz |
|---|---|
| «/assunto» | janela de mudar o assunto (com cor e prévia) |
| «/topic [texto]» | muda (ou mostra) o assunto |
| «/canais» (ou «/list») | lista de canais da rede |
| «/invite apelido [#canal]» | convida |
| «/kick apelido [motivo]» (ou «/k») | expulsa |
| «/ban máscara» | bane |
| «/op» · «/deop» · «/voice apelido» | dá/tira @, dá voz |
| «/mode #canal +modos» | muda modos |
| «/semsom» · «/comsom» | desliga/liga os /som do canal |

### Serviços
| Comando | Faz |
|---|---|
| «/registrar» | registra o seu apelido (janela guiada) |
| «/ns ...» | fala com o NickServ |
| «/cs ...» | fala com o ChanServ |

### Bobeiras
| Comando | Faz |
|---|---|
| «/slap» · «/zoar» [apelido] | a truta / a zoação |
| «/arco texto» | arco-íris |
| «/dado [lados]» · «/moeda» · «/8ball pergunta» | sorte e azar |
| «/fala personagem» | fala de personagem |
| «/som nome [texto]» (ou «/sound») | toca um som pra todo mundo |
| «/np» | o que você está ouvindo |

### Arquivos
| Comando | Faz |
|---|---|
| «/enviar» (ou «/arquivo», «/upload») | na conversa privada, o mesmo que o «/direto» (no canal foi aposentado) |
| «/direto [apelido]» (ou «/dcc») | direto pro computador da pessoa |
| «/fserv apelido» (ou «/trigger apelido») | abre a [[arquivos|FServ]] da pessoa: navegar e pedir arquivo |
| «/fserv on» · «/fserv off» · «/fserv» | liga, desliga ou mostra a sua FServ |

### Script e programa
| Comando | Faz |
|---|---|
| «/alias nome comandos» | cria um alias («/alias nome» apaga) |
| «/script» | abre o editor de script |
| «/macros» · «/personagens» | abre macros / personagens |
| «/cores» | abre a paleta de cores |
| «/organizar [modelo]» · «/cascata» · «/grade» | arruma as janelas |
| «/server endereço[:porta]» | conecta em outra rede |
| «/reconectar» | reconecta |
| «/quote LINHA» (ou «/raw») | comando cru pro servidor |
| «/quit [motivo]» | sai de todas as redes |
| «/ajuda» (ou «/help») | o resumo dos comandos |

Comando que não está aqui vai direto pro servidor («/motd», «/lusers», «/time»...).
`);

  secao('glossario', 'Referência', 'Glossário', String.raw`
| Termo | Significado |
|---|---|
| **@ / op** | operador do canal: pode expulsar, banir e mudar as regras |
| **~ / &** | fundador / administrador do canal |
| **% / meio-op** | operador júnior, em estágio probatório |
| **+ / voz** | pode falar em canal moderado |
| **PV / query** | conversa privada |
| **kick** | expulsão (pode voltar) |
| **ban** | proibição de entrar |
| **máscara** | «apelido!usuário@endereço», com «*» de curinga |
| **flood** | mandar mensagem demais, rápido demais. Dá kick |
| **lag** | atraso. A culpa é da sua internet |
| **netsplit** | quando servidores de uma rede se separam e meio mundo "sai" de uma vez. Raro numa rede de um servidor só, como a nossa |
| **CTCP** | mensagem especial entre programas (VERSION, PING, e o SOUND do /som) |
| **DCC** | conexão direta entre dois computadores; aqui, o «/direto» |
| **cloak** | o disfarce automático do seu endereço |
| **vhost** | disfarce escolhido, dado pelo HostServ |
| **SASL** | o jeito educado de entrar já logado |
| **TLS** | a criptografia da conexão (porta 6697) |
| **always-on** | ficar online mesmo desconectado |
| **alias** | comando seu, no editor de script |
| **fserv** | servidor de arquivos de mIRC; voltou como [[arquivos|FServ]], sem os vírus |
| **lurker** | quem lê tudo e nunca fala. Provavelmente você |
`);

  secao('problemas', 'Referência', 'Quando dá pau', String.raw`
> "Todo problema de IRC tem solução. A maioria é ler a mensagem de erro."

| Sintoma | Diagnóstico e tratamento |
|---|---|
| "Apelido já está em uso" | alguém (ou um fantasma seu) está com ele. «/ns GHOST seuapelido», ou use outro |
| Não consigo trocar de apelido | conta com always-on prende o apelido. O SatirIRC explica o comando que solta |
| "Não pode mandar pro canal" | o canal está moderado (+m), só pra registrados (+M), você está banido, ou não entrou (+n) |
| "Só operador muda o assunto" | o canal tem +t. Peça pra um @ |
| Não consigo entrar no canal | só com convite (+i), senha (+k), lotado (+l), só registrados (+R), ou ban |
| O /som não toca | o canal está com +C, ou a pessoa não tem o som, ou desligou os sons dos outros |
| Não vejo cor nenhuma | Opções → Aparência → Mensagens → "Mostrar as cores", ou o tema é o Monocromático |
| «C:\bruno» saiu em negrito | use «\\»: «C:\\bruno». Ou desligue os códigos com barra em Opções → Aparência |
| Minha tecla de macro não funciona | ela pode estar recusada (já é do programa) ou ter um alias com o mesmo nome de tecla |
| Arquivo no canal não vai | foi aposentado na 0.2. Use «/direto apelido», ou cole um link de fora |
| A conexão direta não passa | um dos dois troca de rede (4G do celular resolve quase sempre), ou libera o SatirIRC no Firewall |
| Windows diz que é perigoso | é o SmartScreen. "Mais informações" → "Executar assim mesmo". Ou [contribua](https://satirismo.org/apoie) pra assinatura digital |
| Mac diz que está danificado | não está. Siga o LEIA-ME do zip (a linha do Terminal) |
| Nada disso | botão **📣 Feedback**, com o print. Alguém lê, e às vezes conserta |
`);

  // ====================================================================== Sobre

  secao('instalacao', 'Sobre', 'Uma instalação artística digital colaborativa', String.raw`
> "A internet já foi um lugar pra onde a gente **ia**. Hoje é um lugar de onde ninguém consegue sair."

Atenção, leitor: você não está apenas usando um programa. Você está **dentro de uma obra de arte**.

O SatirIRC é uma das salas do **SATIRISMO.ORG**, uma *instalação digital artística* do Zaro, nos 15 anos do Satirismo (2011–2026): um IRC, um flog, uma cidade de sites e uma TV de fita perdida, do jeito que a internet era quando ainda era feita de gente. Sem algoritmo. Sem rolagem infinita. Sem robô na conversa. E, como toda instalação que se preze, ela é construída através da participação de seus "espectadores". Ou seja: de você.

O Satirzinho, na qualidade de curador involuntário, resume abaixo o manifesto da obra.

### 1. A gente viu o auge
A gente chama de **auge da Internet Social**: o IRC, a home page com fundo de estrelinha, fóruns e flogs. Ninguém decidia por você o que era importante. Não tinha algoritmo, não tinha fim de página que nunca chega, não tinha bot. A busca mal funcionava, e por isso tava na sua mão achar coisas incríveis: só a curiosidade de combustível. E um universo inteiro sendo construído um site de 15 MB por vez pra você explorar. Manualmente. Humanamente.

### 2. Aí deu nessa merda aí
Era pra ser incrível. Virou a pior distopia que ninguém teve a coragem de escrever, e *Idiocracy* passou de comédia a documentário premonitivo. Metade da conversa na sua timeline agora é robô tentando mudar o que você acha de tudo e de todos. A outra metade é gente respondendo pro robô. A teoria da internet morta diz que não sobrou ninguém. **Esta instalação tenta construir prova do contrário.**

### 3. A restrição é o brinquedo
No IRC, a restrição é a memória curta: é recreio, fila do pão, conversa na pracinha, é ágora. Quem tava, viu. Quem não tava, vai ouvir a história mal contada, que é **muito** melhor. Era impossível saber o que todo mundo estava falando o tempo todo, e isso é fantástico. O medo de estar perdendo alguma coisa é invenção recente, e o tratamento daqui é **terapia vintage**: você vai perder quase tudo, e vai passar bem. Veja [[conversando|O que rolou antes]].

### 4. Máquina constrói, gente conversa
Isto não é um manifesto contra a inteligência artificial. Pelo contrário: **use**. Em 1999 existia um abismo entre quem sabia HTML e quem achava que home page era mágica. O abismo fechou. Faça com IA a sua página, a sua skin, o seu script, até o seu próprio cliente de IRC (este aqui foi feito assim, e o código está aberto: veja os [[creditos|Créditos]]). Por favor, adicione seu tijolo nessa obra.

**Mas na conversa, tolerância zero.** Nenhum bot e nenhum agente no IRC, nas mensagens, nos livros de visitas, nos comentários ou nos fóruns. Aqui, quem fala é gente. A casa tem dois robôs, e eles existem **só pra segurança de todos**: o [[satirzinho|Satirzinho]] cuida da porta do IRC e o E2Kbot leva denúncia pra moderação. Os dois andam de crachá, não têm opinião, não puxam assunto e não fingem que são gente[^1].

### 5. Comunidade é infraestrutura
Estrada, água, luz, gente que se conhece. Sem a última, as outras três não servem pra nada. O Satirismo era uma comunidade antes de ser um canal, e esta obra é a reconstrução dela. Ela não fica pronta: cada flog, cada site e cada conversa besta às três da manhã no IRC é um tijolo. Pra quem viveu aquilo, é uma segunda chance. Pra quem nasceu depois, é a primeira.

### E agora?
Se você chegou ao SatirIRC sem passar pelo site, parabéns: entrou na exposição pela porta dos fundos, como todo bom penetra. A obra completa (o flog, as cidades, a TV de fita e o manifesto inteiro) está em [satirismo.org](https://satirismo.org). Liga o computador que nunca existiu, espera o modem chiar e boa visita.

**Castigat ridendo mores.** Assina embaixo quem for de carne.

[^1]: O Satirzinho gostaria de registrar que escreveu este manual inteiro e que isso não conta como conversa. A curadoria aceitou o argumento por falta de quórum.
`);

  secao('satirismo', 'Sobre', 'O Satirismo (2011–2015. 2026–?)', String.raw`
> **CASTIGAT RIDENDO MORES.** Corrige os costumes rindo.
> (Na logo do canal: "CASTIGAT RIDENDO MORIS". A gente sabe. Era de propósito. Provavelmente.)

### O que era
O **Satirismo** foi um grupo de comédia alternativa nascido em **Belo Horizonte, em 2011**, e o nome deixa claro desde o começo que ninguém ali estava pra brincadeira, exceto profissionalmente. A bio original do canal explicava: "Satirismo" é o esperto paralelo entre o **satírico** (o uso da criatividade pra expor as falhas da condição humana) e o **satirismo** (o nome da condição inerente que é o impulso sexual masculino). Ou, nas palavras do próprio grupo: **"fazemos pornografia intelectual, basicamente"**.

Não eram três caras fazendo piada de mau gosto por não saber fazer melhor. Eram **pesquisadores do riso**: gente com formação séria em arte, circo, palhaçaria, história, línguas e letras. Acadêmicos, um futuro diplomata, artistas com carreira. A pergunta de pesquisa era uma só, e é antiga: **quais são os limites da arte?** O método era levar a quebra de expectativa (moral, cultural e cômica) ao extremo e ver o que sobrava de pé. O YouTube nem pagava. O canal era feito por amor à pergunta.

### Como era pra ter sido visto
Como um **experimento**. Black metal levado a sério até virar absurdo. O mundo goth, o esotérico e o alternativo explorados pelo nonsense. Temas que ninguém tinha coragem de tocar, ditos com a calma de quem fala do tempo. A erudição estava **dentro** da piada: o Satyrzinho Satanboy fala de teologia boreal porque quem o fazia sabia do que estava falando, e o Chutambô tem genealogia, anatomia e liturgia inventadas com rigor de antropólogo. O plano era rir primeiro e entender depois.

### Como foi visto
Como piada de mau gosto. A maioria riu primeiro e não entendeu nunca, o que, tecnicamente, também é um resultado de pesquisa. Um artigo acadêmico chegou a estudar o canal, o que prova que alguém entendeu, e que esse alguém esqueceu metade dos créditos. Entre 2011 e 2015 o Satirismo fez o que dava, com o dinheiro que não tinha, e acabou como acabam as boas bandas de garagem: sem anúncio oficial, com cada um seguindo a própria vida e um "2011–2014 RIP" na bio.

### As piadas que envelheceram como um bom leite
Algumas piadas envelheceram como vinho. Outras, como um bom leite: azedaram, talharam e hoje servem pra fazer queijo. O Satirismo não apaga nenhuma das duas, porque leite talhado também é documento histórico, e porque apagar seria admitir que alguém tem responsabilidade pelo que foi dito. Este manual se recusa a admitir isso.

O satirismo.org não se responsabiliza por nada do que o Satirismo fez, disse, filmou, compôs ou insinuou. Tudo isso é apenas uma ressuscitação artística em forma de instalação digital: uma homenagem regida por inteligência artificial e robôs futuristas do passado. O que deixa ainda mais clara a total falta de responsabilidade de qualquer humano que tenha, por um acaso, caído dentro desse loop. **PRONTO: agora quem se responsabiliza é você.** Mas se você é o Satirismo e eu sou o Satirismo, quem ficou em casa cuidando do fogão aceso?

### Quem fez
- **Zaro**: idealizador e fundador. Dirigiu a grande maioria dos vídeos, compôs a trilha sonora do canal e, detalhe importante pra posteridade, **bancou o orçamento**. Formado em Circo, com passagem pelo teatro, pelo improviso competitivo e pela palhaçaria, com mestres como Jango Edwards e Leo Bassi.
- **João Carvalho**: cofundador. Acadêmico de história e línguas e diplomata concursado, hoje educador político conhecido na internet. Criou e interpretou o Satyrzinho Satanboy, o Louco do Saco e o Mestre Sousa Mansur, no improviso e no fluxo de consciência.
- **Rafael "Screw" Mordente**: cofundador. Acadêmico e escriba, com diploma de Portugal e uma facilidade assustadora pra construir narrativa sobre os temas mais obscuros. Roteirista do Suicídio Social, o Fael, o Acreano Dingo-Dingo, o apresentador do Cine Vacilo. E, passou batido na primeira edição destes créditos, **também compôs a trilha sonora do canal** junto com o Zaro.

O João e o Rafael já vinham da banda de "funk satânico" U.D.R., a pré-história do Bloco da Bad Vibe.

### A velha-guarda
Ninguém faz um canal desses sozinho, nem a três. A velha-guarda:
- **Pazé**: fundador honorário em espírito. Se estivesse em BH em 2011, teria sido o primeiro chamado. Cresceu junto com o Zaro, era da turma do mIRC desde criança e é o Pazé da Turma do Tiaguinho, ou seja, ele mesmo.
- **Magal** (Rodrigo Magal): o do Magalzão Show, do Magal Crendo e do Bissexos, o Confuso.
- **Gordão Sedução** (Maurício Ozório): é o Peterson. E, se você viu um vídeo do Satirismo em que ele não aparece, é bem provável que tenha visto o trabalho dele mesmo assim. O Maurício editou a grande maioria dos vídeos do canal. Também foi câmera e um olheiro incansável, sempre à procura de gente nova pra entrar na turma. Quando o canal estava pra fechar, foi um dos últimos a segurar a porta aberta. Lutou até o último momento, com unhas, dentes, suor, cerveja e muitos petiscos.
- **Leo Gael**: direção e edição, do piloto do Suicídio Social ao Satirismo.doc.

### A nova guarda
Quem chegou depois e ficou: **Igor**, **Hell**, **Koala** (a Koala Corp, a dupla do interior de São Paulo que mandava piloto e virou canal dentro do canal; o Sócrates é deles) e outros. Gente que atuou, filmou, segurou luz, emprestou a casa, apareceu no fundo do quadro ou só riu alto na hora certa.

Se o seu nome não foi mencionado, é porque o arquivo foi fragmentado. Avisa o dono, que ele repara (e vai adorar ouvir de você de novo!).

### Sassões
E o **Sassões** (Matheus Machado), o cameraman OG do Satirismo. Se algum vídeo do canal parece filmado por alguém que estava rindo junto, era ele. Dirigiu, editou, foi o Rodriguinho e mais um monte de figurantes e personagens que só existiram nas nossas mentes, e quase nunca aparece nos créditos que os outros escrevem. Neste aqui aparece. Descanse em paz, Sassões. ❤️

### E agora?
O canal continua lá: [youtube.com/satirismo](https://youtube.com/satirismo). A instalação é a continuação dele por outros meios: [satirismo.org](https://satirismo.org). E o resto está nos [[creditos|Créditos]].
`);

  secao('creditos', 'Sobre', 'Créditos', String.raw`
> "Nenhum cliente de IRC é uma ilha." (John Donne, se ele tivesse mIRC)

### Criação
O SatirIRC foi criado, dirigido e teimosamente mantido pelo **Zaro**, fundador do [[satirismo|Satirismo]] (2011), artista responsável pela instalação SATIRISMO.ORG (2026) e, nas horas vagas, estrategista de comunidades globais. Personagens, falas, sons, o Satirzinho e as piadas intelectualmente desafiadoras: **Satirismo**, 2011–2015. 2026–?

- SATIRISMO.ORG, a instalação: [satirismo.org](https://satirismo.org)
- Satirismo, o canal: [youtube.com/satirismo](https://youtube.com/satirismo)
- Código do SatirIRC (GPL-3.0): [github.com/zaro-me/satirirc](https://github.com/zaro-me/satirirc)
- Fale com o Zaro: [@zaro](https://x.com/zaro)
- Portfólio do Zaro: [zaro.me](https://zaro.me)

### Quem testou, reclamou e salvou
Os primeiros usuários, que mandaram feedback, acharam bug, pediram coisa e aguentaram versão quebrada com dignidade: **gbmetzner**, **hebe**, **berim**, **jaguatiricasilva**, **Evandrinho_Sataneiro**, e **MaddoGaranto** (o Pazé, só que disfarçado com outro nome pra ninguém saber que é ele... OPS!). E todo mundo que já apertou o botão 📣 Feedback: cada recado é lido, e muitos viraram versão nova.

### Como foi feito
- Feito com **Electron** (o mesmo esqueleto de muito programa moderno, aqui fantasiado de 1995).
- O servidor é o **Ergo**, um servidor de IRC moderno com os serviços embutidos.
- A letra do modo DOS é a **VT323** (licença SIL Open Font).
- O barulho do modem é uma gravação de William Termini, em domínio público, via Wikimedia Commons.
- Código escrito com ajuda de inteligência artificial, seguindo à risca o [[instalacao|manifesto]]: máquina constrói, gente conversa. Nenhum robô fala no IRC além dos dois da casa, de crachá.

### Licença
O código é **GPL-3.0**: pode estudar, mudar e redistribuir, desde que continue aberto. O conteúdo do Satirismo (personagens, falas, sons, logo, o Satirzinho) **não** entra na GPL e continua sendo do Satirismo. Detalhes no CONTEUDO.md do repositório.

### Contribua
O SatirIRC é grátis, sem anúncio e sem vender dado de ninguém, e pretende continuar assim. Se quiser ajudar a pagar o servidor, a assinatura digital e o café: [satirismo.org/apoie](https://satirismo.org/apoie). O Satirzinho agradece em nome de todos os adolescentes que viram o canal do Satirismo morrer porque ninguém apoiou quando deveria. Ainda dá tempo de se redimir.
`);

  // ====================================================================== Patch Notes (vêm do notas.js)
  // A versão mais nova vira "Patch Notes SatirIRC vX", logo depois de "O que é IRC"; as outras
  // vão pro arquivo morto, uma embaixo da outra.
  const NOTAS = global.SatirNotas || (typeof require === 'function' ? require('./notas.js') : []);
  if (NOTAS.length) {
    const quando = (d) => d.split('-').reverse().join('/');
    const [ultima, ...velhas] = NOTAS;
    const novas = [
      { id: 'patch-notes', grupo: 'Introdução', titulo: `Patch Notes SatirIRC v${ultima.numero}`,
        texto: `*Versão ${ultima.numero}, de ${quando(ultima.data)}.*\n` + ultima.texto
          + (velhas.length ? `\n### As versões de antes\nEstão no [[patch-notes-antigos|arquivo morto das Patch Notes]], da ${velhas[0].numero} até a ${velhas[velhas.length - 1].numero}.\n` : '') },
    ];
    if (velhas.length) {
      novas.push({ id: 'patch-notes-antigos', grupo: 'Introdução', titulo: 'Patch Notes antigas (o arquivo morto)',
        texto: '\n> "Quem não conhece o próprio changelog está condenado a repetir o bug."\n> (Satirzinho, dev)\n\nTodas as versões do SatirIRC antes da atual, da mais nova pra mais velha. A atual está em [[patch-notes|Patch Notes]].\n'
          + velhas.map((v) => `\n## SatirIRC ${v.numero} (${quando(v.data)})\n${v.texto.trim()}\n`).join('') });
    }
    const i = S.findIndex((s) => s.id === 'irc');
    S.splice(i + 1, 0, ...novas);
  }

  global.SatirManual = S;


  if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
