// Roteiro: bandeja do Windows (o bonequinho perto do relógio). Servidor falso, pasta de dados vazia.
// O X esconde e continua conectado; recado põe a bolinha; abrir tira; a opção desliga; Sair sai.
rodar(async () => {
  await esperarModal('Bem-vinde');
  preencher('nick', 'Bandeja');
  clicar('Conectar');
  await esperarModal('Registrar o apelido', 15000);
  preencher('senha', 'bandeja1234');
  preencher('confirma', 'bandeja1234');
  clicar('Registrar');
  const S = window.__satirirc;
  const irc = S.redes.get('satirismo').irc;
  await esperar(() => irc.conta === 'Bandeja', 8000, 'conta criada e logada');
  await esperarModal('Lista de canais', 6000).then(() => clicar('Fechar')).catch(() => {});

  let j = await T.janela();
  verificar(j.bandeja && j.visivel && !j.avisou, 'bonequinho na bandeja, janela aberta');

  await T.janela('fechar');                           // = clicar no X
  await esperar(async () => !(await T.janela()).visivel, 3000, 'janela escondida');
  j = await T.janela();
  verificar(j.avisou, 'avisou uma vez que foi pra bandeja');
  await dormir(2500);
  verificar(irc.conectado, 'escondido continua conectado (sem QUIT)');

  window.ponte.chamarAtencao('Hiei (privado)', 'cadê o trem do icq');
  await esperar(async () => (await T.janela()).recado, 3000, 'bolinha de recado');
  verificar(true, 'recado com o app escondido põe a bolinha vermelha');

  j = await T.janela('mostrar');
  await dormir(300);
  j = await T.janela();
  verificar(j.visivel && !j.recado, 'clicar no bonequinho abre a janela e tira a bolinha');

  // A opção nas Opções → Aparência existe e desliga.
  const op = S.dialogoOpcoes('visual');
  await esperarModal('Opções do SatirIRC');
  const caixa = modalAtual().querySelector('[name="bandeja"]');
  verificar(caixa && caixa.checked, 'opção da bandeja nas Opções, ligada de fábrica');
  await T.foto('50-opcao-bandeja');
  caixa.checked = false;
  clicar('OK');
  await op;
  verificar(S.cfg().fecharPraBandeja === false, 'desligar a opção fica salvo');

  // Religa e sai pelo menu Arquivo → Sair: tem que sair de verdade mesmo com a bandeja ligada.
  await window.ponte.config.salvar({ fecharPraBandeja: true });
  T.log('TUDO CERTO (agora o Sair tem que fechar o app com código 0)');
  window.ponte.sair();
  await dormir(6000);
  throw new Error('o Sair não fechou o app');
});
