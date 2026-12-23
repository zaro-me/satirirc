// Roteiro: fotografa as janelas que uma pessoa vê na primeira vez que abre o SatirIRC
// (pasta de dados vazia). Não mexe em nada além de escolher um apelido.
window.__testeIdade = true;
rodar(async () => {
  await esperarModal('maiores de 18');
  await dormir(1200);
  await T.foto('p0-aviso-18');
  modalAtual().querySelector('[name="maior18"]').checked = true;
  clicar('Concordar');
  await esperarModal('Bem-vinde');
  verificar(!!window.__satirirc.cfg().maior18, 'confirmou os 18 e ficou guardado');
  await dormir(2500);
  await T.foto('p1-boas-vindas');
  preencher('nick', 'Novata');
  clicar('Conectar');

  await esperarModal('Registrar o apelido', 15000);
  await dormir(1500);
  await T.foto('p2-registro-oferecido');
  clicar('Agora não');

  await esperarModal('Lista de canais', 6000);
  await dormir(600);
  await T.foto('p3-lista-de-canais');
  clicar('Fechar');
  await dormir(600);
  await T.foto('p4-tela-principal');

  // Menus por cima das janelas de chat
  const S = window.__satirirc;
  const menu = [...document.querySelectorAll('#menus .rotulo-menu')].find((b) => /Exibir/.test(b.textContent));
  menu.click();
  await dormir(200);
  const lista = [...document.querySelectorAll('.lista-menu')].find((l) => l.offsetParent);
  const r = lista.getBoundingClientRect();
  const noPonto = document.elementFromPoint(r.left + r.width / 2, r.bottom - 6);
  verificar(lista.contains(noPonto), 'menu aberto fica por cima das janelas');
  await T.foto('p5-menu-por-cima');
  document.body.click();
  await dormir(200);

  // Minimizada não cobre a caixa de texto de ninguém
  const status = [...S.janelas.values()].find((j) => S.buffers.get(j.chave).tipo === 'status');
  S.minimizar(status.chave);
  await dormir(300);
  const naAba = [...document.querySelectorAll('#abas .aba')].filter((a) => a.title.startsWith(S.buffers.get(status.chave).nome));
  verificar(naAba.length === 1 && naAba[0].offsetHeight > 0 && document.querySelector('#minimizadas').offsetHeight === 0, 'com as abas à vista, a minimizada aparece só em cima, sem repetir embaixo');
  await T.foto('p6a-minimizada-so-na-aba');
  naAba[0].click();
  await dormir(200);
  verificar(!S.janelas.get(status.chave).sec.hidden, 'clicar na aba restaura a minimizada');
  S.minimizar(status.chave);
  document.body.classList.add('sem-abas');
  await dormir(300);
  const faixa = document.querySelector('#minimizadas').getBoundingClientRect();
  const cobertas = [...document.querySelectorAll('.janela-mdi:not([hidden]) .entrada')].filter((e) => e.getBoundingClientRect().bottom > faixa.top + 1);
  verificar(faixa.height > 0 && cobertas.length === 0, 'sem as abas, a minimizada fica numa faixa própria, sem cobrir a caixa de texto');
  await T.foto('p6-minimizada');
  document.body.classList.remove('sem-abas');

  // Sobre, pelo menu Ajuda
  [...document.querySelectorAll('#menus .rotulo-menu')].find((b) => /Ajuda/.test(b.textContent)).click();
  await dormir(200);
  [...document.querySelectorAll('.item-menu')].find((b) => /Sobre o SatirIRC/.test(b.textContent)).click();
  await esperarModal('Sobre o SatirIRC');
  const link = modalAtual().querySelector('a[href="https://x.com/zaro"]');
  verificar(link && link.textContent === '@zaro', 'rodapé do Sobre com @zaro');
  await dormir(1500);
  await T.foto('p7-sobre');
  clicar('OK');

  // O aviso de 18+ saiu do menu Ajuda e virou a aba "Aviso (18+)" do Sobre, sem caixa pra marcar.
  await dormir(300);
  [...document.querySelectorAll('#menus .rotulo-menu')].find((b) => /Ajuda/.test(b.textContent)).click();
  await dormir(200);
  verificar(![...document.querySelectorAll('.item-menu')].some((b) => /maiores de 18/.test(b.textContent)), 'o aviso de 18+ não ocupa mais lugar no menu Ajuda');
  [...document.querySelectorAll('.item-menu')].find((b) => /Sobre o SatirIRC/.test(b.textContent)).click();
  await esperarModal('Sobre o SatirIRC');
  modalAtual().querySelector('.guia[data-aba="aviso"]').click();
  await dormir(200);
  verificar(modalAtual().innerText.includes('Você confirmou que tem 18 anos ou mais em'), 'aviso de 18+ na aba do Sobre, com a data da confirmação');
  verificar(!modalAtual().querySelector('[name="maior18"]'), 'pelo Sobre não pede pra confirmar de novo');
  await T.foto('p8-aviso-no-sobre');
  clicar('OK');
});
