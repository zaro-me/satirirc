// Roteiro: registrou o apelido no SatirIRC -> o app oferece o site grátis do E-2K (a conta é a mesma).
// Precisa de um e2k.py rodando sem prévia, com SATIRIRC_E2K apontando pra ele. Sem E-2K aberto
// (o normal antes do lançamento), o app não oferece nada: isso o roteiro-novato já cobre.
rodar(async () => {
  await esperarModal('Bem-vinde');
  preencher('nick', 'Saro');
  clicar('Conectar');

  await esperarModal('Registrar o apelido', 15000);
  const S = window.__satirirc;
  const irc = S.redes.get('satirismo').irc;
  preencher('senha', 'saro12345');
  preencher('confirma', 'saro12345');
  clicar('Registrar');
  await esperar(() => irc.conta === 'Saro', 8000, 'conta criada e logada');
  // primeira vez o app abre a lista de canais sozinho; a oferta vem depois dela
  await esperar(() => modalAtual() && /Lista de canais|Ganhou um site/.test(modalAtual().textContent), 10000, 'algum modal');
  if (/Lista de canais/.test(modalAtual().textContent)) { clicar('Fechar'); await dormir(300); }
  await esperarModal('Ganhou um site grátis', 10000);
  verificar(modalAtual().textContent.includes('Saro'), 'a oferta fala o apelido');
  await T.foto('e2k-oferta-site');
  clicar('Agora não');
  await dormir(300);
});
