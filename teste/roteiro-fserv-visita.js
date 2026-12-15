// Roteiro FServ, lado de quem visita ("Visita"). Veja roteiro-fserv-dono.js.
const dadosDeTeste = (n) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = (i * 31 + (i >> 8)) & 255; return a; };
const hex = (buf) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');

rodar(async () => {
  await esperarModal('Bem-vinde');
  preencher('nick', 'Visita');
  clicar('Conectar');
  await esperarModal('Registrar o apelido', 15000);
  clicar('Agora não');
  await esperarModal('Lista de canais', 8000);
  clicar('Fechar');
  const S = window.__satirirc;
  const r = S.redes.get('satirismo');
  const pasta = await T.env('SATIRIRC_TESTE_FSERV_PASTA');
  await esperar(() => r.irc.registrado, 10000, 'conectar');

  // Repete o "pronto" até o Dono mandar "pode" (o outro app pode conectar depois deste).
  const avisar = setInterval(() => S.processar('/msg Dono pronto'), 3000);
  S.processar('/msg Dono pronto');
  try { await esperar(() => { const b = S.acharBuffer(r, 'Dono'); return b && b.linhas.some((l) => l.texto === 'pode'); }, 120000, 'o Dono ligar a FServ'); }
  finally { clearInterval(avisar); }
  const pv = S.buffer(r, 'Dono', 'pv');
  S.abrir(pv.chave);

  const linhas = () => [...modalAtual().querySelectorAll('.rolagem tbody tr')].map((tr) => tr.innerText);
  const situacao = () => modalAtual().querySelector('.aviso-lista').textContent;
  const linhaDe = (nome) => [...modalAtual().querySelectorAll('.rolagem tbody tr')].find((tr) => tr.innerText.includes(nome));
  const dois = (tr) => tr.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));

  // ---- 1. sem conta: a MOTD aparece, e o Dono (que só libera pra quem tem conta) barra
  S.abrirFserv(r, 'Dono');
  await esperarModal('FServ de Dono');
  const motd = modalAtual().querySelector('.motd-fserv').innerText;
  verificar(motd.includes('MOTD da FServ') && motd.includes('responsabilidade dessa pessoa') && motd.includes('ban imediato'), 'MOTD da FServ aparece ao abrir (responsabilidade de quem compartilha, ban imediato)');
  await esperar(() => situacao().includes('só abre pra quem tem conta'), 30000, 'recusa por falta de conta');
  verificar(true, 'sem conta registrada: barrado, com explicação');
  clicar('Fechar');

  // ---- 2. registra a conta e volta
  document.getElementById('st-conta').click();
  await esperarModal('Registrar o apelido', 8000);
  preencher('senha', 'visita1234');
  preencher('confirma', 'visita1234');
  clicar('Registrar');
  await esperar(() => r.irc.conta === 'Visita', 8000, 'conta criada');
  await dormir(500);

  S.abrirFserv(r, 'Dono');
  await esperarModal('FServ de Dono');
  await esperar(() => linhas().some((l) => l.includes('texto.txt')), 30000, 'a lista chegar');
  {
    const ls = linhas().join('\n');
    verificar(ls.includes('musica') && ls.includes('texto.txt') && ls.includes('programa.exe'), 'lista chegou: ' + ls.replace(/\n/g, ' | '));
    for (const n of ['oculto', 'sistema', 'atalho', '.escondido', 'vazio', 'grande.bin', 'segredo']) verificar(!ls.includes(n), `"${n}" não aparece pra quem visita`);
    verificar(linhaDe('programa.exe').innerText.includes('(programa)'), 'programa marcado na lista');
    verificar(situacao().includes('1 acima do tamanho'), 'avisa que tem arquivo acima do limite escondido');
    const tudo = modalAtual().innerText;
    verificar(!tudo.includes(pasta) && !tudo.includes('compartilhada'), 'nem o caminho nem o nome da pasta do Dono aparecem');
    verificar(modalAtual().querySelector('.fserv-onde').textContent === '/', 'a pasta aparece como "/"');
  }
  await T.foto('62-fserv-visita-lista');

  // ---- 3. entra na subpasta e volta
  dois(linhaDe('musica'));
  await esperar(() => linhas().some((l) => l.includes('faixa.mp3')), 20000, 'abrir a pasta musica');
  verificar(modalAtual().querySelector('.fserv-onde').textContent === '/musica', 'entrou em /musica');
  clicar('Subir');
  await esperar(() => linhas().some((l) => l.includes('texto.txt')), 20000, 'voltar pra raiz');

  // ---- 4. pede o texto.txt: o Dono aprova e chega sozinho (sem botão Aceitar)
  dois(linhaDe('texto.txt'));
  await esperar(() => situacao().includes('Pedido mandado'), 3000, 'pedido mandado');
  const t1 = () => [...S.P2P.lista.values()].find((t) => t.papel === 'recebe' && t.nome === 'texto.txt');
  await esperar(() => t1() && ['concluido', 'falhou'].includes(t1().estado), 120000, 'receber o texto.txt');
  verificar(t1().estado === 'concluido', 'texto.txt recebido: ' + t1().estado + ' ' + (t1().motivo || ''));
  verificar(t1().daFserv, 'aceito sozinho, porque foi pedido');
  verificar(t1().sha256 === hex(await crypto.subtle.digest('SHA-256', dadosDeTeste(200000))), 'chegou idêntico (sha256 confere)');

  // ---- 5. programa: aviso antes de pedir; o Dono recusa
  dois(linhaDe('programa.exe'));
  await esperarModal('É um programa', 5000);
  verificar(modalAtual().innerText.includes('Só abre se confiar muito'), 'aviso de programa antes de pedir');
  clicar('Pedir mesmo assim');
  await esperar(() => textoTela().includes('"programa.exe" da FServ de Dono não vem: Dono recusou.'), 90000, 'recusa do programa');
  verificar(true, 'recusa aparece pra quem pediu');
  await esperarModal('FServ de Dono');
  clicar('Fechar');

  // ---- 6. oferta que ninguém pediu (ou de outra pessoa, ou com outro tamanho) não entra sozinha
  {
    const id1 = S.FSERV.pedirArquivo(r.id, 'Ninguem', 'x.txt', { nome: 'x.txt', tamanho: 10 });
    await S.P2P.chegou('satirismo', 'Intruso', `OFERTA ${id1} 10 x.txt`);
    verificar(S.P2P.lista.get(id1).estado === 'oferta', 'oferta com o id certo mas de outra pessoa: pergunta, não aceita sozinha');
    const id2 = S.FSERV.pedirArquivo(r.id, 'Ninguem', 'y.txt', { nome: 'y.txt', tamanho: 10 });
    await S.P2P.chegou('satirismo', 'Ninguem', `OFERTA ${id2} 999999 y.txt`);
    verificar(S.P2P.lista.get(id2).estado === 'oferta', 'oferta com tamanho diferente do da lista: pergunta, não aceita sozinha');
    S.P2P.recusar(id1);
    S.P2P.recusar(id2);
  }
  // lista que ninguém pediu não abre nada
  await S.FSERV.chegou('satirismo', 'Dono', 'Dono', 'ITENS naopedido 1 1 1/1 1 0 f:10:x.txt');
  verificar(tituloModal() === '', 'ITENS sem pedido não abre nada');

  S.processar('/msg Dono acabou');
  await dormir(3000);
});
