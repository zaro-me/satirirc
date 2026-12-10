// Roteiro 2: pessoa nova. Entra sem conta, fica ausente (com troca de nick, que funciona
// pra quem não tem conta), volta, registra o apelido pelo pop-up e reconecta já logada.
rodar(async () => {
  await esperarModal('Bem-vinde');
  preencher('nick', 'Novato');
  clicar('Conectar');

  await esperarModal('Registrar o apelido', 15000);
  await T.foto('11-registro-oferecido');
  clicar('Agora não');

  const S = window.__satirirc;
  const irc = S.redes.get('satirismo').irc;
  await esperarModal('Lista de canais', 6000); // primeira vez: abre o explorador sozinho
  clicar('Fechar');

  S.ficarAusente(S.M.MOTIVOS_AUSENCIA[1]);
  await esperar(() => irc.nick === 'Novato|comendo', 5000, 'nick de ausente');
  await dormir(300);
  await T.foto('12-ausente-com-nick');
  S.voltar();
  await esperar(() => irc.nick === 'Novato' && !irc.ausente, 5000, 'voltar ao nick');

  S.processar('/registrar');
  await esperarModal('Registrar o apelido');
  preencher('senha', 'abc');
  preencher('confirma', 'abc');
  clicar('Registrar');
  await esperar(() => !modalAtual().querySelector('.erro-modal').hidden, 3000, 'erro de senha curta');
  await T.foto('13-registro-senha-curta');
  preencher('senha', 'novato123');
  preencher('confirma', 'novato123');
  clicar('Registrar');
  await esperar(() => irc.conta === 'Novato', 8000, 'conta criada e logada');
  await dormir(500);
  await T.foto('14-registrado');

  // Reconecta: tem que entrar sozinho, já logado, sem pop-up nenhum.
  S.processar('/reconectar');
  await esperar(() => !irc.registrado, 5000, 'desconectar');
  await esperar(() => irc.registrado && irc.conta === 'Novato', 15000, 'voltar logado sozinho');
  await dormir(2500);
  verificar(!modalAtual(), 'nenhum pop-up depois de reconectar logado');
  await T.foto('15-reconectou-logado');

  // Logado também troca pro apelido de ausente (servidor com force-nick-equals-account: false).
  // O caminho antigo (servidor que amarra o apelido) se testa com FALSO_AMARRA=1 no servidor falso.
  const r = S.redes.get('satirismo');
  S.ficarAusente(S.M.MOTIVOS_AUSENCIA[1]);
  await esperar(() => irc.nick === 'Novato|comendo' && irc.ausente, 5000, 'ausente logado com apelido');
  verificar(irc.conta && !r.nickAmarrado, 'logado e ausente como Novato|comendo');
  await T.foto('16-ausente-logado');
  S.voltar();
  await esperar(() => irc.nick === 'Novato' && !irc.ausente, 5000, 'voltar ao nick logado');
});
