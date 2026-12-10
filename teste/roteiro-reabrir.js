// Roteiro 5: reabre o app com os dados de uma rodada anterior e confere se as janelas voltaram.
window.__testeIdade = true;
rodar(async () => {
  const S = window.__satirirc;
  await dormir(1500);
  verificar(!tituloModal().includes('maiores de 18'), 'quem já confirmou os 18 não vê o aviso de novo');
  await esperar(() => S.janelas.size > 1, 8000, 'janelas restauradas');
  T.log('janelas: ' + [...S.janelas.values()].map((j) => S.buffers.get(j.chave)?.nome + ':' + j.estado).join(', ') + ' | arranjo ' + S.cfg().arranjo);
  verificar(S.janelas.size >= 5, 'janelas da última vez voltaram');
  await esperar(() => S.redes.get('satirismo').irc.conta === 'zaro', 15000, 'login sozinho');
  await dormir(1500);
  S.processar('/query Satirzinho');
  await esperar(() => [...document.querySelectorAll('.linha.antiga')].some((l) => l.textContent.includes('guarda isso aqui, robô')), 5000, 'conversa antiga de volta');
  verificar(document.body.innerText.includes('até aqui é conversa guardada neste computador'), 'conversa privada da última vez aparece ao reabrir');
  await T.foto('40-reaberto');
});
