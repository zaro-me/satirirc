// Roteiro: cor e formatação na linha do chat (\c4,3 \b \i...), paleta do Ctrl+K, prévia,
// minha cor, e o assunto do canal pelo botão direito no título.
// Servidor falso e uma pasta de dados já configurada (ex.: a do roteiro-historico).
rodar(async () => {
  const S = window.__satirirc;
  const r = () => S.redes.get('satirismo');
  await esperar(() => r().irc.registrado, 20000, 'conectar');
  const irc = r().irc;
  const saiu = [];
  irc.on('bruto', (e) => { if (e.saida) saiu.push(e.linha); });
  const falas = () => saiu.filter((l) => /^PRIVMSG #cores /.test(l)).map((l) => l.replace(/^PRIVMSG \S+ :/, ''));
  const limpar = () => { saiu.length = 0; };
  const tecla = (alvo, opcoes) => alvo.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...opcoes }));

  S.processar('/join #cores');
  await esperar(() => irc.canais.has('#cores'), 5000, 'entrar no #cores');
  const b = S.acharBuffer(r(), '#cores');
  S.focar(b.chave);
  await esperar(() => S.janelas.get(b.chave), 3000, 'janela do #cores');
  await dormir(400);
  const j = S.janelas.get(b.chave);
  const ent = j.entrada;
  const escrever = (v) => { ent.value = v; ent.setSelectionRange(v.length, v.length); ent.dispatchEvent(new Event('input', { bubbles: true })); };
  const enviar = () => ent.form.requestSubmit();
  const ultimaLinha = () => j.mensagens.lastElementChild;

  // O jeito do Zaro: \c4,3
  escrever('\\c4,3vermelho no verde\\o e \\bnegrito\\b \\iitálico\\i \\usub\\u \\stachado\\s');
  await dormir(100);
  verificar(!j.previa.hidden && j.previa.querySelector('.mf4.mb3') && j.previa.querySelector('[style*="bold"]'), 'prévia aparece com a cor e o negrito');
  await T.foto('95-previa');
  limpar();
  enviar();
  await esperar(() => falas().length, 3000, 'mandar');
  verificar(falas()[0] === '\x034,3vermelho no verde\x0F e \x02negrito\x02 \x1Ditálico\x1D \x1Fsub\x1F \x1Etachado\x1E', '\\c4,3 \\b \\i \\u \\s \\o viram os códigos do mIRC');
  await dormir(300);
  verificar(ultimaLinha().querySelector('.mf4.mb3') && ultimaLinha().querySelector('[style*="line-through"]'), 'a linha aparece colorida na tela');
  verificar(j.previa.hidden, 'a prévia some depois de mandar');

  limpar();
  escrever('C:\\\\bruno e C:\\Windows');
  enviar();
  await esperar(() => falas().length, 3000, 'barra');
  verificar(falas()[0] === 'C:\\bruno e C:\\Windows', '\\\\ é uma barra de verdade, e \\W maiúsculo não vira código');

  limpar();
  escrever('\\c52cor estendida');
  enviar();
  await esperar(() => falas().length, 3000, 'cor 52');
  await dormir(300);
  const span52 = [...ultimaLinha().querySelectorAll('span.mx')].find((s) => s.textContent === 'cor estendida');
  verificar(span52 && span52.style.color === 'rgb(255, 0, 0)', 'cor 52 (estendida) desenhada com a cor certa');

  // Ctrl+K: paleta. Clique = letra, botão direito = fundo.
  escrever('');
  tecla(ent, { key: 'k', code: 'KeyK', ctrlKey: true });
  await dormir(150);
  const pal = document.querySelector('.paleta');
  verificar(pal && ent.value === '\\c', 'Ctrl+K põe \\c e abre a paleta');
  // Mouse de verdade: clique esquerdo na cor 4, direito na cor 1, esquerdo na 12. A paleta não fecha.
  const centro = (x) => { const q = x.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; };
  const clicarCor = async (n, botao = 'left') => {
    const c = centro(document.querySelectorAll('.paleta .cores-basicas .cor-paleta')[n]);
    await window.ponte.teste.mouse([{ type: 'mouseMove', x: c.x, y: c.y }, { type: 'mouseDown', x: c.x, y: c.y, button: botao }, { type: 'mouseUp', x: c.x, y: c.y, button: botao, espera: 120 }]);
    await dormir(150);
  };
  await clicarCor(4);
  verificar(ent.value === '\\c04' && document.querySelector('.paleta'), 'clique na cor 4 completa \\c04 e a paleta continua aberta');
  await clicarCor(1, 'right');
  verificar(ent.value === '\\c04,01' && document.querySelector('.paleta'), 'botão direito na cor 1 põe o fundo (\\c04,01), ainda aberta');
  verificar(!document.querySelector('#menu-flutuante') || document.querySelector('#menu-flutuante').hidden, 'botão direito não abre menu nenhum por cima');
  await clicarCor(12);
  verificar(ent.value === '\\c12,01', 'outra cor de letra troca só a letra: \\c12,01');
  verificar(/Letra: 12 azul · Fundo: 01 preto/.test(document.querySelector('.paleta-estado').textContent), 'a paleta mostra a letra e o fundo escolhidos');
  await T.foto('96-paleta');
  await clicarCor(4);
  [...document.querySelectorAll('.paleta .bt-formato-item')].find((x) => x.textContent === 'N').click();
  verificar(ent.value === '\\c04,01\\b' && document.querySelector('.paleta'), 'negrito pela paleta, sem fechar');
  ent.dispatchEvent(new InputEvent('input', { bubbles: true }));
  verificar(document.querySelector('.paleta'), 'evento fabricado não fecha a paleta (só digitação de verdade)');
  tecla(ent, { key: 'Escape', code: 'Escape' });
  verificar(!document.querySelector('.paleta'), 'Esc fecha a paleta');
  verificar(!document.querySelector('.bt-formato'), 'sem o botão A do lado da caixa');
  // Seleção + Ctrl+K: embrulha e a paleta pinta o pedaço (letra e fundo).
  escrever('oi abc tchau');
  ent.setSelectionRange(3, 6);
  tecla(ent, { key: 'k', code: 'KeyK', ctrlKey: true });
  await dormir(150);
  await clicarCor(4);
  await clicarCor(8, 'right');
  verificar(ent.value === 'oi \\c04,08abc\\c tchau', 'seleção + Ctrl+K + duas cores: oi \\c04,08abc\\c tchau');
  tecla(ent, { key: 'Escape', code: 'Escape' });
  escrever('\\c04,01');
  ent.setRangeText('2 cervejas', ent.value.length, ent.value.length, 'end');
  limpar();
  enviar();
  await esperar(() => falas().length, 3000, 'paleta');
  verificar(falas()[0] === '\x0304,012 cervejas', 'dois dígitos: o "2 cervejas" não vira cor 12');

  // Seleção + Ctrl+B embrulha; Ctrl+I/U/O/R.
  escrever('abc');
  ent.setSelectionRange(0, 3);
  tecla(ent, { key: 'b', code: 'KeyB', ctrlKey: true });
  verificar(ent.value === '\\babc\\b', 'texto selecionado + Ctrl+B embrulha em negrito');
  escrever('');
  for (const c of ['KeyI', 'KeyU', 'KeyR', 'KeyO']) tecla(ent, { key: c.slice(3).toLowerCase(), code: c, ctrlKey: true });
  verificar(ent.value === '\\i\\u\\r\\o', 'Ctrl+I, Ctrl+U, Ctrl+R e Ctrl+O');
  escrever('');

  // Minha cor
  let p = S.dialogoOpcoes('visual');
  await esperarModal('Opções do SatirIRC');
  const sel = modalAtual().querySelector('select[name="minhaCor"]');
  sel.value = '12'; sel.dispatchEvent(new Event('change', { bubbles: true }));
  const neg = modalAtual().querySelector('input[name="meuNegrito"]');
  neg.checked = true; neg.dispatchEvent(new Event('change', { bubbles: true }));
  await dormir(100);
  verificar(modalAtual().querySelector('.exemplo-minha-cor .mf12'), 'Opções → Minhas mensagens mostra o exemplo na cor');
  modalAtual().querySelector('.exemplo-minha-cor').scrollIntoView();
  await T.foto('97-minha-cor');
  clicar('OK');
  await p;
  verificar(S.cfg().minhaCor === 12 && S.cfg().meuNegrito === true, 'minha cor salva');
  limpar();
  escrever('oi gente');
  enviar();
  await esperar(() => falas().length, 3000, 'minha cor');
  verificar(falas()[0] === '\x02\x0312oi gente', 'o que eu escrevo sai na minha cor');
  limpar();
  escrever('/me acena');
  enviar();
  await esperar(() => falas().length, 3000, '/me minha cor');
  verificar(falas()[0] === '\x01ACTION \x02\x0312acena\x01', '/me também');
  limpar();
  escrever('\\c4já tenho cor');
  enviar();
  await esperar(() => falas().length, 3000, 'cor própria');
  verificar(falas()[0] === '\x034já tenho cor', 'cor escrita na mensagem ganha da minha cor');
  limpar();
  S.processar('/kkk', b);
  await esperar(() => falas().length, 3000, 'alias sem cor');
  verificar(/^KKK/.test(falas()[0]), 'alias sai como está (sem a minha cor)');
  S.cfg().minhaCor = null; S.cfg().meuNegrito = false;

  // Assunto pelo botão direito no título
  const barra = j.sec.querySelector('.barra-titulo');
  const rb = barra.getBoundingClientRect();
  barra.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: rb.left + 40, clientY: rb.top + 8 }));
  await dormir(200);
  const item = [...document.querySelectorAll('#menu-flutuante .item-menu')].find((x) => x.textContent.includes('Mudar o assunto'));
  verificar(item && !item.disabled, 'botão direito no título do canal (sou @) oferece Mudar o assunto');
  await T.foto('98-menu-titulo');
  item.click();
  await esperarModal('Assunto de #cores');
  const campo = modalAtual().querySelector('input[name="topico"]');
  campo.value = '\\c4Bem-vindes\\o ao \\bcanal das cores\\b';
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  await dormir(100);
  verificar(modalAtual().querySelector('.previa-topico .mf4'), 'a janela do assunto mostra a prévia colorida');
  await T.foto('99-assunto');
  limpar();
  clicar('Mudar');
  await esperar(() => saiu.some((l) => l.startsWith('TOPIC #cores')), 3000, 'TOPIC');
  verificar(saiu.find((l) => l.startsWith('TOPIC')) === 'TOPIC #cores :\x034Bem-vindes\x0F ao \x02canal das cores\x02', 'assunto colorido vai pro servidor');
  await esperar(() => j.topico.querySelector('.mf4'), 3000, 'assunto na barra');
  verificar(true, 'barra do assunto mostra as cores');
  j.topico.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  await esperarModal('Assunto de #cores');
  verificar(modalAtual().querySelector('input[name="topico"]').value === '\\c4Bem-vindes\\o ao \\bcanal das cores\\b', 'dois cliques no assunto abre pra editar, com as cores em \\c');
  clicar('Cancelar');
  await dormir(200);

  // O Manual: F1, índice, links internos, busca, tabela de cores, notas.
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F1', bubbles: true }));
  await esperar(() => document.querySelector('.manual-solto'), 5000, 'manual');
  await dormir(250);
  const man = document.querySelector('.manual-solto');
  verificar(!man.closest('#fundo-modal') && document.querySelector('#fundo-modal').hidden, 'o manual é janela solta: não trava o chat');
  const nSecoes = man.querySelectorAll('.item-manual').length;
  verificar(nSecoes === window.SatirManual.length && nSecoes >= 20, `F1 abre o manual com ${nSecoes} seções no índice`);
  verificar(man.querySelector('.secao-manual h2').textContent === 'Prefácio' && man.querySelector('.epigrafe') && man.querySelector('.notas-manual li'), 'prefácio com epígrafe e notas de rodapé');
  await T.foto('9a-manual');
  man.querySelector('.link-manual[data-secao="atalhos"]').click();
  await dormir(100);
  verificar(man.querySelector('.secao-manual h2').textContent === 'Atalhos de teclado' && man.querySelector('.tabela-manual'), 'link interno leva pra outra seção (com tabela)');
  const busca = man.querySelector('.busca-manual');
  busca.value = 'howtoban';
  busca.dispatchEvent(new Event('input', { bubbles: true }));
  await dormir(150);
  const achou = [...man.querySelectorAll('.item-manual')].map((a) => a.dataset.secao);
  verificar(achou.includes('chanserv') && achou.includes('dono-de-canal') && !achou.includes('sons'), 'busca filtra o índice (howtoban: ChanServ e Dono de canal)');
  verificar(man.querySelector('.leitura-manual mark'), 'busca marca as ocorrências no texto');
  busca.value = 'servico';
  busca.dispatchEvent(new Event('input', { bubbles: true }));
  await dormir(100);
  verificar(man.querySelectorAll('.item-manual').length > 0, 'busca sem acento acha "serviço"');
  busca.value = '';
  busca.dispatchEvent(new Event('input', { bubbles: true }));
  man.querySelector('.item-manual[data-secao="cores"]').click();
  await dormir(100);
  verificar(man.querySelectorAll('.tabela-cores .cor-manual').length === 100, 'a seção de cores desenha as 99 cores + a normal');
  verificar([...man.querySelectorAll('.secao-manual code')].some((c) => c.textContent === '\\c4,1'), 'códigos com barra aparecem inteiros (\\c4,1)');
  await T.foto('9b-manual-cores');
  man.querySelector('.item-manual[data-secao="dono-de-canal"]').click();
  await dormir(100);
  await T.foto('9c-manual-dono');
  man.querySelector('.item-manual[data-secao="aliases"]').click();
  await dormir(100);
  verificar(man.querySelector('.codigo-manual') && man.querySelector('.codigo-manual').textContent.includes('/rs /say aohAOHoahOAHOha'), 'bloco de código do alias');
  // tabela com | dentro de [[link|texto]] não quebra
  man.querySelector('.item-manual[data-secao="servicos"]').click();
  await dormir(100);
  verificar([...man.querySelectorAll('.tabela-manual tr')].every((tr) => tr.children.length === 3), 'tabela com link dentro não quebra as colunas');
  // toda seção renderiza sem sobrar marcação crua
  let crua = [];
  for (const s of window.SatirManual) {
    man.querySelector(`.item-manual[data-secao="${s.id}"]`).click();
    const txt = man.querySelector('.secao-manual').textContent;
    if (/\*\*|\[\[|\[\^|<<<|>>>|\{\{/.test(txt)) crua.push(s.id);
    for (const a of man.querySelectorAll('.link-manual')) if (!window.SatirManual.some((x) => x.id === a.dataset.secao)) crua.push(s.id + '→' + a.dataset.secao);
  }
  verificar(!crua.length, 'nenhuma seção com marcação crua nem link quebrado' + (crua.length ? ': ' + crua.join(', ') : ''));
  const secao = (id) => { man.querySelector(`.item-manual[data-secao="${id}"]`).click(); return man.querySelector('.secao-manual'); };
  verificar(/Zaro/.test(secao('prefacio').textContent), 'o prefácio fala do Zaro');
  verificar(/FOMO/.test(secao('conversando').textContent), 'O que rolou antes explica o FOMO');
  const arq = secao('arquivos').textContent;
  verificar(/aposentado na 0\.2/.test(arq) && !/25 MB/.test(arq), 'arquivos: canal aposentado, só P2P');
  const fora = (id) => [...secao(id).querySelectorAll('a.link-fora')].map((x) => x.dataset.url);
  verificar(fora('atualizacoes').includes('https://satirismo.org/apoie'), 'aviso do Windows termina com o link de contribuição');
  const cred = fora('creditos');
  verificar(['https://zaro.me', 'https://x.com/zaro', 'https://github.com/zaro-me/satirirc', 'https://satirismo.org'].every((u) => cred.includes(u)), 'créditos com zaro.me, @zaro, GitHub e satirismo.org');
  verificar(['gbmetzner', 'hebe', 'berim', 'jaguatiricasilva'].every((n) => secao('creditos').textContent.includes(n)), 'créditos agradecem os testadores');
  verificar(fora('instalacao').includes('https://satirismo.org') && /instalação digital artística/.test(secao('instalacao').textContent), 'página da instalação manda pro satirismo.org');
  verificar(fora('prefacio').includes('https://x.com/zaro') && [...secao('prefacio').querySelectorAll('.link-manual')].some((x) => x.dataset.secao === 'satirismo'), 'prefácio: Zaro linka o @zaro e o Satirismo linka a página do canal');
  const sat = secao('satirismo').textContent;
  verificar(['Zaro', 'João Carvalho', 'Mordente', 'Gabriel Sousa Spada', 'Rodrigo Magal', 'Gordão Sedução', 'Leo Gael', 'Koala', 'Hell', 'Igor', 'Sassões'].every((n) => sat.includes(n)) && /bom leite/.test(sat) && /nova guarda/.test(sat) && /fragmentado/.test(sat), 'página do Satirismo com fundadores, velha-guarda, Sassões e o leite');
  verificar(fora('satirismo').includes('https://youtube.com/satirismo') && fora('creditos')[1] === 'https://youtube.com/satirismo', 'canal no YouTube linkado (2º nos créditos)');
  verificar(/MaddoGaranto/.test(secao('creditos').textContent) && /Evandrinho_Sataneiro/.test(secao('creditos').textContent), 'créditos com o MaddoGaranto (OPS) e o Evandrinho_Sataneiro');
  await T.foto('9e-manual-instalacao');

  // Patch Notes: logo depois de "O que é IRC", com a versão no título e os créditos dos testadores.
  const ids = window.SatirManual.map((s) => s.id);
  verificar(ids.indexOf('patch-notes') === ids.indexOf('irc') + 1 && ids.includes('patch-notes-antigos'), 'Patch Notes depois de "O que é IRC", e o arquivo morto existe');
  const pn = secao('patch-notes');
  verificar(pn.querySelector('h2').textContent === `Patch Notes SatirIRC v${window.SatirNotas[0].numero}` && /MaddoGaranto/.test(pn.textContent) && /gbmetzner/.test(pn.textContent), 'Patch Notes da versão atual, com os testadores');
  verificar(/SatirIRC 0\.1c/.test(secao('patch-notes-antigos').textContent), 'arquivo morto vai até a 0.1c');
  await T.foto('9f-patch-notes');

  // Janela de verdade: minimiza (vira botão embaixo), o chat funciona, volta, maximiza, fecha.
  man.querySelector('.bt-min').click();
  const botaoMin = document.querySelector('.manual-minimizado');
  verificar(man.hidden && botaoMin && !botaoMin.hidden && /Manual/.test(botaoMin.textContent), 'minimizar esconde o manual e deixa um botão');
  escrever('teste com o manual minimizado');
  verificar(ent.value === 'teste com o manual minimizado', 'dá pra digitar no chat com o manual minimizado');
  limpar();
  await T.foto('9g-manual-minimizado');
  botaoMin.click();
  verificar(!man.hidden && botaoMin.hidden, 'o botão traz o manual de volta, na mesma seção');
  man.querySelector('.bt-max').click();
  verificar(man.classList.contains('maximizado') && man.offsetWidth >= innerWidth - 2, 'maximizar ocupa a tela toda');
  man.querySelector('.bt-max').click();
  verificar(!man.classList.contains('maximizado'), 'maximizar de novo restaura');
  S.abrirManual('cores');
  verificar(document.querySelectorAll('.manual-solto').length === 1 && man.querySelector('.secao-manual h2').textContent.includes('Cores'), 'F1 com o manual aberto reaproveita a janela e vai pra seção');
  man.querySelector('.bt-fechar').click();
  await dormir(150);
  verificar(!document.querySelector('.manual-solto') && !document.querySelector('.manual-minimizado'), 'fechar some com o manual e o botão');

  // Menu Ajuda enxuto e o Aviso numa aba do Sobre.
  const menuAjuda = [...document.querySelectorAll('#menus .rotulo-menu')].find((x) => x.textContent.trim() === 'Ajuda');
  verificar(!!menuAjuda, 'achei o menu Ajuda');
  if (menuAjuda) {
    menuAjuda.click();
    await dormir(150);
    const itens = [...document.querySelectorAll('.item-menu')].map((x) => x.textContent);
    verificar(itens.length >= 4 && ['Manual', 'Comandos', 'Procurar versão nova', 'Sobre'].every((n) => itens.some((x) => x.includes(n))) && !itens.some((x) => /Aviso|feedback/i.test(x)), 'menu Ajuda só com Manual, Comandos, Procurar versão nova e Sobre');
    await T.foto('9h-menu-ajuda');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    document.body.click();
    await dormir(100);
  }
  S.mostrarAvisoDeIdade();
  await esperarModal('Sobre o SatirIRC');
  verificar(modalAtual().querySelector('.guia.ativa').dataset.aba === 'aviso' && /maiores de 18/.test(modalAtual().textContent) && /recibo|primeiro uso/.test(modalAtual().textContent), 'o Aviso (18+) virou aba do Sobre');
  await T.foto('9i-sobre-aviso');
  modalAtual().querySelector('.guia[data-aba="sobre"]').click();
  verificar(/Patch Notes/.test(modalAtual().textContent), 'Sobre linka as Patch Notes');
  clicar('OK');
  await dormir(200);

  // Opção desligada: códigos invisíveis, igual o mIRC.
  S.cfg().codigosBarra = false;
  escrever('');
  tecla(ent, { key: 'b', code: 'KeyB', ctrlKey: true });
  verificar(ent.value === '\x02', 'sem a opção: Ctrl+B põe o caractere de verdade');
  ent.setRangeText('x \\b y', 1, 1, 'end');
  limpar();
  enviar();
  await esperar(() => falas().length, 3000, 'sem barra');
  verificar(falas()[0] === '\x02x \\b y', 'sem a opção: \\b vai como texto');
  S.cfg().codigosBarra = true;

  // DOS
  await S.alternarModo();
  S.abrirManual('dono-de-canal');
  await esperar(() => document.querySelector('.manual-solto'), 5000, 'manual no DOS');
  await dormir(250);
  await T.foto('9d-manual-dos');
  document.querySelector('.manual-solto .bt-fechar').click();
  await dormir(200);
  escrever('\\c8,2amarelo no azul \\bno DOS ');
  tecla(ent, { key: 'k', code: 'KeyK', ctrlKey: true });
  await dormir(200);
  await T.foto('99b-paleta-dos');
});
