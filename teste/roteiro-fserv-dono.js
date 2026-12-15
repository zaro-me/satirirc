// Roteiro FServ, lado de quem compartilha ("Dono"). Roda junto com roteiro-fserv-visita.js, cada um
// com a sua pasta de dados, no mesmo servidor falso. A pasta vem do teste/montar-fserv.js, em
// SATIRIRC_TESTE_FSERV_PASTA (nos dois apps: a Visita confere que o caminho não vaza).
rodar(async () => {
  await esperarModal('Bem-vinde');
  preencher('nick', 'Dono');
  clicar('Conectar');
  await esperarModal('Registrar o apelido', 15000);
  clicar('Agora não');
  await esperarModal('Lista de canais', 8000);
  clicar('Fechar');
  const S = window.__satirirc;
  const r = S.redes.get('satirismo');
  const F = window.ponte.fserv;
  const pasta = await T.env('SATIRIRC_TESTE_FSERV_PASTA');
  verificar(pasta, 'SATIRIRC_TESTE_FSERV_PASTA definida');

  // ---- 1. desligada de fábrica, e a página não liga por fora
  verificar(!S.fservEstado().ligada && !(await F.estado()).ligada, 'FServ vem desligada de fábrica');
  await window.ponte.config.salvar({ fservPasta: 'C:\\' });
  verificar(!(await F.estado()).ligada, 'config salva pela página não liga a FServ (só o escolher liga)');
  {
    let erro = '';
    try { await F.listar('', 0); } catch (e) { erro = e.message; }
    verificar(/desligada/.test(erro), 'desligada, a ponte não lista nada');
  }

  // ---- 2. ligar: aviso claro, com a MOTD, e precisa marcar que entendeu
  const ligando = S.ligarFserv();
  await esperarModal('Ligar a FServ');
  const aviso = modalAtual().innerText;
  verificar(aviso.includes('ban imediato') && aviso.includes('responsabilidade dessa pessoa'), 'aviso de ligar traz a MOTD (responsabilidade e ban imediato)');
  verificar(aviso.includes('IP público'), 'aviso de ligar fala do IP');
  await T.foto('60-fserv-ligar');
  clicar('Escolher a pasta');
  await dormir(400);
  verificar(tituloModal().includes('Ligar a FServ') && modalAtual().innerText.includes('Marca que leu'), 'sem marcar "entendi" não liga');
  modalAtual().querySelector('[name="entendi"]').checked = true;
  clicar('Escolher a pasta');
  verificar(await ligando, 'ligou');
  verificar(S.fservEstado().ligada && S.fservEstado().nome === 'compartilhada', 'ligada na pasta "compartilhada"');

  // ---- 3. a parede do disco, direto na ponte
  {
    const l = await F.listar('', 0);
    const nomes = l.itens.map((i) => i.nome);
    verificar(['texto.txt', 'musica', 'programa.exe', 'grande.bin'].every((n) => nomes.includes(n)), 'lista o que pode: ' + nomes.join(', '));
    for (const n of ['oculto.txt', 'sistema', 'atalho', '.escondido', 'vazio.txt']) verificar(!nomes.includes(n), `"${n}" não aparece na lista`);
    verificar(!JSON.stringify(l).includes(pasta) && !JSON.stringify(l).includes('compartilhada'), 'a lista não leva o caminho nem o nome da pasta');
    const ruins = ['../fora/segredo.txt', '..', 'atalho/segredo.txt', 'atalho', 'oculto.txt', 'sistema/dentro.txt', 'CON', 'con.txt', 'NUL.mp3',
      'texto.txt:fluxo', 'texto.txt::$DATA', 'C:/Windows/win.ini', '/C:/Windows/win.ini', 'musica\\..\\..\\fora\\segredo.txt', './texto.txt', 'texto.txt.', 'texto.txt ',
      '.escondido', 'musica/../../fora/segredo.txt', '%2e%2e/fora/segredo.txt', 'a/b/c/d/e/f/g/h/i/j'];
    for (const c of ruins) {
      let erro = '';
      try { const a = await F.abrir(c, 0); F.fechar(a.h); } catch (e) { erro = e.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); }
      verificar(erro, `abrir "${c}" é barrado (${erro})`);
    }
    for (const c of ['atalho', 'sistema', '..', '../fora']) {
      let erro = '';
      try { await F.listar(c, 0); } catch (e) { erro = e.message; }
      verificar(erro, `listar "${c}" é barrado`);
    }
    const a = await F.abrir('musica/faixa.mp3', 0);
    verificar(a.nome === 'faixa.mp3' && a.tamanho === 1000 && !JSON.stringify(a).includes(pasta), 'abrir devolve só nome e tamanho, sem caminho');
    const pedaco = await F.ler(a.h, 0, 10);
    verificar(pedaco.length === 10, 'lê em pedaços');
    F.fechar(a.h);
    let erro = '';
    try { await F.ler(a.h, 0, 10); } catch (e) { erro = e.message; }
    verificar(erro, 'arquivo fechado não lê mais');
    S.cfg().fservMaxGB = 0.0002;   // ~214 KB: o grande.bin (400 KB) fica de fora
    const l2 = await F.listar('', Math.round(0.0002 * 1024 ** 3));
    verificar(!l2.itens.some((i) => i.nome === 'grande.bin') && l2.grandes === 1, 'acima do limite não aparece (e conta quantos)');
  }

  // ---- 4. a Visita navega e pede
  const b = S.buffer(r, 'Visita', 'pv');
  await esperar(() => { const x = S.acharBuffer(r, 'Visita'); return x && x.linhas.some((l) => l.texto === 'pronto'); }, 90000, 'a Visita ficar pronta');
  S.abrir(b.chave);
  S.processar('/msg Visita pode');

  // grampo: tudo que sai pro IRC daqui pra frente
  const enviadas = [];
  const enviar = r.irc.enviar.bind(r.irc);
  r.irc.enviar = (l) => { enviadas.push(l); return enviar(l); };

  const botao = (txt) => [...document.querySelectorAll('.linha.t-fserv button')].find((x) => x.textContent === txt && !x.closest('.linha').dataset.usado);
  const usar = (bt) => { bt.closest('.linha').dataset.usado = '1'; bt.click(); };
  await esperar(() => botao('Mandar'), 120000, 'pedido do texto.txt');
  verificar(textoTela().includes('Visita pediu "texto.txt"'), 'o pedido aparece na conversa privada com quem pediu');
  await T.foto('61-fserv-pedido');
  usar(botao('Mandar'));
  const envio = () => [...S.P2P.lista.values()].find((t) => t.papel === 'envia' && t.nome === 'texto.txt');
  await esperar(() => envio() && ['concluido', 'falhou'].includes(envio().estado), 60000, 'mandar o texto.txt');
  verificar(envio().estado === 'concluido', 'texto.txt entregue direto: ' + envio().estado + ' ' + (envio().motivo || ''));
  const ped = [...S.FSERV.pedidos.values()].find((p) => p.nome === 'texto.txt');
  await esperar(() => ped.estado === 'fim', 5000, 'pedido fechar');
  verificar(ped.resultado === 'concluido' && ped.h == null, 'pedido termina e o arquivo é fechado');
  verificar(textoTela().includes('entregue'), 'linha do pedido diz entregue');

  // programa: aviso também do lado do dono, e recusa
  await esperar(() => botao('Recusar') && textoTela().includes('pediu "programa.exe"'), 60000, 'pedido do programa.exe');
  verificar(textoTela().includes('É um programa'), 'pedido de programa avisa o dono');
  usar(botao('Recusar'));
  await esperar(() => { const x = S.acharBuffer(r, 'Visita'); return x && x.linhas.some((l) => l.texto === 'acabou'); }, 90000, 'a Visita acabar');
  {
    const tudo = enviadas.join('\n');
    verificar(!tudo.includes(pasta) && !tudo.includes(encodeURIComponent(pasta)) && !tudo.includes('compartilhada'), 'nada que saiu pro IRC tem o caminho ou o nome da pasta');
    verificar(enviadas.some((l) => /SATIRFSERV ITENS/.test(l)), 'a lista saiu em CTCP SATIRFSERV');
  }

  // ---- 5. regras e enxurrada, direto na porta de entrada
  const resposta = (nick, id) => enviadas.filter((l) => l.startsWith(`PRIVMSG ${nick} :\x01SATIRFSERV`) && l.includes(` ${id}`));
  const FS = S.FSERV;
  await FS.chegou('satirismo', 'SemConta', null, 'LISTA semconta01 1 %2F');
  await esperar(() => resposta('SemConta', 'semconta01').length, 5000, 'resposta pro sem conta');
  verificar(/NEGADO semconta01 conta/.test(resposta('SemConta', 'semconta01')[0]), 'sem conta: NEGADO conta');
  S.cfg().fservCanal = true;
  await FS.chegou('satirismo', 'Estranho', 'Estranho', 'LISTA estranho01 1 %2F');
  await esperar(() => resposta('Estranho', 'estranho01').length, 5000, 'resposta pro estranho');
  verificar(/NEGADO estranho01 canal/.test(resposta('Estranho', 'estranho01')[0]), 'só quem está num canal junto: NEGADO canal');
  S.cfg().fservCanal = false;
  for (const [i, c] of ['..%2Ffora%2Fsegredo.txt', 'atalho%2Fsegredo.txt', 'oculto.txt'].entries()) {
    const id = 'curioso0' + i + 'x';
    await FS.chegou('satirismo', 'Curioso', 'Curioso', `PEGA ${id} ${c}`);
    await esperar(() => resposta('Curioso', id).length, 5000, 'resposta pro curioso ' + i);
    verificar(new RegExp(`NEGADO ${id} naoexiste`).test(resposta('Curioso', id)[0]), `PEGA ${decodeURIComponent(c)}: NEGADO naoexiste`);
  }
  for (let i = 0; i < 5; i++) await FS.chegou('satirismo', 'Pedinte', 'Pedinte', `PEGA pedinte0${i}x texto.txt`);
  await dormir(1500);
  const doPedinte = [...FS.pedidos.values()].filter((p) => p.nick === 'Pedinte' && p.estado === 'pedido');
  verificar(doPedinte.length === 3, 'no máximo 3 pedidos esperando da mesma pessoa: ' + doPedinte.length);
  verificar(enviadas.filter((l) => /^PRIVMSG Pedinte .*NEGADO pedinte0\dx limite/.test(l)).length === 2, 'os outros 2 levam NEGADO limite');
  const respondidos = (de, prefixo) => new Set(enviadas.slice(de).filter((l) => l.startsWith('PRIVMSG ' + prefixo)).map((l) => /SATIRFSERV \w+ (\w+)/.exec(l)[1]));
  FS._zerarLimites();
  let antes = enviadas.length;
  for (let i = 0; i < 15; i++) await FS.chegou('satirismo', 'Spammer', 'Spammer', `LISTA spammer${String(i).padStart(2, '0')}x 1 %2F`);
  await dormir(9000);
  verificar(respondidos(antes, 'Spammer ').size === 10, `enxurrada da mesma pessoa: só 10 de 15 levam resposta (${respondidos(antes, 'Spammer ').size})`);
  FS._zerarLimites();
  antes = enviadas.length;
  for (let i = 0; i < 25; i++) await FS.chegou('satirismo', 'Bot' + i, 'Bot' + i, `LISTA botzinho${String(i).padStart(2, '0')} 1 %2F`);
  await dormir(12000);
  verificar(respondidos(antes, 'Bot').size === 20, `enxurrada de 25 pessoas: só 20 levam resposta por minuto (${respondidos(antes, 'Bot').size})`);
  verificar(enviadas.slice(antes).some((l) => /NEGADO botzinho\d+ ocupada/.test(l)), 'quem chega enquanto outro recebe a lista leva "ocupada"');
  // ITENS e NEGADO que ninguém pediu: ignorados
  await FS.chegou('satirismo', 'Spammer', 'Spammer', 'ITENS naopedido 1 1 1/1 1 0 f:10:x.txt');
  await FS.chegou('satirismo', 'Spammer', 'Spammer', 'NEGADO naopedido recusou');
  verificar(true, 'ITENS/NEGADO sem pedido não quebram nada');

  // ---- 6. desligar recusa o que estava esperando e fecha a porta
  await S.desligarFserv();
  verificar(!(await F.estado()).ligada, 'desligou');
  await esperar(() => enviadas.filter((l) => /^PRIVMSG Pedinte .*NEGADO pedinte0\dx recusou/.test(l)).length === 3, 8000, 'recusar os pendentes');
  verificar(true, 'desligar recusa os 3 pedidos pendentes');
  {
    let erro = '';
    try { await F.abrir('texto.txt', 0); } catch (e) { erro = e.message; }
    verificar(/desligada/.test(erro), 'desligada, não abre mais nada');
  }
  await T.foto('63-fserv-dono-fim');
});
