// Roteiro: o que entrou na 0.1d.
//  1. Fundo das conversas (Satirzinho claro/escuro): fundo escuro deixa as letras claras e
//     vice-versa, em qualquer tema.
//  2. Ausente com apelido e desculpa inventados, guardados na lista.
//  3. Aviso quando a conexão direta (P2P) não passa.
//  4. Botão Feedback: print da tela + texto chegam no satirismo-feedback (SATIRIRC_SITE local).
// Usa uma pasta de dados já configurada (ex.: a do roteiro-dono), sem servidor de IRC.
const luz = (cor) => {
  const [r, g, b] = cor.match(/\d+(\.\d+)?/g).map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
const corDoTexto = () => luz(getComputedStyle(document.querySelector('.painel:not([hidden]) .mensagens')).color);
function tema(nome) {
  const [modo, paleta] = { claro: ['claro', ''], escuro: ['escuro', ''] }[nome];
  document.body.dataset.modo = modo;
  if (paleta) document.body.dataset.paleta = paleta; else delete document.body.dataset.paleta;
  window.__satirirc.cfg().modo = nome;
}
async function escolherFundo(valor) {
  const p = window.__satirirc.dialogoOpcoes('visual');
  await esperarModal('Opções do SatirIRC');
  const r = modalAtual().querySelector(`input[name="fundoJanelas"][value="${valor}"]`);
  verificar(!!r, `Opções → Aparência tem o fundo "${valor || 'nenhum'}"`);
  r.checked = true;
  clicar('OK');
  await p;
  await dormir(300);
}

rodar(async () => {
  const S = window.__satirirc;
  await dormir(1500);

  // ---- 1. fundo
  tema('claro');
  const semFundoClaro = corDoTexto();
  await escolherFundo('satirzinho-escuro');
  verificar(document.body.dataset.tomPapel === 'escuro' && S.cfg().fundoJanelas === 'satirzinho-escuro', 'fundo escuro aplicado e guardado');
  const img = getComputedStyle(document.querySelector('.painel:not([hidden]) .mensagens')).backgroundImage;
  verificar(img.includes('satirzinho-escuro.png'), 'a textura aparece atrás da conversa');
  verificar(semFundoClaro < 0.4 && corDoTexto() > 0.6, `tema claro + fundo escuro: letra clara (${semFundoClaro.toFixed(2)} → ${corDoTexto().toFixed(2)})`);
  await T.foto('80-fundo-escuro-no-tema-claro');
  tema('escuro');
  await escolherFundo('satirzinho-claro');
  verificar(document.body.dataset.modo === 'escuro' && corDoTexto() < 0.4, `tema DOS + fundo claro: letra escura (${corDoTexto().toFixed(2)})`);
  await T.foto('81-fundo-claro-no-tema-dos');
  await escolherFundo('');
  verificar(!document.body.dataset.papel && corDoTexto() > 0.5, 'Nenhum: volta ao normal do tema');
  tema('claro');

  // ---- 2. ausente inventado
  await esperar(() => S.redes.get('satirismo').irc.registrado, 20000, 'conectar no servidor falso');
  let p = S.popupAusente();
  await esperarModal('Ficar ausente');
  preencher('sufixo', 'Malhação!');
  preencher('outro', 'fui malhar, volto sarado');
  const previa = modalAtual().querySelector('.previa-sufixo').textContent;
  verificar(previa.endsWith('|malhacao'), `prévia limpa o apelido (${previa})`);
  verificar(modalAtual().querySelector('input[name="motivo"][value="novo"]').checked, 'digitar marca "O meu" sozinho');
  modalAtual().querySelector('[name="trocarNick"]').checked = true;
  await T.foto('82-ausente-meu');
  clicar('Sumir');
  await p;
  verificar(S.ausencia.ativo && S.ausencia.motivo && S.ausencia.motivo.sufixo === 'malhacao', 'ficou ausente com o motivo inventado');
  verificar((S.cfg().ausenciasMinhas || []).some((m) => m.sufixo === 'malhacao' && m.msg === 'fui malhar, volto sarado'), 'guardou na minha lista');
  S.voltar();   // na hora, antes do servidor confirmar o |malhacao
  await esperar(() => S.redes.get('satirismo').irc.nick === 'zaro', 5000, 'apelido voltar pra zaro');
  verificar(true, 'voltar na mesma hora: o apelido volta mesmo assim');
  p = S.popupAusente();
  await esperarModal('Ficar ausente');
  verificar(!modalAtual().textContent.includes('|malhacao|'), 'logo depois de voltar, a prévia não empilha sufixo');
  const meu = [...modalAtual().querySelectorAll('.motivo')].find((l) => l.querySelector('.bt-apagar-motivo') && l.textContent.includes('|malhacao'));
  verificar(!!meu && meu.querySelector('.bt-apagar-motivo'), 'na próxima vez ele aparece na lista, com ✕');
  clicar('Sumir');   // sem escrever nada no "O meu" e com o primeiro marcado: tem que ir normal
  await p;
  verificar(S.ausencia.ativo, 'motivo pronto continua funcionando');
  S.voltar();
  await dormir(300);
  p = S.popupAusente();
  await esperarModal('Ficar ausente');
  modalAtual().querySelector('input[name="motivo"][value="novo"]').checked = true;
  clicar('Sumir');
  await dormir(300);
  verificar(tituloModal().includes('Ficar ausente') && modalAtual().textContent.includes('Escreve pelo menos'), '"O meu" vazio: pede pra escrever');
  [...modalAtual().querySelectorAll('.motivo')].find((l) => l.querySelector('.bt-apagar-motivo') && l.textContent.includes('|malhacao')).querySelector('.bt-apagar-motivo').click();
  await dormir(300);
  verificar(!(S.cfg().ausenciasMinhas || []).some((m) => m.sufixo === 'malhacao'), '✕ tira da lista');
  clicar('Cancelar');
  await p;

  // ---- 3. P2P que não passou
  p = S.popupFalhaP2P({ rede: 'nenhuma', papel: 'envia', nome: 'video-do-hebe.mp4', nick: 'Hebe', tamanho: 40 * 1024 * 1024, podePlanoB: false, arquivo: { name: 'x' } });
  await esperarModal('A conexão direta não passou');
  const txt = modalAtual().textContent;
  verificar(txt.includes('troca de rede') && txt.includes('Firewall') && txt.includes('Arquivo grande'), 'aviso traz as dicas (rede, firewall, arquivo grande)');
  verificar(![...modalAtual().querySelectorAll('button')].some((b) => b.textContent.includes('pelo servidor')), 'arquivo de 40 MB: sem botão "pelo servidor"');
  await T.foto('83-p2p-falhou');
  clicar('Fechar');
  await p;
  p = S.popupFalhaP2P({ rede: 'nenhuma', papel: 'recebe', nome: 'musica.mp3', nick: 'Hebe', tamanho: 5e6 });
  await esperarModal('A conexão direta não passou');
  verificar(modalAtual().textContent.includes('Quem tenta de novo é o Hebe'), 'quem recebe: explica que o outro manda de novo');
  clicar('Fechar');
  await p;

  // ---- 4. feedback
  const bt = document.getElementById('bt-feedback');
  const modo = document.getElementById('bt-modo');
  verificar(bt && modo && modo.nextElementSibling === bt, 'botão Feedback logo do lado do Escuro');
  bt.click();
  await esperarModal('Mandar feedback');
  const print = modalAtual().querySelector('.print-fb img');
  await esperar(() => print && print.naturalWidth > 100, 5000, 'print carregar');
  verificar(print.naturalWidth > 100, `print da tela aparece (${print.naturalWidth}x${print.naturalHeight})`);
  clicar('Mandar');
  await dormir(300);
  verificar(modalAtual().textContent.includes('Escreve alguma coisa'), 'sem texto: não manda');
  modalAtual().querySelector('input[name="tipo"][value="ideia"]').checked = true;
  preencher('texto', 'Teste do roteiro: queria figurinha do Satirzinho.');
  await T.foto('84-feedback');
  clicar('Mandar');
  await esperar(() => !tituloModal().includes('Mandar feedback'), 20000, 'feedback ir');
  await esperar(() => document.body.textContent.includes('chegou'), 5000, 'aviso de chegou');
  verificar(true, 'feedback enviado e o app avisou');
});
