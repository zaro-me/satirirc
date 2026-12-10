// Roteiro 4: duas redes de verdade ao mesmo tempo (Satirismo + BrasIRC). Só conecta e sai.
rodar(async () => {
  const S = window.__satirirc;
  await esperar(() => S.redes.get('brasirc'), 10000, 'rede brasirc criada');
  const a = S.redes.get('satirismo').irc, b = S.redes.get('brasirc').irc;
  await esperar(() => a.registrado && b.registrado, 40000, 'as duas redes conectadas');
  T.log('satirismo: ' + a.nick + ' | brasirc: ' + b.nick + ' ' + (b.isupport.NETWORK || ''));
  if (document.querySelector('#fundo-modal > .modal')) document.querySelector('#fundo-modal .rodape-modal button:last-child').click();
  S.abrir(S.statusDe(S.redes.get('brasirc')).chave);
  S.organizar('colunas');
  await dormir(2500);
  await T.foto('30-duas-redes');
  verificar(document.querySelector('#lista-arvore').innerText.includes('BrasIRC'), 'BrasIRC na árvore');
  a.sair('teste'); b.sair('teste');
  await dormir(800);
});
