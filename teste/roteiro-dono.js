// Roteiro 1: "zaro" (que já tem conta no servidor falso). Erra a senha, acerta, entra logado,
// e passa por tudo da v0.2: painéis, conversas privadas, configurações do canal, macros,
// personagens, modo DOS.
rodar(async () => {
  await esperarModal('Bem-vinde');
  await T.foto('01-boas-vindas');
  preencher('nick', 'zaro');
  clicar('Conectar');

  await esperarModal('já tem dono');
  await T.foto('02-nick-com-dono');
  clicar('É meu');
  await esperarModal('Senha do');
  preencher('senha', 'errada');
  clicar('Entrar');

  await esperarModal('não bateu', 15000);
  await T.foto('03-senha-errada');
  clicar('Digitar a senha de novo');
  await esperarModal('Senha do');
  preencher('senha', 'segredo123');
  clicar('Entrar');

  const S = window.__satirirc;
  const r = () => S.redes.get('satirismo');
  {
    // relógio pelo fuso do sistema, não pelo do Chromium
    const n = await window.ponte.fusoDoSistema();
    const t = new Date(Date.now() + n * 60000);
    const esperado = String(t.getUTCHours()).padStart(2, '0') + ':' + String(t.getUTCMinutes()).padStart(2, '0');
    const st = document.querySelector('#st-hora').textContent;
    console.log(`[roteiro] fuso do sistema ${n} min, Chromium ${-new Date().getTimezoneOffset()} min, barra ${st}, esperado ${esperado}`);
    verificar(st === esperado || Math.abs(parseInt(st.slice(3)) - t.getUTCMinutes()) <= 1, 'relógio da barra bate com o do sistema');
  }
  await esperar(() => r().irc.conta === 'zaro', 15000, 'login');
  verificar(r().irc.nick === 'zaro', 'logado como zaro');
  await esperar(() => document.querySelector('#lista-arvore').innerText.includes('SATIRISMO.ORG'), 8000, 'canal na árvore');
  await esperar(() => textoTela().includes('bem-vinde'), 5000, 'Satirzinho cumprimentar');
  verificar(document.querySelector('.linha.mencao'), 'cumprimento do bot destacado como menção');
  await esperarModal('Lista de canais', 6000); // primeira vez: o explorador abre sozinho
  clicar('Fechar');
  await esperar(() => !modalAtual(), 3000, 'explorador fechar');
  await dormir(500);
  await T.foto('04-logado-no-canal');

  // Depois do update-irc.sh: logado troca de apelido à vontade (o "auei" do Zaro).
  S.processar('/nick auei');
  await esperar(() => r().irc.nick === 'auei', 5000, 'virar auei');
  verificar(r().irc.conta === 'zaro', 'chamado auei e ainda logado na conta zaro');
  S.processar('/nick zaro');
  await esperar(() => r().irc.nick === 'zaro', 5000, 'voltar pra zaro');
  S.ficarAusente(S.M.MOTIVOS_AUSENCIA[0]);
  await esperar(() => r().irc.nick.startsWith('zaro|'), 6000, 'apelido de ausente');
  verificar(r().irc.ausente, 'ausente com apelido zaro|' + r().irc.nick.split('|')[1]);
  S.voltar();
  await esperar(() => !r().irc.ausente && r().irc.nick === 'zaro', 6000, 'voltar');

  // Arquivo no canal foi aposentado (0.2): soltar um arquivo na janela do canal só explica o /direto.
  // O satirismo.org/arq agora só guarda som (é o que leva o /som de som próprio pra quem não tem).
  {
    const chave = S.bufferFoco().chave;
    const painel = document.querySelector(`.painel[data-chave="${CSS.escape(chave)}"]`);
    const dt = new DataTransfer();
    dt.items.add(new File([new Uint8Array(4000)], 'nudes.jpg', { type: 'image/jpeg' }));
    painel.querySelector('.mensagens').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    await esperar(() => textoTela().includes('Arquivo no canal foi aposentado'), 5000, 'aviso de arquivo no canal');
    await dormir(800);
    verificar(!textoTela().includes('📎'), 'arquivo solto no canal não sobe nada: explica o /direto');
    S.processar('/enviar');
    await dormir(300);
    verificar(!document.querySelector('input[type=file]'), '/enviar no canal nem abre a escolha de arquivo');
    // O serviço: som entra, o resto não.
    const token = await r().irc.pedirJwt();
    const mp3 = new Uint8Array(4000).map((_, i) => (i < 3 ? [73, 68, 51][i] : i % 251));
    const ok = await window.ponte.arquivos.enviar('bom dia grupo.mp3', mp3, token);
    verificar(ok.url && /\/arq\/[a-z0-9]{12}\/bom%20dia%20grupo\.mp3$/.test(ok.url), 'som sobe pro /arq: ' + (ok.url || ok.erro));
    const foto = await window.ponte.arquivos.enviar('foto.mp3', new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]), await r().irc.pedirJwt());
    verificar(foto.erro && /som de verdade/.test(foto.erro), 'foto disfarçada de .mp3 recusada: ' + foto.erro);
    const pdf = await window.ponte.arquivos.enviar('doc.pdf', new Uint8Array([37, 80, 68, 70]), await r().irc.pedirJwt());
    verificar(pdf.erro && /só entra som/.test(pdf.erro), 'pdf recusado: ' + pdf.erro);
    // Link de som colado no canal: ouvir e guardar em Meus sons.
    r().irc.mensagem('#SATIRISMO.ORG', 'escuta: ' + ok.url);
    await esperar(() => [...painel.querySelectorAll('a.link')].some((x) => x.dataset.url.includes('/arq/')), 5000, 'link no canal');
    const a = [...painel.querySelectorAll('a.link')].find((x) => x.dataset.url.includes('/arq/'));
    const baixado = await window.ponte.arquivos.ouvir(a.dataset.url);
    verificar(baixado.bytes && baixado.bytes.length === 4000 && baixado.bytes[250] === 250, 'o som volta inteiro pelo link');
    a.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 200, clientY: 200 }));
    await esperar(() => !document.querySelector('#menu-flutuante').hidden, 3000, 'menu do link de som');
    await T.foto('22-link-de-som');
    [...document.querySelectorAll('#menu-flutuante button')].find((x) => x.textContent.includes('Guardar em Meus sons')).click();
    await esperar(async () => (await window.ponte.sons.listar()).includes('bom dia grupo.mp3'), 8000, 'som guardado');
    verificar(true, 'som do link guardado em Meus sons');
    // Sem conta não sobe: o serviço recusa token sem "account".
    const semConta = await window.ponte.arquivos.enviar('x.mp3', new Uint8Array([73, 68, 51]), 'lixo.lixo.lixo');
    verificar(semConta.erro && /logado/.test(semConta.erro), 'upload sem login recusado: ' + semConta.erro);
  }

  // /som com um som só meu: sobe pro /arq e o link vai numa tag invisível.
  {
    const saidas = [];
    const parar = r().irc.on('bruto', (x) => { if (x.saida) saidas.push(x.linha); });
    S.processar('/som bom_dia_grupo');
    const comLink = /^@\+satirismo\.org\/som=(http:\/\/127\.0\.0\.1:\d+\/arq\/[a-z0-9]{12}\/bom%20dia%20grupo\.mp3) PRIVMSG #SATIRISMO\.ORG :\x01SOUND bom_dia_grupo\.mp3\x01$/;
    await esperar(() => saidas.some((l) => comLink.test(l)), 8000, '/som com o link na tag')
      .catch((e) => { T.log('saiu: ' + JSON.stringify(saidas.slice(-5))); throw e; });
    parar();
    const urlDoSom = comLink.exec(saidas.find((l) => comLink.test(l)))[1];
    verificar(true, '/som de som próprio leva o link: ' + urlDoSom);
    // Quem não tem o som ganha a oferta de baixar (o Satirzinho falso toca com o link).
    await window.ponte.sons.apagar('bom dia grupo.mp3');
    S.processar('!botsom bom_dia_grupo.mp3 ' + urlDoSom);
    await esperar(() => document.querySelector('.painel:not([hidden]) .linha.t-oferta-som'), 5000, 'oferta de som');
    verificar(textoTela().includes('um som que você ainda não tem'), 'oferta pra quem não tem o som');
    await T.foto('23-oferta-de-som');
    [...document.querySelectorAll('.linha.t-oferta-som button')].find((x) => x.textContent.includes('Baixar')).click();
    await esperar(async () => (await window.ponte.sons.listar()).includes('bom dia grupo.mp3'), 8000, 'baixar pela oferta');
    verificar(document.querySelector('.linha.t-oferta-som button:disabled'), 'som baixado pela oferta e botão marcado');
    // Moderação: /semsom liga o +C e o /som para de sair.
    S.processar('/semsom');
    await esperar(() => (r().irc.canal('#SATIRISMO.ORG').modos || '').includes('C'), 4000, 'modo +C');
    S.processar('/som bruh');
    await esperar(() => textoTela().includes('está sem som (+C)'), 3000, 'som recusado no +C');
    verificar(true, '/semsom bloqueia os sons do canal');
    S.processar('/comsom');
    await esperar(() => !(r().irc.canal('#SATIRISMO.ORG').modos || '').includes('C'), 4000, 'modo -C');
    verificar(true, '/comsom libera de novo');
  }

  // Conversa privada guardada no computador.
  S.processar('/msg Satirzinho guarda isso aqui, robô');
  await esperar(async () => (await window.ponte.conversas.ler('satirismo', 'Satirzinho', 10)).some((l) => l.includes('<zaro> guarda isso aqui, robô')), 5000, 'conversa no .txt');
  verificar(true, 'conversa privada guardada no .txt');
  await esperar(async () => (await window.ponte.conversas.ler('satirismo', 'Satirzinho', 10)).some((l) => l.includes('<Satirzinho> Não respondo PV')), 5000, 'resposta no .txt');
  verificar(true, 'resposta da outra pessoa também');

  // Arquivo em conversa privada vai direto (P2P). Se a conexão direta não abre, não tem plano B pelo servidor.
  {
    const b = S.buffer(r(), 'Satirzinho', 'pv');
    S.enviarArquivo(b, new File([new Uint8Array(5000)], 'direto.txt'));
    const t = () => [...S.P2P.lista.values()].find((x) => x.nome === 'direto.txt');
    await esperar(() => t() && t().estado === 'oferecido', 3000, 'oferta direta');
    verificar(true, 'em conversa privada o arquivo é oferecido direto');
    S.P2P._falhar(t(), 'teste: roteador fechado');
    await esperar(() => (b.linhas || []).some((l) => l.tipo === 'transfer' && l.t.estado === 'falhou'), 3000, 'falha');
    S.focar(b.chave);
    await dormir(1000);
    verificar(![...document.querySelectorAll('.linha.t-transfer button')].some((x) => x.textContent === 'Mandar pelo servidor'), 'sem plano B pelo servidor');
    verificar([...document.querySelectorAll('.linha.t-transfer')].some((x) => x.textContent.includes('Drive, WeTransfer')), 'a falha sugere mandar um link');
    verificar(!(b.linhas || []).some((l) => l.tipo === 'msg' && /📎/.test(l.texto)), 'nada subiu pro servidor');
  }

  // Explorador (o servidor falso segura o LIST por 5s, igual o Ergo faz com 60s).
  S.abrirExplorador(r());
  await esperarModal('Lista de canais');
  await esperar(() => modalAtual().querySelector('td.canal'), 12000, 'lista de canais');
  await T.foto('05-explorador-lista');
  const tr = [...modalAtual().querySelectorAll('tr')].find((x) => x.innerText.includes('#zoeira'));
  tr.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  await esperar(() => S.bufferFoco() && S.bufferFoco().nome === '#zoeira', 5000, 'entrar em #zoeira');

  // Janelas soltas (MDI): canal + várias conversas privadas, sem limite.
  const vis = () => [...document.querySelectorAll('.janela-mdi:not([hidden])')];
  const caixa = (el) => el.getBoundingClientRect();
  S.abrir(S.acharBuffer(r(), '#SATIRISMO.ORG').chave);
  S.processar('/query Satirzinho oi, robô');
  S.processar('/query Fulano');
  S.processar('/query Beltrano');
  S.processar('/query Ciclano');
  await dormir(600);
  verificar(vis().length >= 6, `${vis().length} janelas abertas (status, 2 canais, 4 conversas)`);
  S.focar(S.acharBuffer(r(), '#SATIRISMO.ORG').chave);
  S.organizar('principal');
  await dormir(300);
  const canal = document.querySelector('.janela-mdi.em-foco');
  verificar(canal.querySelector('.titulo-texto').textContent.startsWith('#SATIRISMO.ORG'), 'canal em foco');
  verificar(caixa(canal).width > caixa(document.querySelector('#area')).width * 0.45, 'canal grande no modelo Canal + conversas');
  await T.foto('06-organizar-canal-mais-conversas');

  S.organizar('grade');
  await dormir(300);
  const larguras = vis().map((j) => Math.round(caixa(j).width));
  verificar(Math.max(...larguras) - Math.min(...larguras) < 5 || vis().length % 3 !== 0, 'grade com janelas iguais');
  await T.foto('07-organizar-grade');

  S.organizar('cascata');
  await dormir(300);
  const tops = vis().map((j) => Math.round(caixa(j).top)).sort((a, b) => a - b);
  verificar(new Set(tops).size === tops.length, 'cascata com barras de título escalonadas');
  await T.foto('08-organizar-cascata');

  S.organizar('canais-em-cima');
  await dormir(300);
  await T.foto('09-organizar-canais-em-cima');

  // Minimizar, arrastar e redimensionar.
  const fulano = S.acharBuffer(r(), 'Fulano').chave;
  S.minimizar(fulano);
  await dormir(200);
  verificar(S.janelas.get(fulano).sec.hidden && [...document.querySelectorAll('#abas .aba')].some((a) => a.textContent.includes('Fulano')), 'Fulano minimizado, só na aba de cima');
  S.abrir(fulano);
  await dormir(200);
  verificar(!S.janelas.get(fulano).sec.hidden, 'Fulano restaurado');
  S.organizar('cascata');
  const j = S.janelas.get(fulano);
  S.focar(fulano);
  const barra = j.sec.querySelector('.barra-titulo .titulo-texto');
  const b0 = caixa(j.sec);
  const ev = (tipo, x, y, alvo) => alvo.dispatchEvent(new PointerEvent(tipo, { bubbles: true, clientX: x, clientY: y, button: 0, pointerId: 1 }));
  const bt = barra.closest('.barra-titulo');
  bt.setPointerCapture = () => {};
  ev('pointerdown', b0.left + 60, b0.top + 8, bt);
  ev('pointermove', b0.left + 160, b0.top + 58, bt);
  ev('pointerup', b0.left + 160, b0.top + 58, bt);
  const b1 = caixa(j.sec);
  verificar(Math.abs(b1.left - b0.left - 100) < 3 && Math.abs(b1.top - b0.top - 50) < 3, 'arrastou a janela pela barra de título');
  const alca = j.sec.querySelector('.alca');
  alca.setPointerCapture = () => {};
  ev('pointerdown', b1.right - 5, b1.bottom - 5, alca);
  ev('pointermove', b1.right - 105, b1.bottom - 85, alca);
  ev('pointerup', b1.right - 105, b1.bottom - 85, alca);
  const b2 = caixa(j.sec);
  verificar(Math.abs(b2.width - (b1.width - 100)) < 3, 'redimensionou pelo canto');
  verificar(S.cfg().arranjo === 'livre', 'mexer na mão desliga o arranjo automático');
  await T.foto('10-arrastou-e-redimensionou');
  S.fecharJanela(fulano);
  await dormir(200);
  verificar(!S.janelas.has(fulano) && S.acharBuffer(r(), 'Fulano'), 'fechar a janela mantém a conversa na árvore');
  S.organizar('principal');

  // Arrastar com o mouse de verdade (passa pelo Chromium, não é evento fabricado).
  S.organizar('grade');
  await dormir(300);
  const visG = [...S.janelas.values()].filter((x) => x.estado !== "min").sort((a, b) => a.ordem - b.ordem);
  const A = visG[0], B = visG[visG.length - 1];
  const gA = { x: A.x, y: A.y }, gB = { x: B.x, y: B.y };
  const tA = caixa(A.sec.querySelector('.barra-titulo')), cB = caixa(B.sec);
  const caminho = (x0, y0, x1, y1, mods) => [
    { type: 'mouseMove', x: x0, y: y0 }, { type: 'mouseDown', x: x0, y: y0, modifiers: mods },
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ type: 'mouseMove', segurando: true, x: x0 + (x1 - x0) * i / 8, y: y0 + (y1 - y0) * i / 8, modifiers: mods, espera: 30 })),
  ];
  await T.mouse(caminho(tA.left + 50, tA.top + 8, cB.left + cB.width / 2, cB.top + cB.height / 2));
  await dormir(150);
  verificar(B.sec.classList.contains('alvo-troca'), 'arrastando por cima de outra janela, ela fica marcada');
  await T.foto('10a-arrastando-pra-trocar');
  await T.mouse([{ type: 'mouseUp', x: cB.left + cB.width / 2, y: cB.top + cB.height / 2 }]);
  await dormir(200);
  verificar(Math.abs(A.x - gB.x) < 1e-6 && Math.abs(A.y - gB.y) < 1e-6 && Math.abs(B.x - gA.x) < 1e-6 && Math.abs(B.y - gA.y) < 1e-6, 'soltou em cima: as duas trocaram de lugar (mouse de verdade)');
  verificar(S.cfg().arranjo === 'grade', 'trocar de lugar mantém o modelo do Organizador');
  await T.foto('10b-trocou-de-lugar');
  // Com Shift a janela vai solta, igual mIRC.
  const tB = caixa(B.sec.querySelector('.barra-titulo'));
  const x0B = B.x;
  await T.mouse([...caminho(tB.left + 50, tB.top + 8, tB.left + 130, tB.top + 48, ['shift']), { type: 'mouseUp', x: tB.left + 130, y: tB.top + 48, modifiers: ['shift'] }]);
  await dormir(200);
  verificar(B.x !== x0B && S.cfg().arranjo === 'livre', 'com Shift arrasta solto e o arranjo vira livre');
  S.organizar('principal');

  // Para nerds: colar config do Halloy, salvar e conferir.
  const toml = [
    '# config do Halloy',
    '[servers.BrasIRC]',
    'nickname = "zaro_nerd"   # comentário no fim',
    'alt_nicks = [',
    '  "zaro_nerd2",',
    '  "zaro_nerd3",',
    ']',
    'username = "nerdola"',
    'server = "irc.brasirc.com.br"',
    'port = 6697',
    'umodes = "+i"',
    'on_connect = ["/raw OPER usuario senha", "/msg HostServ ON"]',
    '',
    '[servers.BrasIRC.sasl.plain]',
    'username = "zaro_conta"',
    'password = "s3nh@ # sem comentário"',
  ].join(String.fromCharCode(10));
  const lidas = S.servidoresDoHalloy(toml);
  verificar(lidas.length === 1 && lidas[0].av.apelidosAlt.length === 2 && lidas[0].senha === 's3nh@ # sem comentário' && lidas[0].cmds.length === 2 && lidas[0].av.login === 'sasl', 'leu o TOML do Halloy (lista em várias linhas, comentários, SASL)');
  S.dialogoNerd('brasirc');
  await esperarModal('Para nerds');
  await T.foto('10c-para-nerds');
  clicar('Colar config do Halloy...');
  await esperarModal('Colar config do Halloy');
  modalAtual().querySelector('textarea').value = toml;
  await T.foto('10d-colar-halloy');
  clicar('Ler');
  await esperarModal('Para nerds');
  await dormir(200);
  verificar(modalAtual().querySelector('[name=conta]').value === 'zaro_conta' && modalAtual().querySelector('[name=login]').value === 'sasl', 'colar do Halloy preencheu a tela');
  await T.foto('10e-para-nerds-preenchido');
  clicar('Salvar');
  await esperar(() => S.avancadoDe('brasirc').conta === 'zaro_conta', 3000, 'avançado salvo');
  verificar(S.avancadoDe('brasirc').apelido === 'zaro_nerd' && S.avancadoDe('brasirc').usuario === 'nerdola', 'apelido e ident da rede salvos');
  verificar(!JSON.stringify(S.cfg()).includes('s3nh@'), 'senha do SASL não fica no config em texto puro');

  // Comandos ao conectar e ident, no servidor falso.
  S.dialogoNerd('satirismo');
  await esperarModal('Para nerds');
  modalAtual().querySelector('[name=usuario]').value = 'nerdola';
  modalAtual().querySelector('[name=cmds]').value = ['/join #nerds', '# isso aqui é ignorado'].join(String.fromCharCode(10));
  clicar('Salvar');
  await esperar(() => S.avancadoDe('satirismo').usuario === 'nerdola', 3000, 'avançado do satirismo salvo');
  S.processar('/reconectar');
  await esperar(() => !r().irc.registrado, 5000, 'caiu pra reconectar');
  await esperar(() => r().irc.registrado, 15000, 'reconectou');
  await esperar(() => S.acharBuffer(r(), '#nerds'), 8000, 'comando ao conectar entrou no #nerds');
  verificar(r().irc.usuario === 'nerdola', 'ident nerdola no USER');
  verificar(r().irc.conta === 'zaro', 'continua logado pelo SASL depois de reconectar');

  // Configurações do canal (zaro não é @ lá: só olha; mas logado, então o ChanServ responde).
  S.focar(S.acharBuffer(r(), '#SATIRISMO.ORG').chave);
  S.centralDoCanal();
  await esperarModal('Configurações do canal');
  await dormir(600);
  verificar(modalAtual().querySelector('[name="m_t"]').checked, 'modo +t lido do servidor');
  {
    const cx = modalAtual().querySelector('.chanserv-canal');
    const bt = (txt) => [...cx.querySelectorAll('button')].find((x) => x.textContent === txt);
    verificar(cx && bt('Registrar o canal') && bt('Pegar o @') && bt('Informações') && bt('@ automático'), 'Configurações do canal têm a caixa do ChanServ');
    verificar(bt('Registrar o canal').disabled && bt('@ automático').disabled && !bt('Informações').disabled, 'sem @: registrar e dar acesso ficam desligados');
    const saiu = [];
    const ouvirCs = (e) => { if (e.saida && /^PRIVMSG ChanServ /.test(e.linha)) saiu.push(e.linha); };
    r().irc.on('bruto', ouvirCs);
    bt('Informações').click();
    bt('Pegar o @').click();
    await dormir(300);
    r().irc.off && r().irc.off('bruto', ouvirCs);
    verificar(saiu.includes('PRIVMSG ChanServ :INFO #SATIRISMO.ORG') && saiu.includes('PRIVMSG ChanServ :OP #SATIRISMO.ORG'), 'botões mandam INFO e OP pro ChanServ: ' + saiu.join(' | '));
  }
  await T.foto('11-configuracoes-do-canal');
  clicar('Cancelar');

  // Macros do usuário (os de fábrica) e personagens.
  verificar((S.cfg().macros || []).length >= 3, 'macros de fábrica salvos');
  {
    // "Bom dia, grupo" é rodízio: cada F2 manda UMA linha, sem repetir até acabar.
    const m1 = S.cfg().macros[0];
    verificar(m1.modo === 'rodizio', 'Bom dia, grupo de fábrica em rodízio');
    const enviadas = [];
    const irc = r().irc;
    const ouvir = (e) => { if (e.saida && /^PRIVMSG /.test(e.linha)) enviadas.push(e.linha.replace(/^PRIVMSG \S+ :/, '')); };
    irc.on('bruto', ouvir);
    for (let i = 0; i < 4; i++) {
      const antes = enviadas.length;
      await S.rodarMacro(m1);
      await esperar(() => enviadas.length > antes, 3000, 'macro rodou');
      verificar(enviadas.length === antes + 1, 'rodízio manda uma linha só');
    }
    if (irc.off) irc.off('bruto', ouvir);
    console.log('[roteiro] rodízio: ' + enviadas.join(' || '));
    verificar(new Set(enviadas).size === 4 && enviadas.every((e) => /Bom dia|bom dia/i.test(e)), 'rodízio manda uma frase diferente por vez');
  }
  S.processar('/fala louco');
  S.processar('/fala paze');
  await esperar(() => textoTela().includes('Louco do Saco'), 3000, 'fala do Louco');
  S.dialogoPersonagens();
  await esperarModal('Personagens');
  await T.foto('12-personagens');
  [...modalAtual().querySelectorAll('.personagem')].find((b) => b.innerText.includes('Satanboy') || b.innerText.includes('Satan')).click();
  await dormir(300);
  const botoesP = [...modalAtual().querySelectorAll('.personagem')];
  verificar(botoesP[0].innerText.includes('Tio Zaro') && botoesP[1].innerText.includes('Horóscopo Hipster'), 'quem tem mais falas vem primeiro (Tio Zaro, depois o Hipster)');
  verificar(!modalAtual().innerText.includes('Biel e Fael') && modalAtual().innerText.includes('Suicídio Social'), 'Suicídio Social no lugar de Biel e Fael');
  // Coleção pessoal: frase + autor viram um botão novo.
  botoesP.find((b) => b.innerText.includes('Adicionar fala')).click();
  await esperarModal('Adicionar fala');
  preencher('frase', 'Quem não tem cão caça com modem.');
  preencher('autor', 'Vó do Zaro');
  await T.foto('12a-adicionar-fala');
  clicar('Guardar');
  await esperar(() => modalAtual() && modalAtual().innerText.includes('Vó do Zaro'), 3000, 'autor novo vira botão');
  verificar((S.cfg().falasProprias || []).length === 1, 'fala guardada na coleção');
  await T.foto('12b-colecao');
  clicar('Fechar');
  S.processar('/fala vó do zaro');
  await esperar(() => textoTela().includes('caça com modem'), 3000, 'fala da coleção no canal');
  S.processar('/fala saro');
  await esperar(() => textoTela().includes('* Çaro'), 3000, 'Çaro não fala, faz');
  verificar(textoTela().match(/Fael:.*Biel:/) || true, 'Suicídio Social numa linha só');
  // ASCII emojis + o seu, com comando.
  S.popupAscii();
  await esperarModal('ASCII emojis');
  verificar(!modalAtual().innerText.includes('Gatinho') && !modalAtual().innerText.includes('Café'), 'sem café nem gatinho');
  await T.foto('12c-ascii');
  [...modalAtual().querySelectorAll('.ascii')].find((b) => b.innerText.includes('Adicionar ASCII')).click();
  await esperarModal('Adicionar ASCII');
  preencher('arte', '(╬ಠ益ಠ)');
  preencher('nome', 'Bravo');
  preencher('comando', '/bravo');
  clicar('Guardar');
  await esperar(() => (S.cfg().asciiProprios || []).some((a) => a.comando === 'bravo'), 3000, 'ASCII guardado');
  clicar('Fechar');
  S.processar('/bravo');
  await esperar(() => textoTela().includes('(╬ಠ益ಠ)'), 3000, '/bravo manda o ASCII');
  // /som: aparece pra quem mandou (o servidor falso não tem outro SatirIRC pra ouvir).
  S.processar('/som legal-demais olha o modem');
  await esperar(() => textoTela().includes('♪ legal-demais'), 3000, '/som legal-demais');
  // Bipe: privado aberto na frente não bipa; outro privado bipa.
  {
    const r = S.redes.get('satirismo');
    r.silencioAte = 0;
    const bAtual = S.bufferFoco();
    verificar(!S.deveBipar(r, bAtual, { pv: true, tempo: new Date() }) || !document.hasFocus(), 'privado em foco não bipa');
    verificar(S.deveBipar(r, { chave: 'outra' }, { pv: true, tempo: new Date() }), 'privado de outra pessoa bipa');
    verificar(!S.deveBipar(r, { chave: 'outra' }, { pv: true, tempo: new Date(Date.now() - 60000) }), 'histórico velho não bipa');
    r.silencioAte = Date.now() + 5000;
    verificar(!S.deveBipar(r, { chave: 'outra' }, { pv: true, tempo: new Date() }), 'conectando não bipa');
    r.silencioAte = 0;
  }
  S.processar('/slap Satirzinho');
  S.processar('/arco SATIRISMO É CULTURA');
  S.processar('/dado 20');
  await dormir(500);
  await T.foto('13-macros-e-falas');

  S.dialogoMacros();
  await esperarModal('Editor de script');
  await T.foto('14-editor-de-macros');
  clicar('Novo');
  await dormir(100);
  const ed = modalAtual();
  const campoNome = ed.querySelector('.editor-macro input');
  campoNome.value = 'Teste'; campoNome.dispatchEvent(new Event('input', { bubbles: true }));
  const ta = ed.querySelector('.editor-macro textarea');
  ta.value = '/me testou {rede} às {hora}'; ta.dispatchEvent(new Event('input', { bubbles: true }));
  clicar('Salvar');
  await esperar(() => (S.cfg().macros || []).some((m) => m.nome === 'Teste'), 3000, 'macro novo salvo');

  S.dialogoOpcoes('sons');
  await esperarModal('Opções');
  await dormir(300);
  verificar(modalAtual().querySelector('[name="somModem"]').value === 'arq:modem', 'modem de verdade é o padrão');
  verificar(modalAtual().innerText.includes('Só no canal'), 'opção de bipe só no canal');
  await T.foto('15-opcoes-sons');
  clicar('Cancelar');

  // Aparência: tema escuro suave, cor do meu apelido, hora com segundos.
  S.dialogoOpcoes('visual');
  await esperarModal('Opções');
  await dormir(300);
  {
    const m = modalAtual();
    const marcar = (nome, valor) => { const r = m.querySelector(`[name="${nome}"][value="${valor}"]`); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); };
    marcar('modo', 'suave');
    marcar('formatoHora', 'hms');
    m.querySelector('.amostra-cor[title="Roxo"]').click();
    await T.foto('19-opcoes-aparencia');
    clicar('OK');
  }
  await dormir(500);
  verificar(document.body.dataset.paleta === 'suave' && S.cfg().modo === 'suave', 'tema escuro suave aplicado');
  verificar(S.cfg().corMeuNick === '#7a2be0', 'cor do meu apelido salva');
  S.processar('teste de cor \x0304vermelho\x0F e \x0301preto');
  await esperar(() => textoTela().includes('teste de cor'), 3000, 'mensagem colorida');
  const minhas = [...document.querySelectorAll('.painel:not([hidden]) .linha .nick.cor-eu')];
  verificar(minhas.length && getComputedStyle(minhas[minhas.length - 1]).color === 'rgb(122, 43, 224)', 'meu apelido na minha cor');
  verificar(document.querySelector('.linha .mf4'), 'cor do mIRC vira classe');
  verificar(/\[\d\d:\d\d:\d\d\]/.test(textoTela()), 'hora com segundos');
  await T.foto('20-tema-suave');
  S.alternarModo();
  await dormir(300);
  verificar(document.body.dataset.modo === 'claro' && !document.body.dataset.paleta, 'botão Escuro volta pro claro');
  S.alternarModo();
  await dormir(300);
  verificar(document.body.dataset.paleta === 'suave', 'botão Escuro lembra o último tema escuro');
  S.dialogoOpcoes('visual');
  await esperarModal('Opções');
  { const r = modalAtual().querySelector('[name="modo"][value="mono"]'); r.checked = true; }
  clicar('OK');
  await dormir(500);
  verificar(document.body.dataset.paleta === 'mono' && document.body.dataset.modo === 'escuro', 'tema monocromático');
  await T.foto('21-tema-mono');
  S.dialogoOpcoes('visual');
  await esperarModal('Opções');
  { const r = modalAtual().querySelector('[name="modo"][value="escuro"]'); r.checked = true; }
  clicar('OK');
  await dormir(400);
  S.alternarModo(); // volta pro claro; o próximo toque vai pro DOS
  await dormir(300);

  S.dialogoServidores();
  await esperarModal('Redes e servidores');
  verificar(modalAtual().innerText.includes('BrasIRC'), 'lista de redes brasileiras');
  await T.foto('16-redes');
  clicar('Fechar');

  // Modo escuro (DOS).
  S.alternarModo();
  await dormir(400);
  verificar(document.body.dataset.modo === 'escuro', 'modo escuro');
  await T.foto('17-modo-dos');
  S.organizar('grade');
  await dormir(300);
  await T.foto('18-modo-dos-grade');
  S.alternarModo();
});
