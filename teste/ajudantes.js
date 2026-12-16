// Funções pros roteiros de teste (rodam dentro da janela do app).
const T = window.ponte.teste;
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
async function esperar(cond, ms = 10000, nome = 'condição') {
  const fim = Date.now() + ms;
  while (Date.now() < fim) {
    try { if (await cond()) return true; } catch {}
    await dormir(100);
  }
  throw new Error('demorou demais esperando: ' + nome);
}
const modalAtual = () => document.querySelector('#fundo-modal > .modal:last-child');
const tituloModal = () => (modalAtual() ? modalAtual().querySelector('.barra-titulo .titulo-texto').textContent : '');
async function esperarModal(trecho, ms = 10000) {
  await esperar(() => tituloModal().includes(trecho), ms, 'modal "' + trecho + '"');
  await dormir(250);
}
function preencher(nome, valor) {
  const i = modalAtual().querySelector(`[name="${nome}"]`);
  i.value = valor;
  i.dispatchEvent(new Event('input', { bubbles: true }));
}
function clicar(texto) {
  const b = [...modalAtual().querySelectorAll('button')].find((x) => x.textContent.includes(texto));
  if (!b) throw new Error('botão não achado: ' + texto);
  b.click();
}
const textoTela = () => [...document.querySelectorAll('.painel:not([hidden]) .mensagens')].map((m) => m.innerText).join(String.fromCharCode(10));
const painelTexto = (i) => document.querySelectorAll('.painel')[i].innerText;
const verificar = (cond, msg) => { if (!cond) throw new Error('FALHOU: ' + msg); T.log('ok: ' + msg); };
// O aviso de 18+ aparece antes de tudo numa pasta de dados nova. Os roteiros confirmam sozinhos;
// quem quer testar o aviso em si põe window.__testeIdade = true logo no começo.
setInterval(() => {
  const ingles = tituloModal().includes('adults only');
  if (window.__testeIdade || !(tituloModal().includes('maiores de 18') || ingles)) return;
  const caixa = modalAtual().querySelector('[name="maior18"]');
  if (!caixa || modalAtual().dataset.confirmando) return;
  modalAtual().dataset.confirmando = '1';
  caixa.checked = true;
  clicar(ingles ? 'Agree' : 'Concordar');
}, 100);
async function rodar(passos) {
  try { await passos(); T.log('TUDO CERTO'); T.fim(0); }
  catch (e) { T.log('ERRO: ' + e.message); await T.foto('erro'); T.fim(1); }
}
