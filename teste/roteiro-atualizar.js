// Roteiro: atualizador, rodando do código (SATIRIRC_TIPO=win, SATIRIRC_ATUALIZAR_SECO=1: baixa e
// confere, mas não instala). Precisa do teste/site-falso-atualizacao.py servindo uma pasta com um
// SatirIRC-Instalar-9.9z.exe (+ SatirIRC-novidades-9.9z.txt) e SATIRIRC_SITE apontando pra ele.
// Com MENTIR_SHA=1 no site falso, rode com SATIRIRC_TESTE_ESPERA_ERRO=1: espera a recusa.
rodar(async () => {
  const S = window.__satirirc;
  const esperaErro = (await T.env('SATIRIRC_TESTE_ESPERA_ERRO')) === '1';
  verificar(/^\d+\.\d+[a-z]?$/.test(window.ponte.versao), 'o app sabe a própria versão: ' + window.ponte.versao);

  // Pasta de dados vazia: passa pelo assistente (servidor IRC falso) antes.
  await esperarModal('Bem-vinde');
  preencher('nick', 'Atualiza');
  clicar('Conectar');
  await esperarModal('Registrar o apelido', 15000);
  preencher('senha', 'atualiza1234');
  preencher('confirma', 'atualiza1234');
  clicar('Registrar');
  await esperar(() => S.redes.get('satirismo').irc.conta === 'Atualiza', 8000, 'conta criada');
  await esperarModal('Lista de canais', 6000).then(() => clicar('Fechar')).catch(() => {});

  // 1. Sozinho, uns segundos depois de abrir: a janela aparece.
  await esperarModal('Saiu versão nova', 20000);
  const txt = modalAtual().innerText;
  verificar(txt.includes(window.ponte.versao) && txt.includes('9.9z'), 'diz a versão atual e a nova');
  verificar(txt.includes('teste de novidade'), 'mostra o que mudou');
  await T.foto('60-versao-nova');

  // 2. Pular esta versão: fica salvo e não pergunta mais sozinho.
  clicar('Pular esta versão');
  await esperar(() => S.cfg().pularVersao === '9.9z', 3000, 'pular salvo');
  verificar(true, 'pular esta versão fica salvo');

  // 3. Ajuda → Procurar versão nova: pergunta mesmo pulada.
  S.procurarAtualizacao();
  await esperarModal('Saiu versão nova', 10000);
  verificar(true, 'procurar na mão oferece mesmo a versão pulada');

  // 4. Atualizar agora: baixa (passando pela trava do e-mail com o cabeçalho do app) e confere.
  clicar('Atualizar agora');
  if (esperaErro) {
    await esperar(() => modalAtual().querySelector('.erro-modal:not([hidden])'), 20000, 'recusa');
    const e = modalAtual().querySelector('.erro-modal').textContent;
    verificar(e.includes('código de conferência não bate'), 'SHA errado: recusa e não troca nada');
    await T.foto('62-sha-errado');
    clicar('Depois');
    return;
  }
  await esperar(() => modalAtual().innerText.includes('Baixado e conferido'), 30000, 'download conferido');
  verificar(true, 'baixou pela trava e o SHA-256 bateu');
  await T.foto('61-baixado');
  clicar('Depois');
});
