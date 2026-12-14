// Roteiro: editor de script (Alt+R), aliases igual o mIRC e macros com tecla livre e comando.
// Servidor falso e uma pasta de dados já configurada (ex.: a do roteiro-historico).
rodar(async () => {
  const S = window.__satirirc;
  const r = () => S.redes.get('satirismo');
  await esperar(() => r().irc.registrado, 20000, 'conectar');
  const irc = r().irc;
  const saiu = [];
  irc.on('bruto', (e) => { if (e.saida) saiu.push(e.linha); });
  const falas = () => saiu.filter((l) => /^PRIVMSG #/.test(l)).map((l) => l.replace(/^PRIVMSG \S+ :/, ''));
  const limpar = () => { saiu.length = 0; };
  const tecla = (opcoes, alvo = document) => alvo.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...opcoes }));
  const telaCanal = () => { const b = S.acharBuffer(r(), '#scripts'); return b ? b.linhas.map((l) => l.texto).join('\n') : ''; };

  S.processar('/join #scripts');
  await esperar(() => irc.canais.has('#scripts'), 5000, 'entrar no #scripts');
  const canal = S.acharBuffer(r(), '#scripts');
  S.focar(canal.chave);
  await dormir(300);

  // Quem nunca abriu o editor já tem uns aliases de exemplo.
  limpar();
  S.processar('/kkk', canal);
  await esperar(() => falas().length, 3000, '/kkk');
  verificar(/^KKKK+$/.test(falas()[0]), 'alias de exemplo /kkk funciona sem abrir o editor');

  // Alt+R abre o editor na aba Aliases.
  tecla({ key: 'r', code: 'KeyR', altKey: true });
  await esperarModal('Editor de script');
  const ed = modalAtual();
  const area = ed.querySelector('.area-script');
  verificar(area && !area.closest('[hidden]'), 'Alt+R abre o editor na aba Aliases');
  area.value = [
    '; script de teste',
    '/rs /say aohAOHoahOAHOha',
    '/oi /say Olá, $$1! | /me acena pra $1',
    '/j /join #$1',
    '/join /say entrando em $1 | /join $1',
    '/F7 /say apertou F7',
    '/cF8 /say ctrl F8 em $chan',
    '/bloco {',
    '  /say linha 1 de $me',
    '  fala sem barra',
    '  say com say',
    '  echo só pra mim',
    '}',
    '/loop /loop2',
    '/loop2 /loop',
    '/pergunta /say $?="Quem é o Tiaguinho?"',
    'ruim!nome /say x',
  ].join('\n');
  area.dispatchEvent(new Event('input', { bubbles: true }));
  await dormir(500);
  const estado = ed.querySelector('.estado-script').innerText;
  verificar(/Linha 17:/.test(estado), 'editor aponta a linha com erro: ' + estado.split('\n').find((l) => l.startsWith('Linha')));
  verificar(/\/join troca o comando de fábrica/.test(estado), 'editor avisa que /join troca o de fábrica');
  verificar(/F7/.test(estado) && /Ctrl\+F8/.test(estado), 'editor mostra os aliases de tecla');
  await T.foto('91-editor-aliases');
  clicar('Ajuda');
  await dormir(200);
  verificar(/\$\$1/.test(ed.querySelector('.ajuda-script').innerText), 'aba Ajuda explica as variáveis');
  await T.foto('92-editor-ajuda');
  clicar('Salvar');
  await esperar(() => /aohAOH/.test(S.cfg().aliases || ''), 3000, 'script salvo');

  // O pedido: /rs manda só o texto.
  limpar();
  S.processar('/rs', canal);
  await esperar(() => falas().length, 3000, '/rs');
  await dormir(300);
  verificar(falas().length === 1 && falas()[0] === 'aohAOHoahOAHOha', '/rs manda só "aohAOHoahOAHOha"');
  verificar(telaCanal().includes('aohAOHoahOAHOha'), '/rs aparece no canal');

  limpar();
  S.processar('/oi Pazé', canal);
  await esperar(() => falas().length >= 2, 3000, '/oi');
  verificar(falas()[0] === 'Olá, Pazé!' && /\x01ACTION acena pra Pazé\x01/.test(falas()[1]), '/oi Pazé: $1 e | com /me');

  limpar();
  S.processar('/oi', canal);
  await dormir(600);
  verificar(!falas().length && /precisa de alguma coisa/.test(telaCanal()), '/oi sem nome: $$1 não deixa rodar e explica');

  limpar();
  S.processar('/j scripts2', canal);
  await esperar(() => saiu.some((l) => /^JOIN #scripts2/.test(l)), 3000, '/j');
  verificar(true, '/j scripts2 vira JOIN #scripts2 (#$1)');

  limpar();
  S.processar('/join #scripts3', canal);
  await esperar(() => saiu.some((l) => /^JOIN #scripts3/.test(l)), 3000, '/join pelo alias');
  verificar(falas()[0] === 'entrando em #scripts3', 'alias /join fala e usa o /join de fábrica por dentro (sem loop) ');

  limpar();
  S.processar('/!join #scripts4', canal);
  await esperar(() => saiu.some((l) => /^JOIN #scripts4/.test(l)), 3000, '/!join');
  verificar(!falas().length, '/!join pula o alias');

  await esperar(() => irc.canais.has('#scripts4') && S.acharBuffer(r(), '#scripts4'), 5000, 'entrou no #scripts4');
  await dormir(500);
  S.focar(canal.chave);
  await esperar(() => S.bufferFoco() === canal, 3000, 'foco no #scripts');
  limpar();
  tecla({ key: 'F7', code: 'F7' });
  await esperar(() => falas().length, 3000, 'F7');
  verificar(falas()[0] === 'apertou F7' && /^PRIVMSG #scripts :/.test(saiu.find((l) => l.startsWith('PRIVMSG'))), 'alias /F7 vira tecla (no canal da frente)');
  limpar();
  tecla({ key: 'F8', code: 'F8', ctrlKey: true });
  await esperar(() => falas().length, 3000, 'Ctrl+F8');
  verificar(falas()[0] === 'ctrl F8 em #scripts', 'alias /cF8 vira Ctrl+F8 (com $chan) ');

  limpar();
  S.processar('/bloco', canal);
  await esperar(() => falas().length >= 3, 5000, '/bloco');
  await dormir(300);
  verificar(falas()[0] === 'linha 1 de ' + irc.nick && falas()[1] === 'fala sem barra' && falas()[2] === 'com say' && falas().length === 3, 'bloco { }: $me, "fala ..." sem barra vira fala, "say ..." é comando');
  verificar(telaCanal().includes('só pra mim'), 'echo aparece só na tela');

  limpar();
  S.processar('/loop', canal);
  await dormir(800);
  verificar(!saiu.length && /sem parar/.test(telaCanal()), 'alias que chama alias pra sempre para e avisa');

  limpar();
  S.processar('/pergunta', canal);
  await esperarModal('/pergunta');
  preencher('texto', 'um mito');
  clicar('OK');
  await esperar(() => falas().length, 3000, '$?');
  verificar(falas()[0] === 'um mito', '$?="pergunta" pergunta na hora');

  limpar();
  S.processar('/alias novo /say criado na hora', canal);
  await esperar(() => /\/novo \/say criado/.test(S.cfg().aliases), 3000, '/alias');
  S.processar('/novo', canal);
  await esperar(() => falas().length, 3000, '/novo');
  verificar(falas()[0] === 'criado na hora', '/alias cria comando sem abrir o editor');
  S.processar('/alias novo', canal);
  await esperar(() => !/\/novo /.test(S.cfg().aliases), 3000, '/alias apagar');
  verificar(true, '/alias nome sozinho apaga');

  // Macros: tecla livre (clique e aperte) e comando.
  S.dialogoMacros();
  await esperarModal('Editor de script');
  const ed2 = modalAtual();
  verificar(!ed2.querySelector('.editor-macro').closest('[hidden]'), 'Alt+M abre o editor na aba Macros');
  clicar('Novo');
  await dormir(150);
  const nomeM = ed2.querySelector('.editor-macro input');
  nomeM.value = 'Teclão'; nomeM.dispatchEvent(new Event('input', { bubbles: true }));
  const campoT = ed2.querySelector('.campo-tecla');
  tecla({ key: 'c', code: 'KeyC', ctrlKey: true }, campoT);
  verificar(campoT.value === '' && /Ctrl\+C não dá/.test(ed2.querySelector('.dica-tecla').textContent), 'Ctrl+C recusado (é copiar)');
  tecla({ key: 'q', code: 'KeyQ', ctrlKey: true, altKey: true }, campoT);
  verificar(campoT.value === '' && /AltGr/.test(ed2.querySelector('.dica-tecla').textContent), 'Ctrl+Alt recusado (AltGr do ABNT2)');
  tecla({ key: 'a', code: 'KeyA' }, campoT);
  verificar(campoT.value === '', 'letra sozinha recusada');
  tecla({ key: 'Y', code: 'KeyY', ctrlKey: true, shiftKey: true }, campoT);
  verificar(campoT.value === 'Ctrl+Shift+Y', 'Ctrl+Shift+Y aceito');
  const cmdM = ed2.querySelector('.campo-comando');
  cmdM.value = '/Teclao'; cmdM.dispatchEvent(new Event('input', { bubbles: true }));
  const ta = ed2.querySelector('.editor-macro textarea');
  ta.value = 'macro em {canal}'; ta.dispatchEvent(new Event('input', { bubbles: true }));
  await dormir(200);
  await T.foto('93-editor-macros');
  clicar('Salvar');
  await esperar(() => (S.cfg().macros || []).some((m) => m.nome === 'Teclão'), 3000, 'macro salvo');
  const m = S.cfg().macros.find((x) => x.nome === 'Teclão');
  verificar(m.tecla === 'Ctrl+Shift+Y' && m.comando === 'teclao', 'macro salvo com tecla e comando (/teclao)');

  S.focar(canal.chave);
  await dormir(300);
  limpar();
  tecla({ key: 'Y', code: 'KeyY', ctrlKey: true, shiftKey: true });
  await esperar(() => falas().length, 3000, 'Ctrl+Shift+Y');
  verificar(falas()[0] === 'macro em #scripts', 'Ctrl+Shift+Y roda o macro');
  limpar();
  S.processar('/teclao', canal);
  await esperar(() => falas().length, 3000, '/teclao');
  verificar(falas()[0] === 'macro em #scripts', '/teclao roda o macro');

  // /me e /part no mesmo alias: o /me sai antes (o PART não fura a fila).
  const b2 = S.acharBuffer(r(), '#scripts2');
  S.processar('/alias sumir /me sai de fininho | /part', b2);
  await esperar(() => /\/sumir /.test(S.cfg().aliases), 3000, '/alias sumir');
  limpar();
  S.processar('/sumir', b2);
  await esperar(() => saiu.some((l) => /^PART #scripts2/.test(l)), 5000, '/sumir');
  const iMe = saiu.findIndex((l) => /^PRIVMSG #scripts2 :\x01ACTION sai de fininho/.test(l));
  const iPart = saiu.findIndex((l) => /^PART #scripts2/.test(l));
  verificar(iMe >= 0 && iMe < iPart, '/sumir: o /me sai antes do /part');

  // DOS
  if (!/escuro|dos/.test(document.body.dataset.modo || '')) await S.alternarModo();
  S.editorScript('aliases');
  await esperarModal('Editor de script');
  await T.foto('94-editor-dos');
  clicar('Cancelar');
});
