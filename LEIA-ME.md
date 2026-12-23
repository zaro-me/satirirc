# SatirIRC

O cliente de IRC oficial do Satirismo. Você abre, ele conecta no **irc.satirismo.org** e pronto.
É herdeiro espiritual do RastaScript e do NinjaScript, mas sem o vírus de brinde.

Quem tem o app pula o jogo do site: ele conecta direto no servidor IRC (porta 6697, TLS).
A ideia é que quem passar no jogo possa baixar o app e entrar fácil daí pra frente.

## Pra quem vai usar

- **SatirIRC-Instalar-0.1b.exe** instala no seu usuário, sem pedir administrador. Cria um atalho na Área de Trabalho e no Menu Iniciar.
- **SatirIRC-Portatil-0.1b.exe** roda sem instalar. Dá pra levar num pendrive, igual em 1998.

### Mac
- **SatirIRC-Mac-AppleSilicon-0.1b.zip** é pra Mac com chip M1, M2, M3, M4...
- **SatirIRC-Mac-Intel-0.1b.zip** é pra Mac com processador Intel. Pra saber qual é o seu, veja o menu  → Sobre Este Mac.

O app de Mac também não tem a assinatura paga da Apple, então o macOS diz que ele "está danificado". Não está. Arraste o SatirIRC pra Aplicativos e cole no Terminal, uma vez só:

```
xattr -cr /Applications/SatirIRC.app && codesign --force --deep --sign - /Applications/SatirIRC.app
```

No Mac, a senha fica no Chaveiro, o /np lê o Spotify e o app Música, e Cmd+1..9 funciona igual a Ctrl+1..9.

### Windows
Na primeira vez que roda o instalador baixado, o Windows mostra a tela azul do SmartScreen ("O Windows protegeu o computador"). O app não tem assinatura digital paga, por isso o aviso. Clique em **Mais informações → Executar assim mesmo**. Isso acontece só uma vez, no instalador: depois de instalado, o SatirIRC abre pelo atalho sem perguntar nada.

## O que tem

### Aviso de 18+
- Na primeira vez que abre, antes de conectar em qualquer coisa, aparece o aviso: o SatirIRC tem piada de cunho maduro e intelectual e é só pra maiores de 18.
- Marcou a caixa "tenho 18 anos ou mais" e clicou Concordar: o aviso nunca mais aparece sozinho (fica em **Ajuda → Sobre o SatirIRC**, na aba **Aviso (18+)**, com a data da confirmação).
- Apertou NÃO: leva um "CRIANÇA. FEDELHO. MULEKE. PIVETE.", é mandado pro site da Playmobil brincar de dinossauro e Power Ranger, e o app fecha. Na próxima vez que abrir, pergunta de novo.

### Visual
- **Modo claro:** Windows 95, com cinza, chanfro e barra de título azul-marinho.
- **Modo escuro:** terminal DOS, com fundo preto, letra de fósforo e o azul do EDIT.COM.
- O botão ☾/☀ da barra de ferramentas alterna entre os dois.
- Menus no estilo mIRC: Arquivo, Exibir, Canais, Ferramentas, Comandos, Janela, Ajuda.
- Barra de ferramentas, abas de janelas, árvore de redes e canais, e barra de status.
- **O que rolou antes** (Opções → Aparência → Canais): ao entrar num canal aparecem as últimas 10 mensagens (ou nada, 25, 50, 100), apagadinhas, com uma linha "— agora —" separando. Na reconexão só entra o que rolou enquanto estava fora. É o `CHATHISTORY` do IRCv3: quem guarda é o servidor (o Ergo do Satirismo guarda na memória, uma semana; reiniciou o Ergo, zera). CTCP velho é ignorado e não conta como não lida.
- **Fundo das conversas** (Opções → Aparência), igual o mIRC: Satirzinho em textura cinza clarinho no branco, cinza escuríssimo no preto, ou uma imagem sua (png/jpg/gif/webp, até 8 MB, guardada em `fundo-meu` na pasta de dados).
  - O app mede se a imagem é clara ou escura e troca a cor das letras sozinho, em qualquer tema (fundo escuro no tema claro = letra clara, e vice-versa).
  - Na imagem sua, um véu clareia ou escurece um pouco pra dar pra ler (dá pra desligar).

### Feedback (botão 📣 do lado do Escuro)
- A pessoa escolhe Deu pau / Ideia / Outro, escreve, e vai junto o **print da janela** (tirado antes da janela de Feedback abrir, dá pra desmarcar) e até 3 arquivos (imagem ou .txt/.log, 5 MB cada).
- (O menu Ajuda ficou só com Manual, Comandos, Procurar versão nova e Sobre: o feedback é o botão 📣 da barra.)
- Vai pro `satirismo.org/feedback/` (serviço `site/feedback/feedback.py`, instalado pelo `site/update-feedback.sh`). Junto: apelido, versão do app e sistema. Logado no Satirismo, a conta vai **verificada** (o mesmo JWT do EXTJWT dos arquivos).
- A página com tudo só abre com a chave de admin (na VM: `sudo satirismo-feedback chave`), porque o print pode mostrar conversa privada de alguém.

### Janelas (igual o mIRC)
- Cada canal, conversa privada e Status tem a sua janela solta dentro da área cinza. Não tem limite de quantidade.
- **Mover:** arraste pela barra de título. Com um modelo do Organizador ligado, solte em cima de outra janela pra **trocar as duas de lugar** sem bagunçar o arranjo. Segure **Shift** pra arrastar solta, igual no mIRC.
- **Mudar o tamanho:** arraste pelo canto de baixo.
- **Maximizar:** clique em □ ou dê dois cliques na barra.
- **Minimizar:** clique em _. A janela continua na aba de cima (clique nela pra restaurar). Com as abas escondidas (Exibir → Abas de janelas), vira uma barrinha no pé da área.
- **Fechar:** clique em ×. A conversa continua na árvore.
- **Abrir uma conversa:** clique nela na árvore ou nas abas, ou arraste para a área.
- Conversa privada nova abre a janela sozinha, sem tirar o foco de quem está digitando.
- **Botão Organizar ▾** (também no menu **Janela**) arruma tudo de uma vez:

  | Modelo | Como fica |
  |---|---|
  | Canal + conversas | o canal grande à esquerda e o resto empilhado à direita (é o padrão) |
  | Grade | tudo do mesmo tamanho |
  | Lado a lado | uma coluna por janela |
  | Empilhadas | uma faixa por janela |
  | Canais em cima, conversas embaixo | canais numa fileira, DMs na outra |
  | Cascata | uma por cima da outra, com os títulos à mostra |
  | Só a janela em foco | maximizada |

- O Organizador também abre, restaura ou minimiza todas as janelas, e fecha as conversas privadas.
- **"Arrumar sozinho":** ligado, reaplica o último modelo sempre que uma janela abre ou fecha. Quando você arrasta uma janela na mão, ele para de mexer até você escolher um modelo de novo.
- A posição de cada janela fica salva para a próxima vez.
- Ctrl+1 a Ctrl+9 pulam para a conversa 1 a 9, e Ctrl+Tab vai para a próxima.

### Redes
- **SATIRISMO.ORG** é o padrão e conecta sozinho.
- Em **Arquivo → Outras redes** (ou no botão Conectar), dá pra entrar também em redes brasileiras que estavam no ar em dezembro de 2026. Dá pra ficar em várias ao mesmo tempo.

  | Rede | Endereço | Gente | Observação |
  |---|---|---|---|
  | BrasIRC | irc.brasirc.com.br:6697 | ~350 | a mais antiga, de 1996 |
  | VirtuaLife | irc.virtualife.com.br:6697 | ~1.200 | certificado TLS inválido, já marcado pra aceitar |
  | InterIRC | irc.interirc.net:6697 | ~1.000 | |
  | AllNetwork | irc.allnetwork.org:6697 | ~1.000 | certificado caseiro, já marcado pra aceitar |
  | PTnet | irc.ptnet.org:6697 | ~350 | Portugal |

- Também dá pra adicionar a sua rede ou usar `/server endereco:porta`.

### Para nerds (avançado)
Em **Redes → Para nerds (avançado)...**, ou em **Ferramentas**, cada rede tem as opções de cliente de gente grande, igual o config do Halloy:

| Opção | No Halloy |
|---|---|
| Apelido nesta rede e apelidos reserva | `nickname`, `alt_nicks` |
| Usuário (ident) e nome real | `username`, `realname` |
| Login por SASL PLAIN ou NickServ, com conta e senha | `[servers.X.sasl.plain]`, `nick_password` |
| Senha do servidor | `password` |
| Modos ao entrar | `umodes` |
| Comandos ao conectar, um por linha (ex.: `/raw OPER usuario senha`) | `on_connect` |

- **Colar config do Halloy:** cole o pedaço `[servers.ALGUMACOISA]` do `config.toml`. Na lista de redes, ele cria ou atualiza as redes; dentro da tela de nerds, ele só preenche os campos.
- Senhas e comandos ao conectar ficam cifrados (DPAPI no Windows, Chaveiro no Mac), nunca em texto puro no config.
- **Ferramentas → Identificar no NickServ** funciona em qualquer rede e aceita uma conta diferente do apelido.
- Senha de NickServ guardada por rede, cifrada pelo Windows.

### Apelido e conta (só no Satirismo)
- Se o apelido já tem dono, um pop-up pergunta "É meu, tenho a senha" ou "Usar outro".
- Se o apelido não tem dono, o app oferece registrar só com uma senha, sem e-mail.
- A senha fica guardada cifrada (DPAPI) e o login é automático das próximas vezes.
- Logado, dá pra trocar de apelido à vontade (`/nick auei`) e o ausente vira `Fulano|fora`. A conta continua a mesma.
- Ç e acento valem no apelido (`/nick Çaro`). Rede que só aceita ASCII recusa e o app avisa.

### Conversas privadas guardadas
- Igual o mIRC: cada conversa privada vira um `.txt` em `<dados>/conversas/<rede>/<apelido>.txt`. Só no computador; o servidor não guarda nada.
- Ao abrir a conversa de novo, as últimas 40 linhas aparecem (mais apagadinhas). Desliga em Opções → Conexão, onde também tem o botão "Abrir a pasta das conversas".

### Versão nova (atualizador)
- 15 s depois de abrir, e a cada 6 h, o app pergunta pro `satirismo.org/baixar/versao.json` se saiu versão nova **do mesmo tipo** dele (instalado, portátil, Mac M, Mac Intel).
- Se saiu, aparece "Saiu versão nova do SatirIRC!" com o que mudou e três botões: **Atualizar agora**, **Depois** (pergunta de novo na próxima vez que abrir) e **Pular esta versão** (não pergunta mais dessa; Ajuda → Procurar versão nova pergunta mesmo assim).
- Atualizar: baixa, confere o SHA-256 com o anunciado (não bateu = não troca nada), fecha e troca:
  - instalado: roda o instalador novo com `--updated --force-run` (troca e reabre);
  - portátil: um PowerShell escondido espera o `.exe` soltar, copia o novo por cima (mesmo nome e lugar) e reabre. Ele nasce pelo WMI porque o lançador do portátil derruba tudo o que o app abriu ao fechar;
  - Mac: um `sh` espera fechar, troca o `SatirIRC.app`, tira a quarentena (`xattr`/`codesign`) e reabre. **Não testado num Mac de verdade.**
- O download passa pela trava do e-mail com o cabeçalho `X-SatirIRC-Atualizar` (o Caddy deixa passar; veja `site/baixar/LEIA-ME.md`).
- Rodando do código (`npm start`) não se atualiza.

### Pra lançar versão nova (sempre assim)
O código mora em [github.com/zaro-me/satirirc](https://github.com/zaro-me/satirirc) e quem gera os instaladores é o GitHub (`.github/workflows/lancar.yml`).
1. `npm run versao -- 0.1g` (troca o número em todo lugar; sem isso ninguém recebe nada).
2. Escreve o que mudou em `novidades/SatirIRC-novidades-0.1g.txt` (uma linha por novidade; aparece na janela "Saiu versão nova" e na página da versão).
3. Commit, `git tag v0.1g` e `git push origin main v0.1g`. Em uns 10 minutos o GitHub gera Windows (instalador + portátil) e Mac (Apple Silicon + Intel) e publica em Releases com o SHA-256 de cada arquivo. Se a tag não bater com o `package.json` ou faltar as novidades, ele para e avisa.
4. Na VM: `sudo bash update-baixar.sh v0.1g`. Ela baixa a versão do GitHub (rápido, sem upload) e publica no satirismo.org/baixar.
5. VirusTotal é automático: no fim do build o GitHub manda os 4 arquivos (`build/virustotal.py`, chave no segredo `VT_API_KEY`) e escreve quantos antivírus reclamaram na página da versão. Pra uma versão antiga: Actions → VirusTotal → Run workflow.

Ainda dá pra gerar no PC (`npm run dist` e `npm run dist:mac`, saem em `dist/`), pra testar antes de lançar. Em `dist/` fica só a versão mais nova. `HISTORICO.md` tem o que mudou e o SHA-256 das versões de antes do GitHub.

### Bandeja (o bonequinho perto do relógio, só Windows)
- O X da janela não fecha: o SatirIRC some da tela e continua conectado, com o bonequinho do cachimbo perto do relógio. Na primeira vez aparece um balão avisando.
- Chegou mensagem pra você com o app escondido: o bonequinho ganha uma bolinha vermelha, e o nome de quem mandou aparece ao passar o mouse. Clicar nele abre a janela e apaga a bolinha.
- Sair de verdade: Arquivo → Sair, ou clique direito no bonequinho → Sair de verdade. Os dois mandam a despedida do Satirismo antes.
- Quem prefere o X fechando de vez desliga em Opções → Aparência → Janelas.
- O balão do Windows some se o "Não perturbe" estiver ligado. A bolinha no bonequinho aparece do mesmo jeito.

### Mandar arquivo direto pra uma pessoa (P2P)
- Numa conversa privada, `/enviar` (ou arrastar o arquivo, ou Arquivo → Mandar arquivo direto (P2P)...) manda **direto pro computador da pessoa**. Também: `/direto apelido` (ou `/dcc apelido`) de qualquer lugar.
- Sem limite de tamanho, não passa pelo servidor (o servidor só leva o "quer receber?" e a combinação da conexão), criptografado.
- A pessoa vê "fulano quer te mandar "x" (12 MB) direto... [Aceitar] [Recusar]". Programa (.exe, .bat, .msi...) vem com aviso.
- O IP de quem recebe só vai pra quem mandou, e só depois de aceitar. O de quem manda também.
- Chega em Downloads\SatirIRC, com "Mostrar na pasta" no fim.
- Funciona em qualquer rede, desde que os dois usem SatirIRC.
- Se a conexão direta não passar, abre uma janela explicando o que costuma resolver: um dos dois trocar de rede (4G do celular, outro Wi-Fi), liberar o SatirIRC no Firewall do Windows, desligar VPN/antivírus com proteção de rede. Arquivo acima de 25 MB ganha a dica do Google Drive/WeTransfer. Tem **Tentar de novo** (quem manda) e, quando dá, **Mandar pelo servidor**.
- Sem plano B pelo servidor (desde a 0.2): se a conexão direta não abrir, a janela explica o que costuma resolver (trocar de rede, Firewall) e sugere mandar um link de fora.
- Proteções:
  - No máximo 2 ofertas da mesma pessoa esperando resposta (5 por minuto) e 10 no total. O resto é ignorado em silêncio.
  - O nome do arquivo perde caracteres de controle e os que invertem o texto (o golpe do "foto[inverte]gpj.exe", que aparece como "fotoexe.jpg").
  - Nome de aparelho do Windows (CON, NUL, COM1...) ganha um `_` na frente; barra e `..` não saem da pasta.
  - Recusa arquivo que não cabe no disco (precisa sobrar 1 GB) e mais de 8 chegando ao mesmo tempo.
  - O arquivo recebido ganha a marca "veio da internet" do Windows, então programa abre com o aviso do SmartScreen.
  - A combinação da conexão tem limite de tamanho (contra bomba de compressão) e só vale de quem está na transferência.
  - O app nega câmera, microfone e qualquer outra permissão, e por isso os IPs da sua rede de casa ficam escondidos atrás de nomes `.local`.
  - Ainda vale o de sempre: o IP público de quem aceitou vai pra outra ponta. Só aceite de quem você conhece.
- Por trás: WebRTC (o mesmo das chamadas de vídeo), STUN do Google e da Cloudflare, combinação por CTCP `SATIRP2P` em privado (`ui/p2p.js`).

### FServ: uma pasta compartilhada, servida do próprio computador
- Desligada de fábrica. Liga em Opções → FServ (ou `/fserv on`): um aviso explica o que os outros vão ver e traz a MOTD da FServ; só passa quem marcar que leu e entendeu. Depois escolhe **uma** pasta. `/fserv off` desliga; `/fserv` mostra como está.
- Visitar: `/fserv apelido` (ou `/trigger apelido`), ou clique direito no apelido → 📂 FServ. Janela tipo Explorer: dois cliques entram na pasta ou pedem o arquivo, ↑ Subir volta, ◀ ▶ trocam de página. A MOTD aparece no topo.
- Quando o dono aprova, o arquivo vai pelo P2P de sempre (`ui/p2p.js`), com o id que quem pediu está esperando, e entra sozinho do outro lado (confere quem mandou, o id e o tamanho). Oferta que não foi pedida, de outra pessoa ou com outro tamanho continua perguntando.
- **A lista vai pelo IRC, o arquivo vai direto.** Olhar a lista não mostra o IP de ninguém; o IP público só vai pra quem recebe um arquivo. Por isso, de fábrica, o dono aprova cada pedido ("[Mandar] [Recusar]" na conversa privada). A opção "Mandar sozinho" avisa disso.
- Quem vê: só quem tem conta registrada (de fábrica; a conta vem do servidor pela tag `account`, o app pede a capacidade `account-tag`) ou todo mundo, e opcionalmente só quem está num canal junto. Só responde na rede do Satirismo.
- MOTD da FServ (no aviso de ligar, no topo da janela de quem visita, na linha de "ligada" e no manual): tudo o que é disponibilizado é responsabilidade de quem compartilha; conteúdo ilícito de qualquer tipo não é aceitável e dá ban imediato do servidor. O mesmo texto vai pro MOTD do servidor (`site/irc/motd-fserv.txt`, ver `site/LANCAMENTO.md`).
- A parede do disco fica no processo principal (`main.js`, `fserv:*`). A página nunca vê o caminho de um arquivo, só o relativo; o caminho da pasta não sai do computador (pra quem visita ela é `/`) e a config salva pela página não consegue trocar a pasta.
  - Recusa `..`, `.`, barra invertida, caminho absoluto, `:` (fluxos do NTFS), nome terminando em ponto ou espaço, nome de aparelho (CON, NUL, COM1...), começando com ponto, mais de 8 níveis.
  - Cada pedaço do caminho é conferido com `lstat`: symlink e junction ficam de fora. No fim, o `realpath` tem que bater exatamente com o caminho montado (pega o nome curto 8.3, tipo `ARQUIV~1`) e ficar dentro da pasta.
  - Oculto e de sistema: o Node não enxerga esses atributos, então o app pergunta pro Windows (`dir /a:h` e `/a:s`, com a pasta no `cwd`, não no comando). Se não der pra perguntar, não lista.
  - Não aceita como pasta um disco inteiro, a pasta do usuário (ou uma que a contenha) nem a pasta de dados do SatirIRC.
  - Arquivo vazio e acima do tamanho máximo (4 GB de fábrica, Opções → FServ) nem aparecem.
- Limites: até 300 itens por pasta, em páginas de 100; 10 LISTA/PEGA por minuto por pessoa e 20 somando todo mundo (passou, fica sem resposta, nem o NEGADO); enquanto manda uma lista pra alguém, os outros levam "ocupada" (a janela tenta de novo sozinha); 3 pedidos esperando por pessoa e 10 no total; 3 envios ao mesmo tempo, 1 por pessoa; pedido sem resposta expira em 10 minutos.
- Por trás: CTCP `SATIRFSERV` em privado (`ui/fserv.js`): `LISTA`, `ITENS`, `PEGA`, `NEGADO`.

### Arquivo no canal: aposentado na 0.2
- Coisa imprópria ficava no `satirismo.org/arq` até alguém perceber. Agora `/enviar` e arrastar arquivo pra janela do canal só explicam o `/direto`; na conversa privada, os dois mandam direto (P2P).
- O `satirismo.org/arq` (`site/irc/arquivos.py`) só aceita **som** (mp3, ogg, opus, wav, m4a, flac; confere os primeiros bytes) até 5 MB, e só serve som: arquivo velho de outro tipo responde 410 e some na faxina. Vale até pra quem ainda usa versão velha.
- Por trás do som: o app pede um EXTJWT pro servidor (prova que você está logado na conta), e o upload sai do processo principal com esse token.
- `/som` com um som seu (de Meus sons), logado no Satirismo: o arquivo sobe uma vez (vale 25 dias) e o link vai escondido na mensagem. Quem não tem o som vê a oferta "um som que você ainda não tem... [▶ Ouvir] [⬇ Baixar pros meus sons]".
- `/semsom` e `/comsom` (precisa ser @): modo +C, o servidor barra os /som do canal. Também no menu Canais.
- Clicar num link de som (`.mp3`, `.ogg`...) desses abre um menu: ouvir aqui, guardar em Meus sons (aí dá pra usar no `/som` e todo mundo que guardou ouve junto) ou abrir no navegador.

### Cor e formatação (igual o mIRC, só que dá pra ver)
- **Na linha do chat:** `\c4` vermelho, `\c4,1` vermelho no fundo preto, `\c` tira a cor, `\b` negrito, `\i` itálico, `\u` sublinhado, `\s` tachado, `\r` inverte, `\o` volta ao normal, `\\` uma barra de verdade. Só letra minúscula vira código (`C:\Windows` fica como está). Uma prévia aparece em cima da caixa enquanto tem código.
- **Atalhos do mIRC:** Ctrl+K (cor, abre a paleta), Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+R, Ctrl+O. Com texto selecionado, embrulham só a seleção.
- **Paleta (Ctrl+K ou `/cores`):** clique = cor da letra, botão direito = fundo, "mais cores" mostra as 16 a 98 do mIRC 7. Fica aberta pra escolher letra, fundo e negrito em seguida (o clique troca a cor do `\c` que está logo antes do cursor); fecha com Esc, clique fora, Enter ou quando você volta a digitar.
- **Minha cor** (Opções → Aparência → Minhas mensagens): cor de letra, fundo e negrito pra tudo o que você escreve na caixa e no /me (macro e alias saem como estão; cor escrita na mensagem ganha).
- Desligando "Cor com barra" (Opções → Aparência → Mensagens), os atalhos põem o caractere invisível de verdade e a barra vira só barra.
- Desenho: cores 0 a 15 por classe (o tema ajusta), 16 a 98 e hex (`\x04`) com a cor exata. Tudo em `ui/formato.js`.

### Assunto do canal
- **Botão direito no título** da janela do canal (ou na linha do assunto) → **Mudar o assunto**. Dois cliques no assunto também. Ou `/assunto`.
- A janela mostra a prévia com as cores, conta as letras (TOPICLEN do servidor) e tem "Apagar o assunto". Sem ser @ num canal +t, o item fica cinza.
- A Central do canal agora edita o assunto sem perder as cores (mostra como `\c4...`).

### Manual (F1)
- **Inglês (desde a 0.2.1):** quem instala com o sistema em outra língua abre o SatirIRC em inglês e entra só no `#satirismo-en`; quem já usava (tem `config.json`) continua em português. Troca em Opções → Conexão → Idioma / Language (reabre o app). O texto em português no código é a chave da tradução: `Tx('texto')`, e o dicionário fica em `ui/lang/en.js` (sem tradução, sai o português). No servidor, o app manda `LANGUAGE en` e os serviços respondem em inglês. Os personagens usam `ui/personagens.en.js`: fala dos vídeos sai em português com legenda cinza, fala escrita pro app sai reescrita em inglês. O manual tem uma edição inglesa própria (`ui/manual.en.js`, mesmos ids) e as Patch Notes em inglês ficam em `ui/notas.en.js`. Pra testar: `SATIRIRC_IDIOMA=en` (ou `pt`) força a língua.
- **Ajuda → Manual do SatirIRC** (F1 ou o `?` da barra): uma wiki com índice, busca (sem acento), links entre as seções e links pra fora (`[texto](https://...)`), na voz do Satirzinho acadêmico. É uma janela de verdade (não trava o chat): minimiza pra um botão na barra de status, maximiza, arrasta e muda de tamanho; no tema Escuro suave ele fica no branco original. Logo depois de "O que é IRC" vêm as **Patch Notes SatirIRC vX** (a versão atual, na voz do Satirzinho dev, com os créditos de quem ajudou) e o arquivo morto das antigas, que saem do `ui/notas.js` (versão nova entra no topo). Tem também a página da instalação artística (o manifesto do site) e os Créditos (Zaro, satirismo.org, zaro.me, @zaro, GitHub, testadores). Cobre conversa, cores, opções, sons, ausente, zoeira, macros, aliases, arquivos (/enviar, /direto e a FServ com a MOTD), NickServ, ChanServ, dono de canal (modos, ban, kick), HostServ, HistServ, Satirzinho, várias redes, atualizador, atalhos, todos os comandos, glossário e "quando dá pau".
- O texto mora em `ui/manual.js` (marcação simples explicada no topo do arquivo). Comando novo = uma linha lá também.

### Bobeiras
- **Ausente:** troca o apelido pra `Fulano|cagando`, `|comendo`, `|zzz`, `|trampo` e outros, e responde PV sozinho. Também fica ausente sozinho depois de X minutos parado.
  - **O meu:** você inventa o apelido (`Fulano|malhando`) e a desculpa ("fui malhar, volto sarado"). Sem acento nem espaço no apelido (rede de fora não aceita), até 12 letras. "Guardar na minha lista" deixa ele na lista das próximas vezes (até 12), com ✕ pra tirar.
  - No Satirismo, quem tem conta registrada **não pode** trocar de apelido, porque o servidor amarra o apelido à conta. Nesse caso fica ausente com o apelido normal.
- **Tocando agora (/np):** lê o que está tocando no Windows (Spotify, navegador, Media Player, etc.).
- **Editor de script (Alt+R):** igual o do mIRC, com as abas Aliases, Macros e Ajuda. Salva tudo junto.
  - **Aliases:** comandos seus, um por linha: `/rs /say aohAOHoahOAHOha` e o `/rs` manda só o texto. `|` (com espaço dos dois lados) separa comandos; `{` e `}` pra vários, um por linha; `;` é comentário. O editor mostra quantos comandos tem e aponta a linha com erro (clicando, vai nela).
  - Variáveis do mIRC: `$1`..`$9`, `$1-`, `$2-3`, `$0`, `$$1` (obrigatório: sem ele não roda e explica), `#$1` (põe o #), `#` sozinho (o canal), `$me`, `$chan`, `$nick`, `$active`, `$network`, `$server`, `$time`, `$date`, `$rand(1,6)`, `$?="pergunta"`, `$+` (cola). Em português também: `$eu`, `$canal`, `$rede`, `$hora`, `$data`, e `$alvo` (pergunta em quem).
  - Alias com nome de tecla vira atalho: `/F5`, `/sF5` (Shift), `/cF5` (Ctrl), `/aF5` (Alt). Vale antes do macro da mesma tecla.
  - Alias com nome de comando de fábrica (`/join`) troca ele; dentro do próprio alias, `/join` é o original (senão nunca acaba), e `/!join` chama o original de qualquer lugar.
  - Sem a barra, só os comandos clássicos do mIRC (`say`, `msg`, `me`, `join`, `part`, `echo`...) valem como comando, pra script colado do mIRC funcionar. O resto vira fala, porque "fala sério" e "dado curioso" são frase, não `/fala` nem `/dado`.
  - `/say` fala o texto como está, `/echo` escreve só na sua tela, `/alias nome comandos` cria ou troca sem abrir o editor e `/alias nome` apaga.
  - Freio: no máximo 40 comandos por vez e 10 aliases um dentro do outro, senão o servidor te chuta por flood (ou o alias que chama alias fica em loop). Quem nunca abriu o editor já tem uns de exemplo (`/kkk`, `/oi`, `/sumir`, `/biscoito`).
- **Meus macros** (aba Macros do editor, ou Alt+M): texto pronto com tecla de atalho.
  - Tecla: clique no campo e aperte. F2 a F12 (com ou sem Shift/Ctrl/Alt) ou Ctrl/Alt + letra ou número. O que já é do app (Ctrl+C, Ctrl+K, Ctrl+1..9, Alt+O...) e Ctrl+Alt (é o AltGr do ABNT2, que faz / e ?) ficam recusados.
  - **Comando** (opcional): o macro também roda com `/nome`.
  - Variáveis: `{alvo}`, `{canal}`, `{eu}`, `{hora}`, `{rede}`.
  - Uma linha por mensagem, e pode ter comandos.
  - **Rodízio:** cada vez que roda, sorteia uma linha só, sem repetir até acabar. O "Bom dia, grupo" (F2) já vem assim.
  - Macro e alias esperam a mensagem de antes sair antes do próximo comando: no "/me vou nessa | /part" o /me chega antes de você sair do canal.
- **Personagens do Satirismo:** clique e o personagem solta uma fala na conversa, sempre numa linha só. Também funciona com `/fala louco`, `/fala paze` e por aí vai.
  - Quem tem mais falas aparece primeiro: o **Tio Zaro** (só versos que existem de verdade nas músicas do Okupe-O-Loop e do Bloco da Bad Vibe) e depois o **Horóscopo Hipster** (assinado pelo Mr. Hipster Místico).
  - O **Satirzinho** escreve em tiopês, e quando copia o tio assina "SATIRZINHO OKUPE!". O **Paçé** às vezes manda um poema, assinado "Pazé em Poesia".
  - O **Çaro** não fala nada, só faz coisas (`* Çaro dá um puxadão no prensadão...`).
  - As falas não se repetem até acabar o saco do personagem.
  - **+ Adicionar fala:** você escreve a frase e o autor e ela vai pra sua coleção pessoal. Se o autor for um personagem da casa, a fala entra junto com as dele; se não, vira um botão novo.
- **ASCII emojis:** kaomojis de uma linha. **+ Adicionar ASCII** guarda os seus e pode criar um comando (`/bravo`) ou ligar numa tecla de F2 a F12.
- Slap com truta, zoação, arco-íris, dado, moeda e bola 8.
- **Aparência (Opções → Aparência):** quatro temas (Claro Windows 95, Escuro suave, Escuro DOS e Monocromático), fonte e tamanho da letra, cor do seu apelido, apelidos coloridos ou de uma cor só, hora com ou sem segundos, ligar/desligar as cores do mIRC e esconder quem entra e sai. O botão Escuro da barra alterna com o último tema escuro usado.
- **Mensagem de saída:** quando você desconecta ou fecha o SatirIRC, deixa uma frase do Satirismo sorteada, sempre terminando em `satirismo.org | SatirIRC`.
- **Configurações do canal** (era "Central do canal"): assunto, modos (+t +n +i +m +s), senha, limite, lista de bans e a caixa do ChanServ (registrar o canal, pegar o @, informações, lista de acessos, @/voz automático).
- **Sons (Opções → Sons):**
  - **Ao conectar:** modem discado de verdade, trompetas, trem ou um clipe do Satirismo ("Oi, eu sou o Satirismo.org! Legal, demais!", "100% Jesus, isso é Chutambô!" e outros). Desliga se você odeia alegria.
  - **Bipe** quando falam seu nome e/ou em privado: Clássico SatirIRC, Iceque, Emiesieni e outros. Você escolhe: canal e privado, só canal ou só privado. Privado que já está aberto na sua frente não bipa, e nada bipa enquanto conecta.
  - **Meus sons:** adicione sons curtos, memes e outros (mp3/wav/ogg, até 5 MB) pra usar no `/som`, no lugar do modem ou do bipe.
- **/som nome [texto]:** igual o mIRC. Toca o som pra você e pra todo mundo no canal que usa SatirIRC e tem o mesmo som. Os clipes do Satirismo já vêm com todo mundo (`/som legal-demais`, `/som chutambo`, `/som bruh`, `/som grilo`, `/som wololo`...). Dá pra desligar os sons dos outros nas opções.

## Pra quem vai mexer no código

```
npm install
npm start
npm run dist
```

`npm run dist` gera em `dist/` o instalador e o portátil do Windows.

`npm run dist:mac` gera os dois zips de Mac, mesmo rodando no Windows. O electron-builder não faz app de Mac fora do Mac, então o `build/montar-mac.py` pega o Electron oficial de Mac (`electron-vX-darwin-arm64.zip` e `-x64.zip`, baixados em `%LOCALAPPDATA%\electron\Cache\mac`) e mexe direto no zip: troca o nome, o ícone e o Info.plist e coloca o código em `Contents/Resources/app`. Assim os symlinks do Electron.framework continuam inteiros. Precisa de Python com Pillow.

Se o `electron-builder` reclamar de "symbolic link" no winCodeSign, extraia `%LOCALAPPDATA%\electron-builder\Cache\winCodeSign\*.7z` para a pasta `winCodeSign-2.6.0` desse cache com o `7za.exe` do `node_modules/7zip-bin`.

### Arquivos
- `main.js`: processo principal. Abre um socket TLS por rede, cuida da config e das senhas cifradas, do "tocando agora" e do tempo ocioso.
- `preload.js`: ponte segura (`window.ponte`).
- `ui/irc.js`: o motor de IRC, que não sabe que tela existe. Tem transporte Electron e WebSocket (para o iOS no futuro).
- `ui/app.js`: janelas, organizador, menus, pop-ups e comandos.
- `ui/estilo.css`: Windows 95 e DOS.
- `ui/macros.js`: as zoeiras prontas.
- `ui/formato.js`: códigos de cor do mIRC (as 99 cores, `\c` ↔ caractere de controle, pedaços pra desenhar). Testa sozinho com `node teste/teste-formato.js`.
- `ui/manual.js`: o Manual (F1), seção por seção.
- `ui/script.js`: o motor dos aliases (lê o texto do editor e troca as variáveis). Testa sozinho com `node teste/teste-script.js`.
- `ui/personagens.js`: as falas dos personagens.
- `ui/som.js`: modem, clipes, bipes sintetizados e os sons do usuário.
- `ui/p2p.js`: o arquivo direto entre dois SatirIRC (WebRTC, combinação por CTCP).
- `ui/fserv.js`: a FServ (lista, pedidos, limites); a leitura da pasta fica no `main.js`.
- `ui/sons/`: o `modem.mp3` (gravação de William Termini, domínio público, do Wikimedia Commons) e os clipes do Satirismo cortados dos vídeos.

### Testes
- `teste/servidor-falso.js` é um Ergo de mentira em 127.0.0.1:16667.
- Os roteiros dirigem o app sozinhos e tiram fotos:

```
node teste/servidor-falso.js
ARQ_CHAVE_ARQUIVO=chave.txt ARQ_PORTA=18099 ARQ_URL=http://127.0.0.1:18099 ARQ_EMISSOR=irc.falso.test STATE_DIRECTORY=pasta-arq python ../site/irc/arquivos.py
SATIRIRC_ARQUIVOS=http://127.0.0.1:18099 SATIRIRC_HOST=127.0.0.1 SATIRIRC_PORTA=16667 SATIRIRC_TLS=0 SATIRIRC_DADOS=pasta-temp SATIRIRC_FOTOS=pasta-fotos SATIRIRC_ROTEIRO=teste/roteiro-dono.js npx electron .
```

- O `chave.txt` tem que conter `chave-de-teste-satirirc-1234567890` (a chave do EXTJWT do servidor falso).
- O servidor falso imita o Ergo depois do `site/update-irc.sh` (logado troca de apelido). `FALSO_AMARRA=1` imita o antigo (apelido amarrado à conta).

- `roteiro-dono.js`: senha errada e certa, `/nick auei` logado, arquivo arrastado pro canal (upload, link, guardar em Meus sons), `/som` com link, oferta de som, `/semsom`, conversa privada no .txt, janelas soltas, os modelos do Organizador, arrastar, redimensionar, minimizar, central do canal, macros, personagens e modo DOS.
- `roteiro-reabrir.js`: roda com a pasta de dados do roteiro-dono e confere se as janelas e a conversa privada guardada voltam.
- No servidor falso, `!botsom arquivo url` no canal faz o Satirzinho falso tocar um som com link (pra testar a oferta).
- `../site/irc/testar-satirzinho.py` testa a moderação do Satirzinho de verdade sem servidor (`python testar-satirzinho.py`).
- Os roteiros confirmam o aviso de 18+ sozinhos (`ajudantes.js`); quem quer testar o aviso põe `window.__testeIdade = true` no começo.
- `roteiro-idade.js`: pasta de dados vazia. Entrar sem marcar a caixa não deixa; o NÃO mostra o xingamento e não marca nada.
- `roteiro-primeira.js`: pasta de dados vazia. Confirma os 18 na mão, confere o aviso na aba Aviso (18+) do Sobre (e que ele saiu do menu Ajuda). Fotografa as janelas da primeira vez e confere que os menus ficam por cima das janelas e que as minimizadas não cobrem a caixa de texto.
- `roteiro-p2p-manda.js` + `roteiro-p2p-recebe.js`: rodam juntos (dois apps, pastas de dados diferentes, `SATIRIRC_RECEBIDOS=pasta` no que recebe). 3 MB direto com sha256 conferido, aviso e recusa de .exe, IP de casa fora da combinação, enxurrada de ofertas, nome invertido, bomba de compressão, intruso, CON.txt, `..\`, arquivo maior que o disco.
- `roteiro-fserv-dono.js` + `roteiro-fserv-visita.js`: rodam juntos (dois apps, pastas de dados diferentes, `SATIRIRC_RECEBIDOS=pasta` na Visita). Antes: `node teste/montar-fserv.js <base>`, que cria `<base>/compartilhada` (com oculto, pasta de sistema, junction pra `<base>/fora`, `.escondido`, vazio, .exe e um arquivo grande) e imprime o caminho; esse caminho vai em `SATIRIRC_TESTE_FSERV_PASTA` **nos dois** apps. Desligada de fábrica, aviso com MOTD e "entendi" obrigatório, a parede do disco (`..`, junction, oculto, sistema, CON, `:`, 8 níveis...), sem conta barrado e com conta (registrando no meio) liberado, MOTD na janela de quem visita, subpasta, pedido aprovado chegando sozinho com sha256, programa com aviso dos dois lados e recusado, nada com o caminho da pasta saindo pro IRC, oferta não pedida perguntando, só quem está no canal, pedidos por pessoa, enxurrada (por pessoa e no total), "ocupada" e desligar recusando os pendentes. Reinicie o servidor falso entre rodadas (ele lembra a conta da Visita).
- `roteiro-novato.js`: ausente com troca de apelido, registro, reconexão logada e ausente logado.
- `roteiro-atualizar.js`: `teste/site-falso-atualizacao.py <pasta> 18777` servindo um `SatirIRC-Instalar-9.9z.exe` qualquer + `SatirIRC-novidades-9.9z.txt`, e o app com `SATIRIRC_SITE=http://127.0.0.1:18777 SATIRIRC_TIPO=win SATIRIRC_ATUALIZAR_SECO=1 SATIRIRC_ATUALIZAR_ESPERA_MS=3000`. Aviso sozinho, novidades, pular, procurar na mão, download pela trava e SHA conferido. Com `MENTIR_SHA=1` no site e `SATIRIRC_TESTE_ESPERA_ERRO=1` no app: recusa o arquivo.
- `roteiro-atualizar-e2e.js`: o de verdade, com dois portáteis de teste (`npx electron-builder --win portable -c.directories.output=X -c.extraMetadata.versaoExibida=0.0a -c.portable.artifactName=SatirIRC-Portatil-0.0a.exe`, idem 0.0b). Roda o 0.0a com o site falso servindo o 0.0b: ele baixa, fecha, se troca e o 0.0b abre sozinho e tira a foto `atualizado-0_0b`.
- `roteiro-bandeja.js`: servidor falso, pasta de dados vazia. O X esconde sem desconectar, avisa uma vez, recado põe a bolinha, abrir tira, a opção desliga e o Arquivo → Sair sai de verdade (com QUIT).
- `roteiro-preso.js`: servidor falso com `FALSO_AMARRA=1`. Conta presa ao próprio apelido (always-on): o `/nick` explica em português e ensina o `/msg NickServ SET always-on false`.
- `roteiro-opcoes-visual.js`: pasta de dados já configurada, sem servidor (`SATIRIRC_PORTA=1`). Abre cada página de Opções (FServ incluída) em cada tema e confere que nada transborda de lado (a página Sons cortada no DOS).
- `roteiro-novidades.js`: servidor falso + `python ../site/feedback/feedback.py` local (`FB_PORTA=18921 FB_EMISSOR=irc.falso.test FB_CHAVE_JWT_ARQUIVO=chave.txt FB_CHAVE_ADMIN_ARQUIVO=admin.txt STATE_DIRECTORY=pasta`) e o app com `SATIRIRC_SITE=http://127.0.0.1:18921`. Fundo claro/escuro trocando a cor da letra, ausente inventado (guardar, ✕, voltar na hora), janela de P2P que não passou, e Feedback com print chegando com a conta verificada.
- `../site/feedback/testar-feedback.py`: o serviço de feedback sozinho (conta verificada, anexo proibido, página só com a chave, script injetado, limite por IP).
- `roteiro-historico.js`: servidor falso (tem `#historia` e `#historia2` com 15 mensagens velhas). Últimas 10, /me velho, CTCP velho ignorado, sem não lida, sair e voltar sem repetir, opção "nada".
- `roteiro-scripts.js`: servidor falso e pasta de dados já configurada. Editor de script (Alt+R e Alt+M), erro apontado na linha, `/rs`, `$1`, `$$1`, `#$1`, alias que troca o `/join`, `/!join`, `/F7` e `/cF8` como tecla, bloco `{ }`, loop parado, `$?`, `/alias`, macro com Ctrl+Shift+Y e comando, teclas recusadas, e o /me saindo antes do /part.
- `roteiro-cores.js`: servidor falso e pasta de dados já configurada. `\c4,3 \b \i \u \s \o` virando código, `\\`, cor 52, paleta do Ctrl+K (letra e fundo), dois dígitos, seleção + Ctrl+B, minha cor (e alias sem ela), botão direito no título → Mudar o assunto com cor, dois cliques no assunto, manual (F1, links, busca, tabela de cores, nenhuma marcação crua), opção desligada, fotos no claro e no DOS.
- `roteiro-real.js`: servidor de verdade, sem registrar nada.
- `roteiro-redes.js`: Satirismo e BrasIRC ao mesmo tempo.

Reinicie o servidor falso entre rodadas do `roteiro-novato`, porque ele lembra as contas criadas.

## iOS

O motor (`ui/irc.js`) já fala WebSocket. O caminho mais barato é uma versão web/PWA em `segredo.satirismo.org`, que o iPhone instala pela opção "Adicionar à Tela de Início". O Ergo precisa ter o listener WebSocket ligado. Um app de verdade na App Store exige conta de desenvolvedor da Apple (US$ 99 por ano) e passar pela revisão deles.

## Pra depois
- Tema RastaScript (verde, amarelo e vermelho), guardado para uma próxima versão.
- Envio de arquivos (DCC ou link).
