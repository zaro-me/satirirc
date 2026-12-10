// Roteiro: o aviso de 18+ (pasta de dados vazia). Tenta entrar sem marcar a caixa, depois aperta
// NÃO e confere o xingamento. Não aperta o último botão (ele abre o site da Playmobil e fecha o app).
window.__testeIdade = true;
rodar(async () => {
  await esperarModal('maiores de 18');
  await dormir(800);
  await T.foto('i1-aviso-18');
  verificar(textoDoModal().includes('cunho maduro e intelectual'), 'o aviso fala das piadas maduras');
  verificar(!window.__satirirc.redes.get('satirismo').irc.conectado, 'não conecta em nada antes de confirmar');

  clicar('Concordar');
  await esperar(() => modalAtual().querySelector('.erro-modal:not([hidden])'), 3000, 'erro sem a caixa');
  verificar(tituloModal().includes('maiores de 18'), 'sem marcar a caixa, não entra');
  await T.foto('i2-aviso-sem-caixa');

  clicar('NÃO');
  await esperarModal('Volta pro berço');
  const x = textoDoModal();
  for (const p of ['CRIANÇA', 'FEDELHO', 'MULEKE', 'PIVETE', 'Playmobil', 'dinossauro', 'Power Ranger', 'roqueirinha']) verificar(x.includes(p), 'xingamento tem: ' + p);
  await T.foto('i3-volta-pro-berco');
  verificar(!window.__satirirc.cfg().maior18, 'quem disse NÃO não fica marcado como maior');
});
function textoDoModal() { return modalAtual().innerText; }
