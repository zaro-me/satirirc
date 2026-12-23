// Roteiro: o SatirIRC inteiro em inglês (SATIRIRC_IDIOMA=en, pasta de dados vazia).
// Confere: aviso 18+, assistente, LANGUAGE en no servidor, entra SÓ no #satirismo-en, menus,
// Opções (com o seletor de idioma), Configurações do canal, personagens com legenda, manual,
// Sobre. No fim lista os textos que apareceram sem tradução (SatirIdioma.faltas()).
window.__testeIdade = true;
rodar(async () => {
  const S = () => window.__satirirc;
  verificar(window.SatirIdioma && window.SatirIdioma.ingles, 'app abriu em inglês');
  verificar(document.documentElement.lang === 'en', '<html lang="en">');

  await esperarModal('adults only');
  await dormir(1200);
  await T.foto('en-01-aviso-18');
  const av = modalAtual().innerText;
  verificar(/stove/.test(av) && /artistic resurrection/.test(av), 'aviso 18+ reescrito em inglês (com o fogão)');
  modalAtual().querySelector('[name="maior18"]').checked = true;
  clicar('Agree');

  await esperarModal('Welcome to SatirIRC');
  await dormir(1500);
  verificar(modalAtual().querySelector('select[name="idioma"]').value === 'en', 'assistente já mostra English no seletor de idioma');
  await T.foto('en-02-boas-vindas');
  preencher('nick', 'Gringo');
  clicar('Connect');

  await esperarModal('Register the nickname', 15000);
  await dormir(1200);
  await T.foto('en-03-registro');
  clicar('Not now');

  await esperar(() => [...S().redes.values()][0]?.irc.registrado, 15000, 'conectou');
  const r = () => [...S().redes.values()][0];
  await esperar(() => S().acharBuffer(r(), '#satirismo-en'), 8000, 'entrou no #satirismo-en');
  verificar(!S().acharBuffer(r(), '#SATIRISMO.ORG'), 'NÃO entrou no #SATIRISMO.ORG (é em português)');
  verificar(S().cfg().idioma === 'en', 'idioma ficou gravado no config (en)');

  // O servidor responde em inglês depois do LANGUAGE en.
  S().processar('/ns help', S().bufferFoco());
  await esperar(() => /Command received/.test(document.body.innerText), 6000, 'NickServ em inglês');
  verificar(true, 'LANGUAGE en mandado: NickServ respondeu em inglês');

  // Lista de canais que abre sozinha na primeira vez
  try { await esperarModal('Channel list', 5000); await dormir(500); await T.foto('en-04-lista-canais'); clicar('Close'); } catch {}
  await dormir(600);
  S().focar(S().acharBuffer(r(), '#satirismo-en').chave);
  await dormir(800);
  await T.foto('en-05-tela-principal');
  const rotulos = [...document.querySelectorAll('#menus .rotulo-menu')].map((b) => b.textContent.trim());
  verificar(['File', 'View', 'Channels', 'Tools', 'Commands', 'Window', 'Help'].every((m) => rotulos.some((x) => x.includes(m))), 'menus em inglês: ' + rotulos.join(' '));

  // Menu Help aberto
  [...document.querySelectorAll('#menus .rotulo-menu')].find((b) => /Help/.test(b.textContent)).click();
  await dormir(300);
  await T.foto('en-06-menu-help');
  document.body.click();
  await dormir(200);

  // Opções: seletor de idioma na primeira página
  S().dialogoOpcoes();
  await esperarModal('SatirIRC options');
  await dormir(600);
  verificar(modalAtual().querySelector('select[name="idioma"]').value === 'en', 'Opções: idioma = English');
  await T.foto('en-07-opcoes');
  clicar('Cancel');
  await dormir(300);

  // Configurações do canal, com a caixa do ChanServ
  S().centralDoCanal();
  await esperarModal('Channel settings');
  await dormir(600);
  const cx = modalAtual().querySelector('.chanserv-canal');
  verificar(cx && /Register the channel/.test(cx.innerText) && /landlord/.test(cx.innerText), 'caixa do ChanServ em inglês');
  await T.foto('en-08-config-canal');
  clicar('Cancel');
  await dormir(300);

  // Personagens
  if (S().dialogoPersonagens) {
    S().dialogoPersonagens();
    await esperarModal('Satirismo characters');
    await dormir(800);
    await T.foto('en-09-personagens');
    const corpo = modalAtual().innerText;
    verificar(!/Mandar uma fala/.test(corpo), 'picker de personagens sem português de interface');
    clicar('Close');
    await dormir(300);
  }
  // Falas: do vídeo = português com legenda; escrita pro app = versão em inglês.
  const P = window.SatirPersonagens;
  const tz = P.falar('tiozaro').join(' ');
  verificar(/\[sub: /.test(tz), 'Tio Zaro sai legendado: ' + tz.replace(/[\x00-\x1f]/g, '').slice(0, 90));
  const sz = P.falar('satirzinho').join(' ');
  verificar(!/\[sub: /.test(sz) && /[A-Z]{4}/.test(sz), 'Satirzinho sai reescrito em inglês: ' + sz.replace(/[\x00-\x1f]/g, '').slice(0, 90));
  const hp = Array.from({ length: 15 }, () => P.falar('hipster').join(' ')).join(' '); // uma frase só pode sair sem signo nem "you"
  verificar(/(Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces)|\byou\b/i.test(hp), 'horóscopo do Hipster em inglês');

  // Manual
  S().abrirManual && S().abrirManual();
  await dormir(1200);
  await T.foto('en-10-manual');
  const man = document.querySelector('.manual-solto');
  verificar(man && /Preface to the English edition/.test(man.innerText) && /Visiting Scholar/.test(man.innerText), 'manual na edição inglesa');
  verificar(window.SatirManualEN && window.SatirManualEN.some((s) => s.titulo === 'SatirIRC v0.2.1 Patch Notes'), 'Patch Notes 0.2.1 em inglês no manual');
  if (man) {
    T.log('manual título: ' + man.querySelector('.titulo-texto').textContent);
    man.querySelector('.bt-fechar, button[title="Close"]')?.click();
  }
  await dormir(300);

  // Sobre
  [...document.querySelectorAll('#menus .rotulo-menu')].find((b) => /Help/.test(b.textContent)).click(); await dormir(200); [...document.querySelectorAll('.item-menu')].find((b) => /About SatirIRC/.test(b.textContent)).click();
  await esperarModal('About SatirIRC');
  await dormir(800);
  await T.foto('en-11-sobre');
  clicar('OK');

  const faltas = window.SatirIdioma.faltas();
  T.log('textos sem tradução nesta rodada: ' + faltas.length);
  for (const f of faltas) T.log('  FALTA: ' + JSON.stringify(f));
  window.__faltasEN = faltas;
});
