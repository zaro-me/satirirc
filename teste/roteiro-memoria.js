// SATIRIRC_TESTE_VISIBILIDADE=1, dados vazios e idioma pt. Sem conexão.
rodar(async () => {
  await esperarModal('Bem-vinde');
  const S = window.__satirirc;
  const rede = S.redes.get('satirismo');
  const b = S.statusDe(rede);
  const j = S.janelas.get(b.chave);
  await T.janela('fechar');
  await esperar(() => document.hidden);
  const inicio = performance.now();
  for (let i = 0; i < 5000; i++) rede.irc.emitir('status', { texto: 'teste ' + i });
  T.log('Tempo (ms): ' + Math.round(performance.now() - inicio));
  verificar(!j.mensagens.childElementCount, 'sem linhas na bandeja');
  verificar(b.linhas.length === 1500, 'histórico limitado');
  await T.janela('mostrar');
  await esperar(() => !document.hidden);
  verificar(j.mensagens.childElementCount === 1500 && j.mensagens.lastElementChild.textContent.includes('teste 4999'), 'histórico restaurado');
  S.minimizar(b.chave);
  rede.irc.emitir('status', { texto: 'mais uma' });
  verificar(!j.mensagens.childElementCount, 'sem linhas ao minimizar a conversa');
  S.abrir(b.chave);
  verificar(j.mensagens.lastElementChild.textContent.includes('mais uma'), 'conversa restaurada');
});
