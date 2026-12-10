// Roteiro: ao entrar no canal aparece o que rolou antes (CHATHISTORY), pedido do primeiro feedback.
// Servidor falso (tem #historia e #historia2 com 15 mensagens velhas, uma /me e um CTCP VERSION)
// e uma pasta de dados já configurada (ex.: a do roteiro-dono).
const telaDe = (canal) => {
  const S = window.__satirirc;
  const r = S.redes.get('satirismo');
  const b = S.acharBuffer(r, canal);
  return b ? b.linhas.map((l) => `${l.antiga ? '[a]' : ''}${l.nick ? '<' + l.nick + '> ' : ''}${l.texto}`).join('\n') : '';
};

rodar(async () => {
  const S = window.__satirirc;
  const r = () => S.redes.get('satirismo');
  await esperar(() => r().irc.registrado, 20000, 'conectar');
  verificar(r().irc.temHistorico() && r().irc.caps.has('batch'), 'o app pede histórico pro servidor (batch + chathistory)');

  // opção, com o padrão 10
  let p = S.dialogoOpcoes('visual');
  await esperarModal('Opções do SatirIRC');
  const sel = modalAtual().querySelector('select[name="historicoCanal"]');
  verificar(sel && sel.value === '10', 'Opções → Aparência → Canais: "as últimas 10" de padrão');
  clicar('Cancelar');
  await p;

  S.processar('/join #historia');
  await esperar(() => telaDe('#historia').includes('— agora —'), 10000, 'histórico chegar');
  const t = telaDe('#historia');
  verificar(t.includes('mensagem 15 de #historia') && t.includes('mensagem 6 de #historia') && !t.includes('mensagem 5 de'), 'mostra as últimas 10 (6 a 15), não a 5');
  verificar(t.includes('dança a mensagem 7'), '/me antigo aparece como ação');
  verificar(!/VERSION/.test(t), 'CTCP VERSION de ontem não aparece');
  verificar(t.includes('as últimas 9 mensagens em #historia'), 'cabeçalho conta as mensagens (o CTCP não conta)');
  verificar(/\[a\]<Hebe> mensagem 15/.test(t), 'as velhas vêm marcadas como antigas (apagadinhas)');
  const b = S.acharBuffer(r(), '#historia');
  verificar(!b.mencao && (b.naoLidas || 0) === 0, 'histórico não conta como não lida nem menção');
  await dormir(500);
  verificar(!S.acharBuffer(r(), 'Pazé'), 'ninguém recebeu resposta de CTCP velho (nem abriu conversa)');
  await T.foto('90-historico-ao-entrar');

  // reentrar: nada repetido
  S.focar(b.chave);
  S.processar('ao vivo agora');
  await dormir(300);
  S.processar('/part #historia');
  await esperar(() => !r().irc.canais.has('#historia'), 5000, 'sair');
  S.processar('/join #historia');
  await esperar(() => r().irc.canais.has('#historia'), 5000, 'voltar');
  await dormir(1500);
  const t2 = telaDe('#historia');
  verificar((t2.match(/— agora —/g) || []).length === 1 && (t2.match(/mensagem 15 de #historia/g) || []).length === 1, 'saiu e voltou: não repete o que já está na tela');

  // opção 0 = nada
  S.cfg().historicoCanal = 0;
  S.processar('/join #historia2');
  await esperar(() => r().irc.canais.has('#historia2'), 5000, 'entrar no #historia2');
  await dormir(1500);
  verificar(!telaDe('#historia2').includes('mensagem'), 'com "nada": não mostra histórico');
});
