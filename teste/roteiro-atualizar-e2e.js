// Roteiro de ponta a ponta com o PORTÁTIL de verdade (dois builds de teste, 0.0a e 0.0b).
// Roda o 0.0a: ele acha o 0.0b no site falso, baixa, fecha, se troca e abre de novo. O 0.0b,
// aberto pelo trocador com o mesmo roteiro, só tira a foto "atualizado" e sai.
rodar(async () => {
  const S = window.__satirirc;
  if (window.ponte.versao === '0.0b') {
    await T.foto('atualizado-0.0b');
    return;
  }
  await esperarModal('Bem-vinde');
  preencher('nick', 'Portatil');
  clicar('Conectar');
  await esperarModal('Registrar o apelido', 15000);
  preencher('senha', 'portatil1234');
  preencher('confirma', 'portatil1234');
  clicar('Registrar');
  await esperar(() => S.redes.get('satirismo').irc.conta === 'Portatil', 8000, 'conta criada');
  await esperarModal('Lista de canais', 6000).then(() => clicar('Fechar')).catch(() => {});
  await esperarModal('Saiu versão nova', 30000);
  verificar(modalAtual().innerText.includes('O portátil baixa'), 'sabe que é o portátil');
  clicar('Atualizar agora');
  await esperar(() => modalAtual() && modalAtual().innerText.includes('Fechando pra trocar'), 30000, 'baixado');
  T.log('baixou; agora o app tem que fechar sozinho');
  await dormir(20000);
  throw new Error('não fechou pra trocar');
});
