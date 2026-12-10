// Roteiro 3: servidor de verdade (irc.satirismo.org:6697, TLS). Não registra nada.
// Precisa de uma config prévia com primeiraVez:false e um canal de teste.
rodar(async () => {
  const S = window.__satirirc;
  await esperar(() => S.redes.get('satirismo'), 10000, 'rede criada');
  const irc = S.redes.get('satirismo').irc;
  await esperar(() => irc.registrado, 20000, 'conectar no servidor real');
  T.log('caps: ' + [...irc.caps].join(' '));
  await esperarModal('Registrar o apelido', 8000);
  clicar('Agora não');
  await esperar(() => irc.canal('#satirirc-teste'), 8000, 'entrar no canal de teste');

  S.ficarAusente(S.M.MOTIVOS_AUSENCIA[3]);
  await esperar(() => irc.nick.endsWith('|trampo'), 6000, 'nick de ausente no Ergo real');
  S.voltar();
  await esperar(() => !irc.nick.includes('|'), 6000, 'voltar ao nick');

  S.processar('/np');
  await dormir(3000);

  S.abrirExplorador(S.redes.get('satirismo'));
  await esperarModal('Lista de canais');
  await dormir(800);
  await T.foto('20-real-explorador-esperando');
  await esperar(() => modalAtual().querySelector('td.canal'), 75000, 'lista real de canais');
  await dormir(1000);
  T.log('aviso: ' + modalAtual().querySelector('.aviso-lista').textContent);
  T.log('tabela: ' + modalAtual().querySelector('tbody').innerText.replace(/\s+/g, ' ').slice(0, 300));
  await T.foto('21-real-explorador');
  clicar('Fechar');
  await dormir(300);
  await T.foto('22-real-canal');
  irc.sair('teste do SatirIRC');
  await dormir(800);
});
