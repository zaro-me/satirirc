// Roteiro: conta presa ao próprio apelido (Ergo com always-on ligado na conta, ou servidor antigo
// com force-nick-equals-account). Roda com FALSO_AMARRA=1 no servidor falso e pasta de dados vazia.
// O /nick tem que explicar em português e ensinar o comando do NickServ.
rodar(async () => {
  await esperarModal('Bem-vinde');
  preencher('nick', 'Presa');
  clicar('Conectar');
  await esperarModal('Registrar o apelido', 15000);
  preencher('senha', 'presa1234');
  preencher('confirma', 'presa1234');
  clicar('Registrar');
  const S = window.__satirirc;
  const irc = S.redes.get('satirismo').irc;
  await esperar(() => irc.conta === 'Presa', 8000, 'conta criada e logada');
  await esperarModal('Lista de canais', 6000).then(() => clicar('Fechar')).catch(() => {});

  S.processar('/nick auei');
  await esperar(() => textoTela().includes('always-on'), 5000, 'explicação do erro');
  const t = textoTela();
  verificar(t.includes('O servidor não deixou trocar de apelido') && t.includes('/msg NickServ SET always-on false'), 'erro do apelido preso explicado, com o comando');
  verificar(!t.includes('You must use your account name'), 'sem o inglês cru do Ergo');
  verificar(irc.nick === 'Presa', 'continua Presa');
  await T.foto('17-apelido-preso');
});
