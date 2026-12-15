// Roteiro: abre Opções em cada página e em cada tema e confere que nada transborda de lado
// (o Hebe viu a página Sons cortada no tema DOS: a caixa rolava pro lado e escondia as categorias).
// Usa uma pasta de dados já configurada (ex.: a do roteiro-dono), sem servidor.
rodar(async () => {
  const S = window.__satirirc;
  await dormir(1500);
  const problemas = [];
  for (const tema of ['claro', 'suave', 'escuro', 'mono']) {
    for (const pag of ['conexao', 'ausente', 'sons', 'visual', 'fserv']) {
      const [modo, paleta] = { claro: ['claro', ''], suave: ['claro', 'suave'], escuro: ['escuro', ''], mono: ['escuro', 'mono'] }[tema];
      document.body.dataset.modo = modo;
      if (paleta) document.body.dataset.paleta = paleta; else delete document.body.dataset.paleta;
      S.cfg().modo = tema;
      const p = S.dialogoOpcoes(pag);
      await esperarModal('Opções do SatirIRC');
      const corpo = modalAtual().querySelector('.corpo-modal');
      const vaza = corpo.scrollWidth - corpo.clientWidth;
      if (vaza > 1) problemas.push(`${tema}/${pag}: transborda ${vaza}px`);
      if (pag === 'sons' || pag === 'fserv') await T.foto(`70-${pag}-${tema}`);
      clicar('Cancelar');
      await p;
    }
  }
  verificar(!problemas.length, 'nenhuma página de Opções transborda de lado' + (problemas.length ? ': ' + problemas.join('; ') : ''));
});
